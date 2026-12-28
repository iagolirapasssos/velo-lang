// Unit tests that run in plain Node.js (no window): the VelloScript language support,
// the formatter, the translations, the extension manager and the file search helpers.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const velo = path.resolve(studio, "..");
const require = createRequire(import.meta.url);
const src = path.join(studio, "app/renderer/src");
const imp = (p) => import(url.pathToFileURL(path.join(src, p)).href);

let passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log("ok   " + name); }
  catch (e) { console.log("FAIL " + name + "\n     " + (e.stack || e)); process.exitCode = 1; }
}

const { scanSymbols, flattenSymbols } = await imp("velo/symbols.js");
const { formatVelo } = await imp("velo/format.js");
const { compile } = await import(url.pathToFileURL(path.join(velo, "src/compiler/index.js")).href);
const veloFiles = [
  ...fs.readdirSync(path.join(velo, "examples")).filter((f) => f.endsWith(".velo")).map((f) => path.join(velo, "examples", f)),
  ...fs.readdirSync(path.join(velo, "tests/cases")).filter((f) => f.endsWith(".velo")).map((f) => path.join(velo, "tests/cases", f)),
];

await test("symbols: functions, classes, members, enums, variables and docs", () => {
  const syms = scanSymbols(`# Adds two numbers.
fn add(a, b = 0) = a + b
class P extends Q {
  x = 0
  # Make a point
  fn init(x, y = {a: 1, b: 2}) { self.x = x }
  fn len() {
    return 3
  }
}
enum E { A, B }
let k = 3
var [p, q] = [1, 2]
async fn get(url: str) -> str {
  return 1
}`);
  const names = flattenSymbols(syms).map((s) => (s.parent ? s.parent + "." : "") + s.name);
  assert.deepEqual(names, ["add", "P", "P.x", "P.init", "P.len", "E", "E.A", "E.B", "k", "p", "q", "get"]);
  const add = syms[0];
  assert.equal(add.signature, "add(a, b = 0)");
  assert.equal(add.doc, "Adds two numbers.");
  const P = syms[1];
  assert.equal(P.endLine, 10);
  assert.equal(P.children.find((c) => c.name === "init").signature, "init(x, y = {a: 1, b: 2})");
  assert.equal(P.children.find((c) => c.name === "len").endLine, 9);
  assert.equal(syms.at(-1).async, true);
  assert.deepEqual(syms.at(-1).params, ["url: str"]);
});

await test("symbols: unfinished code still gives an outline", () => {
  const syms = scanSymbols('fn ok(a) {\n  print("not closed\n}\nclass K {\n  fn m() = 1\n');
  assert.ok(flattenSymbols(syms).some((s) => s.name === "ok"));
  assert.ok(flattenSymbols(syms).some((s) => s.name === "m" && s.parent === "K"));
});

await test("symbols: every VelloScript example gives an outline without errors", () => {
  for (const f of veloFiles) scanSymbols(fs.readFileSync(f, "utf8"));
});

await test("formatter: never changes what a program means, and is stable", () => {
  let changed = 0;
  for (const f of veloFiles) {
    const text = fs.readFileSync(f, "utf8");
    const out = formatVelo(text, { tabSize: 2, insertSpaces: true });
    assert.notEqual(out, null, f);
    let before;
    try { before = compile(text, { file: "x" }).code; } catch { continue; }
    const after = compile(out, { file: "x" }).code;
    assert.equal(after.replace(/\s+/g, ""), before.replace(/\s+/g, ""), "meaning changed in " + f);
    assert.equal(formatVelo(out, { tabSize: 2, insertSpaces: true }), out, "not stable on " + f);
    if (out !== text) changed++;
  }
  assert.ok(veloFiles.length > 10);
});

