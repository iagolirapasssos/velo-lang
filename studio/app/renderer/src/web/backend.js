// The web version of VelloScript Studio: this file plays the part of Electron's main process.
// It sets window.studio (the same calls the desktop app has) before the workbench starts.
import * as vfs from "./vfs.js";
import { unzipSync, zipSync } from "fflate";

// This file is built as a plain script that runs before the workbench (see scripts/build-web.mjs).
/* global __STUDIO_VERSION__, __VELO_VERSION__ */
const VERSION = typeof __STUDIO_VERSION__ !== "undefined" ? __STUDIO_VERSION__ : "dev";
const VELO_VERSION = typeof __VELO_VERSION__ !== "undefined" ? __VELO_VERSION__ : "?";
const ua = navigator.userAgentData?.platform || navigator.platform || "";
const platform = /mac/i.test(ua) ? "darwin" : /win/i.test(ua) ? "win32" : "linux";
const listeners = new Map();
const emit = (ev, data) => { for (const fn of listeners.get(ev) || []) { try { fn(data); } catch (e) { console.error(e); } } };
// the workbench gives us its quick pick, input box, notifications and translations when it starts
const ui = async () => window.studio._ui;
const i18n = ui;
const err = (message, code) => Object.assign(new Error(message), { code });

// ---------- start: storage, service worker, first visit ----------
let swReady = Promise.resolve(null);
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  swReady = navigator.serviceWorker.register("sw.js", { scope: "./" }).then(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => { navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }); setTimeout(r, 3000); });
    return navigator.serviceWorker.controller;
  }).catch(() => null);
}
const ready = (async () => {
  await vfs.init();
  navigator.storage?.persist?.().catch(() => {});
  if (vfs.isEmpty()) await seed();
})();

const HELLO = `# Hello, VelloScript! Press Ctrl+B (or F5) to run this program.
use math

fn greet(who: str) -> str {
  return "Hello, {who}!"
}

let name = input("What is your name? ")
print(greet(name))
print("The square root of 2 is {math.sqrt(2):.4f}")

let numbers = [3, 1, 4, 1, 5, 9, 2, 6]
print("Sorted: {numbers.sorted()}")
print("Even squares: {[n * n for n in numbers if n % 2 == 0]}")
`;
let firstVisit = false;
async function seed() {
  firstVisit = true;
  const dir = vfs.join(vfs.PROJECTS, "Hello VelloScript");
  await vfs.write(dir + "/main.velo", HELLO);
  await vfs.write(dir + "/main_test.velo", "use test\n\nfn double(x) = x * 2\n\ntest.run(\"double works\", fn() {\n  test.equal(double(4), 8)\n})\ntest.summary()\n");
  try {
    const list = await (await fetch("examples.json")).json();
    for (const ex of list) await vfs.write(vfs.join(vfs.PROJECTS, "Examples", ex.file), ex.code);
  } catch {}
}

// ---------- helpers like app/main/files.js ----------
const DEFAULT_EXCLUDE = [".git", "node_modules", ".DS_Store", "dist", ".velo-cache", "__pycache__", ".svn", ".hg"];
function globToRe(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") { if (glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; } else re += "[^/]*"; }
    else if (c === "?") re += "[^/]";
    else if (c === "{") { const j = glob.indexOf("}", i); if (j < 0) { re += "\\{"; continue; } re += "(?:" + glob.slice(i + 1, j).split(",").map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")).join("|") + ")"; i = j; }
    else re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp("(^|/)" + re + "($|/)", "i");
}
function makeFilter(exclude = []) {
  const names = new Set(DEFAULT_EXCLUDE.filter((n) => !exclude.includes("!" + n)));
  const res = [];
  for (const g of exclude) { if (g.startsWith("!")) continue; if (/[*?{/]/.test(g)) res.push(globToRe(g)); else names.add(g); }
  return (rel, name) => names.has(name) || res.some((r) => r.test(rel));
}
const isBinary = (b) => { const n = Math.min(b.length, 8000); for (let i = 0; i < n; i++) if (b[i] === 0) return true; return false; };
const queryRe = (q) => { let s = q.regex ? q.query : q.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); if (q.wholeWord) s = "\\b" + s + "\\b"; return new RegExp(s, (q.caseSensitive ? "g" : "gi") + "u"); };

