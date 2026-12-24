#!/usr/bin/env node
// The Velo command line: velo run | build | check | repl | new | test | emit
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import url from "node:url";
import crypto from "node:crypto";
import child_process from "node:child_process";
import readline from "node:readline";
import http from "node:http";
import module from "node:module";
import { compile, formatError, VeloError, setLang, detectLang, t, VERSION, LANGS, inlineSourceMap } from "../compiler/index.js";
import { createRuntime } from "../runtime/runtime.js";
import { str, repr } from "../runtime/core.js";

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const bold = c(1), red = c(31), green = c(32), cyan = c(36), dim = c(2), yellow = c(33);

function readStdinLine() {
  const buf = Buffer.alloc(1);
  let out = [];
  for (;;) {
    let n = 0;
    try { n = fs.readSync(0, buf, 0, 1, null); } catch (e) { if (e.code === "EAGAIN") continue; break; }
    if (n === 0) break;
    if (buf[0] === 10) break;
    out.push(buf[0]);
  }
  return Buffer.from(out).toString("utf8").replace(/\r$/, "");
}

function makeRuntime(argv = []) {
  return createRuntime({
    node: { fs, path, os, url, crypto, child_process, http, module },
    readLine: readStdinLine,
    argv,
    lang: currentLang,
  });
}

let currentLang = "en";
if (process.setSourceMapsEnabled) process.setSourceMapsEnabled(true);
const sourceMaps = new Map();
const relCwd = (f) => (path.relative(process.cwd(), f) || f).split(path.sep).join("/"); // compiled file path -> { src, map, file }

// ---------- compile a project (entry + local imports) ----------
function compileProject(entry, outDir, opts = {}) {
  const root = path.dirname(path.resolve(entry));
  const queue = [path.resolve(entry)];
  const done = new Set();
  const outputs = [];
  while (queue.length) {
    const file = queue.shift();
    if (done.has(file)) continue;
    done.add(file);
    if (!fs.existsSync(file)) throw new Error(t("noFile", path.relative(process.cwd(), file)));
    const src = fs.readFileSync(file, "utf8");
    const rel = path.relative(root, file);
    let res;
    try {
      res = compile(src, { file: relCwd(file), checks: opts.checks !== false });
    } catch (e) {
      if (e instanceof VeloError) { e.src = src; }
      throw e;
    }
    const outFile = path.join(outDir, rel + ".mjs");
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, res.code + inlineSourceMap(res.map, url.pathToFileURL(file).href) + "\n");
    sourceMaps.set(outFile, { src, map: res.map, file: relCwd(file) });
    outputs.push(outFile);
    for (const d of res.deps) queue.push(path.resolve(path.dirname(file), d));
  }
  return { entryOut: path.join(outDir, path.relative(root, path.resolve(entry)) + ".mjs"), outputs };
}

function reportRuntimeError(e) {
  const msg = e && e.message !== undefined ? e.message : str(e);
  const name = e && e.name && e.name !== "Error" ? e.name.replace("TypeError", "TypeError").replace("RangeError", "IndexError") + ": " : "";
  process.stderr.write(`${red(bold(t("runtimeError")))}: ${bold(name + msg)}\n`);
  const stack = String((e && e.stack) || "");
  for (const line of stack.split("\n")) {
    const m = /((?:file:\/\/)?[^\s()]+\.velo):(\d+)/.exec(line);
    if (!m || m[1].startsWith("<")) continue;
    const f = m[1].startsWith("file:") ? url.fileURLToPath(m[1]) : m[1];
    let srcLine = "";
    try { srcLine = fs.readFileSync(f, "utf8").split("\n")[+m[2] - 1] || ""; } catch {}
    process.stderr.write(`  ${dim("-->")} ${relCwd(f)}:${m[2]}\n${dim(m[2].padStart(4) + " |")} ${srcLine}\n`);
    break;
  }
  if (!/\.velo:\d+/.test(stack)) {
    for (const line of stack.split("\n")) {
      const m = /((?:file:\/\/)?[^\s()]+\.velo\.mjs):(\d+)/.exec(line);
      if (!m) continue;
      const sm = sourceMaps.get(m[1].startsWith("file:") ? url.fileURLToPath(m[1]) : m[1]);
      if (!sm) continue;
      const vl = sm.map[+m[2] - 1];
      if (!vl) continue;
      process.stderr.write(`  ${dim("-->")} ${sm.file}:${vl}\n${dim(String(vl).padStart(4) + " |")} ${sm.src.split("\n")[vl - 1] || ""}\n`);
      break;
    }
  }
  if (process.env.VELO_DEBUG) process.stderr.write(stack + "\n");
}

