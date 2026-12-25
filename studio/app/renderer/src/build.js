// Build systems (Ctrl+B, Ctrl+Shift+B): run, check, show JavaScript, build executables and web pages, tests.
// Extensions can add their own in package.json ("contributes.buildSystems").
import { basename, dirname, extname, join, call, Emitter } from "./util.js";
import { t, getLang } from "./i18n.js";
import * as editors from "./editors.js";
import * as settings from "./settings.js";
import * as panel from "./panel.js";
import * as ext from "./ext/host.js";
import { notify, quickPick, inputBox } from "./ui.js";
import { LANG } from "./velo/language.js";

let running = null; // { id, name, file, cwd }
let host;
let chosen = null;
export const onDidChangeRunning = new Emitter();
export const isRunning = () => !!running;
export const runCwd = () => (running ? running.cwd : lastCwd);
let lastCwd = null;

const usesPage = (src) => /^\s*use\s+(ui|g3d|dom)\b/m.test(src);
const veloLang = () => { const v = settings.get("velo.messagesLanguage"); return v === "auto" ? getLang() : v; };

export function init(workbenchHost) {
  host = workbenchHost;
  window.studio.on("run:data", ({ id, stream, text }) => {
    if (running && running.id === id) {
      panel.append("build", text, stream === "err" ? "err" : "out");
      // text without a new line at the end is usually a question from input(): type the answer below
      if (running.input && stream === "out" && !text.endsWith("\n")) panel.focusInput();
    } else if (pendingProcs.has(id)) pendingProcs.get(id).data(stream, text);
  });
  window.studio.on("run:exit", ({ id, code, signal, ms }) => {
    if (pendingProcs.has(id)) { pendingProcs.get(id).exit(code); return; }
    if (!running || running.id !== id) return;
    const r = running;
    running = null;
    panel.setRunning(false);
    const secs = (ms / 1000).toFixed(ms < 10000 ? 2 : 1);
    if (signal) panel.append("build", "\n" + t("[Stopped after {0} s]", secs) + "\n", "sys");
    else if (code === 0) panel.append("build", "\n" + t("[Finished in {0} s]", secs) + "\n", "ok");
    else panel.append("build", "\n" + t("[Finished in {0} s with exit code {1}]", secs, code) + "\n", "err");
    onDidChangeRunning.fire(null);
    if (r.after) r.after(code);
  });
  panel.onDidSubmitInput.on((text) => {
    if (!running) return;
    if (text === null) call("run:end-input", running.id);
    else call("run:input", running.id, text + "\n");
  });
}

export const BUILTIN = [
  { id: "run", name: "VelloScript: Run", icon: "play_arrow", args: (f) => ["run", f, ...(settings.get("velo.runArgs") || [])], input: true },
  { id: "check", name: "VelloScript: Check for Errors", icon: "fact_check", args: (f) => ["check", f] },
  { id: "emit", name: "VelloScript: Show JavaScript", icon: "javascript", special: "emit" },
  { id: "time", name: "VelloScript: Run and Time the Compiler", icon: "timer", args: (f) => ["run", "--time", f], input: true },
  { id: "exe", name: "VelloScript: Build Executable", icon: "deployed_code", args: (f) => ["build", f, "--exe", "-o", "dist"] },
  { id: "web", name: "VelloScript: Build Web Page", icon: "language", args: (f) => ["build", f, "--web", "-o", "dist"] },
  { id: "build", name: "VelloScript: Build JavaScript", icon: "build", args: (f) => ["build", f, "-o", "dist"] },
  { id: "test", name: "VelloScript: Run Tests", icon: "science", args: (f, folder) => ["test", folder || dirname(f)], noFile: true },
  { id: "bench", name: "VelloScript: Benchmark", icon: "speed", args: (f) => ["bench", f] },
  { id: "preview", name: "VelloScript: Open in Preview Window", icon: "preview", special: "preview" },
];

