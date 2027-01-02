#!/usr/bin/env node
// The VelloScript command line: velo (or vello) run | build | check | new | test | update | emit ...
// With nothing after it, velo opens the interactive editor (repl.js).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import url from "node:url";
import module from "node:module";
import { compile, formatError, VeloError, setLang, detectLang, t, VERSION, LANGS, inlineSourceMap, parse, moduleRecord } from "../compiler/index.js";
import { privateDir, writeAtomic } from "../runtime/tmpdir.js";

// Node keeps the compiled form of the runtime between runs (in a folder only this user can open), so programs start faster
try { if (module.enableCompileCache && !process.env.VELO_NO_CACHE) module.enableCompileCache(privateDir({ fs, path, os }, "velo-compile-cache")); } catch {}

// Modules that only some commands need load on first use, so `velo` starts faster.
const req = module.createRequire(import.meta.url);
const lazyMod = (n) => { let m; return new Proxy({}, { get: (_, k) => (m ??= req("node:" + n))[k] }); };
const crypto = lazyMod("crypto"), child_process = lazyMod("child_process"), readline = lazyMod("readline"), http = lazyMod("http"), worker_threads = lazyMod("worker_threads");
let RT = null; // the VelloScript runtime, loaded by commands that run programs
const loadRuntime = async () => {
  if (!RT) { RT = { ...(await import("../runtime/runtime.js")), ...(await import("../runtime/core.js")) }; }
  return RT;
};
const str = (v) => RT.str(v), repr = (v) => RT.repr(v);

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

function makeRuntime(argv = [], libBase = null) {
  return RT.createRuntime({
    libBase,
    node: { fs, path, os, url, crypto, child_process, http, module, worker_threads },
    readLine: readStdinLine,
    argv,
    lang: currentLang,
    // for parallel workers when this CLI runs as one executable file
    runtimeUrl: new URL("../runtime/runtime.js", import.meta.url).href,
    runtimeSource: async () => (await import("./runtime-source.gen.js")).RUNTIME_SOURCE,
  });
}

let currentLang = "en";
if (process.setSourceMapsEnabled) process.setSourceMapsEnabled(true);
const sourceMaps = new Map();
const relCwd = (f) => (path.relative(process.cwd(), f) || f).split(path.sep).join("/"); // compiled file path -> { src, map, file }

// Compile VelloScript's own libraries into <outDir>/velo-libs, so that parallel workers on this
// computer (velo worker) can import them: a function sent to a cluster may use velloscience, physics and
// the rest, which every computer with VelloScript has.
function compileLibs(specs, outDir, root) {
  const queue = [...specs], done = new Set();
  while (queue.length) {
    const spec = queue.shift();
    if (typeof spec !== "string" || !spec.startsWith("velo-lib:") || done.has(spec)) continue;
    done.add(spec);
    const lib = spec.slice(9);
    if (/[\\]|(^|\/)\.\./.test(lib)) throw new Error(`use: the library ${lib} is not available here`);
    const file = velloFile(path.join(root, lib));
    if (!fs.existsSync(file)) throw new Error(`use: the library ${lib} is not available here`);
    const outFile = path.join(outDir, "velo-libs", lib + ".mjs");
    const res = compile(fs.readFileSync(file, "utf8"), { file: "libs/" + lib, checks: false, srcUrl: url.pathToFileURL(file).href, libPath: lib });
    if (!fs.existsSync(outFile)) {
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      writeAtomic({ fs }, outFile, res.code + "\n");
    }
    for (const d of res.deps) queue.push(d);
  }
}