let watched = null;
const changed = (...paths) => { if (watched && paths.some((p) => p === watched || p.startsWith(watched + "/"))) emit("fs:changed", { root: watched, paths }); };

// ---------- running programs ----------
const runs = new Map();
let runSeq = 0;
async function snapshot(cwd, entry) {
  const files = {};
  const take = async (p) => { if (!(p in files) && /\.velo$/.test(p)) { try { files[p] = await vfs.readText(p); } catch {} } };
  if (cwd) for (const p of await vfs.walk(cwd, makeFilter([]), 3000)) await take(p);
  if (entry) { await take(entry); for (const p of await vfs.walk(vfs.dirname(entry), makeFilter([]), 500)) await take(p); }
  return files;
}
async function runStart(opts) {
  const id = ++runSeq;
  const t0 = performance.now();
  const done = (code, signal) => { if (!runs.has(id)) return; const r = runs.get(id); runs.delete(id); r.worker?.terminate(); navigator.serviceWorker?.controller?.postMessage({ t: "end", run: String(id) }); setTimeout(() => emit("run:exit", { id, code, signal: signal || null, ms: performance.now() - t0 }), 0); };
  const data = (stream, text) => setTimeout(() => emit("run:data", { id, stream, text }), 0);
  runs.set(id, { done });
  if (opts.raw) {
    data("err", `Running commands ("${[opts.raw.cmd, ...(opts.raw.args || [])].join(" ")}") needs the desktop app of VelloScript Studio. Download it from the VelloScript website.\n`);
    done(127);
    return id;
  }
  const args = opts.args || [];
  if (args[0] === "new") { await newProject(opts.cwd, args[1]); data("out", `Created project ${args[1]}.\n`); done(0); return id; }
  const entry = args.find((a, i) => i > 0 && a.startsWith("/"));
  const files = await snapshot(opts.cwd, args[0] === "test" ? null : entry);
  const controller = await swReady;
  const worker = new Worker("dist/run-worker.js", { type: "module", name: "VelloScript program" });
  runs.get(id).worker = worker;
  worker.onmessage = async (e) => {
    const m = e.data;
    if (m.t === "data") data(m.stream, m.text);
    else if (m.t === "files") { for (const [p, text] of Object.entries(m.files)) await vfs.write(p, text); changed(...Object.keys(m.files)); }
    else if (m.t === "exit") done(m.code);
  };
  worker.onerror = (e) => { data("err", (e.message || "The program stopped.") + "\n"); done(1); };
  worker.postMessage({
    t: "start", args, files, cwd: opts.cwd || (entry && vfs.dirname(entry)), lang: opts.lang || "en",
    inputUrl: controller ? new URL("__input/" + id, location.href).href : null,
    veloJsUrl: new URL("../velo.js", location.href).href,
  });
  return id;
}
async function newProject(parent, name) {
  const dir = vfs.join(parent, name);
  await vfs.write(dir + "/main.velo", `# ${name} - your first VelloScript program\nuse math\n\nfn greet(who: str) -> str {\n  return "Hello, {who}!"\n}\n\nprint(greet("world"))\nprint("The square root of 2 is {math.sqrt(2):.4f}")\n\nlet numbers = [3, 1, 4, 1, 5, 9, 2, 6]\nprint("Sorted: {numbers.sorted()}")\nprint("Even squares: {[n * n for n in numbers if n % 2 == 0]}")\n`);
  await vfs.write(dir + "/main_test.velo", "use test\n\nfn double(x) = x * 2\n\ntest.run(\"double works\", fn() {\n  test.equal(double(4), 8)\n})\ntest.summary()\n");
  await vfs.write(dir + "/velo.json", JSON.stringify({ name, version: "0.1.0", entry: "main.velo" }, null, 2) + "\n");
  changed(dir);
}