function cacheDir(entry) {
  const h = crypto.createHash("sha1").update(path.resolve(entry)).digest("hex").slice(0, 12);
  return path.join(os.tmpdir(), "velo-cache", h);
}

async function runVelo(file, args, opts = {}) {
  if (usesPage(fs.readFileSync(file, "utf8"))) return runWindow(file);
  const out = cacheDir(file);
  fs.rmSync(out, { recursive: true, force: true });
  let entryOut;
  try {
    ({ entryOut } = compileProject(file, out, opts));
  } catch (e) {
    if (e instanceof VeloError) { process.stderr.write(formatError(e, e.src, color)); return 1; }
    process.stderr.write(red(String(e.message || e)) + "\n");
    return 1;
  }
  makeRuntime(args);
  try {
    await import(url.pathToFileURL(entryOut).href);
  } catch (e) {
    reportRuntimeError(e);
    return 1;
  }
  return 0;
}

// Run programs written in other languages with the same command.
function runForeign(file, args) {
  const ext = path.extname(file).toLowerCase();
  const spawn = (cmd, a) => {
    const r = child_process.spawnSync(cmd, a, { stdio: "inherit" });
    if (r.error && r.error.code === "ENOENT") { process.stderr.write(red(t("needTool", cmd)) + "\n"); return 127; }
    return r.status ?? 1;
  };
  if (ext === ".py") {
    for (const p of [process.env.VELO_PYTHON, "python3", "python", "py"].filter(Boolean)) {
      const r = child_process.spawnSync(p, ["--version"]);
      if (r.status === 0) return spawn(p, [file, ...args]);
    }
    process.stderr.write(red(t("needTool", "python3")) + "\n");
    return 127;
  }
  if ([".cpp", ".cc", ".cxx", ".c++", ".c"].includes(ext)) {
    makeRuntime();
    const src = fs.readFileSync(file, "utf8");
    try {
      const exe = globalThis.__velo.compileCpp(src, ext === ".c" ? [] : []);
      return spawn(exe, args);
    } catch (e) { process.stderr.write(red(e.message) + "\n"); return 1; }
  }
  if ([".js", ".mjs", ".cjs"].includes(ext)) return "js";
  return null;
}


// ---------- programs with a window (ui, g3d, dom) ----------
const usesPage = (src) => /^\s*use\s+(ui|g3d|dom)\b/m.test(src);
function pageHtml(title, src) {
  const safe = src.replace(/<\/script/gi, "<\\/script");
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  return `<!doctype html>
<html lang="${currentLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>html,body{margin:0;min-height:100%;background:#0f1218;color:#eef1f7;font-family:Inter,system-ui,sans-serif}#velo-output{margin:0;padding:12px 20px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#9aa3b5;white-space:pre-wrap}#velo-output:empty{display:none}</style>
<script src="velo.js"></script>
</head>
<body>
<script type="text/velo">
${safe}
</script>
<pre id="velo-output"></pre>
</body>
</html>
`;
}
function openWindow(url) {
  if (process.env.VELO_NO_OPEN) return;
  const env = process.env;
  const cands = process.platform === "win32"
    ? [`${env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`, `${env["ProgramFiles(x86)"]}\\Google\\Chrome\\Application\\chrome.exe`, `${env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`, `${env["ProgramFiles(x86)"]}\\Microsoft\\Edge\\Application\\msedge.exe`, `${env.ProgramFiles}\\Microsoft\\Edge\\Application\\msedge.exe`]
    : process.platform === "darwin"
      ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Chromium.app/Contents/MacOS/Chromium", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"]
      : ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"];
  for (const c of cands) {
    if (!c || c.includes("undefined")) continue;
    const exists = c.includes("/") || c.includes("\\") ? fs.existsSync(c) : child_process.spawnSync(process.platform === "win32" ? "where" : "which", [c]).status === 0;
    if (!exists) continue;
    // app mode: a window without tabs or address bar, like a desktop app
    child_process.spawn(c, [`--app=${url}`, "--new-window"], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  const opener = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try { child_process.spawn(opener[0], opener[1], { detached: true, stdio: "ignore" }).unref(); } catch {}
}
async function runWindow(file) {
  const src = fs.readFileSync(file, "utf8");
  try { compile(src, { file: relCwd(file), target: "web" }); }
  catch (e) { if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; } throw e; }
  const { VELO_JS } = await import("./runtime-source.gen.js");
  const html = pageHtml(path.basename(file, ".velo"), src);
  const server = http.createServer((req, res) => {
    if (req.url.startsWith("/velo.js")) { res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }); res.end(VELO_JS); return; }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  });
  await new Promise((r) => server.listen(+(process.env.VELO_PORT || 0), "127.0.0.1", r));
  const addr = `http://127.0.0.1:${server.address().port}/`;
  process.stdout.write(cyan(`Velo window: ${addr}`) + dim("   (Ctrl+C to stop)") + "\n");
  openWindow(addr);
  await new Promise(() => {});
  return 0;
}