await test("formatter: indentation, strings, extern blocks", () => {
  assert.equal(formatVelo("fn f() {\nif x {\nprint(\"\\{ not a brace {x + 1}\")\n}\n}\n", { tabSize: 2 }), 'fn f() {\n  if x {\n    print("\\{ not a brace {x + 1}")\n  }\n}\n');
  assert.equal(formatVelo("let s = \"\"\"\n   keep\n      this\n\"\"\"\n", { tabSize: 2 }), "let s = \"\"\"\n   keep\n      this\n\"\"\"\n");
  assert.equal(formatVelo("extern py {\ndef f():\n    return 1\n}\n", { tabSize: 2 }), "extern py {\ndef f():\n    return 1\n}\n");
  assert.equal(formatVelo("let xs = [1, 2]\n  .map(x => x)\n", { tabSize: 2 }), "let xs = [1, 2]\n  .map(x => x)\n");
  const nested = 'fn f(xs) {\n  return "<ul>{xs.map(x => {\n    let n = "{x}}"\n    return "<li>{n}</li>"\n  }).join("")}</ul>"\n}\n';
  assert.equal(formatVelo(nested, { tabSize: 2 }), nested, "texts inside the code of a text");
  assert.equal(formatVelo("fn f() {\n", { tabSize: 2 }), null, "unbalanced code is left alone");
  assert.equal(formatVelo("a\r\nb   \r\n", { tabSize: 2 }), "a\r\nb\r\n", "Windows line endings stay");
});

await test("API list: built-ins, modules and methods come from the runtime", () => {
  const api = JSON.parse(fs.readFileSync(path.join(src, "velo-api.gen.json"), "utf8"));
  assert.ok(api.keywords.includes("fn") && api.keywords.includes("match"));
  assert.ok(api.builtins.find((b) => b.name === "print"));
  assert.deepEqual(api.builtins.find((b) => b.name === "int").params, ["x", "base = 10"]);
  assert.ok(api.modules.math.members.find((m) => m.name === "sqrt"));
  assert.ok(api.modules.ui && api.modules.ai);
  assert.ok(api.methods.list.find((m) => m.name === "append"));
});

await test("translations: every text in the interface has Portuguese and Spanish", async () => {
  const dict = (await imp("i18n-dict.js")).default;
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith(".js") && !/i18n-dict|worker|\.gen\./.test(p)) files.push(p); } };
  walk(src);
  const S = '"((?:[^"\\\\]|\\\\.)*)"';
  const pats = [new RegExp("\\bt\\(\\s*" + S, "g"), new RegExp("\\bR\\(\\s*\"[^\"]+\",\\s*" + S, "g"), new RegExp("\\bitem\\(\\s*\"[^\"]+\",\\s*" + S, "g"), new RegExp("\\b(?:title|category): " + S, "g")];
  const missing = new Set();
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8");
    for (const re of pats) for (const m of s.matchAll(re)) {
      const text = JSON.parse('"' + m[1] + '"');
      if (!text || /^[a-z0-9._+-]+$/.test(text) || /primary\+|ctrl\+|alt\+/.test(text)) continue;
      if (!dict[text]) missing.add(text + "  (" + path.relative(src, f) + ")");
    }
  }
  assert.deepEqual([...missing], []);
  for (const [k, v] of Object.entries(dict)) {
    assert.equal(v.length, 2, k);
    const holes = (s) => (s.match(/\{\d\}/g) || []).sort().join();
    assert.equal(holes(v[0]), holes(k), "pt " + k);
    assert.equal(holes(v[1]), holes(k), "es " + k);
  }
});