// ---------- dialogs ----------
async function pickFolder() {
  const { quickPick, inputBox } = await ui();
  const { t } = await i18n();
  const items = [];
  if (vfs.hasFolderPicker()) items.push({ label: t("Open a Folder on This Computer…"), icon: "computer", data: "computer" });
  items.push({ label: t("New Project in This Browser…"), icon: "create_new_folder", data: "new" });
  for (const p of await vfs.projectNames()) items.push({ label: vfs.basename(p), description: t("in this browser"), icon: "folder", data: p });
  const r = await quickPick(items, { placeholder: t("Open a folder") });
  if (!r) return null;
  if (r.data === "computer") {
    try { return await vfs.mountComputerFolder(await window.showDirectoryPicker({ mode: "readwrite" })); }
    catch (e) { if (e.name !== "AbortError") throw e; return null; }
  }
  if (r.data === "new") {
    const name = await inputBox({ title: t("New Project in This Browser…"), prompt: t("Name of the new folder"), value: "my-app", validate: (v) => (/^[^/\\]+$/.test(v.trim()) ? null : t("Use letters, digits, dots, dashes and _.")) });
    if (!name) return null;
    const p = vfs.join(vfs.PROJECTS, name.trim());
    await vfs.mkdir(p);
    return p;
  }
  return r.data;
}
function pickFiles(accept) {
  if ("showOpenFilePicker" in window) {
    return window.showOpenFilePicker({ multiple: true }).then((hs) => Promise.all(hs.map((h) => vfs.addOpenedFile(h)))).catch((e) => { if (e.name === "AbortError") return []; throw e; });
  }
  return new Promise((resolve) => {
    const input = Object.assign(document.createElement("input"), { type: "file", multiple: true, accept: accept || "" });
    input.onchange = async () => resolve(await Promise.all([...input.files].map((f) => vfs.addOpenedFile(f))));
    input.addEventListener("cancel", () => resolve([]));
    input.click();
  });
}
async function saveAs(defaultPath) {
  const { inputBox } = await ui();
  const { t } = await i18n();
  const start = defaultPath && !defaultPath.startsWith(vfs.USER) ? defaultPath : vfs.join(vfs.PROJECTS, defaultPath ? vfs.basename(defaultPath) : "untitled.velo");
  const p = await inputBox({ title: t("Save As"), prompt: t("Where to save the file (in Velo Projects or a folder you opened)"), value: start, validate: (v) => (v.trim().startsWith("/") && !v.trim().endsWith("/") ? null : t("Type a full path, like {0}", vfs.PROJECTS + "/app/main.velo")) });
  return p ? vfs.norm(p.trim()) : null;
}
async function message(opts) {
  const { quickPick } = await ui();
  const buttons = opts.buttons || ["OK"];
  const r = await quickPick(buttons.map((b, i) => ({ label: b, data: i, icon: i === (opts.defaultId ?? 0) ? "check" : "radio_button_unchecked" })), { title: String(opts.message || ""), placeholder: opts.detail ? String(opts.detail).split("\n")[0] : "" });
  return r ? r.data : (opts.cancelId ?? buttons.length - 1);
}