export function systems() {
  const list = BUILTIN.map((b) => ({ ...b, label: t(b.name) }));
  for (const b of ext.buildSystems) list.push({ id: "ext:" + b.extId + ":" + b.name, name: b.name, label: b.name, icon: "construction", external: b });
  return list;
}

/** Save if needed and give back the file to run (untitled files go to a scratch file). */
async function fileToRun() {
  const d = editors.activeDoc();
  if (!d || d.kind !== "text") { notify(t("Open a VelloScript file to run it."), { kind: "info" }); return null; }
  if (d.untitled || !d.path) {
    const dir = join(host.info.userData, "scratch");
    const p = join(dir, (d.title || "untitled.velo").replace(/[^\w.-]/g, "_"));
    await call("fs:write-file", p, d.model.getValue());
    return { path: p, doc: d, cwd: host.root() || dir };
  }
  if (settings.get("velo.saveBeforeRun") && editors.isDirty(d)) await editors.save(d);
  return { path: d.path, doc: d, cwd: host.root() || dirname(d.path) };
}

export async function runSystem(sys, explicitFile) {
  if (running) await stop();
  let f;
  if (explicitFile) {
    const d = editors.findDoc(explicitFile);
    if (d && editors.isDirty(d) && settings.get("velo.saveBeforeRun")) await editors.save(d);
    f = { path: explicitFile, doc: d, cwd: host.root() || dirname(explicitFile) };
  } else f = await fileToRun();
  if (!f && !(sys.noFile && host.root())) return;
  const file = f ? f.path : null;
  if (sys.special === "emit") return emit(f);
  const src = f && f.doc ? f.doc.model.getValue() : null;
  if ((sys.special === "preview" || (sys.id === "run" && src != null && usesPage(src) && settings.get("velo.previewForWindows"))) && src != null) {
    host.togglePanel(true);
    if (settings.get("velo.clearOutputOnRun")) panel.clear("build");
    panel.showPage("output"); panel.showChannel("build");
    panel.append("build", t("Opening {0} in a preview window (it uses ui, g3d or dom).", basename(file)) + "\n", "sys");
    return call("preview:open", { code: src, title: basename(file), lang: veloLang(), key: file });
  }
  if (sys.external) return runExternal(sys.external, f);
  if (f && f.doc && f.doc.languageId !== LANG && sys.id !== "run" && sys.id !== "test") { notify(t("This command is for VelloScript files."), { kind: "info" }); return; }
  const cwd = f ? f.cwd : host.root();
  const args = sys.args(file, host.root());
  if (sys.id === "exe") notify(t("Building an executable needs Bun installed (bun.sh). The file goes to the dist folder."), { kind: "info" });
  await start(t(sys.name), { args, cwd, input: !!sys.input, file });
  chosen = sys;
}

async function start(title, { args, raw, cwd, input, file, after }) {
  if (settings.get("velo.clearOutputOnRun")) panel.clear("build");
  host.togglePanel(true);
  panel.showPage("output");
  panel.showChannel("build");
  const rel = (a) => (cwd && a.startsWith(cwd) && a.length > cwd.length ? a.slice(cwd.length + 1) : a);
  const shown = raw ? [raw.cmd, ...(raw.args || [])].join(" ") : "velo " + args.map((a) => rel(a)).map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(" ");
  panel.append("build", `> ${shown}\n`, "sys");
  lastCwd = cwd;
  try {
    const id = await call("run:start", { args, raw, cwd, lang: veloLang(), executable: settings.get("velo.executable") || null });
    running = { id, title, file, cwd, after, input };
    panel.setRunning(true, input);
    onDidChangeRunning.fire(running);
  } catch (e) {
    panel.append("build", e.message + "\n", "err");
  }
}