await test("extensions: create, list, read inside, install from zip, refuse paths outside", async () => {
  const ext = require(path.join(studio, "app/main/extensions.js"));
  const { zipSync, strToU8 } = require("fflate");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-ext-"));
  const user = path.join(tmp, "user");
  fs.mkdirSync(user);
  const dir = ext.scaffold(user, "my-tool", "My Tool");
  const m = ext.readManifest(dir);
  assert.equal(m.id, "local.my-tool");
  assert.equal(m.contributes.commands[0].command, "my-tool.hello");
  const list = ext.scan(user, false);
  assert.equal(list.length, 1);
  assert.match(list[0].readme, /My Tool/);
  assert.throws(() => ext.inside(dir, "../../etc/passwd"));
  assert.equal(ext.inside(dir, "extension.js"), path.join(dir, "extension.js"));
  assert.throws(() => ext.scaffold(user, "Bad Name", "x"));
  // a zip with the extension inside a folder
  const zip = zipSync({ "pack/package.json": strToU8(JSON.stringify({ name: "zipped", version: "1.0.0", publisher: "someone" })), "pack/README.md": strToU8("# Zipped") });
  const zipPath = path.join(tmp, "zipped.zip");
  fs.writeFileSync(zipPath, zip);
  assert.equal(await ext.install(user, zipPath), "someone.zipped");
  assert.ok(fs.existsSync(path.join(user, "zipped", "package.json")));
  // a zip that tries to write outside its folder is refused
  const evil = zipSync({ "../../evil.txt": strToU8("x"), "package.json": strToU8(JSON.stringify({ name: "evil", version: "1.0.0" })) });
  fs.writeFileSync(path.join(tmp, "evil.zip"), evil);
  await assert.rejects(() => ext.install(user, path.join(tmp, "evil.zip")));
  assert.ok(!fs.existsSync(path.join(tmp, "evil.txt")));
  // the built-in theme extension is valid
  const builtin = ext.scan(path.join(studio, "extensions"), true);
  assert.ok(builtin.every((x) => !x.error), JSON.stringify(builtin.map((x) => x.error)));
  for (const x of builtin) for (const th of (x.manifest.contributes.themes || [])) {
    const json = JSON.parse(fs.readFileSync(path.join(x.dir, th.path), "utf8"));
    for (const k of ["background", "foreground", "accent", "border", "selection"]) assert.ok(json.colors[k], th.path + " " + k);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

await test("files: glob patterns and the walk filter", async () => {
  const { globToRe, makeFilter, walk, search } = require(path.join(studio, "app/main/files.js"));
  assert.ok(globToRe("*.velo").test("a/b/main.velo"));
  assert.ok(!globToRe("*.velo").test("main.js"));
  assert.ok(globToRe("src/**").test("src/x/y.velo"));
  assert.ok(globToRe("**/*.{js,velo}").test("deep/a.js"));
  const skip = makeFilter(["build", "**/*.log"]);
  assert.ok(skip("node_modules", "node_modules"));
  assert.ok(skip("build", "build"));
  assert.ok(skip("a/b.log", "b.log"));
  assert.ok(!skip("src", "src"));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-files-"));
  fs.mkdirSync(path.join(tmp, "src"));
  fs.mkdirSync(path.join(tmp, "node_modules"));
  fs.writeFileSync(path.join(tmp, "src/a.velo"), "let area = 1\nprint(area)\n");
  fs.writeFileSync(path.join(tmp, "node_modules/x.velo"), "area");
  fs.writeFileSync(path.join(tmp, "b.bin"), Buffer.from([0, 1, 2, 97, 114, 101, 97]));
  const files = await walk(tmp, {});
  assert.deepEqual(files.map((f) => path.relative(tmp, f)).sort(), ["b.bin", path.join("src", "a.velo")]);
  const r = await search(tmp, { query: "area", wholeWord: true });
  assert.equal(r.total, 2);
  assert.equal(r.results[0].matches[0].line, 1);
  const r2 = await search(tmp, { query: "AREA", caseSensitive: true });
  assert.equal(r2.total, 0);
  const r3 = await search(tmp, { query: "ar(e)a", regex: true, include: "*.velo" });
  assert.equal(r3.total, 2);
  fs.rmSync(tmp, { recursive: true, force: true });
});

await test("package: build settings point at files that exist", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(studio, "package.json"), "utf8"));
  assert.equal(pkg.main, "app/main.js");
  for (const f of ["app/main.js", "app/preload.js", "app/renderer/index.html", "app/renderer/preview.html", "LICENSE", "build/icon.png"]) assert.ok(fs.existsSync(path.join(studio, f)), f);
  assert.ok(pkg.build.win && pkg.build.linux && pkg.build.mac);
});

console.log(`\n${passed} unit tests passed.`);