// ---------- compile a project (entry + local imports) ----------
// The libraries written in VelloScript (libs/ in the repository). Inside the velo executable they are
// not real files, so their sources are written once to a temporary folder.
let libRootCache = null;
// The libraries in libs/ do not change between runs, and compiling the larger ones takes longer than most programs: the
// result is kept in a folder only this user can open. The name holds a hash of the source, of the options and of the
// compiler itself, so another version, or a compiler that is being changed, never reads it.
let compilerMark = null, libCache = null;
function compileLib(src, o) {
  const plain = () => compile(src, o);
  if (process.env.VELO_NO_CACHE) return plain();
  let file;
  try {
    if (compilerMark === null) {
      const h = crypto.createHash("sha256").update(VERSION);
      const dir = url.fileURLToPath(new URL("../compiler/", import.meta.url));
      if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).sort()) if (f.endsWith(".js")) h.update(f).update(fs.readFileSync(path.join(dir, f)));
      compilerMark = h.digest("hex");
      libCache = privateDir({ fs, path, os }, "velo-lib-cache");
    }
    file = path.join(libCache, crypto.createHash("sha256").update(JSON.stringify([compilerMark, o, src])).digest("hex") + ".json");
    const kept = JSON.parse(fs.readFileSync(file, "utf8"));
    if (typeof kept.code === "string" && Array.isArray(kept.deps) && Array.isArray(kept.uses)) return kept;
  } catch { /* not there yet, or no folder for it */ }
  const { code, map, deps, uses } = plain();
  const res = { code, map, deps, uses };
  if (file) try { writeAtomic({ fs }, file, JSON.stringify(res)); } catch { /* the program runs without it */ }
  return res;
}
async function libRoot() {
  if (libRootCache) return libRootCache;
  const here = path.resolve(url.fileURLToPath(new URL("../../libs/", import.meta.url)));
  if (!here.includes("$bunfs") && !here.includes("~BUN") && fs.existsSync(path.join(here, "velloquantum"))) return (libRootCache = here);
  const { LIB_SOURCES } = await import("./runtime-source.gen.js");
  const dir = path.join(privateDir({ fs, path, os }, "velo-libs"), `${VERSION}-${crypto.createHash("sha1").update(JSON.stringify(LIB_SOURCES)).digest("hex").slice(0, 10)}`);
  for (const [p, src] of Object.entries(LIB_SOURCES)) {
    const f = path.join(dir, p);
    if (fs.existsSync(f)) continue;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    writeAtomic({ fs }, f, src);
  }
  return (libRootCache = dir);
}
// use "./tools" means tools.velo, or tools.vello when only that one exists
function velloFile(f) { return !fs.existsSync(f) && /\.velo$/.test(f) && fs.existsSync(f.replace(/\.velo$/, ".vello")) ? f.replace(/\.velo$/, ".vello") : f; }
// The files of a program, each read and parsed once: the compiler uses the parsed file, and the type checker
// looks in it for the classes, enums, types and functions that other files use.
// given: { file: text } for a program that is not in a file (velo < program)
function sourceFiles(given = {}) {
  const files = new Map();
  const get = (file) => {
    if (files.has(file)) return files.get(file);
    const src = Object.hasOwn(given, file) ? given[file] : fs.readFileSync(file, "utf8");
    const f = { file, src, ast: null, record: null };
    files.set(file, f);
    try { f.ast = parse(src, relCwd(file)); } catch { return f; } // compile() shows the error
    f.record = moduleRecord(f.ast, file, (source) => {
      const dep = velloFile(path.resolve(path.dirname(file), /\.vell?o$/.test(source) ? source : source + ".velo"));
      try { return get(dep).record; } catch { return null; }
    });
    return f;
  };
  return get;
}
// a.velo uses b.velo and b.velo uses a.velo: each waits for the other to finish, and the program would end without
// a word. Walks the `use` lines depth first; a file found again while it is still open closes a circle.
// graph: file -> { shown, src, uses: [{ to, line, col }] }. `await use` inside a function is not here: it runs later.
function checkCircles(graph) {
  const state = new Map(); // 1: open (on the path), 2: finished
  for (const start of graph.keys()) {
    if (state.has(start)) continue;
    const path = [{ file: start, i: 0 }];
    state.set(start, 1);
    while (path.length) {
      const top = path[path.length - 1], node = graph.get(top.file), u = node.uses[top.i++];
      if (!u) { state.set(top.file, 2); path.pop(); continue; }
      if (!graph.has(u.to) || state.get(u.to) === 2) continue;
      if (state.get(u.to) === 1) {
        const circle = path.slice(path.findIndex((p) => p.file === u.to)).map((p) => graph.get(p.file).shown);
        const e = new VeloError(circle.length === 1 ? t("selfUse", circle[0]) : t("circularUse", [...circle, circle[0]].join(" -> ")), u.line, u.col, node.shown);
        e.src = node.src;
        throw e;
      }
      state.set(u.to, 1);
      path.push({ file: u.to, i: 0 });
    }
  }
}
function compileProject(entry, outDir, opts = {}) {
  const root = path.dirname(path.resolve(entry));
  const queue = opts.start ? [...opts.start] : [path.resolve(entry)]; // start: only these files (what a line of the interactive editor uses)
  const done = new Set();
  const outputs = [];
  const read = sourceFiles(opts.src !== undefined ? { [path.resolve(entry)]: opts.src } : {});
  const graph = new Map(); // for checkCircles
  const exportsOf = new Map(), typeUses = []; // t.Box checks: the pub names of each file, and the uses to check
  while (queue.length) {
    const item = queue.shift();
    const lib = item.startsWith("velo-lib:") ? item.slice(9) : null;
    let file = lib ? path.join(opts.libRoot, lib) : item;
    const asked = file; // the output keeps the name the program asked for
    const typed = opts.src !== undefined && item === path.resolve(entry);
    if (!lib && !typed) file = velloFile(file);
    if (done.has(file)) continue;
    done.add(file);
    if (!typed && !fs.existsSync(file)) throw new Error(t("noFile", path.relative(process.cwd(), file)));
    const own = lib ? null : read(file);
    const src = lib ? fs.readFileSync(file, "utf8") : own.src;
    const rel = lib ? path.join("velo-libs", lib) : path.relative(root, asked);
    let res;
    try {
      const o = { file: lib ? "libs/" + lib : relCwd(file), checks: opts.checks !== false, srcUrl: url.pathToFileURL(file).href, libPath: lib || undefined };
      res = lib ? compileLib(src, o) : compile(src, { ...o, ...(own && own.ast ? { ast: own.ast, modules: own.record.load } : {}) });
    } catch (e) {
      if (e instanceof VeloError) { e.src = src; }
      throw e;
    }
    // type problems in the program's own files (not in VelloScript's libraries): warnings, or errors with --strict
    if (!lib && res.warnings && res.warnings.length && opts.warn !== false) {
      for (const w of res.warnings) process.stderr.write(formatError(w, src, color, opts.strict ? "error" : t("tcWarning")));
      if (opts.strict) { const e = new VeloError(t("tcFound", res.warnings.length), 0, 0, relCwd(file)); e.src = null; e.summary = true; throw e; }
    }
    if (!lib) {
      exportsOf.set(asked, { names: res.exports || [], shown: path.basename(file) });
      for (const u of res.typeUses || []) typeUses.push({ ...u, from: file, src, target: path.resolve(path.dirname(file), u.dep) });
    }
    const outFile = path.join(outDir, rel + ".mjs");
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, res.code + inlineSourceMap(res.map, url.pathToFileURL(file).href) + "\n");
    sourceMaps.set(outFile, { src, map: res.map, file: relCwd(file) });
    outputs.push(outFile);
    const target = (d) => (d.startsWith("velo-lib:") ? d : path.resolve(path.dirname(file), d));
    for (const d of res.deps) queue.push(target(d));
    const real = (d) => (d.startsWith("velo-lib:") ? path.join(opts.libRoot, d.slice(9)) : velloFile(target(d)));
    graph.set(file, { shown: lib ? "libs/" + lib : relCwd(file), src, uses: res.uses.map((u) => ({ ...u, to: real(u.dep) })) });
  }
  checkCircles(graph);
  // fn f(b: t.Nada) where the file of t has no pub Nada: an error now, not when the program runs
  for (const u of typeUses) {
    const ex = exportsOf.get(u.target);
    if (ex && !ex.names.includes(u.name)) { const e = new VeloError(t("noTypeInFile", u.full, ex.shown), u.line, u.col, relCwd(u.from)); e.src = u.src; throw e; }
  }
  return { entryOut: path.join(outDir, path.relative(root, path.resolve(entry)) + ".mjs"), outputs };
}

let typedProgram = null; // { file, src } of a program that came from the standard input
function reportRuntimeError(e) {
  const msg = e && e.message !== undefined ? e.message : str(e);
  const name = e && e.name && e.name !== "Error" ? e.name.replace("TypeError", "TypeError").replace("RangeError", "IndexError") + ": " : "";
  process.stderr.write(`${red(bold(t("runtimeError")))}: ${bold(name + msg)}\n`);
  const stack = String((e && e.stack) || "");
  for (const line of stack.split("\n")) {
    const m = /((?:file:\/\/)?[^\s()]+\.vell?o):(\d+)/.exec(line);
    if (!m || m[1].startsWith("<")) continue;
    const f = m[1].startsWith("file:") ? url.fileURLToPath(m[1]) : m[1];
    let srcLine = "";
    try { srcLine = (typedProgram && typedProgram.file === f ? typedProgram.src : fs.readFileSync(f, "utf8")).split("\n")[+m[2] - 1] || ""; } catch {}
    process.stderr.write(`  ${dim("-->")} ${relCwd(f)}:${m[2]}\n${dim(m[2].padStart(4) + " |")} ${srcLine}\n`);
    break;
  }
  if (!/\.vell?o:\d+/.test(stack)) {
    for (const line of stack.split("\n")) {
      const m = /((?:file:\/\/)?[^\s()]+\.vell?o\.mjs):(\d+)/.exec(line);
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

// each run compiles into its own folder (in a folder only this user can open), so the same file can run
// many times at once; the folder is removed when the run ends
function cacheDir(entry) {
  // a quick name for the folder (loading node:crypto just for this would slow every start)
  let h = 0x811c9dc5;
  for (const ch of path.resolve(entry)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  const rand = Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0");
  const dir = path.join(privateDir({ fs, path, os }, "velo-cache"), `${h.toString(16).padStart(8, "0")}-${process.pid}-${rand}`);
  process.once("exit", () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} });
  return dir;
}

// does a compiled program (any .js file in its folder) use crypto.pq?
function usesPqDir(dir) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).some((e) => e.isDirectory() ? walk(path.join(d, e.name)) : /\.m?js$/.test(e.name) && /\.pq\b/.test(fs.readFileSync(path.join(d, e.name), "utf8")));
  try { return walk(dir); } catch { return true; }
}
async function runVelo(file, args, opts = {}) {
  const text = opts.src !== undefined ? opts.src : fs.readFileSync(file, "utf8");
  if (usesPage(text)) return runWindow(file, text);
  const out = cacheDir(file);
  fs.rmSync(out, { recursive: true, force: true });
  let entryOut;
  const t0 = opts.time ? performance.now() : 0;
  try {
    ({ entryOut } = compileProject(file, out, { ...opts, libRoot: await libRoot() }));
    if (opts.time) process.stderr.write(dim(`Compiled in ${(performance.now() - t0).toFixed(1)} ms`) + "\n");
  } catch (e) {
    if (e instanceof VeloError) { process.stderr.write(formatError(e, e.src, color)); return 1; }
    process.stderr.write(red(String(e.message || e)) + "\n");
    return 1;
  }
  makeRuntime(args, url.pathToFileURL(out + path.sep).href);
  if (usesPqDir(out)) await RT.pqWait();
  try {
    await import(url.pathToFileURL(entryOut).href);
  } catch (e) {
    reportRuntimeError(e);
    return 1;
  }
  return 0;
}