// ---------- extensions ----------
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
let builtin = null;
const builtins = async () => (builtin ??= fetch("builtin-ext/index.json").then((r) => r.json()).catch(() => []));
function readManifest(text, where) {
  const m = JSON.parse(text);
  if (!m.name || !NAME_RE.test(m.name)) throw new Error(`"name" must be lowercase letters, digits and dashes (in ${where})`);
  if (!m.version) throw new Error(`"version" is missing (in ${where})`);
  const publisher = m.publisher && NAME_RE.test(m.publisher) ? m.publisher : "local";
  return { ...m, publisher, id: `${publisher}.${m.name}` };
}
async function extList() {
  const out = (await builtins()).map((x) => ({ id: x.manifest.id, dir: "builtin-ext/" + x.dir, builtin: true, manifest: x.manifest, readme: x.readme, web: x.dir }));
  for (const e of await vfs.list(vfs.EXTENSIONS).catch(() => [])) {
    if (!e.dir || e.name.startsWith(".")) continue;
    const dir = vfs.join(vfs.EXTENSIONS, e.name);
    try {
      const manifest = readManifest(await vfs.readText(dir + "/package.json"), dir + "/package.json");
      let readme = null;
      for (const r of ["README.md", "readme.md", "README"]) { try { readme = (await vfs.readText(dir + "/" + r)).slice(0, 60000); break; } catch {} }
      out.push({ id: manifest.id, dir, builtin: false, manifest, readme });
    } catch (x) { out.push({ id: "invalid:" + e.name, dir, builtin: false, error: String(x.message || x) }); }
  }
  return out;
}
const inside = (rel) => { const p = vfs.norm(rel); if (p === "/") throw new Error("Extensions can only read their own files."); return p; };
async function extRead(id, rel) {
  const x = (await extList()).find((e) => e.id === id);
  if (!x) throw new Error("No such extension: " + id);
  if (x.builtin) { const r = await fetch(x.dir + inside(rel)); if (!r.ok) throw new Error("Not found: " + rel); return r.text(); }
  return vfs.readText(x.dir + inside(rel));
}
async function extInstall(source) {
  const st = await vfs.stat(source);
  let files = {};
  if (st.dir) { for (const p of await vfs.walk(source, (rel, name) => name === "node_modules" || name === ".git")) files[p.slice(source.length + 1)] = await vfs.read(p); }
  else {
    for (const [name, data] of Object.entries(unzipSync(await vfs.read(source)))) if (!name.endsWith("/")) files[vfs.norm(name).slice(1)] = data;
    if (!files["package.json"]) {
      const top = Object.keys(files).find((k) => /^[^/]+\/package\.json$/.test(k));
      if (top) { const pre = top.split("/")[0] + "/"; files = Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(pre.length), v])); }
    }
  }
  if (!files["package.json"]) throw new Error("There is no package.json in this extension.");
  const m = readManifest(vfs.toText(files["package.json"]), "package.json");
  const dest = vfs.join(vfs.EXTENSIONS, m.name);
  if (dest === vfs.norm(source)) return m.id;
  await vfs.remove(dest).catch(() => {});
  for (const [rel, data] of Object.entries(files)) await vfs.write(vfs.join(dest, rel), data);
  return m.id;
}