// ---------- build ----------
async function build(file, flags) {
  const outDir = path.resolve(flags.o || flags.out || "dist");
  fs.mkdirSync(outDir, { recursive: true });
  if (flags.web || usesPage(fs.readFileSync(file, "utf8"))) {
    const src = fs.readFileSync(file, "utf8");
    try { compile(src, { file: relCwd(file), target: "web" }); }
    catch (e) { if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; } throw e; }
    const { VELO_JS } = await import("./runtime-source.gen.js");
    fs.writeFileSync(path.join(outDir, "index.html"), pageHtml(path.basename(file, ".velo"), src));
    fs.writeFileSync(path.join(outDir, "velo.js"), VELO_JS);
    process.stdout.write(green(t("compiled", 1, relCwd(outDir) || ".")) + dim("  (open index.html in a browser)") + "\n");
    return 0;
  }
  let res;
  try {
    res = compileProject(file, outDir, { checks: !flags.release });
  } catch (e) {
    if (e instanceof VeloError) { process.stderr.write(formatError(e, e.src, color)); return 1; }
    throw e;
  }
  const { RUNTIME_SOURCE } = await import("./runtime-source.gen.js").catch(() => ({ RUNTIME_SOURCE: null }));
  if (!RUNTIME_SOURCE) { process.stderr.write("runtime bundle missing: run `npm run bundle`\n"); return 1; }
  fs.writeFileSync(path.join(outDir, "velo-runtime.mjs"), RUNTIME_SOURCE);
  const stem = path.basename(file).replace(/\.velo$/, "");
  const launcher = path.join(outDir, stem + ".mjs");
  const entryRel = "./" + path.relative(outDir, res.entryOut).split(path.sep).join("/");
  fs.writeFileSync(launcher, `#!/usr/bin/env node
// Built by Velo ${VERSION}. Run with: node ${stem}.mjs
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import url from "node:url";
import crypto from "node:crypto"; import child_process from "node:child_process"; import http from "node:http"; import module from "node:module";
import { createRuntime } from "./velo-runtime.mjs";
function readLine() { const b = Buffer.alloc(1), o = []; for (;;) { let n = 0; try { n = fs.readSync(0, b, 0, 1, null); } catch (e) { if (e.code === "EAGAIN") continue; break; } if (!n || b[0] === 10) break; o.push(b[0]); } return Buffer.from(o).toString("utf8").replace(/\\r$/, ""); }
createRuntime({ node: { fs, path, os, url, crypto, child_process, http, module }, readLine, argv: process.argv.slice(2) });
await import(${JSON.stringify(entryRel)});
`);
  process.stdout.write(green(t("compiled", res.outputs.length, path.relative(process.cwd(), outDir) || ".")) + "\n");
  if (flags.exe) {
    const exeOut = path.join(outDir, stem + (flags.target && flags.target.includes("windows") || (!flags.target && process.platform === "win32") ? ".exe" : ""));
    const bunArgs = ["build", launcher, "--compile", "--minify", "--outfile", exeOut];
    if (flags.target) bunArgs.push("--target", flags.target);
    // The velo executable carries Bun inside it; from Node.js we need `bun` on the PATH.
    const insideBun = typeof Bun !== "undefined" && !/\/bun(\.exe)?$/i.test(process.execPath);
    const r = insideBun
      ? child_process.spawnSync(process.execPath, bunArgs, { stdio: "inherit", env: { ...process.env, BUN_BE_BUN: "1" } })
      : child_process.spawnSync("bun", bunArgs, { stdio: "inherit" });
    if (r.error) { process.stderr.write(red(t("needTool", "bun (https://bun.sh)")) + "\n"); return 1; }
    if (r.status !== 0) return r.status;
    process.stdout.write(green(t("exeBuilt", path.relative(process.cwd(), exeOut))) + "\n");
  }
  return 0;
}

