// Security checks: velo worker, http.serve limits, unsafe URLs in pages, crypto, Python names, C++ temp folder,
// and pages made with velo build --web --precompile (no compiler, no eval, strict CSP).
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "src/cli/velo.js");
const env = { ...process.env, NO_COLOR: "1", VELO_LANG: "en" };
let bad = 0;
const check = (name, ok, detail = "") => { if (ok) console.log("ok   " + name); else { bad++; console.log("FAIL " + name + "\n" + detail); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-sec-"));
const run = (code, args = []) => { const f = path.join(tmp, "t" + Math.random().toString(36).slice(2) + ".velo"); fs.writeFileSync(f, code); return spawnSync(process.execPath, [cli, "run", f, ...args], { encoding: "utf8", env, timeout: 60000 }); };

// 1. velo worker listens only on this computer by default, and slows down token guessing
{
  const p = spawn(process.execPath, [cli, "worker", "--port", "7393", "--token", "sec-token-123456"], { stdio: ["ignore", "pipe", "pipe"], env });
  let text = "";
  await new Promise((ok) => { p.stdout.on("data", (d) => { text += d; if (/ready/.test(text)) ok(); }); setTimeout(ok, 15000); });
  check("velo worker listens on 127.0.0.1 by default", /http:\/\/127\.0\.0\.1:7393/.test(text), text);
  const codes = [];
  for (let i = 0; i < 12; i++) codes.push((await fetch("http://127.0.0.1:7393/info", { headers: { authorization: "Bearer wrong-token-0000" } })).status);
  const good = (await fetch("http://127.0.0.1:7393/info", { headers: { authorization: "Bearer sec-token-123456" } })).status;
  p.kill();
  check("velo worker answers 429 after 10 wrong tokens", codes.slice(0, 10).every((c) => c === 401) && codes[10] === 429, codes.join(","));
  check("the blocked address waits even with the right token", good === 429, String(good));
}
// 2. http.serve refuses huge bodies, answers 500 on errors and sends safe headers
{
  const r = run(`use http
use time
let srv = http.serve(7394, fn(req) {
  if req.path == "/boom" { throw Error("boom") }
  return "size {len(req.body)}"
}, max_body: 1000)
let small = await http.post("http://127.0.0.1:7394/", "x" * 500)
let big = await http.post("http://127.0.0.1:7394/", "x" * 5000)
let boom = await http.get("http://127.0.0.1:7394/boom")
print(small.status, small.text, big.status, boom.status, small.headers["x-content-type-options"])
srv.stop()
`);
  check("http.serve: body limit (413), errors (500), nosniff header", /^200 size 500 413 500 nosniff/m.test(r.stdout), r.stdout + r.stderr);
  check("http.serve listens only on this computer by default", /listen\(port, o0\.host \|\| "127\.0\.0\.1"\)/.test(fs.readFileSync(path.join(root, "src/runtime/std/index.js"), "utf8")), "");
}
// 3. crypto: passwords and AES-256-GCM
{
  const r = run(`use crypto
let h = crypto.hash_password("correct horse")
print(h.starts_with("scrypt$"), crypto.verify_password("correct horse", h), crypto.verify_password("wrong", h))
let box = crypto.encrypt("segredo", "chave")
print(crypto.decrypt(box, "chave"))
try { crypto.decrypt(box, "outra") } catch e { print("wrong key refused") }
print(box.starts_with("s1."), len(box.split(".")))
let k = crypto.random_bytes(32)
print(crypto.decrypt(crypto.encrypt("raw", k), k))
try { crypto.encrypt("x", [1, 2, 3]) } catch e { print("short key refused") }
`);
  check("crypto.hash_password, verify_password, encrypt (scrypt salt for passwords), decrypt", r.stdout === "true true false\nsegredo\nwrong key refused\ntrue 5\nraw\nshort key refused\n", r.stdout + r.stderr);
}
// 4. Python module names cannot carry code
{
  const r = run(`use py "os; print('injected')" as bad\n`);
  check("use py refuses a module name with code in it", r.status !== 0 && !/injected/.test(r.stdout), r.stdout + r.stderr);
}
// 5. pages: javascript: URLs are refused, dom.safe_html removes scripts and handlers
{
  const { JSDOM } = await import(pathToFileURL(path.join(root, "node_modules/jsdom/lib/api.js")).href);
  const dom = new JSDOM(`<!doctype html><body></body>`, { url: "http://localhost/" });
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  for (const k of ["Node", "Element", "HTMLElement", "Event", "KeyboardEvent", "getComputedStyle"]) if (!(k in globalThis)) globalThis[k] = dom.window[k];
  const w = await import(pathToFileURL(path.join(root, "web/src/velo-web.js")).href);
  let out = "";
  const res = await w.run(`use dom
try { dom.create("a", "x", href: "javascript:alert(1)") } catch e { print("blocked") }
try { dom.create("a", "x", href: " java\\tscript:alert(1)") } catch e { print("blocked 2") }
let ok = dom.create("a", "x", href: "https://example.com")
let box = dom.create("div")
dom.safe_html(box, "<b onclick='x()'>hi</b><script>bad()</script><a href='javascript:x'>l</a>")
print(dom.html(box))
dom.safe_html(box, "<template><script>bad()</script><img src=x onerror=bad()></template><p>ok</p><img src='data:image/svg+xml,<svg onload=bad()>'><img src='data:image/png;base64,AA=='>")
print(dom.html(box))
try { dom.create("img", src: "data:image/svg+xml,<svg/onload=x()>") } catch e { print("svg blocked") }
try { dom.create("iframe", src: "data:application/xhtml+xml,x") } catch e { print("xhtml blocked") }
try { dom.attr(ok, "onclick", "bad()") } catch e { print("onclick blocked") }
try { dom.attr(ok, "srcdoc", "<script>x</script>") } catch e { print("srcdoc blocked") }
dom.safe_html(box, "<svg><a><animate attributeName=href values=javascript:alert(1) /><set attributeName=href to=javascript:alert(2) /><text>c</text></a></svg>")
print(len(dom.all("animate")), len(dom.all("set")), dom.html(box).contains("javascript"))
use crypto
let pk = crypto.pq.seal_keys()
print(crypto.pq.open(crypto.pq.seal("pq in a page", pk.public), pk.secret))
`, { onOut: (s) => (out += s), onErr: (s) => (out += "ERR " + s) });
  check("pages refuse javascript:, svg and xhtml data: URLs, on* and srcdoc attributes; dom.safe_html cleans HTML and templates", res.ok && out === 'blocked\nblocked 2\n<b>hi</b><a>l</a>\n<p>ok</p><img><img src="data:image/png;base64,AA==">\nsvg blocked\nxhtml blocked\nonclick blocked\nsrcdoc blocked\n0 0 false\npq in a page\n', out);
}
// 6. C++ programs compile in a private folder of this user
if (spawnSync("g++", ["--version"]).status === 0 && typeof process.getuid === "function") {
  const r = run(`extern cpp {\n  cout << 6 * 7 << endl;\n}\n`);
  const dir = path.join(os.tmpdir(), `velo-cpp-${process.getuid()}`);
  const mode = fs.existsSync(dir) ? fs.statSync(dir).mode & 0o777 : -1;
  check("C++ programs compile in a folder only this user can open", r.stdout.trim() === "42" && mode === 0o700, r.stdout + r.stderr + " mode " + mode.toString(8));
}
// 7. velo build --web --precompile: no compiler, no eval, strict CSP, and the program runs
{
  const d = path.join(tmp, "page");
  fs.mkdirSync(d);
  fs.copyFileSync(path.join(root, "tests/cases/velo_libs.velo"), path.join(d, "main.velo"));
  const b = spawnSync(process.execPath, [cli, "build", "--web", "--precompile", "main.velo"], { cwd: d, encoding: "utf8", env });
  const dist = path.join(d, "dist");
  const html = b.status === 0 ? fs.readFileSync(path.join(dist, "index.html"), "utf8") : "";
  const rtSrc = b.status === 0 ? fs.readFileSync(path.join(dist, "velo-runtime.mjs"), "utf8") : "";
  const noInline = !/<script>(?!<\/script>)|<script(?![^>]*\bsrc=)[^>]*>/.test(html);
  check("precompiled page: strict CSP, no inline script, no compiler, no new Function or eval", b.status === 0 && /script-src 'self'/.test(html) && noInline && !/AsyncFunction|new Function|\beval\(/.test(rtSrc) && !/function\s+compile\b|parseProgram|class Parser/.test(rtSrc), b.stdout + b.stderr);
  const { createRuntime } = await import(pathToFileURL(path.join(dist, "velo-runtime.mjs")).href);
  let out = "";
  createRuntime({ node: null, lang: "en", libBase: pathToFileURL(dist + path.sep).href, out: (s) => (out += s), err: (s) => (out += "ERR " + s) });
  await import(pathToFileURL(path.join(dist, "main.velo.mjs")).href);
  const want = fs.readFileSync(path.join(root, "tests/cases/velo_libs.out"), "utf8").replace(/\r/g, "");
  check("precompiled page runs the program and its Velo libraries", out === want, out);
}
// 9. temporary folders: one per user, and a folder that belongs to someone else is refused (shared computers)
if (typeof process.getuid === "function" && process.getuid() === 0) {
  const fake = fs.mkdtempSync(path.join(os.tmpdir(), "velo-tmp-"));
  fs.chmodSync(fake, 0o777);
  const planted = path.join(fake, "velo-parallel-0");
  fs.mkdirSync(planted); fs.chownSync(planted, 65534, 65534);
  const r = spawnSync(process.execPath, [cli, "run", path.join(root, "tests/cases/parallel.velo")], { encoding: "utf8", env: { ...env, TMPDIR: fake } });
  check("parallel refuses a temporary folder that belongs to another user", r.status !== 0 && /belongs to another user/.test(r.stdout + r.stderr), r.stdout + r.stderr);
  fs.rmSync(fake, { recursive: true, force: true });
}
{
  const r = run(`print("ok")\n`);
  // only this user's folders (velo-<name>-<uid>): on a shared computer other users have their own
  const me = typeof process.getuid === "function" ? String(process.getuid()) : null;
  const dirs = fs.readdirSync(os.tmpdir()).filter((d) => { const m = /^velo-(cache|parallel|libs|cpp|compile-cache)-(\d+)$/.exec(d); return m && (me === null || m[2] === me); });
  const bad = dirs.filter((d) => { const st = fs.statSync(path.join(os.tmpdir(), d)); return (st.mode & 0o077) !== 0 || (me !== null && String(st.uid) !== me); });
  check("temporary folders are private to this user", r.stdout === "ok\n" && bad.length === 0, bad.join(", "));
  const kids = Array.from({ length: 12 }, () => new Promise((res) => { const c = spawn(process.execPath, [cli, "run", path.join(root, "examples/01_hello.velo")], { env }); let o = ""; c.stdout.on("data", (d) => (o += d)); c.on("close", (code) => res(code === 0 && o.startsWith("Hello"))); }));
  const all = await Promise.all(kids);
  check("the same file runs 12 times at once", all.every(Boolean), all.join(","));
}
// 10. http.serve: a bad header (from text a visitor sent) answers 500 and the server keeps running; accents in big bodies stay whole
{
  const r = run(`use http
let srv = http.serve(7395, fn(req) {
  if req.path == "/echo" { return {body: "{len(req.body)} {req.body.slice(0, 3)}"} }
  return {body: "hi", headers: {"x-name": req.query["u"]}}
})
let bad = await http.get("http://127.0.0.1:7395/?u=a%0d%0aX:1")
let euro = await http.get("http://127.0.0.1:7395/?u=%E2%82%AC")
let good = await http.get("http://127.0.0.1:7395/?u=ana")
let big = await http.post("http://127.0.0.1:7395/echo", "çã" * 300000)
print(bad.status, euro.status, good.status, good.text, big.text)
srv.stop()
`);
  check("http.serve: bad headers answer 500 without stopping the server; big bodies keep accents", r.stdout.trim() === "500 500 200 hi 600000 çãç", r.stdout + r.stderr);
}
// 11. JSON cannot change other maps (prototype pollution); "constructor" is an ordinary key
{
  const r = run(`use json
fn merge(a, b) {
  for k in keys(b) {
    if type(b[k]) == "map" and k in a { merge(a[k], b[k]) } else { a[k] = b[k] }
  }
  return a
}
merge({}, json.parse(r'{"__proto__": {"admin": true}}'))
let other = {}
print(other["admin"], "admin" in other)
var counts = {}
for w in ["constructor", "toString", "constructor"] { counts[w] = (counts[w] ?? 0) + 1 }
print(counts["constructor"], counts["toString"])
`);
  check("JSON cannot pollute maps; constructor and toString are ordinary keys", r.stdout === "nil false\n2 1\n", r.stdout + r.stderr);
}
// 8. crypto.pq in pages is a separate file (velo-pq.mjs), written only for programs that use it;
//    crypto.encrypt works in pages too
{
  const plain = path.join(tmp, "page", "dist");
  check("pages without crypto.pq get no velo-pq.mjs and a small runtime", !fs.existsSync(path.join(plain, "velo-pq.mjs")) && fs.statSync(path.join(plain, "velo-runtime.mjs")).size < 200000 && !/ml_kem|ML-KEM|x-wing/i.test(fs.readFileSync(path.join(plain, "velo-runtime.mjs"), "utf8")), String(fs.statSync(path.join(plain, "velo-runtime.mjs")).size));
  const d = path.join(tmp, "pqpage");
  fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, "main.velo"), `use crypto
let k = crypto.pq.seal_keys()
print(crypto.pq.open(crypto.pq.seal("pq page", k.public), k.secret))
let key = crypto.random_bytes(32)
print(crypto.decrypt(crypto.encrypt("aes page", key), key))
print(crypto.decrypt(crypto.encrypt("pw page", "senha"), "senha"))
`);
  const b = spawnSync(process.execPath, [cli, "build", "--web", "--precompile", "main.velo"], { cwd: d, encoding: "utf8", env });
  const dist = path.join(d, "dist");
  const app = b.status === 0 ? fs.readFileSync(path.join(dist, "app.js"), "utf8") : "";
  check("pages with crypto.pq get velo-pq.mjs, loaded by app.js", b.status === 0 && fs.existsSync(path.join(dist, "velo-pq.mjs")) && /velo-pq\.mjs/.test(app) && !/new Function|\beval\(/.test(fs.readFileSync(path.join(dist, "velo-pq.mjs"), "utf8")), b.stdout + b.stderr);
  // run it the way app.js does, with no Node.js modules (like a browser)
  const rtm = await import(pathToFileURL(path.join(dist, "velo-runtime.mjs")).href);
  const pqm = await import(pathToFileURL(path.join(dist, "velo-pq.mjs")).href);
  rtm.installPq(pqm.createPq);
  let out = "";
  rtm.createRuntime({ node: null, lang: "en", libBase: pathToFileURL(dist + path.sep).href, out: (s) => (out += s), err: (s) => (out += "ERR " + s) });
  await import(pathToFileURL(path.join(dist, "main.velo.mjs")).href);
  check("crypto.pq, crypto.encrypt and decrypt work in a page without Node.js", out === "pq page\naes page\npw page\n", out);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} security check(s) failed` : "security checks passed");
process.exit(bad ? 1 : 0);