// Run programs written in other languages with the same command.
// a program file's name without .velo or .vello
function stemOf(file) { return path.basename(file).replace(/\.vell?o$/, ""); }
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
// vellogame opens a window only for a game loop (run_loop); its tests and tools run in the terminal
const usesPage = (src) => /^\s*use\s+(ui|g3d|dom)\b/m.test(src) || (/^\s*use\s+(vellogame|pygame)\b/m.test(src) && /\brun_loop\s*\(/.test(src) && !process.env.VELO_HEADLESS);
function pageHtml(title, src) {
  const safe = src.replace(/<\/script/gi, "<\\/script");
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  return `<!doctype html>
<html lang="${currentLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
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
// the window of `velo run` may show the pictures next to the program, and no other file
const PICTURES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml", ".bmp": "image/bmp" };
function sendPicture(folder, req, res) {
  let name;
  try { name = decodeURIComponent(req.url.split(/[?#]/)[0]); } catch { return false; }
  const type = PICTURES[path.extname(name).toLowerCase()];
  if (!type) return false;
  try {
    const f = fs.realpathSync(path.join(folder, name));
    if (!f.startsWith(folder + path.sep) || path.relative(folder, f).split(path.sep).some((p) => p.startsWith("."))) throw new Error();
    const data = fs.readFileSync(f);
    res.writeHead(200, { "content-type": type, "x-content-type-options": "nosniff", "cache-control": "no-store" });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
  return true;
}
async function runWindow(file, src) {
  try { compile(src, { file: relCwd(file), target: "web" }); }
  catch (e) { if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; } throw e; }
  const { VELO_JS, LIB_SOURCES, RUNTIME_PQ } = await import("./runtime-source.gen.js");
  const html = pageHtml(stemOf(file), src);
  const folder = fs.realpathSync(path.dirname(path.resolve(file)));
  const server = http.createServer((req, res) => {
    if (sendPicture(folder, req, res)) return;
    if (req.url.startsWith("/velo.js")) { res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }); res.end(VELO_JS); return; }
    if (req.url.startsWith("/velo-pq.mjs")) { res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }); res.end(RUNTIME_PQ); return; }
    if (req.url.startsWith("/velo-libs.json")) { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(LIB_SOURCES)); return; }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  });
  await new Promise((r) => server.listen(+(process.env.VELO_PORT || 0), "127.0.0.1", r));
  const addr = `http://127.0.0.1:${server.address().port}/`;
  process.stdout.write(cyan(`VelloScript window: ${addr}`) + dim("   (Ctrl+C to stop)") + "\n");
  openWindow(addr);
  await new Promise(() => {});
  return 0;
}

// ---------- build --web --precompile: a page with no compiler and no eval, for a strict Content-Security-Policy ----------
async function buildPrecompiled(file, outDir, flags) {
  let res;
  try { res = compileProject(file, outDir, { checks: !flags.release, strict: !!flags.strict, libRoot: await libRoot() }); }
  catch (e) { if (e instanceof VeloError) { process.stderr.write(formatError(e, e.src, color)); return 1; } throw e; }
  const { RUNTIME_WEB, RUNTIME_PQ } = await import("./runtime-source.gen.js");
  fs.writeFileSync(path.join(outDir, "velo-runtime.mjs"), RUNTIME_WEB);
  // crypto.pq (about 125 KB) only when the program or its libraries use it
  const usesPq = res.outputs.some((o) => /\.pq\b/.test(fs.readFileSync(o, "utf8")));
  const pqPath = path.join(outDir, "velo-pq.mjs");
  if (usesPq) fs.writeFileSync(pqPath, RUNTIME_PQ); else if (fs.existsSync(pqPath)) fs.rmSync(pqPath);
  const entryRel = "./" + path.relative(outDir, res.entryOut).split(path.sep).join("/");
  const title = stemOf(file);
  fs.writeFileSync(path.join(outDir, "app.js"), `// Built by VelloScript ${VERSION} with --precompile: the program is already JavaScript, so the page needs no compiler.
import { createRuntime${usesPq ? ", installPq" : ""} } from "./velo-runtime.mjs";${usesPq ? '\nimport { createPq } from "./velo-pq.mjs";\ninstallPq(createPq);' : ""}
const output = () => document.getElementById("velo-output");
function showError(text) {
  let box = document.getElementById("velo-error");
  if (!box) { box = document.createElement("pre"); box.id = "velo-error"; box.setAttribute("role", "alert"); document.body.appendChild(box); }
  box.textContent += text;
}
const lang = (document.documentElement.lang || navigator.language || "en").slice(0, 2);
createRuntime({
  node: null,
  lang: ["en", "pt", "es"].includes(lang) ? lang : "en",
  libBase: new URL("./", import.meta.url).href,
  out: (s) => { const o = output(); if (o) o.textContent += s; else console.log(s.replace(/\\n$/, "")); },
  err: (s) => showError(s),
  readLine: (p) => window.prompt(p || "") ?? "",
});
try { await import(${JSON.stringify(entryRel)}); }
catch (e) { showError("Runtime error: " + (e && e.message !== undefined ? e.message : String(e)) + "\\n"); console.error(e); }
`);
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  // fonts.googleapis.com and fonts.gstatic.com are only for the ui icon font; connect-src stays open for http.get
  const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'";
  fs.writeFileSync(path.join(outDir, "index.html"), `<!doctype html>
<html lang="${currentLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${esc(title)}</title>
<link rel="stylesheet" href="velo-page.css">
<script type="module" src="app.js"></script>
</head>
<body>
<pre id="velo-output"></pre>
</body>
</html>
`);
  fs.writeFileSync(path.join(outDir, "velo-page.css"), "html,body{margin:0;min-height:100%;background:#0f1218;color:#eef1f7;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}#velo-output{margin:0;padding:12px 20px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#9aa3b5;white-space:pre-wrap}#velo-output:empty{display:none}#velo-error{position:fixed;left:12px;right:12px;bottom:12px;max-height:40vh;overflow:auto;margin:0;padding:14px 16px;background:#2a1215;color:#ffb4b4;border:1px solid #e5484d;border-radius:12px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;z-index:99999;white-space:pre-wrap}\n");
  process.stdout.write(green(t("compiled", res.outputs.length, relCwd(outDir) || ".")) + dim("  (precompiled page: serve the folder with any web server, e.g. npx serve " + (relCwd(outDir) || ".") + ")") + "\n");
  return 0;
}

// ---------- build ----------
async function build(file, flags) {
  const outDir = path.resolve(flags.o || flags.out || "dist");
  fs.mkdirSync(outDir, { recursive: true });
  if (flags.precompile) return buildPrecompiled(file, outDir, flags);
  if (flags.web || usesPage(fs.readFileSync(file, "utf8"))) {
    const src = fs.readFileSync(file, "utf8");
    try { compile(src, { file: relCwd(file), target: "web" }); }
    catch (e) { if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; } throw e; }
    const { VELO_JS } = await import("./runtime-source.gen.js");
    fs.writeFileSync(path.join(outDir, "index.html"), pageHtml(stemOf(file), src));
    fs.writeFileSync(path.join(outDir, "velo.js"), VELO_JS);
    fs.writeFileSync(path.join(outDir, "velo-libs.json"), JSON.stringify((await import("./runtime-source.gen.js")).LIB_SOURCES));
    // the same libraries for a page opened with two clicks, which cannot read the .json
    fs.writeFileSync(path.join(outDir, "velo-libs.js"), "globalThis.VELO_LIBS = " + JSON.stringify((await import("./runtime-source.gen.js")).LIB_SOURCES) + ";\n");
    fs.writeFileSync(path.join(outDir, "velo-pq.mjs"), (await import("./runtime-source.gen.js")).RUNTIME_PQ);
    process.stdout.write(green(t("compiled", 1, relCwd(outDir) || ".")) + dim("  (open index.html in a browser)") + "\n");
    return 0;
  }
  let res;
  const t0 = performance.now();
  try {
    res = compileProject(file, outDir, { checks: !flags.release, strict: !!flags.strict, libRoot: await libRoot() });
    if (flags.time) process.stdout.write(dim(`Compiled in ${(performance.now() - t0).toFixed(1)} ms`) + "\n");
  } catch (e) {
    if (e instanceof VeloError) { process.stderr.write(formatError(e, e.src, color)); return 1; }
    throw e;
  }
  const { RUNTIME_SOURCE } = await import("./runtime-source.gen.js").catch(() => ({ RUNTIME_SOURCE: null }));
  if (!RUNTIME_SOURCE) { process.stderr.write("runtime bundle missing: run `npm run bundle`\n"); return 1; }
  fs.writeFileSync(path.join(outDir, "velo-runtime.mjs"), RUNTIME_SOURCE);
  if (flags.exe) fs.writeFileSync(path.join(outDir, "velo-runtime.txt"), RUNTIME_SOURCE); // a copy for parallel workers inside the executable
  const stem = stemOf(file);
  const launcher = path.join(outDir, stem + ".mjs");
  const entryRel = "./" + path.relative(outDir, res.entryOut).split(path.sep).join("/");
  // For --exe, JavaScript packages from `use js` are imported here so Bun puts them inside the executable.
  const jsSpecs = flags.exe ? [...new Set(res.outputs.flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/__v\.importJs\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => JSON.parse(`"${m[1]}"`))))].filter((sp) => !/^(\.|\/|https?:)/.test(sp)) : [];
  const jsImports = jsSpecs.map((sp, i) => `import * as __js${i} from ${JSON.stringify(sp)};`).join("\n");
  // For --exe, every compiled VelloScript file is listed with a literal import, so Bun puts it inside the executable
  const bundled = flags.exe ? `, bundled: {\n${res.outputs.filter((f) => f !== res.entryOut).map((f) => { const r = path.relative(outDir, f).split(path.sep).join("/"); return `  ${JSON.stringify(r)}: () => import(${JSON.stringify("./" + r)}),`; }).join("\n")}\n}` : "";
  // the same files as text: a parallel worker runs outside the executable, so it loads their source
  const srcFiles = flags.exe ? res.outputs.filter((f) => f !== res.entryOut).map((f) => path.relative(outDir, f).split(path.sep).join("/")) : [];
  for (const r of srcFiles) fs.writeFileSync(path.join(outDir, r + ".txt"), fs.readFileSync(path.join(outDir, r)));
  const srcImports = srcFiles.map((r, i) => `import __src${i} from ${JSON.stringify("./" + r + ".txt")} with { type: "text" };`).join("\n");
  const bundledSrc = srcFiles.length ? `, bundledSrc: { ${srcFiles.map((r, i) => `${JSON.stringify(r)}: __src${i}`).join(", ")} }` : "";
  const jsMap = jsSpecs.length ? `, jsModules: { ${jsSpecs.map((sp, i) => `${JSON.stringify(sp)}: __js${i}`).join(", ")} }` : "";
  fs.writeFileSync(launcher, `#!/usr/bin/env node
// Built by VelloScript ${VERSION}. Run with: node ${stem}.mjs
import fs from "node:fs"; import module from "node:module";
import { createRuntime, pqWait } from "./velo-runtime.mjs";
${flags.exe ? `import runtimeSource from "./velo-runtime.txt" with { type: "text" };\n` : ""}${srcImports}${srcImports ? "\n" : ""}${jsImports}
// Node.js modules load only when the program uses them, so programs start faster.
const req = module.createRequire(import.meta.url), node = { fs, module };
for (const m of ["path", "os", "url", "crypto", "child_process", "http", "worker_threads"]) Object.defineProperty(node, m, { get: () => req("node:" + m), enumerable: true });
function readLine() { const b = Buffer.alloc(1), o = []; for (;;) { let n = 0; try { n = fs.readSync(0, b, 0, 1, null); } catch (e) { if (e.code === "EAGAIN") continue; break; } if (!n || b[0] === 10) break; o.push(b[0]); } return Buffer.from(o).toString("utf8").replace(/\\r$/, ""); }
createRuntime({ node, readLine, argv: process.argv.slice(2), libBase: new URL("./", import.meta.url).href, runtimeUrl: new URL("./velo-runtime.mjs", import.meta.url).href${flags.exe ? ", runtimeSource" : ""}${jsMap}${bundled}${bundledSrc} });
${res.outputs.some((o) => /\.pq\b/.test(fs.readFileSync(o, "utf8"))) ? "await pqWait();\n" : ""}await import(${JSON.stringify(entryRel)});
`);
  process.stdout.write(green(t("compiled", res.outputs.length, path.relative(process.cwd(), outDir) || ".")) + "\n");
  if (flags.exe) {
    const exeOut = path.join(outDir, stem + (flags.target && flags.target.includes("windows") || (!flags.target && process.platform === "win32") ? ".exe" : ""));
    // names are kept (no --minify-identifiers): parallel sends function source to workers
    const bunArgs = ["build", launcher, "--compile", "--minify-syntax", "--minify-whitespace", "--outfile", exeOut];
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

// ---------- worker: lend this computer's cores to parallel.cluster ----------
// Anyone with the token can run code on this computer, so the token is required and checked on every request.
async function workerServer(flags) {
  await loadRuntime();
  makeRuntime([]);
  const { parallel } = RT.STD;
  // only this computer unless --host says otherwise (for example --host 0.0.0.0 for every network card)
  const port = Number(flags.port || 7070), host = flags.host || "127.0.0.1";
  const tls = flags.cert || flags.key;
  if (tls && !(flags.cert && flags.key)) { process.stderr.write(red("Use --cert and --key together (PEM files)") + "\n"); return 1; }
  const local = ["127.0.0.1", "localhost", "::1"].includes(host);
  const token = typeof flags.token === "string" && flags.token.length ? flags.token : crypto.randomBytes(18).toString("base64url");
  if (token.length < 12) { process.stderr.write(red("The token must have at least 12 characters") + "\n"); return 1; }
  const pool = parallel.pool(Number(flags.workers) || parallel.cpus());
  // where this computer keeps the libraries it compiles for the jobs it is sent
  const libsOut = path.join(privateDir({ fs, path, os }, "velo-worker"), VERSION);
  fs.mkdirSync(libsOut, { recursive: true });
  RT.R.libBase = url.pathToFileURL(libsOut + path.sep).href;
  const libsRoot = await libRoot();
  const expected = Buffer.from("Bearer " + token);
  const allowed = (req) => { const got = Buffer.from(req.headers.authorization || ""); return got.length === expected.length && crypto.timingSafeEqual(got, expected); };
  // after 10 wrong tokens in a minute, an address waits a minute: guessing the token takes forever
  // wrong tokens per address, forgotten after a minute (and the map never grows past 10000 addresses)
  const fails = new Map();
  const sweep = setInterval(() => { const now = Date.now(); for (const [ip, f] of fails) if (now - f.t >= 60000) fails.delete(ip); }, 60000);
  if (sweep.unref) sweep.unref();
  const blocked = (ip) => { const f = fails.get(ip); return f && f.n >= 10 && Date.now() - f.t < 60000; };
  const failed = (ip) => { const f = fails.get(ip); if (!f || Date.now() - f.t >= 60000) { if (fails.size >= 10000) fails.delete(fails.keys().next().value); fails.set(ip, { n: 1, t: Date.now() }); } else f.n++; };
  const send = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
  const onRequest = (req, res) => {
    const ip = req.socket.remoteAddress || "?";
    if (blocked(ip)) return send(res, 429, { ok: false, error: "too many wrong tokens; wait a minute" });
    if (!allowed(req)) { failed(ip); return send(res, 401, { ok: false, error: "wrong or missing token" }); }
    fails.delete(ip);
    if (req.method === "GET" && req.url === "/info") return send(res, 200, { ok: true, velo: VERSION, cpus: pool.size, hostname: os.hostname() });
    if (req.method !== "POST" || req.url !== "/run") return send(res, 404, { ok: false, error: "not found" });
    const chunks = []; let size = 0;
    req.on("data", (c) => { size += c.length; if (size > 256 * 1024 * 1024) req.destroy(); else chunks.push(c); });
    req.on("end", async () => {
      try {
        const m = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (typeof m.src !== "string") throw new Error("missing function");
        // the job may use VelloScript's own libraries: compile the ones it names before it runs
        if (Array.isArray(m.mods) && m.mods.length) {
          compileLibs(m.mods.map((x) => x && x.spec), libsOut, libsRoot);
          for (const x of m.mods) if (x) x.base = null;
          RT.STD.parallel.__mods(m.mods);
        }
        RT.STD.parallel.__rng(m.rng);
        const value = m.kind === "map" ? await pool.map(m.src, m.items || []) : await pool.ranges(m.start, m.end, m.src, ...(m.args || []));
        if (Array.isArray(m.mods) && m.mods.length) RT.STD.parallel.__mods(null);
        send(res, 200, { ok: true, value });
      } catch (e) { send(res, 200, { ok: false, error: e && e.message, name: e && e.name }); }
    });
  };
  const server = tls
    ? (await import("node:https")).createServer({ cert: fs.readFileSync(flags.cert), key: fs.readFileSync(flags.key) }, onRequest)
    : http.createServer(onRequest);
  await new Promise((ok, fail) => { server.once("error", fail); server.listen(port, host, ok); });
  const scheme = tls ? "https" : "http";
  process.stdout.write(green(`VelloScript worker ready on ${scheme}://${host}:${port} with ${pool.size} CPU cores`) + "\n");
  process.stdout.write(`Token: ${token}\n`);
  process.stdout.write(dim(`On the main computer: parallel.cluster(["${scheme}://${local ? host : "THIS-COMPUTER-IP"}:${port}"], token: "${token}")`) + "\n");
  if (local) process.stdout.write(dim("Only this computer can connect. To lend the cores to other computers: --host 0.0.0.0 (and --cert/--key for HTTPS).") + "\n");
  else if (!tls) process.stdout.write(yellow("Warning: without --cert and --key the token travels unencrypted, so anyone on this network can read it and run programs here. Use HTTPS, a VPN or an SSH tunnel.") + "\n");
  process.stdout.write(dim("Anyone with this token can run programs here. Ctrl+C stops.") + "\n");
  await new Promise(() => {});
}

// ---------- bench: compile time and run time, VelloScript next to other languages ----------
function findTool(names) {
  for (const n of names.filter(Boolean)) {
    const r = child_process.spawnSync(n, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return n;
  }
  return null;
}
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
function timeSpawn(cmd, args, opts = {}) {
  const t0 = performance.now();
  const r = child_process.spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26, ...opts });
  const ms = performance.now() - t0;
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.error ? r.error.message : (r.stderr || r.stdout)}`);
  return { ms, out: r.stdout };
}
async function bench(files, flags) {
  const runs = Math.max(1, parseInt(flags.runs, 10) || 5);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-bench-"));
  const self = typeof Bun !== "undefined" && !/\/bun(\.exe)?$/i.test(process.execPath)
    ? { cmd: process.execPath, pre: [], env: { ...process.env, BUN_BE_BUN: "1" } } // the velo executable runs JavaScript as Bun
    : { cmd: process.execPath, pre: [], env: process.env };
  const rows = [];
  let veloInner = null;
  const say = (m) => process.stderr.write(dim(m) + "\n");
  for (const file of files) {
    if (!fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; }
    const ext = path.extname(file).toLowerCase();
    const name = path.basename(file);
    let lang, compileMs = [], run;
    try {
      if (ext === ".velo" || ext === ".vello") {
        lang = "VelloScript";
        say(`${name}: compiling ${runs}x`);
        const out = path.join(tmp, "velo");
        // the same `velo build` command a person types, as a whole process like the other compilers
        const veloCmd = typeof Bun !== "undefined" && !/\/bun(\.exe)?$/i.test(process.execPath) ? [process.execPath] : [process.execPath, url.fileURLToPath(import.meta.url)];
        for (let i = 0; i < runs; i++) {
          fs.rmSync(out, { recursive: true, force: true });
          compileMs.push(timeSpawn(veloCmd[0], [...veloCmd.slice(1), "build", file, "-o", out, ...(flags.debug ? [] : ["--release"])]).ms);
        }
        const inner = [];
        for (let i = 0; i < runs; i++) {
          const dir = path.join(tmp, "inner");
          fs.rmSync(dir, { recursive: true, force: true });
          const t0 = performance.now();
          compileProject(file, dir, { checks: !flags.debug, warn: false, libRoot: await libRoot() });
          inner.push(performance.now() - t0);
        }
        veloInner = median(inner);
        const launcher = path.join(out, name.replace(/\.vell?o$/, "") + ".mjs");
        run = () => timeSpawn(self.cmd, [...self.pre, launcher], { env: self.env });
      } else if ([".js", ".mjs", ".cjs"].includes(ext)) {
        lang = "JavaScript";
        const node = findTool(["node"]);
        if (node) {
          say(`${name}: checking syntax ${runs}x (JavaScript engines compile while the program runs)`);
          for (let i = 0; i < runs; i++) compileMs.push(timeSpawn(node, ["--check", file]).ms);
          run = () => timeSpawn(node, [file]);
        } else run = () => timeSpawn(self.cmd, [...self.pre, file], { env: self.env });
      } else if (ext === ".py") {
        lang = "Python";
        const py = findTool([process.env.VELO_PYTHON, "python3", "python", "py"]);
        if (!py) { process.stderr.write(red(t("needTool", "python3")) + "\n"); continue; }
        say(`${name}: compiling to bytecode ${runs}x`);
        const pyc = path.join(tmp, "bench.pyc");
        const code = `import py_compile,sys; py_compile.compile(sys.argv[1], cfile=sys.argv[2], doraise=True)`;
        for (let i = 0; i < runs; i++) compileMs.push(timeSpawn(py, ["-c", code, file, pyc]).ms);
        run = () => timeSpawn(py, [file]);
      } else if ([".cpp", ".cc", ".cxx", ".c++", ".c"].includes(ext)) {
        lang = ext === ".c" ? "C" : "C++";
        const cxx = findTool(ext === ".c" ? [process.env.CC, "gcc", "clang", "cc"] : [process.env.CXX, "g++", "clang++", "c++"]);
        if (!cxx) { process.stderr.write(red(t("needTool", ext === ".c" ? "gcc" : "g++")) + "\n"); continue; }
        const exe = path.join(tmp, "bench" + (process.platform === "win32" ? ".exe" : ""));
        say(`${name}: compiling with ${cxx} -O2 ${runs}x`);
        const std = ext === ".c" ? [] : ["-std=c++17"];
        for (let i = 0; i < runs; i++) compileMs.push(timeSpawn(cxx, [...std, "-O2", file, "-o", exe]).ms);
        run = () => timeSpawn(exe, []);
      } else { process.stderr.write(red(`Unknown file type: ${name}`) + "\n"); return 1; }
      say(`${name}: running ${runs}x`);
      const runMs = [];
      let out = "";
      for (let i = 0; i < runs; i++) { const r = run(); runMs.push(r.ms); out = r.out; }
      rows.push({ lang, name, compile: compileMs.length ? median(compileMs) : null, run: median(runMs), out: out.replace(/\r/g, "").trim().split("\n")[0] || "" });
    } catch (e) {
      process.stderr.write(red(`${name}: ${e.message}`) + "\n");
      return 1;
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const fast = Math.min(...rows.map((r) => r.run));
  const ms = (v) => (v === null ? "-" : v.toFixed(1) + " ms");
  const head = ["Language", "File", "Compile", "Run", "vs fastest"];
  const body = rows.map((r) => [r.lang, r.name, ms(r.compile), ms(r.run), (r.run / fast).toFixed(2) + "x"]);
  const w = head.map((h, i) => Math.max(h.length, ...body.map((b) => b[i].length)));
  const line = (cells) => cells.map((c, i) => (i >= 2 ? c.padStart(w[i]) : c.padEnd(w[i]))).join("   ");
  process.stdout.write("\n" + bold(line(head)) + "\n" + w.map((n) => "-".repeat(n)).join("   ") + "\n");
  for (const b of body) process.stdout.write(line(b) + "\n");
  process.stdout.write(dim(`\n${runs === 1 ? "One run" : `Median of ${runs} runs`}. Compile and run times are whole processes, start-up included.`) + "\n");
  if (veloInner !== null) process.stdout.write(dim(`The VelloScript compiler itself took ${veloInner.toFixed(1)} ms; the rest of its compile time is start-up.`) + "\n");
  if (rows.some((r) => r.lang === "JavaScript")) process.stdout.write(dim("JavaScript has no separate compile step: its column is a syntax check, and the engine compiles while it runs.") + "\n");
  const outs = new Set(rows.map((r) => r.out));
  if (outs.size > 1) process.stdout.write(yellow("The programs printed different first lines, so they may not do the same work.\n"));
  return 0;
}

// ---------- the interactive editor ----------
async function interactive() {
  await loadRuntime();
  makeRuntime([]);
  const { repl } = await import("./repl.js");
  if (inExecutable()) (await import("./update.js")).removeOld();
  // the files and libraries that the lines bring in with `use` are compiled here
  const cwd = process.cwd(), out = cacheDir(path.join(cwd, "repl"));
  fs.mkdirSync(out, { recursive: true });
  RT.R.libBase = url.pathToFileURL(out + path.sep).href;
  const loaded = new Set();
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const run = async (src, known) => {
    const res = compile(src, { file: "<repl>", repl: true, predeclared: known, target: "web", typecheck: false });
    const start = res.deps.map((d) => (d.startsWith("velo-lib:") ? d : path.resolve(cwd, d))).filter((d) => !loaded.has(d));
    if (start.length) { compileProject(path.join(cwd, "repl"), out, { start, warn: false, libRoot: await libRoot() }); for (const d of start) loaded.add(d); }
    if (/\.pq\b/.test(src)) await RT.pqWait();
    const value = await new AsyncFunction(res.code)();
    Object.assign(known, res.declared);
    return value;
  };
  const showError = (e, src) => { if (e instanceof VeloError) process.stderr.write(formatError(e, e.src || src, color)); else reportRuntimeError(e); };
  return repl({ run, showError, setReadLine: (f, before) => { RT.R.readLine = f; RT.R.beforeRead = before; }, repr, version: VERSION, color: { cyan, dim } });
}
// velo < program.velo, or another program | velo: run what comes in, as python does
async function runInput() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  const src = Buffer.concat(chunks).toString("utf8");
  if (!src.trim()) return 0;
  await loadRuntime();
  const file = path.resolve("stdin.velo");
  typedProgram = { file, src };
  return runVelo(file, [], { src });
}

// ---------- new project ----------
function newProject(name) {
  if (!name) name = "hello-velo";
  fs.mkdirSync(name, { recursive: true });
  fs.writeFileSync(path.join(name, "main.velo"), `# ${name} - your first VelloScript program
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
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/_test\.vell?o$/.test(e.name)) files.push(p); } };
  if (fs.statSync(dir).isFile()) files.push(dir); else walk(dir);
  let pass = 0, fail = 0;
  for (const f of files) {
    process.stdout.write(bold(f) + "\n");
    // this file when VelloScript runs from source or npm (where the velo command is a link without .js); nothing inside an executable
    const me = url.fileURLToPath(import.meta.url);
    const self = /\.m?js$/.test(process.argv[1] || "") ? [process.argv[1]] : fs.existsSync(me) ? [me] : [];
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
    en: ["run <file> [args]   Compile and run a VelloScript program (also runs .js, .py, .cpp files)", "build <file> [-o dist] [--exe] [--web] [--target bun-linux-x64] [--release]", "                    Compile; --exe makes a native executable, --web a web page", "check <file>        Find errors and type problems without running", "--strict            With run or build: stop on type problems instead of warning", "emit <file>         Show the generated JavaScript", "convert <file.js|folder> [-o out]  Turn JavaScript into VelloScript, with a list of the lines to look at", "(nothing)           Open the interactive editor; exit or Ctrl+D leaves (same as velo repl)", "new <name>          Create a new project", "test [dir]          Run *_test.velo files", "bench <files...>    Compare compile and run time (.velo .js .py .cpp); try: velo bench --example", "mobile <command>    Android and iPhone apps from a web page: new, add, sync, build... (velo mobile --help)", "worker [--port 7070] [--host ADDRESS] [--token T] [--workers N]", "                    Lend this computer's CPU cores to parallel.cluster on another computer", "                    (only this computer by default; --host 0.0.0.0 opens it to the network, use --cert/--key)", "--time              Show how long compiling took (run, build)", "update              Get the newest version (upgrade does the same; --check only looks)", "version             Show the version", "--help              Show this list", "--lang en|pt|es     Language of messages (or set VELO_LANG)"],
    pt: ["run <arquivo> [args]  Compila e roda um programa VelloScript (também roda .js, .py, .cpp)", "build <arquivo> [-o dist] [--exe] [--target bun-linux-x64] [--release]", "                      Compila para JavaScript; --exe gera um executável nativo (precisa do Bun)", "check <arquivo>       Procura erros e problemas de tipo sem rodar", "--strict              Com run ou build: para nos problemas de tipo em vez de avisar", "emit <arquivo>        Mostra o JavaScript gerado", "convert <arquivo.js|pasta> [-o saída]  Transforma JavaScript em VelloScript, com a lista das linhas para conferir", "(nada)                Abre o editor interativo; exit ou Ctrl+D sai (igual a velo repl)", "new <nome>            Cria um projeto novo", "test [pasta]          Roda arquivos *_test.velo", "bench <arquivos...>   Compara tempo de compilação e execução (.velo .js .py .cpp); teste: velo bench --example", "mobile <comando>      Apps de Android e iPhone a partir de uma página: new, add, sync, build... (velo mobile --help)", "worker [--port 7070] [--host ENDEREÇO] [--token T] [--workers N]", "                      Empresta os núcleos deste computador para parallel.cluster em outro", "                      (por padrão só este computador; --host 0.0.0.0 abre para a rede, use --cert/--key)", "--time                Mostra quanto tempo a compilação levou (run, build)", "update                Baixa a versão mais nova (upgrade faz o mesmo; --check só olha)", "version               Mostra a versão", "--help                Mostra esta lista", "--lang en|pt|es       Idioma das mensagens (ou VELO_LANG)"],
    es: ["run <archivo> [args]  Compila y ejecuta un programa VelloScript (también .js, .py, .cpp)", "build <archivo> [-o dist] [--exe] [--target bun-linux-x64] [--release]", "                      Compila a JavaScript; --exe crea un ejecutable nativo (necesita Bun)", "check <archivo>       Busca errores y problemas de tipo sin ejecutar", "--strict              Con run o build: se detiene en problemas de tipo en vez de avisar", "emit <archivo>        Muestra el JavaScript generado", "convert <archivo.js|carpeta> [-o salida]  Convierte JavaScript en VelloScript, con la lista de las líneas por revisar", "(nada)                Abre el editor interactivo; exit o Ctrl+D sale (igual que velo repl)", "new <nombre>          Crea un proyecto nuevo", "test [carpeta]        Ejecuta archivos *_test.velo", "bench <archivos...>   Compara tiempo de compilación y ejecución (.velo .js .py .cpp); prueba: velo bench --example", "mobile <comando>      Apps de Android e iPhone a partir de una página: new, add, sync, build... (velo mobile --help)", "worker [--port 7070] [--host DIRECCIÓN] [--token T] [--workers N]", "                      Presta los núcleos de esta computadora a parallel.cluster en otra", "                      (por defecto solo esta computadora; --host 0.0.0.0 la abre a la red, use --cert/--key)", "--time                Muestra cuánto tardó la compilación (run, build)", "update                Trae la versión más nueva (upgrade hace lo mismo; --check solo mira)", "version               Muestra la versión", "--help                Muestra esta lista", "--lang en|pt|es       Idioma de los mensajes (o VELO_LANG)"],
  }[currentLang];
  process.stdout.write(`${bold("VelloScript " + VERSION)}\n\n${t("usage")}: velo <command>   ${dim(t("usageVello"))}\n\n${lines.map((l) => "  " + l).join("\n")}\n`);
}