// ---------- REPL ----------
async function repl() {
  makeRuntime([]);
  process.stdout.write(cyan(t("replHello", VERSION)) + "\n");
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: "velo> " });
  let buffer = "";
  let known = {};
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  rl.prompt();
  for await (const line of rl) {
    if (!buffer && line.trim().startsWith(":")) {
      const cmd = line.trim();
      if (cmd === ":quit" || cmd === ":q" || cmd === ":exit") break;
      if (cmd === ":help") process.stdout.write("  :quit  exit\n  :clear clear the screen\n  :vars  list your variables\n  Write any Velo code. Blocks can span several lines.\n");
      if (cmd === ":clear") process.stdout.write("\x1b[2J\x1b[H");
      if (cmd === ":vars") process.stdout.write(Object.keys(known).map((k) => `  ${k} = ${repr(globalThis[k])}`).join("\n") + "\n");
      rl.prompt();
      continue;
    }
    buffer += line + "\n";
    const open = (buffer.match(/[{([]/g) || []).length - (buffer.match(/[})\]]/g) || []).length;
    if (open > 0) { rl.setPrompt("  ... "); rl.prompt(); continue; }
    rl.setPrompt("velo> ");
    const src = buffer;
    buffer = "";
    try {
      const res = compile(src, { file: "<repl>", repl: true, predeclared: known, target: "web" });
      const code = res.code.replace("const __v = globalThis.__velo;", "const __v = globalThis.__velo;");
      const value = await new AsyncFunction(code)();
      Object.assign(known, res.declared);
      if (value !== undefined && value !== null) process.stdout.write(cyan(repr(value)) + "\n");
    } catch (e) {
      if (e instanceof VeloError) process.stdout.write(formatError(e, src, color));
      else reportRuntimeError(e);
    }
    rl.prompt();
  }
  rl.close();
  return 0;
}

// ---------- new project ----------
function newProject(name) {
  if (!name) name = "hello-velo";
  fs.mkdirSync(name, { recursive: true });
  fs.writeFileSync(path.join(name, "main.velo"), `# ${name} - your first Velo program
use math

fn greet(who: str) -> str {
  return "Hello, {who}!"
}

print(greet("world"))
print("The square root of 2 is {math.sqrt(2):.4f}")

let numbers = [3, 1, 4, 1, 5, 9, 2, 6]
print("Sorted: {numbers.sorted()}")
print("Even squares: {[n * n for n in numbers if n % 2 == 0]}")
`);
  fs.writeFileSync(path.join(name, "main_test.velo"), `use test

fn double(x) = x * 2

test.run("double works", fn() {
  test.equal(double(4), 8)
})
test.summary()
`);
  fs.writeFileSync(path.join(name, "velo.json"), JSON.stringify({ name, version: "0.1.0", entry: "main.velo" }, null, 2) + "\n");
  process.stdout.write(green(t("newProject", name)) + "\n");
  return 0;
}

async function runTests(dir = ".") {
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/_test\.velo$/.test(e.name)) files.push(p); } };
  if (fs.statSync(dir).isFile()) files.push(dir); else walk(dir);
  let pass = 0, fail = 0;
  for (const f of files) {
    process.stdout.write(bold(f) + "\n");
    const self = /\.m?js$/.test(process.argv[1] || "") ? [process.argv[1]] : [];
    const r = child_process.spawnSync(process.execPath, [...self, "run", f], { encoding: "utf8" });
    process.stdout.write(r.stdout || "");
    process.stderr.write(r.stderr || "");
    const failedInside = /\b[1-9]\d* failed\b/.test(r.stdout || "");
    if (r.status === 0 && !failedInside) pass++; else fail++;
  }
  process.stdout.write("\n" + (fail ? red : green)(t("testsPassed", pass, fail)) + "\n");
  return fail ? 1 : 0;
}