// ---------- the calls ----------
const H = {
  "app:info": () => ({
    version: VERSION, platform, arch: "web", electron: null, web: true, veloVersion: VELO_VERSION,
    home: vfs.PROJECTS, userData: vfs.USER, extensionsDir: vfs.EXTENSIONS, locale: navigator.language || "en",
    dark: matchMedia("(prefers-color-scheme: dark)").matches,
  }),
  "app:take-open-files": () => {
    const q = new URLSearchParams(location.search);
    const fresh = q.has("fresh");
    if (firstVisit) { firstVisit = false; return { files: [vfs.join(vfs.PROJECTS, "Hello VelloScript"), vfs.join(vfs.PROJECTS, "Hello VelloScript", "main.velo")], fresh: true }; }
    return { files: [], fresh };
  },
  "app:close-window": () => { window.close(); },
  "app:quit": () => { window.close(); },
  "app:new-window": () => { window.open(location.pathname + "?fresh=1", "_blank"); },
  "app:toggle-fullscreen": async () => { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); return !!document.fullscreenElement; },
  "app:set-fullscreen": async (on) => { if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); },
  "app:devtools": () => {},
  "app:reload": () => { setTimeout(() => location.reload(), 50); },
  "app:set-title": (title) => { document.title = String(title).slice(0, 200); },
  "app:open-external": (u) => { if (!/^https?:\/\//i.test(String(u))) throw new Error("Only web links can be opened."); window.open(String(u), "_blank", "noopener"); },
  "app:show-in-folder": async () => { const { notify } = await ui(); const { t } = await i18n(); notify(t("In the browser, use Download File or Download Folder as .zip (File menu) to get your files."), { kind: "info" }); },
  "app:check-update": () => ({ latest: VERSION, current: VERSION, newer: false }),
  "dialog:open-folder": () => pickFolder(),
  "dialog:open-files": (opts = {}) => pickFiles((opts.filters || []).flatMap((f) => (f.extensions || []).filter((x) => x !== "*").map((x) => "." + x)).join(",")),
  "dialog:save-as": (opts = {}) => saveAs(opts.defaultPath),
  "dialog:message": (opts) => message(opts),
  "fs:read-dir": async (dir, exclude = []) => {
    const skip = makeFilter(exclude);
    const out = (await vfs.list(dir)).filter((e) => !skip(e.name, e.name)).map((e) => ({ name: e.name, path: vfs.join(dir, e.name), dir: e.dir }));
    return out.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }) : a.dir ? -1 : 1));
  },
  "fs:read-file": async (file) => {
    const st = await vfs.stat(file);
    if (!st.exists) throw err("Not found: " + file, "ENOENT");
    if (st.dir) throw err("This is a folder.", "EISDIR");
    if (st.size > 50 * 1024 * 1024) throw err("The file is too large to open (over 50 MB).", "ETOOBIG");
    const b = await vfs.read(file);
    if (isBinary(b)) throw err("This file is not text.", "EBINARY");
    let text = vfs.toText(b), bom = false;
    if (text.charCodeAt(0) === 0xfeff) { text = text.slice(1); bom = true; }
    return { text, eol: /\r\n/.test(text.slice(0, 10000)) ? "CRLF" : "LF", bom, mtime: st.mtime, size: st.size };
  },
  "fs:write-file": async (file, text, opts = {}) => { const mtime = await vfs.write(file, (opts.bom ? "\ufeff" : "") + text); changed(vfs.norm(file)); return { mtime }; },
  "fs:stat": (p) => vfs.stat(p),
  "fs:mkdir": async (p) => { await vfs.mkdir(p); changed(vfs.norm(p)); },
  "fs:create-file": async (p) => { await vfs.write(p, "", { create: true }); changed(vfs.norm(p)); },
  "fs:rename": async (a, b) => { await vfs.rename(a, b); changed(vfs.norm(a), vfs.norm(b)); },
  "fs:copy": async (a, b) => { await vfs.copy(a, b); changed(vfs.norm(b)); },
  "fs:trash": async (p) => { await vfs.remove(p); changed(vfs.norm(p)); },
  "fs:walk": (root, exclude) => vfs.walk(root, makeFilter(exclude)),
  "fs:search": async (root, q) => {
    const re = queryRe(q);
    const include = (q.include || "").split(",").map((s) => s.trim()).filter(Boolean).map(globToRe);
    const list = await vfs.walk(root, makeFilter([...(q.exclude || "").split(",").map((s) => s.trim()).filter(Boolean), ...(q.excludeSetting || [])]));
    const results = [];
    let total = 0;
    const max = q.maxMatches || 5000;
    for (const file of list) {
      if (total >= max) break;
      const rel = file.slice(vfs.norm(root).length + 1);
      if (include.length && !include.some((r) => r.test(rel))) continue;
      let b;
      try { b = await vfs.read(file); } catch { continue; }
      if (b.length > 5 * 1024 * 1024 || isBinary(b)) continue;
      const lines = vfs.toText(b).split(/\r?\n/);
      const matches = [];
      for (let i = 0; i < lines.length && total < max; i++) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(lines[i]))) { matches.push({ line: i + 1, col: m.index + 1, length: m[0].length, text: lines[i].slice(0, 400) }); total++; if (!m[0].length) re.lastIndex++; if (total >= max) break; }
      }
      if (matches.length) results.push({ file, rel, matches });
    }
    return { results, total, truncated: total >= max };
  },
  "fs:replace": async (root, q, replacement, onlyFiles) => {
    const re = queryRe(q);
    let files = 0, count = 0;
    for (const file of onlyFiles) {
      if (!vfs.norm(file).startsWith(vfs.norm(root) + "/")) continue;
      const text = await vfs.readText(file);
      const n = (text.match(re) || []).length;
      if (n) { await vfs.write(file, q.regex ? text.replace(re, replacement) : text.replace(re, () => replacement)); files++; count += n; changed(vfs.norm(file)); }
    }
    return { files, count };
  },
  "fs:watch": (root) => { watched = vfs.norm(root); return true; },
  "fs:unwatch": () => { watched = null; },
  "fs:path-info": (p) => ({ sep: "/", dirname: vfs.dirname(p), basename: vfs.basename(p), resolved: vfs.norm(p) }),
  "run:start": (opts) => runStart(opts),
  "run:input": (id, text) => { navigator.serviceWorker?.controller?.postMessage({ t: "input", run: String(id), text }); },
  "run:end-input": (id) => { navigator.serviceWorker?.controller?.postMessage({ t: "eof", run: String(id) }); },
  "run:kill": (id) => { const r = runs.get(id); if (r) r.done(null, "SIGTERM"); },
  "ext:list": () => extList(),
  "ext:read": (id, rel) => extRead(id, rel),
  "ext:install": (source) => extInstall(source),
  "ext:uninstall": async (id) => {
    const x = (await extList()).find((e) => e.id === id);
    if (!x) throw new Error("No such extension: " + id);
    if (x.builtin) throw new Error("Built-in extensions can be turned off, not removed.");
    await vfs.remove(x.dir);
  },
  "ext:scaffold": async (name, displayName) => {
    if (!NAME_RE.test(name)) throw new Error("Use lowercase letters, digits and dashes for the name.");
    const dir = vfs.join(vfs.EXTENSIONS, name);
    if ((await vfs.stat(dir)).exists) throw new Error("An extension with that name already exists.");
    const files = (await (await fetch("builtin-ext/template.json")).json());
    for (const [rel, text] of Object.entries(files)) await vfs.write(vfs.join(dir, rel), text.replaceAll("{{name}}", name).replaceAll("{{displayName}}", displayName || name));
    return dir;
  },
  "ext:dir": () => vfs.EXTENSIONS,
  "store:path": (name) => vfs.join(vfs.USER, name),
  "store:read": async (name) => { try { return await vfs.readText(vfs.join(vfs.USER, name)); } catch { return null; } },
  "store:write": async (name, text) => { await vfs.write(vfs.join(vfs.USER, name), String(text)); return true; },
  "preview:open": ({ code, title, lang, key }) => {
    const k = String(key || title).replace(/[^\w.-]/g, "_").slice(-80);
    try { localStorage.setItem("velo-studio-preview:" + k, JSON.stringify({ code, title, lang })); } catch { throw new Error("The program is too large for the preview."); }
    const w = window.open("preview.html?key=" + encodeURIComponent(k), "velo-preview-" + k, "popup,width=960,height=680");
    if (!w) throw new Error("The browser blocked the preview window. Allow pop-ups for this site and run again.");
    w.focus();
    return true;
  },
  "preview:payload": () => null,
};