function parseFlags(argv) {
  const flags = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") { rest.push(...argv.slice(i + 1)); break; }
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      if (v !== undefined) flags[k] = v;
      else if (["lang", "target", "out", "runs", "port", "host", "token", "workers", "cert", "key"].includes(k)) flags[k] = argv[++i];
      else flags[k] = true;
    } else if (a === "-o") flags.o = argv[++i];
    else rest.push(a);
  }
  return { flags, rest };
}

process.stdout.on?.("error", (e) => { if (e.code === "EPIPE") process.exit(0); });

// velo check: the file and the local files it uses
function check(entry, flags) {
  const read = sourceFiles(), first = path.resolve(entry);
  const queue = [first], seen = new Set(queue);
  let problems = 0, stopped = false;
  for (const file of queue) {
    const { src, ast, record } = read(file);
    const shown = file === first ? entry : relCwd(file);
    let res;
    try { res = compile(src, { file: shown, checks: !flags.release, ...(ast ? { ast, modules: record.load } : {}) }); }
    catch (e) {
      if (!(e instanceof VeloError)) throw e;
      process.stderr.write(formatError(e, src, color));
      stopped = true;
      continue;
    }
    const found = res.warnings;
    // fn f(b: t.Nada): look in the other file for its pub names, as run and build do
    for (const u of res.typeUses || []) {
      const dep = velloFile(path.resolve(path.dirname(file), u.dep));
      let names;
      try { const d = read(dep); names = compile(d.src, { file: dep, typecheck: false }).exports || []; } catch { continue; }
      if (!names.includes(u.name)) found.push(new VeloError(t("noTypeInFile", u.full, path.basename(dep)), u.line, u.col, shown));
    }
    for (const w of found) process.stderr.write(formatError(w, src, color));
    problems += found.length;
    for (const d of res.deps) {
      if (d.startsWith("velo-lib:")) continue;
      const dep = velloFile(path.resolve(path.dirname(file), d));
      if (!seen.has(dep) && fs.existsSync(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  if (problems) process.stderr.write(red(t("tcFound", problems)) + "\n");
  if (problems || stopped) return 1;
  process.stdout.write(green(t("checkOk", entry)) + "\n");
  return 0;
}

// velo convert app.js: app.velo next to it, and what to look at by hand
async function convertFiles(entry, flags) {
  const { convertJs } = await import("../convert/js.js");
  const isDir = fs.statSync(entry).isDirectory(), files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.m?js$/.test(e.name)) files.push(p); } };
  if (isDir) walk(entry); else files.push(entry);
  const out = flags.o || flags.out;
  let failed = 0, looks = 0;
  for (const f of files) {
    const name = f.replace(/\.m?js$/, "") + ".velo";
    const to = !out ? name : isDir ? path.join(out, path.relative(entry, name)) : out;
    if (fs.existsSync(to) && !flags.force) { process.stderr.write(red(t("convertExists", relCwd(to))) + "\n"); failed++; continue; }
    let res;
    try { res = convertJs(fs.readFileSync(f, "utf8"), { file: f }); }
    catch (e) { if (!(e instanceof SyntaxError)) throw e; process.stderr.write(red(`${f}: ${e.message}`) + "\n"); failed++; continue; }
    fs.mkdirSync(path.dirname(path.resolve(to)), { recursive: true });
    fs.writeFileSync(to, res.code);
    process.stdout.write(green(relCwd(to)) + "\n");
    const lines = fs.readFileSync(f, "utf8").split("\n");
    for (const n of res.notes) { looks++; process.stdout.write(`  ${dim(`${relCwd(f)}:${n.line}`)} ${n.text}\n      ${dim(lines[n.line - 1].trim().slice(0, 110))}\n`); }
    try { compile(res.code, { file: relCwd(to), typecheck: false }); }
    catch (e) { if (!(e instanceof VeloError)) throw e; process.stderr.write(formatError(e, res.code, color)); failed++; }
  }
  process.stdout.write(t("convertDone", files.length - failed, looks) + "\n");
  return failed ? 1 : 0;
}

const needFile = (cmd) => { process.stderr.write(red(t("needFile", cmd)) + "\n" + t("seeHelp") + "\n"); return 1; };
// is this the velo executable (with Bun inside), and not Node.js running the npm package?
const inExecutable = () => typeof Bun !== "undefined" && !/[\\/]bun(\.exe)?$/i.test(process.execPath);

export async function main(argv) {
  currentLang = setLang(detectLang());
  // `velo --lang pt run app.velo` works like `velo run --lang pt app.velo`
  // options written before the command move after it: velo --time run app.velo, velo --lang pt check app.velo
  {
    const lead = [];
    while (argv.length && /^--/.test(argv[0]) && !["--help", "--version"].includes(argv[0])) {
      const takesValue = ["--lang", "--target", "--runs", "--out"].includes(argv[0]) && !argv[0].includes("=");
      lead.push(...argv.splice(0, takesValue ? 2 : 1));
    }
    if (lead.length && argv.length) argv = [argv[0], ...lead, ...argv.slice(1)];
    else if (lead.length) {
      // only options: velo --lang pt opens the editor in Portuguese; the others need a command
      const { flags } = parseFlags(lead);
      const other = Object.keys(flags).find((k) => k !== "lang");
      if (LANGS.includes(flags.lang)) currentLang = setLang(flags.lang);
      if (other) { process.stderr.write(red(t("unknownOption", "--" + other)) + "\n" + t("seeHelp") + "\n"); return 1; }
    }
  }
  // only flags before the program file are for VelloScript; the rest go to the program
  const cmd = argv[0];
  const fileIdx = argv.findIndex((a, i) => i > 0 && !a.startsWith("-") && argv[i - 1] !== "--lang" && argv[i - 1] !== "-o" && argv[i - 1] !== "--target");
  const isRun = cmd === "run";
  const own = isRun && fileIdx > 0 ? argv.slice(1, fileIdx + 1) : argv.slice(1);
  const programArgs = isRun && fileIdx > 0 ? argv.slice(fileIdx + 1) : [];
  const { flags, rest } = parseFlags(own);
  if (flags.lang && LANGS.includes(flags.lang)) currentLang = setLang(flags.lang);
  const file = rest[0];
  if (!["version", "--version", "-v", "help", "--help", "-h", undefined, "repl", "build", "check", "emit", "convert", "new", "bench", "update", "upgrade"].includes(cmd)) await loadRuntime();
  switch (cmd) {
    case undefined: return process.stdin.isTTY ? interactive() : runInput();
    case "help": case "--help": case "-h": help(); return 0;
    case "version": case "--version": case "-v": process.stdout.write(`velo ${VERSION}\n`); return 0;
    case "run": {
      if (!file) return needFile(cmd);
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
      return runVelo(file, programArgs, { checks: !flags.release, time: flags.time, strict: !!flags.strict });
    }
    case "build": if (!file) return needFile(cmd); if (!fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; } return build(file, flags);
    case "check": case "emit": {
      if (!file) return needFile(cmd);
      if (!fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; }
      if (cmd === "check") return check(file, flags);
      const src = fs.readFileSync(file, "utf8");
      try {
        process.stdout.write(compile(src, { file, checks: !flags.release, typecheck: false }).code);
        return 0;
      } catch (e) {
        if (e instanceof VeloError) { process.stderr.write(formatError(e, src, color)); return 1; }
        throw e;
      }
    }
    case "convert": {
      if (!file) return needFile(cmd);
      if (!fs.existsSync(file)) { process.stderr.write(red(t("noFile", file)) + "\n"); return 1; }
      return convertFiles(file, flags);
    }
    case "bench": {
      if (flags.example) {
        // write the same program in four languages to a folder, then compare them
        const { BENCH_EXAMPLE } = await import("./runtime-source.gen.js");
        const dir = path.resolve("bench-example");
        fs.mkdirSync(dir, { recursive: true });
        const files = Object.entries(BENCH_EXAMPLE).map(([name, src]) => {
          const f = path.join(dir, name);
          fs.writeFileSync(f, name === "primes.velo" ? src.replace("The folder examples/benchmark has", "This folder has").replace(/examples\/benchmark\//g, "").replace(/examples\/19_benchmark\.velo/g, "primes.velo") : src);
          return f;
        });
        process.stdout.write(dim(`Wrote ${Object.keys(BENCH_EXAMPLE).join(", ")} to ${relCwd(dir)}/`) + "\n");
        return bench(files, flags);
      }
      if (!rest.length) { process.stderr.write("Usage: velo bench program.velo [program.js program.py program.cpp]\n       velo bench --example   (writes a sample program in four languages and compares them)\n"); return 1; }
      return bench(rest, flags);
    }
    case "repl": return interactive();
    case "update": case "upgrade": {
      const { update, packageRoot } = await import("./update.js");
      return update({
        version: VERSION, checkOnly: !!flags.check, inExecutable: inExecutable(), packageDir: packageRoot(import.meta.url),
        say: (m) => process.stdout.write(m + "\n"), fail: (m) => process.stderr.write(red(m) + "\n"),
      });
    }
    case "worker": return workerServer(flags);
    // Android and iPhone apps: the command line of the vellomobile library
    case "mobile": {
      const me = url.fileURLToPath(import.meta.url);
      const self = /\.m?js$/.test(process.argv[1] || "") ? [path.resolve(process.argv[1])] : fs.existsSync(me) ? [me] : [];
      process.env.VELO_SELF = JSON.stringify([process.execPath, ...self]);
      process.env.VELO_VERSION = VERSION;
      return runVelo(path.join(await libRoot(), "vellomobile", "cap.velo"), argv.slice(1), { checks: true });
    }
    case "new": return newProject(file);
    case "test": return runTests(file || ".");
    default:
      // `velo file.velo` works like `velo run file.velo`
      if (fs.existsSync(cmd)) return main(["run", ...argv]);
      process.stderr.write(red(cmd.startsWith("-") ? t("unknownOption", cmd) : t("unknownCommand", cmd)) + "\n" + t("seeHelp") + "\n");
      return 1;
  }
}

const isMain = (() => {
  try { return process.argv[1] && (url.pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url || /vell?o(\.exe)?$/.test(process.argv[1])); } catch { return true; }
})();
if (isMain || typeof Bun !== "undefined") {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code || process.exitCode || 0; });
}
