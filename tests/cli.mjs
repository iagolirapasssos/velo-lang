// The commands of the terminal: velo with nothing after it, --help, programs from the standard input, and velo update.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { isUnfinished, completions, readTyped } from "../src/cli/repl.js";
import { newer, assetName } from "../src/cli/update.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "src/cli/velo.js");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-cli-"));
const env = { ...process.env, NO_COLOR: "1", VELO_LANG: "en", VELO_HISTORY: path.join(tmp, "history") };
delete env.FORCE_COLOR;
let bad = 0;
const check = (name, ok, detail = "") => { if (ok) console.log("ok   " + name); else { bad++; console.log("FAIL " + name + "\n" + detail); } };
const velo = (args, input = "", cwd = tmp) => { const r = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", env, cwd, input, timeout: 60000 }); return { ...r, all: r.stdout + r.stderr }; };
fs.writeFileSync(path.join(tmp, "tools.velo"), "pub fn twice(x) = x * 2\npub class Box { v: int = 1 }\n");

// 1. the two names, the help, and commands that do not exist
{
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  check("npm installs velo and vello", pkg.bin.velo && pkg.bin.vello === pkg.bin.velo);
  const h = velo(["--help"]);
  check("--help shows the commands", h.status === 0 && /Usage: velo <command>/.test(h.stdout) && /update/.test(h.stdout) && /vello/.test(h.stdout), h.all);
  for (const args of [["nothing"], ["--nothing"], ["run"], ["build"], ["check"]]) {
    const r = velo(args);
    check(`velo ${args.join(" ")}: a short message, not the whole help`, r.status === 1 && /velo --help/.test(r.stderr) && r.all.split("\n").length < 5, r.all);
  }
}
// 2. a program from the standard input
{
  const r = velo([], 'use "./tools"\nlet n = 4\nprint(tools.twice(n))\nn\n');
  check("velo < program runs it", r.status === 0 && r.stdout === "8\n", r.all);
  const e = velo([], 'let a = 1\nthrow Error("oops")\n');
  check("an error in it says the line, and the exit code is 1", e.status === 1 && /oops[\s\S]*stdin\.velo:2/.test(e.stderr), e.all);
  check("nothing to run is not an error", velo([]).status === 0 && velo([]).all === "");
}
// 3. the interactive editor, with lines that come from a file
{
  const say = (...lines) => velo(["repl"], lines.join("\n") + "\n").all.replace(/velo> |  \.\.\. /g, "");
  const has = (name, lines, want) => { const o = say(...lines); check(name, want.test(o), o); };
  has("values and variables", ["let x = 21", "x * 2"], /^42$/m);
  has("a name can be declared again", ["let x = 1", "let x = 2", "fn f() = 1", "fn f() = x + 5", "f()"], /^7$/m);
  has("a block in several lines, with brackets inside texts", ['fn f(a) {', '  let s = "}"', "  return a + 1", "}", "f(3)"], /^4$/m);
  has("a text in several lines", ['let s = """a', 'b"""', "len(s)"], /^3$/m);
  has("files and libraries", ['use "./tools"', "tools.twice(5)", "use physics", "physics.c", "fn g(b: tools.Box) = b.v", "g(tools.Box())"], /^10\n299792458\n1$/m);
  has("a type of its own", ["type Id = int", "let i: Id = 7", "i"], /^7$/m);
  has("an error does not end it", ["nothing_here", "1 + 1"], /^2$/m);
  has("a block left open says what is missing", ["fn f() {"], /Expected '}'/);
  has("help is a word of the editor, until a variable has that name", ["help", "let help = 5", "help"], /Ctrl\+C[\s\S]*^5$/m);
}
// 4. its parts
{
  for (const s of ["fn f() {\n", "let a = [1,\n", "let a =\n", "1 +\n", 'let s = """a\n', "class A {\n  x = 1\n"]) check(`waits for more after ${JSON.stringify(s)}`, isUnfinished(s));
  for (const s of ["1\n", "}\n", 'print("{")\n', 'let s = "a\n', "let = 1\n"]) check(`does not wait after ${JSON.stringify(s)}`, !isUnfinished(s));
  globalThis.__cliTools = { twice() {}, other: 1 };
  const known = { __cliTools: {}, total: {} };
  check("Tab completes variables, words, members and modules", completions("x = tot", known)[0].join() === "total" && completions("whi", known)[0].join() === "while" && completions("__cliTools.t", known)[0].join() === "twice" && completions("use phys", known)[0].join() === "physics" && completions('"a".padSt', known)[0].join() === "padStart");
}
{
  const type = (s) => { const b = [...Buffer.from(s)]; let shown = ""; const line = readTyped({ readByte: () => (b.length ? b.shift() : null), write: (x) => { shown += x.toString("latin1"); } }); return { line, shown, left: b.length }; };
  check("input() in the editor: accents, Backspace and arrows", type("Joãó\x7fo\x1b[A\x1b[3~!\rrest").line === "João!" && type("ab\rcd").left === 2 && type("\x7fa\n").line === "a" && type("\x04").line === "");
  let stopped = ""; try { type("ab\x03"); } catch (e) { stopped = e.message; }
  check("input() in the editor: Ctrl+C stops the program", /Ctrl\+C/.test(stopped));
}
// files that use each other: an error with the whole circle, not a program that ends without a word
{
  const dir = path.join(tmp, "circles");
  const prog = (files, ...args) => {
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (const [f, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), text);
    return spawnSync(process.execPath, [cli, ...(args.length ? args : ["run", "main.velo"])], { cwd: dir, encoding: "utf8", env });
  };
  const three = { "main.velo": 'use "./a" as a\nprint(a.x())\n', "a.velo": 'use "./b" as b\npub fn x() = b.x()\n', "b.velo": 'use math\nuse "./c.velo" { x as y }\npub fn x() = y()\n', "c.velo": 'use math\nuse "./a" as a\npub fn x() = 1\n' };
  for (const args of [[], ["build", "main.velo", "-o", "out"]]) {
    const r = prog(three, ...args);
    check(`a circle of files is an error (${args[0] || "run"})`, r.status === 1 && /a\.velo -> b\.velo -> c\.velo -> a\.velo\./.test(r.stderr) && /c\.velo:2:1/.test(r.stderr), r.stdout + r.stderr);
  }
  const own = prog({ "main.velo": 'use "./main" as m\npub fn f() = 1\n' });
  check("a file that uses itself is an error", own.status === 1 && /main\.velo uses itself/.test(own.stderr), own.stderr);
  const shared = prog({ "main.velo": 'use "./a" as a\nuse "./b" as b\nprint(a.x() + b.x())\n', "a.velo": 'use "./c" as c\npub fn x() = c.x()\n', "b.velo": 'use "./a" as a\nuse "./c" as c\npub fn x() = c.x() + a.x()\n', "c.velo": 'print("once")\npub fn x() = 1\n' });
  check("files that share another file are not a circle", shared.status === 0 && shared.stdout === "once\n3\n", shared.stdout + shared.stderr);
  const late = prog({ "main.velo": 'use "./app" as app\nprint(await app.edit("hi"))\n', "app.velo": 'pub fn title() = "Notes"\npub async fn edit(t) {\n  let e = await use "./editor"\n  return e.open(t)\n}\n', "editor.velo": 'use "./app" as app\npub fn open(t) = app.title() + ": " + t\n' });
  check("await use inside a function undoes a circle", late.status === 0 && late.stdout === "Notes: hi\n", late.stdout + late.stderr);
}
// 5. in a real terminal: arrows, Tab, input(), Ctrl+C and Ctrl+D (Linux and macOS)
if (process.platform !== "win32") {
  const term = (steps) => { const r = spawnSync("python3", [path.join(root, "tests/terminal.py")], { encoding: "utf8", env, cwd: tmp, input: JSON.stringify({ cmd: [process.execPath, cli], steps }), timeout: 90000 }); try { return JSON.parse(r.stdout); } catch { return { out: r.stdout + r.stderr, missing: "?" }; } };
  const P = "velo> ";
  const a = term([[P, "let total = 21\r"], [P, "tota"], ["tota", "\t"], ["l", " * 2\r"], ["42", ""], [P, 'let n = input("name? ")\r'], ["name? ", "Anx\x7fa\r"], [P, "n\r"], ['"Ana"', ""], [P, 'input("again? ")\r'], ["again? ", "\x03"], ["Stopped", ""], [P, "abc"], ["abc", "\x03"], ["^C", ""], [P, "fn f(a) {\n  return a\n}\nf(77)\n"], ["\n77", ""], [P, "exit\r"]]);
  check("velo opens the editor: Tab, input(), Ctrl+C, pasted text and exit", a.missing === null && a.code === 0, JSON.stringify(a));
  const b = term([[P, "\x1b[A"], ["exit", "\x1b[A"], ["f(77)", "\x15"], [P, "\x04"]]);
  check("the up arrow brings lines of another day, and Ctrl+D leaves", b.missing === null && b.code === 0, JSON.stringify(b));
  const c = term([[P, 'input("again? ")\r'], ["again? ", "\x03"], ["Stopped", ""], [P, "exit\r"]]);
  check("input() is ready for Ctrl+C when its question shows", c.missing === null && c.lines[1] === false, JSON.stringify(c));
}
// 6. velo update
{
  check("versions are compared as numbers", newer("1.10.0", "1.9.9") && newer("2.0.0", "1.9.9") && !newer("1.7.0", "1.7.0") && !newer("1.6.9", "1.7.0"));
  check("each system has its file", assetName("linux", "x64") === "velo-linux-x64" && assetName("darwin", "arm64") === "velo-macos-arm64" && assetName("win32", "x64") === "velo-windows-x64.exe" && assetName("linux", "riscv64") === null);
  if (fs.existsSync(path.join(root, ".git"))) for (const c of ["update", "upgrade"]) { const r = velo([c]); check(`velo ${c} from the source code says how to update it`, r.status === 0 && /git pull/.test(r.stdout), r.all); }
}
// 7. velo update of the executable, from a release on this computer (only with Bun: npm test -- or node tests/cli.mjs --exe)
if (process.argv.includes("--exe")) {
  const win = process.platform === "win32", ext = win ? ".exe" : "", file = assetName();
  const src = path.join(tmp, "new");
  for (const d of ["src", "libs", "package.json"]) fs.cpSync(path.join(root, d), path.join(src, d), { recursive: true });
  fs.symlinkSync(path.join(root, "node_modules"), path.join(src, "node_modules"), "junction");
  for (const f of ["src/compiler/index.js", "src/runtime/runtime.js"]) { const p = path.join(src, f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/VERSION = "[\d.]+"/, 'VERSION = "99.0.0"')); }
  const make = (cwd, out) => { const r = spawnSync("bun", ["build", "src/cli/velo.js", "--compile", "--minify", "--outfile", out], { cwd, encoding: "utf8" }); if (r.status !== 0) throw new Error(r.stderr || String(r.error)); };
  const exe = path.join(tmp, "bin", "velo" + ext), next = path.join(tmp, "next" + ext);
  fs.mkdirSync(path.dirname(exe));
  make(root, exe); make(src, next);
  const data = fs.readFileSync(next);
  let sha256 = "0".repeat(64);
  const server = http.createServer((req, res) => { if (req.url === "/release.json") res.end(JSON.stringify({ version: "99.0.0", files: { [file]: { sha256 } } })); else if (req.url === "/" + file) { res.setHeader("content-length", data.length); res.end(data); } else { res.statusCode = 404; res.end(); } });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const { spawn } = await import("node:child_process");
  const run = (...args) => new Promise((ok) => { let out = ""; const p = spawn(exe, args, { env: { ...env, VELO_UPDATE_URL: `http://127.0.0.1:${server.address().port}` } }); p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; }); p.on("close", (code) => ok({ code, out })); });
  const c = await run("update", "--check");
  check("velo update --check only looks", c.code === 0 && /99\.0\.0 is out/.test(c.out) && !/99/.test((await run("version")).out), c.out);
  const d = await run("update");
  check("a file with another SHA-256 is thrown away", d.code === 1 && /SHA-256/.test(d.out) && !/99/.test((await run("version")).out) && fs.readdirSync(path.dirname(exe)).length === 1, d.out);
  sha256 = createHash("sha256").update(data).digest("hex");
  const e = await run("upgrade");
  check("the executable takes the place of the old one", e.code === 0 && /Updated to VelloScript 99/.test(e.out) && /99\.0\.0/.test((await run("version")).out), e.out);
  const f = await run("update");
  check("and then it is the newest", f.code === 0 && /newest version/.test(f.out), f.out);
  server.close();
}
// Windows lets go of an executable a moment after it ends
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
console.log(bad ? `${bad} failed` : "all ok");
process.exit(bad ? 1 : 0);
