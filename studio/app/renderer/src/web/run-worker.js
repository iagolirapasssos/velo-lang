// Runs VelloScript programs for the web version of VelloScript Studio, away from the window (so a long loop never freezes the editor).
// The page sends the program's files; output comes back as messages. input() waits for a line typed in the Output
// panel: the worker asks the service worker with a synchronous request, and the service worker answers when the line arrives.
import { compile, formatError, VeloError, setLang, t, VERSION } from "../../../../../src/compiler/index.js";
import { createRuntime } from "../../../../../src/runtime/runtime.js";
import { str } from "../../../../../src/runtime/core.js";

let buf = { out: "", err: "" }, timer = null;
const flush = () => {
  timer = null;
  for (const stream of ["out", "err"]) if (buf[stream]) { postMessage({ t: "data", stream, text: buf[stream] }); buf[stream] = ""; }
};
let lastFailed = false;
const write = (stream, s) => { if (stream === "out" && /\b[1-9]\d* failed\b/.test(s)) lastFailed = true; buf[stream] += s; if (buf[stream].length > 8192) flush(); else if (!timer) timer = setTimeout(flush, 30); };
const out = (s) => write("out", s), err = (s) => write("err", s);

const norm = (p) => { const o = []; for (const s of p.split("/")) { if (!s || s === ".") continue; if (s === "..") o.pop(); else o.push(s); } return "/" + o.join("/"); };
const dirname = (p) => p.slice(0, p.lastIndexOf("/")) || "/";
let job;

self.onmessage = async (e) => {
  const m = e.data;
  if (m.t !== "start") return;
  job = m;
  setLang(m.lang || "en");
  let code = 0;
  try { code = await main(m); }
  catch (x) { err(String(x && x.message || x) + "\n"); code = 1; }
  flush();
  postMessage({ t: "exit", code });
};

function rel(p) { return job.cwd && p.startsWith(job.cwd + "/") ? p.slice(job.cwd.length + 1) : p.split("/").pop(); }

function readLine() {
  flush();
  if (!job.inputUrl) { err("\n(input() needs the service worker of VelloScript Studio: reload the page once, then run again.)\n"); return ""; }
  try {
    const x = new XMLHttpRequest();
    x.open("GET", job.inputUrl + "/" + Date.now() + Math.random().toString(36).slice(2), false);
    x.send();
    if (x.status !== 200) return "";
    return x.getResponseHeader("x-velo-eof") ? "" : x.responseText;
  } catch { return ""; }
}

// ---------- modules: every .velo file becomes a blob module; `use "./x"` loads the blob of x ----------
let urlOf, pathOf, info;
function resetModules() {
  for (const u of urlOf?.values() || []) URL.revokeObjectURL(u);
  urlOf = new Map(); pathOf = new Map(); info = new Map();
}
function moduleUrl(path, checks) {
  if (urlOf.has(path)) return urlOf.get(path);
  const src = job.files[path];
  if (src == null) throw Object.assign(new Error(t("noFile", rel(path))), { plain: true });
  const res = compile(src, { file: rel(path), target: "node", checks });
  const url = URL.createObjectURL(new Blob([res.code], { type: "text/javascript" }));
  urlOf.set(path, url); pathOf.set(url, path); info.set(url, { map: res.map, file: rel(path) });
  return url;
}
function startRuntime(checks) {
  resetModules();
  createRuntime({ out, err, node: null, lang: job.lang || "en", readLine, argv: job.argv || [] });
  const v = globalThis.__velo;
  v.importVelo = async (spec, base) => {
    const from = pathOf.get(base) || job.entry;
    if (!spec.startsWith(".") && !spec.startsWith("/")) throw new Error(`use "${spec}": only files next to your program can be used here`);
    return import(moduleUrl(norm(dirname(from) + "/" + spec), checks));
  };
}

function reportCompile(e) {
  if (e instanceof VeloError) {
    const path = Object.keys(job.files).find((p) => rel(p) === e.file) || job.entry;
    err(formatError(e, job.files[path], false));
    return 1;
  }
  throw e;
}
function reportRuntime(e) {
  const stack = String(e && e.stack || "");
  let where = "";
  for (const m of stack.matchAll(/(blob:[^\s)]+?):(\d+):\d+/g)) {
    const i = info.get(m[1]);
    if (i) { const line = i.map[+m[2] - 1]; if (line) { where = `\n  --> ${i.file}:${line}`; break; } }
  }
  const msg = e instanceof Error ? e.message : str(e);
  const ex = /^exit\((\d+)\)$/.exec(msg);
  if (ex) return +ex[1];
  err(`Runtime error: ${msg}${where}\n`);
  return 1;
}