async function call(channel, ...args) {
  const fn = H[channel];
  if (!fn) throw new Error("Unknown call: " + channel);
  await ready;
  return fn(...args);
}

// files dropped on the page are copied into /Opened so they can be opened and saved
const dropped = new WeakMap();
async function pathForFileAsync(file) { if (!dropped.has(file)) dropped.set(file, ready.then(() => vfs.addOpenedFile(file))); return dropped.get(file); }

window.studio = {
  web: true,
  platform,
  windowKind: "main",
  call,
  on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event).delete(fn);
  },
  // the desktop app gets a path at once; here the file is copied first, then opened
  pathForFile(file) { pathForFileAsync(file).then((p) => emit("app:open-paths", [p])); return null; },
  extensionUrl(x) { return x.builtin ? new URL(x.dir + "/", location.href).href : new URL("ext/" + x.id + "/", location.href).href; },
  async download(path) {
    const st = await vfs.stat(path);
    if (!st.exists) throw new Error("Not found: " + path);
    let blob, name = vfs.basename(path) || "files";
    if (st.dir) {
      const files = {};
      for (const p of await vfs.walk(path, makeFilter([]))) files[p.slice(vfs.norm(path).length + 1)] = await vfs.read(p);
      blob = new Blob([zipSync(files)], { type: "application/zip" });
      name += ".zip";
    } else blob = new Blob([await vfs.read(path)]);
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  },
  async upload(dir) {
    const paths = await new Promise((resolve) => {
      const input = Object.assign(document.createElement("input"), { type: "file", multiple: true });
      input.onchange = () => resolve([...input.files]);
      input.addEventListener("cancel", () => resolve([]));
      input.click();
    });
    const out = [];
    for (const f of paths) { const p = vfs.join(dir, f.name); await vfs.write(p, new Uint8Array(await f.arrayBuffer())); out.push(p); }
    changed(...out);
    return out;
  },
};
// leaving the page: the workbench saves the session (unsaved text is kept, like hot exit)
addEventListener("beforeunload", () => emit("app:before-unload"));