// ---------- main ----------
function help() {
  const lines = {
    en: ["run <file> [args]   Compile and run a Velo program (also runs .js, .py, .cpp files)", "build <file> [-o dist] [--exe] [--web] [--target bun-linux-x64] [--release]", "                    Compile; --exe makes a native executable, --web a web page", "check <file>        Find errors without running", "emit <file>         Show the generated JavaScript", "repl                Interactive mode", "new <name>          Create a new project", "test [dir]          Run *_test.velo files", "version             Show the version", "--lang en|pt|es     Language of messages (or set VELO_LANG)"],
    pt: ["run <arquivo> [args]  Compila e roda um programa Velo (também roda .js, .py, .cpp)", "build <arquivo> [-o dist] [--exe] [--target bun-linux-x64] [--release]", "                      Compila para JavaScript; --exe gera um executável nativo (precisa do Bun)", "check <arquivo>       Procura erros sem rodar", "emit <arquivo>        Mostra o JavaScript gerado", "repl                  Modo interativo", "new <nome>            Cria um projeto novo", "test [pasta]          Roda arquivos *_test.velo", "version               Mostra a versão", "--lang en|pt|es       Idioma das mensagens (ou VELO_LANG)"],
    es: ["run <archivo> [args]  Compila y ejecuta un programa Velo (también .js, .py, .cpp)", "build <archivo> [-o dist] [--exe] [--target bun-linux-x64] [--release]", "                      Compila a JavaScript; --exe crea un ejecutable nativo (necesita Bun)", "check <archivo>       Busca errores sin ejecutar", "emit <archivo>        Muestra el JavaScript generado", "repl                  Modo interactivo", "new <nombre>          Crea un proyecto nuevo", "test [carpeta]        Ejecuta archivos *_test.velo", "version               Muestra la versión", "--lang en|pt|es       Idioma de los mensajes (o VELO_LANG)"],
  }[currentLang];
  process.stdout.write(`${bold("Velo " + VERSION)}\n\n${t("usage")}: velo <command>\n\n${lines.map((l) => "  " + l).join("\n")}\n`);
}

function parseFlags(argv) {
  const flags = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") { rest.push(...argv.slice(i + 1)); break; }
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      if (v !== undefined) flags[k] = v;
      else if (["lang", "target", "out"].includes(k)) flags[k] = argv[++i];
      else flags[k] = true;
    } else if (a === "-o") flags.o = argv[++i];
    else rest.push(a);
  }
  return { flags, rest };
}

process.stdout.on?.("error", (e) => { if (e.code === "EPIPE") process.exit(0); });

export async function main(argv) {
  currentLang = setLang(detectLang());
  // only flags before the program file are for Velo; the rest go to the program
  const cmd = argv[0];
  const fileIdx = argv.findIndex((a, i) => i > 0 && !a.startsWith("-") && argv[i - 1] !== "--lang" && argv[i - 1] !== "-o" && argv[i - 1] !== "--target");
  const isRun = cmd === "run";
  const own = isRun && fileIdx > 0 ? argv.slice(1, fileIdx + 1) : argv.slice(1);
  const programArgs = isRun && fileIdx > 0 ? argv.slice(fileIdx + 1) : [];
  const { flags, rest } = parseFlags(own);
  if (flags.lang && LANGS.includes(flags.lang)) currentLang = setLang(flags.lang);
  const file = rest[0];
  switch (cmd) {
    case undefined: case "help": case "--help": case "-h": help(); return 0;
    case "version": case "--version": case "-v": process.stdout.write(`velo ${VERSION}\n`); return 0;
    case "run": {
      if (!file) { help(); return 1; }
      if (!fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; }
      const foreign = runForeign(file, programArgs);
      if (foreign === "js") {
        // JavaScript runs natively inside the same engine
        makeRuntime(programArgs);
        process.argv = [process.argv[0], path.resolve(file), ...programArgs];
        try {
          if (file.endsWith(".cjs")) module.createRequire(path.resolve(file))(path.resolve(file));
          else await import(url.pathToFileURL(path.resolve(file)).href);
        } catch (e) { reportRuntimeError(e); return 1; }
        return 0;
      }
      if (foreign !== null) return foreign;
      return runVelo(file, programArgs, { checks: !flags.release });
    }
    case "build": if (!file) { help(); return 1; } return build(file, flags);
    case "check": case "emit": {
      if (!file || !fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; }
      const src = fs.readFileSync(file, "utf8");
      try {
        const res = compile(src, { file });
        if (cmd === "emit") process.stdout.write(res.code);
        else process.stdout.write(green(t("checkOk", file)) + "\n");
        return 0;
      } catch (e) {
        if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; }
        throw e;
      }
    }
    case "repl": return repl();
    case "new": return newProject(file);
    case "test": return runTests(file || ".");
    default:
      // `velo file.velo` works like `velo run file.velo`
      if (fs.existsSync(cmd)) return main(["run", ...argv]);
      process.stderr.write(red(`Unknown command '${cmd}'`) + "\n");
      help();
      return 1;
  }
}

const isMain = (() => {
  try { return process.argv[1] && (url.pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url || /velo(\.exe)?$/.test(process.argv[1])); } catch { return true; }
})();
if (isMain || typeof Bun !== "undefined") {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
}