async function runProgram(path, { checks = true, time = false } = {}) {
  startRuntime(checks);
  let url;
  const t0 = performance.now();
  try { url = moduleUrl(path, checks); }
  catch (e) { return e.plain ? (err(e.message + "\n"), 1) : reportCompile(e); }
  if (time) out(`Compiled in ${(performance.now() - t0).toFixed(1)} ms\n`);
  try { await import(url); }
  catch (e) { return e instanceof VeloError ? reportCompile(e) : e && e.plain ? (err(e.message + "\n"), 1) : reportRuntime(e); }
  // wait for timers the program started (like the terminal does), up to the page's Stop button
  await new Promise((r) => setTimeout(r, 0));
  return 0;
}

const PAGE = (title, src, lang) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${String(title).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}</title>
<style>html,body{margin:0;min-height:100%;background:#0f1218;color:#eef1f7;font-family:system-ui,sans-serif}#velo-output{margin:0;padding:12px 20px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#9aa3b5;white-space:pre-wrap}#velo-output:empty{display:none}</style>
<script src="velo.js"></script>
</head>
<body>
<script type="text/velo">
${src.replace(/<\/script/gi, "<\\/script")}
</script>
</body>
</html>
`;

async function main(m) {
  const [cmd, ...rest] = m.args;
  const flags = {}, pos = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === "-o" || a === "--out") flags.o = rest[++i];
    else if (a.startsWith("--")) flags[a.slice(2)] = true;
    else pos.push(a);
  }
  const file = pos[0];
  switch (cmd) {
    case "run": {
      if (!m.files[file]) { err(t("noFile", rel(file)) + "\n"); return 1; }
      if (!file.endsWith(".velo")) { err("Only VelloScript files run in the browser. JavaScript, Python and C++ files need the desktop app.\n"); return 1; }
      job.entry = file; job.argv = pos.slice(1);
      return runProgram(file, { checks: !flags.release, time: flags.time });
    }
    case "check": case "emit": {
      const src = m.files[file];
      if (src == null) { err(t("noFile", rel(file)) + "\n"); return 1; }
      try {
        const res = compile(src, { file: rel(file) });
        if (cmd === "emit") out(res.code); else out(t("checkOk", rel(file)) + "\n");
        return 0;
      } catch (e) { return reportCompile(e); }
    }
    case "test": {
      const files = Object.keys(m.files).filter((p) => /_test\.velo$/.test(p) && (!file || p === file || p.startsWith(file + "/"))).sort();
      let pass = 0, fail = 0;
      for (const f of files) {
        out(rel(f) + "\n");
        job.entry = f;
        lastFailed = false;
        const code = await runProgram(f);
        if (code === 0 && !lastFailed) pass++; else fail++;
      }
      out("\n" + t("testsPassed", pass, fail) + "\n");
      return fail ? 1 : 0;
    }
    case "build": {
      const src = m.files[file];
      if (src == null) { err(t("noFile", rel(file)) + "\n"); return 1; }
      if (flags.exe) { err("Building an executable needs the desktop app of VelloScript Studio (and Bun). Download it from the VelloScript website.\n"); return 1; }
      try { compile(src, { file: rel(file), target: "web" }); } catch (e) { return reportCompile(e); }
      const outDir = norm((m.cwd || dirname(file)) + "/" + (flags.o || "dist"));
      const veloJs = await (await fetch(m.veloJsUrl)).text();
      const name = rel(file).split("/").pop().replace(/\.velo$/, "");
      postMessage({ t: "files", files: { [outDir + "/index.html"]: PAGE(name, src, m.lang || "en"), [outDir + "/velo.js"]: veloJs } });
      out(t("compiled", 1, rel(outDir)) + "  (open index.html in a browser, or download the folder)\n");
      return 0;
    }
    case "version": out(`velo ${VERSION}\n`); return 0;
    default:
      err(`"velo ${cmd}" needs the desktop app of VelloScript Studio. Download it from the VelloScript website.\n`);
      return 1;
  }
}