function substitute(s, f) {
  const file = f ? f.path : "";
  return String(s)
    .replaceAll("${file}", file).replaceAll("${fileDirname}", file ? dirname(file) : "").replaceAll("${fileBasename}", file ? basename(file) : "")
    .replaceAll("${fileBasenameNoExtension}", file ? basename(file).replace(/\.[^.]+$/, "") : "").replaceAll("${fileExtname}", file ? extname(file) : "")
    .replaceAll("${folder}", host.root() || "").replaceAll("${workspaceFolder}", host.root() || "");
}
async function runExternal(b, f) {
  const parts = (Array.isArray(b.cmd) ? b.cmd : [b.cmd]).map((x) => substitute(x, f));
  if (parts[0] === "velo") return start(b.name, { args: parts.slice(1), cwd: substitute(b.cwd || "${fileDirname}", f) || host.root(), input: true });
  const allowed = settings.get("extensions.allowProcess") || [];
  const x = ext.extensions().find((e) => e.id === b.extId);
  if (!x || !(x.builtin || allowed.includes(b.extId))) {
    const yes = t("Allow");
    const r = await notify(t("The build system \"{0}\" runs: {1}. Allow programs from the extension {2}?", b.name, parts.join(" "), b.extId), { kind: "warning", buttons: [yes, t("Cancel")], primary: yes });
    if (r !== yes) return;
    await settings.update("extensions.allowProcess", [...allowed, b.extId]);
  }
  return start(b.name, { raw: { cmd: parts[0], args: parts.slice(1), shell: !!b.shell }, cwd: substitute(b.cwd || "${fileDirname}", f) || host.root(), input: true });
}

async function emit(f) {
  if (!f) return;
  const id = await call("run:start", { args: ["emit", f.path], cwd: f.cwd, lang: veloLang(), executable: settings.get("velo.executable") || null });
  let out = "", err = "";
  await new Promise((resolve) => {
    pendingProcs.set(id, { data: (s, text) => { if (s === "err") err += text; else out += text; }, exit: () => { pendingProcs.delete(id); resolve(); } });
  });
  if (err && !out) { host.togglePanel(true); panel.clear("build"); panel.append("build", err, "err"); return; }
  if (editors.getGroups().length === 1) editors.setLayout("columns2");
  const gs = editors.getGroups();
  editors.openVirtual("emit:" + f.path, basename(f.path) + ".js", out, { languageId: "javascript", group: gs[(gs.indexOf(editors.getActiveGroup()) + 1) % gs.length], icon: "javascript" });
}

// programs run for extensions (output collected, not shown)
const pendingProcs = new Map();
export async function runProcess(command, args, opts = {}) {
  const id = await call("run:start", { raw: { cmd: command, args, shell: !!opts.shell }, cwd: opts.cwd });
  if (opts.input) call("run:input", id, opts.input).then(() => call("run:end-input", id));
  let stdout = "", stderr = "";
  const code = await new Promise((resolve) => pendingProcs.set(id, { data: (s, text) => { if (s === "err") stderr += text; else stdout += text; }, exit: (c) => { pendingProcs.delete(id); resolve(c); } }));
  return { code, stdout, stderr };
}

export async function run() { return runSystem(chosen && !chosen.special ? chosen : BUILTIN[0]); }
export async function runFile(path) { return runSystem(BUILTIN[0], path); }
export async function check() { return runSystem(BUILTIN[1]); }
export async function choose() {
  const list = systems();
  const r = await quickPick(list.map((s) => ({ label: s.label, icon: s.icon, data: s, description: s.external ? s.extId || "" : "" })), { placeholder: t("Choose what to do with this file"), restoreFocusTo: editors.focusActive });
  if (r) { if (!r.data.special) chosen = r.data; await runSystem(r.data); }
}
export async function stop() {
  if (!running) return;
  await call("run:kill", running.id);
}

/** velo new <name> in a folder, then open it. */
export async function newProject() {
  const parent = await call("dialog:open-folder");
  if (!parent) return;
  const name = await inputBox({ title: t("New VelloScript Project"), prompt: t("Name of the project folder in {0}", basename(parent)), value: "my-app", validate: (v) => (/^[\w.-]+$/.test(v) ? null : t("Use letters, digits, dots, dashes and _.")) });
  if (!name) return;
  await start(t("New project"), { args: ["new", name], cwd: parent, after: async (code) => { if (code === 0) host.openFolder(join(parent, name), { openMain: true }); } });
}
