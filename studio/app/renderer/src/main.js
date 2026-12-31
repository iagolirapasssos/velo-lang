// VelloScript Studio: the window. Puts the parts together and defines the commands.
import "../styles/app.css";
import * as monaco from "./monaco.js";
import { h, icon, $, basename, dirname, join, relative, samePath, resolveRelative, call, debounce, isMac, parseJsonc } from "./util.js";
import { t, setLang, detectLang, getLang, LANG_NAMES } from "./i18n.js";
import * as settings from "./settings.js";
import * as cmd from "./commands.js";
import * as themes from "./themes.js";
import * as editors from "./editors.js";
import * as panel from "./panel.js";
import * as build from "./build.js";
import * as quickopen from "./quickopen.js";
import * as ext from "./ext/host.js";
import * as explorer from "./views/explorer.js";
import * as searchView from "./views/search.js";
import * as outline from "./views/outline.js";
import * as extView from "./views/extensions.js";
import { showMenu, closeMenu, isMenuOpen, quickPick, notify, inputBox, ask, closeQuickPick, quickPickOpen } from "./ui.js";
import { registerVelo, veloDiagnostics, LANG, API } from "./velo/language.js";
import { scanSymbols, flattenSymbols } from "./velo/symbols.js";

const VIEWS = [
  { id: "explorer", icon: "folder_copy", title: "Explorer", command: "view.explorer" },
  { id: "search", icon: "search", title: "Search", command: "search.findInFiles" },
  { id: "outline", icon: "account_tree", title: "Outline", command: "view.outline" },
  { id: "extensions", icon: "extension", title: "Extensions", command: "view.extensions" },
];

let info = null;
let root = null;
let currentView = "explorer";
let veloHost = null;
const wsIndex = new Map(); // path -> symbols

// ---------- services handed to the parts ----------
const wb = {
  get info() { return info; },
  root: () => root,
  saveSession: () => saveSession(),
  saveSessionSoon: () => saveSessionSoon(),
  revealInTree: (p, focus) => explorer.reveal(p, focus),
  openPath: (p, opts) => openPath(p, opts),
  showView: (v) => showView(v),
  runFile: (p) => build.runFile(p),
  findInFolder: (p) => { showView("search"); searchView.focus("", { folder: p }); },
  extensionMenu: (where, ctx) => extensionMenu(where, ctx),
  symbolsOf: (model) => (model.getLanguageId() === LANG ? veloHost.symbolsOf(model) : []),
  symbolChainAt: (model, pos) => {
    if (model.getLanguageId() !== LANG) return [];
    const chain = [];
    let list = veloHost.symbolsOf(model);
    for (;;) {
      const s = list.find((x) => x.line <= pos.lineNumber && pos.lineNumber <= (x.endLine || x.line) && (x.kind === "class" || x.kind === "enum" || x.kind === "function"));
      if (!s) break;
      chain.push(s);
      list = s.children || [];
    }
    return chain;
  },
  gotoSymbolPicker: () => quickopen.open("@"),
  workspaceIndex: () => [...wsIndex.entries()].flatMap(([path, syms]) => flattenSymbols(syms).map((s) => ({ ...s, path }))),
  togglePanel: (on) => togglePanel(on),
  toggleMaxPanel: () => toggleMaxPanel(),
  stop: () => build.stop(),
  runCwd: () => build.runCwd(),
  log: (channel, text, level) => { panel.channel(channel); panel.append(channel, String(text).endsWith("\n") || level === "plain" ? String(text) : String(text) + "\n", level === "error" ? "err" : "out"); },
  clearOutput: (ch) => panel.clear(ch),
  showOutput: (ch) => { togglePanel(true); panel.showPage("output"); panel.showChannel(ch); },
  createOutputChannel: (name) => panel.channel(name, name),
  statusMessage: (text, ms) => statusMessage(text, ms),
  setExtensionStatusItems: (items) => { extStatus = items; renderStatus(); },
  problemsChanged: () => renderStatus(),
  runProcess: (c, a, o) => build.runProcess(c, a, o),
  openFolder: (p, o) => openFolder(p, o),
};

const WEB = !!window.studio.web;
// the web back end (web/backend.js) uses these for its dialogs
if (WEB) window.studio._ui = { quickPick, inputBox, notify, t };

// ---------- start ----------
async function boot() {
  info = await call("app:info");
  if (window.studio.windowKind === "preview") return;
  const cached = themes.applyCached();
  await settings.load();
  applyLanguage();
  themes.apply(settings.get("workbench.colorTheme") || cached || "VelloScript Dark");
  buildLayout();
  editors.init($("#editors"), wb);
  veloHost = {
    workspaceFiles: (uri, prefix) => {
      const here = uri.scheme === "file" ? dirname(uri.fsPath) : root;
      if (!here) return [];
      return [...wsIndex.keys()].map((p) => relative(here, p)).filter((p) => p !== p.replace(/\.velo$/, "") && !/^[\\/]|^[A-Za-z]:/.test(p)).map((p) => "./" + p.replace(/\\/g, "/").replace(/\.velo$/, "")).filter((p) => !prefix || p.startsWith(prefix) || p.slice(2).startsWith(prefix)).slice(0, 50);
    },
    resolveImport: (uri, spec) => {
      if (uri.scheme !== "file") return null;
      const p = resolveRelative(uri.fsPath, spec.endsWith(".velo") ? spec : spec + ".velo");
      openPath(p);
      return null;
    },
    workspaceSymbol: (name, uri) => {
      for (const [path, syms] of wsIndex) {
        if (uri && uri.scheme === "file" && samePath(uri.fsPath, path)) continue;
        const s = flattenSymbols(syms).find((x) => x.name === name && !x.parent);
        if (s) return { ...s, rel: relative(root, path) };
      }
      return null;
    },
    workspaceSymbols: (name) => {
      const out = [];
      for (const [path, syms] of wsIndex) for (const s of flattenSymbols(syms)) if (s.name === name) out.push({ ...s, uri: monaco.Uri.file(path) });
      return out;
    },
    documentWords: (model) => {
      if (!settings.get("editor.wordBasedSuggestions")) return [];
      const words = new Set();
      for (const m of monaco.editor.getModels()) {
        if (m === model || m.getValueLength() > 300000) continue;
        for (const w of m.getValue().match(/[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]{2,}/g) || []) { words.add(w); if (words.size > 3000) break; }
      }
      return words;
    },
  };
  registerVelo(monaco, veloHost);
  // Go to Definition across files opens them in VelloScript Studio
  monaco.editor.registerEditorOpener({
    openCodeEditor(source, resource, selectionOrPosition) {
      if (resource.scheme !== "file") return false;
      const sel = selectionOrPosition && "startLineNumber" in selectionOrPosition ? selectionOrPosition : selectionOrPosition ? { startLineNumber: selectionOrPosition.lineNumber, startColumn: selectionOrPosition.column, endLineNumber: selectionOrPosition.lineNumber, endColumn: selectionOrPosition.column } : null;
      editors.recordNavigation();
      editors.openFile(resource.fsPath, sel ? { selection: sel } : {});
      return true;
    },
  });
  registerCommands();
  await cmd.loadBindings();
  panel.create($("#panel"), wb);
  build.init(wb);
  quickopen.init(wb);
  buildMenubar();
  buildStatusbar();
  wireEvents();
  applyWorkbenchSettings();
  settings.onDidChange.on(() => { applyWorkbenchSettings(); themes.apply(settings.get("workbench.colorTheme")); renderStatus(); });
  await ext.start(wb);
  // open what we were given, or bring back the last session
  const given = await call("app:take-open-files");
  const sessionText = await call("store:read", "session.json");
  let session = null;
  try { session = sessionText ? JSON.parse(sessionText) : null; } catch {}
  if (!given.fresh && session && settings.get("workbench.restoreSession")) {
    if (session.root) { const st = await call("fs:stat", session.root); if (st.exists && st.dir) await openFolder(session.root, { expanded: session.expanded, noSession: true }); }
    await editors.restoreSession(session.editors, openSpecial);
    if (session.sidebarWidth) $("#sidebar").style.width = session.sidebarWidth + "px";
    if (session.panelHeight) $("#panel").style.height = session.panelHeight + "px";
    if (session.panel) togglePanel(true, true);
    if (session.view) showView(session.view, true);
  }
  for (const p of given.files) await openPath(p);
  if (!editors.allDocs().length && settings.get("workbench.welcome")) openWelcome();
  renderStatus();
  if (settings.get("workbench.checkForUpdates")) setTimeout(checkUpdates, 8000);
  document.body.classList.add("ready");
  // handles for automated tests and for people exploring with the developer tools
  window.__veloStudio = { monaco, editors, commands: cmd, settings, extensions: ext, panel, root: () => root, openFolder, openPath };
  window.__veloStudioReady = true;
}

function applyLanguage() {
  const l = settings.get("workbench.language");
  setLang(l === "auto" ? detectLang(info.locale) : l);
}

// ---------- layout ----------
function buildLayout() {
  const bar = $("#activitybar");
  for (const v of VIEWS) {
    const b = h("button", { title: t(v.title) + (cmd.keyLabel(v.command) ? ` (${cmd.keyLabel(v.command)})` : ""), dataset: { view: v.id }, "aria-label": t(v.title) }, icon(v.icon));
    b.onclick = () => (currentView === v.id && !document.body.classList.contains("hide-sidebar") ? toggleSidebar(false) : showView(v.id));
    bar.append(b);
  }
  bar.append(h("div.spacer"),
    h("button", { title: t("Run") + " (Ctrl+B)", "aria-label": t("Run"), on: { click: () => cmd.execute("build.run") } }, icon("play_circle")),
    h("button", { title: t("Settings"), "aria-label": t("Settings"), on: { click: (e) => showMenu(preferencesMenu(), { x: e.clientX + 10, y: e.clientY - 10 }) } }, icon("settings")));
  const side = $("#sidebar");
  side.append(explorer.create(wb), searchView.create(wb), outline.create(wb), extView.create(wb));
  showView("explorer", true);
  sash($("#sash-side"), "x", (dx, start) => { const w = Math.max(160, Math.min(innerWidth - 300, start + dx)); side.style.width = w + "px"; }, () => side.offsetWidth);
  sash($("#sash-panel"), "y", (dy, start) => { const hgt = Math.max(80, Math.min(innerHeight - 150, start - dy)); $("#panel").style.height = hgt + "px"; }, () => $("#panel").offsetHeight);
}

function sash(el, axis, onMove, getStart) {
  el.addEventListener("mousedown", (e) => {
    e.preventDefault();
    const s0 = axis === "x" ? e.clientX : e.clientY;
    const start = getStart();
    el.classList.add("dragging");
    document.body.style.cursor = axis === "x" ? "ew-resize" : "ns-resize";
    const move = (ev) => onMove((axis === "x" ? ev.clientX : ev.clientY) - s0, start);
    const up = () => { el.classList.remove("dragging"); document.body.style.cursor = ""; removeEventListener("mousemove", move); removeEventListener("mouseup", up); saveSession(); };
    addEventListener("mousemove", move);
    addEventListener("mouseup", up);
  });
}

function showView(id, quiet) {
  currentView = id;
  toggleSidebar(true, quiet);
  for (const b of $("#activitybar").querySelectorAll("button[data-view]")) b.classList.toggle("active", b.dataset.view === id);
  for (const v of $("#sidebar").querySelectorAll(".view")) v.classList.toggle("active", v.dataset.view === id);
  if (id === "outline") outline.render();
  if (!quiet) saveSession();
}
function toggleSidebar(on, quiet) {
  const hide = on === undefined ? !document.body.classList.contains("hide-sidebar") : !on;
  document.body.classList.toggle("hide-sidebar", hide);
  if (!quiet) saveSession();
}
function togglePanel(on, quiet) {
  const hide = on === undefined ? !document.body.classList.contains("hide-panel") : !on;
  document.body.classList.toggle("hide-panel", hide);
  cmd.setContext("panelVisible", !hide);
  if (!quiet) saveSession();
}
let panelPrev = null;
function toggleMaxPanel() {
  const p = $("#panel");
  if (panelPrev) { p.style.height = panelPrev; panelPrev = null; }
  else { panelPrev = p.style.height || p.offsetHeight + "px"; p.style.height = Math.round(innerHeight * 0.75) + "px"; }
}

let langPicked = false;
function applyWorkbenchSettings() {
  const b = document.body.classList;
  b.toggle("hide-menubar", !settings.get("workbench.menuBar.visible"));
  b.toggle("hide-statusbar", !settings.get("workbench.statusBar.visible"));
  b.toggle("hide-activitybar", !settings.get("workbench.activityBar.visible"));
  const prevLang = getLang();
  applyLanguage();
  if (getLang() !== prevLang) {
    // the language picker reloads the window at once (unsaved text is kept); a hand edit of settings.json asks first
    if (langPicked) { langPicked = false; restart(); }
    else notify(t("Restart VelloScript Studio to see every part in the new language."), { buttons: [t("Restart Now")] }).then((x) => { if (x) restart(); });
  }
  if (settings.loadError) notify(t("settings.json has an error: {0}", settings.loadError), { kind: "error" });
}

// ---------- folders and files ----------
async function openFolder(dir, opts = {}) {
  if (!dir) { dir = await call("dialog:open-folder"); if (!dir) return; }
  root = dir;
  cmd.setContext("folderOpen", true);
  await explorer.setRoot(dir, { expanded: opts.expanded });
  quickopen.invalidateFiles();
  ext.fireRootChanged(dir);
  rememberRecent("folders", dir);
  call("app:set-title", basename(dir) + " - VelloScript Studio");
  indexWorkspace();
  if (!opts.noSession) saveSession();
  if (opts.openMain) { const m = join(dir, "main.velo"); const st = await call("fs:stat", m); if (st.exists) await editors.openFile(m); }
}
async function closeFolder() {
  if (!(await editors.closeAll())) return;
  root = null;
  cmd.setContext("folderOpen", false);
  await explorer.setRoot(null);
  wsIndex.clear();
  call("app:set-title", "VelloScript Studio");
  saveSession();
}
async function openPath(p, opts = {}) {
  const st = await call("fs:stat", p);
  if (!st.exists) return notify(t("{0} does not exist.", p), { kind: "error" });
  if (st.dir) return openFolder(p);
  rememberRecent("files", p);
  return editors.openFile(p, opts);
}

const indexWorkspace = debounce(async () => {
  wsIndex.clear();
  if (!root) return;
  const files = (await call("fs:walk", root, settings.get("files.exclude"))).filter((f) => /\.velo$/i.test(f)).slice(0, 2000);
  for (const f of files) {
    const d = editors.findDoc(f);
    try { const text = d ? d.model.getValue() : (await call("fs:read-file", f)).text; wsIndex.set(f, scanSymbols(text)); } catch {}
  }
}, 400);

async function rememberRecent(kind, p) {
  let r = {};
  try { r = JSON.parse((await call("store:read", "recent.json")) || "{}"); } catch {}
  r[kind] = [p, ...(r[kind] || []).filter((x) => !samePath(x, p))].slice(0, 15);
  call("store:write", "recent.json", JSON.stringify(r));
}
async function recent() { try { return JSON.parse((await call("store:read", "recent.json")) || "{}"); } catch { return {}; } }

// ---------- session ----------
let sessionReady = false;
setTimeout(() => (sessionReady = true), 1500);
function saveSession() {
  if (!sessionReady || !editors.getGroups().length) return;
  const s = {
    root, expanded: explorer.expandedDirs(), editors: editors.sessionState(), view: currentView,
    sidebarWidth: $("#sidebar").offsetWidth || undefined, panelHeight: $("#panel").offsetHeight || undefined, panel: !document.body.classList.contains("hide-panel"),
  };
  call("store:write", "session.json", JSON.stringify(s)).catch(() => {});
}
const saveSessionSoon = debounce(saveSession, 1500);

async function openSpecial(key, group) {
  if (key === "welcome") return openWelcome(group);
  return null;
}

// ---------- live VelloScript errors ----------
const diagTimers = new Map();
function checkDoc(d) {
  if (d.kind !== "text" || d.languageId !== LANG || !settings.get("velo.liveErrors")) { if (d.model && !d.model.isDisposed()) monaco.editor.setModelMarkers(d.model, "velo", []); return; }
  clearTimeout(diagTimers.get(d.key));
  diagTimers.set(d.key, setTimeout(() => {
    if (d.model.isDisposed()) return;
    const v = settings.get("velo.messagesLanguage");
    const markers = veloDiagnostics(d.model.getValue(), d.path ? basename(d.path) : d.title, v === "auto" ? getLang() : v);
    monaco.editor.setModelMarkers(d.model, "velo", markers);
    const had = d.hasError;
    d.hasError = markers.length > 0;
    if (had !== d.hasError) editors.renderTabs();
    renderStatus();
  }, settings.get("velo.liveErrorsDelay")));
}

function wireEvents() {
  editors.onDidOpen.on((d) => { checkDoc(d); });
  editors.onDidChangeContent.on(({ doc }) => { checkDoc(doc); if (doc.path && root && /\.velo$/i.test(doc.path)) { wsIndex.set(doc.path, scanSymbols(doc.model.getValue())); } });
  editors.onDidChangeActive.on((d) => {
    renderStatus();
    const title = d ? (d.path ? basename(d.path) : d.title) + (root ? " - " + basename(root) : "") : root ? basename(root) : "";
    call("app:set-title", (title ? title + " - " : "") + "VelloScript Studio");
    cmd.setContext("activeLanguage", d && d.languageId);
    cmd.setContext("editorIsVelo", !!(d && d.languageId === LANG));
  });
  editors.onDidChangeCursor.on(debounce(renderStatus, 60));
  editors.onDidSave.on((d) => {
    if (d.path && samePath(d.path, settingsPath.settings || "")) { if (settings.apply(d.model.getValue())) statusMessage(t("Settings saved.")); }
    if (d.path && samePath(d.path, settingsPath.keybindings || "")) cmd.loadBindings().then(() => statusMessage(t("Shortcuts saved.")));
    if (d.path && root) quickopen.invalidateFiles();
  });
  build.onDidChangeRunning.on(renderStatus);
  cmd.onChordState.on((k) => { chordEl.textContent = k ? t("{0} was pressed. Waiting for the second key…", k) : ""; });
  window.studio.on("fs:changed", ({ paths }) => {
    explorer.refresh(paths);
    quickopen.invalidateFiles();
    editors.checkDiskChanges(paths);
    if (paths.some((p) => /\.velo$/i.test(p))) indexWorkspace();
  });
  window.studio.on("app:open-paths", (list) => list.forEach((p) => openPath(p)));
  window.studio.on("app:command", (id) => cmd.execute(id));
  window.studio.on("app:before-close", () => closeWindow());
  if (WEB) addEventListener("beforeunload", (e) => { saveSession(); if (!settings.get("workbench.hotExit") && editors.dirtyDocs().length) e.preventDefault(); });
  window.addEventListener("focus", () => editors.checkDiskChanges());
  // keyboard: our shortcuts come before the editor's
  window.addEventListener("keydown", (e) => {
    if (isMenuOpen()) return;
    cmd.setContext("inputFocus", !!(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !document.activeElement.closest(".monaco-editor")));
    cmd.setContext("quickPickOpen", quickPickOpen());
    if (e.key === "Alt" && !e.repeat) altAlone = true; else altAlone = false;
    cmd.handleKeydown(e);
  }, true);
  window.addEventListener("keyup", (e) => { if (e.key === "Alt" && altAlone && !isMac && settings.get("workbench.menuBar.visible")) { altAlone = false; openTopMenu(0); } });
  // drop files from the system anywhere
  document.addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); });
  document.addEventListener("drop", (e) => {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    for (const f of e.dataTransfer.files) { const p = window.studio.pathForFile(f); if (p) openPath(p); }
  });
  window.addEventListener("error", (e) => panel.append("extensions", `[window] ${e.message}\n`, "err"));
}
let altAlone = false;

async function closeWindow() {
  saveSession();
  if (!settings.get("workbench.hotExit")) {
    const dirty = editors.dirtyDocs();
    if (dirty.length) {
      const r = await ask(t("Save the changes to {0} files before closing?", dirty.length), [t("Save All"), t("Don't Save"), t("Cancel")], { type: "warning", cancelId: 2 });
      if (r === 2) return;
      if (r === 0) for (const d of dirty) if (!(await editors.save(d))) return;
    }
  } else {
    const untitledless = editors.dirtyDocs().filter((d) => !d.path && d.model.getValueLength() > 200000);
    if (untitledless.length) await editors.saveAll();
  }
  await build.stop();
  call("app:close-window");
}
async function restart() { saveSession(); call("app:reload"); }

// ---------- status bar ----------
let extStatus = [];
let statusEls = {};
let chordEl;
let tempMessage = null;
function buildStatusbar() {
  const sb = $("#statusbar");
  const item = (name, opts = {}) => {
    const el = h("span.sb-item" + (opts.click ? ".clickable" : ""), { title: opts.title || "" });
    if (opts.click) el.onclick = opts.click;
    statusEls[name] = el;
    return el;
  };
  chordEl = h("span.sb-item", { style: { color: "var(--accent2)" } });
  sb.append(
    item("problems", { click: () => { togglePanel(true); panel.showPage("problems"); }, title: t("Problems") }),
    item("run", { click: () => (build.isRunning() ? build.stop() : cmd.execute("build.run")), title: t("Run (Ctrl+B)") }),
    item("message"), chordEl, h("div.grow"), h("span.ext-left"),
    item("column", { click: () => cmd.execute("selection.normal"), title: t("Back to Normal Selection") + " (" + cmd.keyLabel("selection.normal") + ")" }),
    item("position", { click: () => cmd.execute("goto.line"), title: t("Go to Line") }),
    item("indent", { click: () => indentMenu(), title: t("Indentation") }),
    item("encoding", { title: t("Encoding") }),
    item("eol", { click: () => eolMenu(), title: t("Line endings") }),
    item("lang", { click: () => languageModeMenu(), title: t("Language") }),
    h("span.ext-right"),
    item("uilang", { click: () => cmd.execute("preferences.language"), title: t("Display Language") }),
    item("velo", { click: () => cmd.execute("help.about"), title: "VelloScript" }),
    ...(WEB ? [] : [item("bell", { click: () => cmd.execute("help.checkUpdates"), title: t("Check for Updates") })]));
}
function renderStatus() {
  if (!statusEls.problems) return;
  const { errors, warnings } = panel.problemCounts();
  statusEls.problems.replaceChildren(icon("error", "fill"), String(errors), icon("warning", "fill"), String(warnings));
  statusEls.problems.style.color = errors ? "var(--error)" : "";
  statusEls.run.replaceChildren(build.isRunning() ? icon("progress_activity") : icon("play_arrow"), build.isRunning() ? t("Running… click to stop") : t("Run"));
  statusEls.run.classList.toggle("running", build.isRunning());
  statusEls.message.textContent = tempMessage || "";
  const d = editors.activeDoc();
  const ed = editors.activeEditor();
  const showText = d && d.kind === "text" && ed;
  for (const k of ["position", "indent", "encoding", "eol", "lang"]) statusEls[k].style.display = showText ? "" : "none";
  statusEls.column.style.display = showText && settings.get("editor.columnSelection") ? "" : "none";
  statusEls.column.replaceChildren(icon("view_column"), t("Column selection"));
  if (showText) {
    const sels = ed.getSelections() || [];
    const p = ed.getPosition() || { lineNumber: 1, column: 1 };
    const chars = sels.reduce((n, s) => n + d.model.getValueLengthInRange(s), 0);
    statusEls.position.textContent = t("Line {0}, Column {1}", p.lineNumber, p.column) + (sels.length > 1 ? " · " + t("{0} cursors", sels.length) : chars ? " · " + t("{0} selected", chars) : "");
    const o = d.model.getOptions();
    statusEls.indent.textContent = o.insertSpaces ? t("Spaces: {0}", o.tabSize) : t("Tab Size: {0}", o.tabSize);
    statusEls.encoding.textContent = "UTF-8";
    statusEls.eol.textContent = d.model.getEOL() === "\r\n" ? "CRLF" : "LF";
    const l = monaco.languages.getLanguages().find((x) => x.id === d.languageId);
    statusEls.lang.replaceChildren(d.languageId === LANG ? icon("bolt", "tiny") : "", (l && l.aliases && l.aliases[0]) || d.languageId);
  }
  statusEls.uilang.replaceChildren(icon("translate"), getLang().toUpperCase());
  statusEls.velo.textContent = "VelloScript " + (info && info.veloVersion ? info.veloVersion : "");
  if (statusEls.bell) statusEls.bell.replaceChildren(icon(updateAvailable ? "notifications_active" : "notifications", updateAvailable ? "fill" : ""));
  if (statusEls.bell) statusEls.bell.style.color = updateAvailable ? "var(--accent2)" : "";
  // extension items
  const sb = $("#statusbar");
  const left = sb.querySelector(".ext-left"), right = sb.querySelector(".ext-right");
  left.textContent = ""; right.textContent = "";
  for (const it of extStatus.filter((x) => x.visible).sort((a, b) => b.priority - a.priority)) {
    const el = h("span.sb-item" + (it.command ? ".clickable" : ""), { title: it.tooltip || "" }, it.icon ? icon(it.icon) : null, it.text || "");
    if (it.color) el.style.color = it.color;
    if (it.command) el.onclick = () => cmd.execute(typeof it.command === "string" ? it.command : it.command.command, ...((it.command && it.command.arguments) || []));
    (it.alignment === "right" ? right : left).append(el);
  }
}
let msgTimer;
function statusMessage(text, ms = 3500) {
  tempMessage = text;
  renderStatus();
  clearTimeout(msgTimer);
  if (ms) msgTimer = setTimeout(() => { tempMessage = null; renderStatus(); }, ms);
}

function indentMenu() {
  const ed = editors.activeEditor();
  if (!ed) return;
  const m = ed.getModel();
  quickPick([
    { label: t("Indent Using Spaces"), data: () => pickSize(true) },
    { label: t("Indent Using Tabs"), data: () => pickSize(false) },
    { label: t("Detect Indentation from Content"), data: () => { m.detectIndentation(true, 4); renderStatus(); } },
    { label: t("Convert Indentation to Spaces"), data: () => cmd.execute("editor.action.indentationToSpaces") },
    { label: t("Convert Indentation to Tabs"), data: () => cmd.execute("editor.action.indentationToTabs") },
  ], { placeholder: t("Indentation"), restoreFocusTo: editors.focusActive }).then((r) => r && r.data());
  const pickSize = (spaces) => quickPick([1, 2, 3, 4, 6, 8].map((n) => ({ label: String(n), data: n })), { placeholder: t("Tab size"), restoreFocusTo: editors.focusActive }).then((r) => { if (r) { m.updateOptions({ insertSpaces: spaces, tabSize: r.data, indentSize: r.data }); renderStatus(); } });
}
function eolMenu() {
  const ed = editors.activeEditor();
  if (!ed) return;
  quickPick([{ label: "LF", description: "Linux, macOS", data: 0 }, { label: "CRLF", description: "Windows", data: 1 }], { placeholder: t("Line endings"), restoreFocusTo: editors.focusActive })
    .then((r) => { if (r) { ed.getModel().pushEOL(r.data); renderStatus(); } });
}
function languageModeMenu() {
  const d = editors.activeDoc();
  if (!d || d.kind !== "text") return;
  quickPick(monaco.languages.getLanguages().map((l) => ({ label: (l.aliases && l.aliases[0]) || l.id, description: l.id, data: l.id, icon: l.id === LANG ? "bolt" : "code" })), { placeholder: t("Language of this file"), matchDescription: true, restoreFocusTo: editors.focusActive })
    .then((r) => { if (r) { monaco.editor.setModelLanguage(d.model, r.data); d.languageId = r.data; checkDoc(d); renderStatus(); } });
}

// ---------- menu bar ----------
const item = (id, label, extra = {}) => ({ label: t(label), keys: cmd.keyLabel(id), run: () => cmd.execute(id), ...extra });
function menus() {
  return [
    [t("File"), () => [
      item("file.new", "New File"), item("window.new", "New Window"), item("build.newProject", "New VelloScript Project…"), "-",
      item("file.open", "Open File…"), item("file.openFolder", "Open Folder…"), { label: t("Open Recent"), run: () => cmd.execute("file.openRecent"), keys: "" }, "-",
      item("file.save", "Save"), item("file.saveAs", "Save As…"), item("file.saveAll", "Save All"), "-",
      ...(WEB ? [item("file.download", "Download File"), item("file.downloadFolder", "Download Folder as .zip"), item("file.upload", "Upload Files…"), "-"] : []),
      item("file.revert", "Revert File"), item("view.closeTab", "Close File"), item("view.closeAllTabs", "Close All Files"), item("file.closeFolder", "Close Folder"),
      ...(WEB ? [] : ["-", item("window.close", "Close Window"), ...(isMac ? [] : [item("app.quit", "Exit")])]),
    ]],
    [t("Edit"), () => [
      item("edit.undo", "Undo", { keys: isMac ? "⌘Z" : "Ctrl+Z" }), item("edit.redo", "Redo", { keys: isMac ? "⇧⌘Z" : "Ctrl+Y" }), "-",
      { label: t("Cut"), keys: isMac ? "⌘X" : "Ctrl+X", run: () => cmd.execute("editor.action.clipboardCutAction") },
      { label: t("Copy"), keys: isMac ? "⌘C" : "Ctrl+C", run: () => cmd.execute("editor.action.clipboardCopyAction") },
      { label: t("Paste"), keys: isMac ? "⌘V" : "Ctrl+V", run: () => cmd.execute("editor.action.clipboardPasteAction") }, "-",
      item("editor.action.commentLine", "Toggle Comment", { keys: isMac ? "⌘/" : "Ctrl+/" }), item("editor.action.blockComment", "Toggle Block Comment"), "-",
      item("editor.action.copyLinesDownAction", "Duplicate Line"), { label: t("Delete Line"), keys: isMac ? "⇧⌘K" : "Ctrl+Shift+K", run: () => cmd.execute("editor.action.deleteLines") },
      item("editor.action.moveLinesUpAction", "Move Line Up"), item("editor.action.moveLinesDownAction", "Move Line Down"), item("editor.action.joinLines", "Join Lines"), "-",
      item("editor.action.transformToUppercase", "Upper Case"), item("editor.action.transformToLowercase", "Lower Case"), item("editor.action.sortLinesAscending", "Sort Lines"), "-",
      item("editor.action.formatDocument", "Format Document"), { label: t("Rename Symbol…"), keys: "F2", run: () => cmd.execute("editor.action.rename") },
    ]],
    [t("Selection"), () => [
      { label: t("Select All"), keys: isMac ? "⌘A" : "Ctrl+A", run: () => cmd.execute("editor.action.selectAll") },
      { label: t("Expand Selection"), keys: cmd.keyLabel("editor.action.smartSelect.expand"), run: () => cmd.execute("editor.action.smartSelect.expand") }, "-",
      { label: t("Add Next Occurrence"), keys: isMac ? "⌘D" : "Ctrl+D", run: () => cmd.execute("editor.action.addSelectionToNextFindMatch") },
      item("editor.action.moveSelectionToNextFindMatch", "Skip Occurrence"),
      item("editor.action.selectHighlights", "Select All Occurrences"),
      item("editor.action.insertCursorAtEndOfEachLineSelected", "Split into Lines"),
      item("editor.action.insertCursorAbove", "Add Cursor Above"), item("editor.action.insertCursorBelow", "Add Cursor Below"), "-",
      item("selection.toggleColumn", "Column Selection Mode", { checked: !!settings.get("editor.columnSelection") }),
      item("selection.normal", "Back to Normal Selection"),
      { label: t("Extend the column (mode on)"), keys: isMac ? "⇧↑↓←→" : "Shift+↑↓←→", hint: true },
      { label: t("Column with the mouse"), keys: isMac ? t("⇧⌥ drag") : t("Shift+Alt+drag"), hint: true },
    ]],
    [t("Find"), () => [
      { label: t("Find…"), keys: isMac ? "⌘F" : "Ctrl+F", run: () => cmd.execute("actions.find") },
      { label: t("Replace…"), keys: isMac ? "⌥⌘F" : "Ctrl+H", run: () => cmd.execute("editor.action.startFindReplaceAction") }, "-",
      item("search.findInFiles", "Find in Files…"), item("search.replaceInFiles", "Replace in Files…"), "-",
      item("goto.nextResult", "Next Result"), item("goto.previousResult", "Previous Result"),
    ]],
    [t("View"), () => [
      item("commandPalette.show", "Command Palette…"), "-",
      item("view.explorer", "Explorer"), item("search.findInFiles", "Search"), item("view.outline", "Outline"), item("view.extensions", "Extensions"), "-",
      item("view.toggleSidebar", "Toggle Side Bar"), item("view.togglePanel", "Toggle Panel"), item("view.problems", "Problems"), item("view.output", "Output"),
      { label: t("Show Minimap"), checked: !!settings.get("editor.minimap"), run: () => settings.update("editor.minimap", !settings.get("editor.minimap")) },
      { label: t("Show Menu Bar"), checked: !!settings.get("workbench.menuBar.visible"), run: () => settings.update("workbench.menuBar.visible", !settings.get("workbench.menuBar.visible")) },
      { label: t("Show Status Bar"), checked: !!settings.get("workbench.statusBar.visible"), run: () => settings.update("workbench.statusBar.visible", !settings.get("workbench.statusBar.visible")) },
      item("view.toggleWordWrap", "Word Wrap"), "-",
      { label: t("Layout: Single"), keys: cmd.keyLabel("layout.single"), checked: editors.getLayout() === "single", run: () => cmd.execute("layout.single") },
      { label: t("Layout: Two Columns"), keys: cmd.keyLabel("layout.columns2"), checked: editors.getLayout() === "columns2", run: () => cmd.execute("layout.columns2") },
      { label: t("Layout: Three Columns"), keys: cmd.keyLabel("layout.columns3"), checked: editors.getLayout() === "columns3", run: () => cmd.execute("layout.columns3") },
      { label: t("Layout: Two Rows"), keys: cmd.keyLabel("layout.rows2"), checked: editors.getLayout() === "rows2", run: () => cmd.execute("layout.rows2") },
      { label: t("Layout: Grid of Four"), keys: cmd.keyLabel("layout.grid4"), checked: editors.getLayout() === "grid4", run: () => cmd.execute("layout.grid4") },
      item("layout.closeGroup", "Close Group"), "-",
      item("view.fullScreen", "Full Screen"), item("view.distractionFree", "Distraction Free Mode"), item("view.zoomIn", "Zoom In"), item("view.zoomOut", "Zoom Out"), item("view.zoomReset", "Reset Zoom"),
    ]],
    [t("Go"), () => [
      item("goto.anything", "Go to Anything…"), item("goto.symbol", "Go to Symbol…"), item("goto.symbolInProject", "Go to Symbol in Folder…"), item("goto.line", "Go to Line…"), "-",
      { label: t("Go to Definition"), keys: "F12", run: () => cmd.execute("editor.action.revealDefinition") },
      { label: t("Peek Definition"), keys: isMac ? "⌥F12" : "Alt+F12", run: () => cmd.execute("editor.action.peekDefinition") },
      { label: t("Find All References"), keys: "Shift+F12", run: () => cmd.execute("editor.action.referenceSearch.trigger") },
      { label: t("Go to Bracket"), keys: cmd.keyLabel("editor.action.jumpToBracket"), run: () => cmd.execute("editor.action.jumpToBracket") }, "-",
      item("goto.back", "Back"), item("goto.forward", "Forward"), item("goto.nextProblem", "Next Problem"), item("goto.previousProblem", "Previous Problem"), "-",
      item("tab.next", "Next Tab"), item("tab.previous", "Previous Tab"), item("group.focusNext", "Next Group"),
    ]],
    [t("Run"), () => [
      item("build.run", "Run"), item("build.check", "Check for Errors"), item("build.choose", "Run With…"), item("build.stop", "Stop"), "-",
      item("build.emit", "Show JavaScript"), item("build.exe", "Build Executable"), item("build.web", "Build Web Page"), item("build.test", "Run Tests"), item("build.preview", "Open in Preview Window"), "-",
      item("build.newProject", "New VelloScript Project…"), item("tools.runCommand", "Run a Command…"),
    ]],
    [t("Tools"), () => [
      item("extensions.create", "Create a New Extension…"), item("extensions.installFromFile", "Install Extension from File…"), item("extensions.installFromFolder", "Install Extension from Folder…"),
      item("view.extensions", "Manage Extensions"), item("extensions.reload", "Reload Extensions"), item("extensions.openFolder", "Open Extensions Folder"), "-",
      item("editor.action.formatDocument", "Format Document"), item("velo.insertSnippet", "Insert Snippet…"), "-",
      ...ext.menuItems("tools").map((m) => ({ label: cmd.get(m.command) ? cmd.label(cmd.get(m.command)) : m.command, run: () => cmd.execute(m.command), keys: cmd.keyLabel(m.command) })),
      ...(WEB ? [item("developer.reload", "Reload Window")] : [item("developer.toggleDevTools", "Developer Tools"), item("developer.reload", "Reload Window")]),
    ]],
    [t("Preferences"), preferencesMenu],
    [t("Help"), () => [
      item("help.welcome", "Welcome"), item("help.docs", "VelloScript Documentation"), item("help.extensionApi", "Extension API"), item("help.shortcuts", "Keyboard Shortcuts"), "-",
      item("help.playground", "VelloScript Playground"), item("help.repository", "VelloScript on GitHub"), item("help.reportIssue", "Report a Problem"), "-",
      ...(WEB ? [item("help.desktopApp", "Get the Desktop App")] : [item("help.checkUpdates", "Check for Updates")]), item("help.about", "About VelloScript Studio"),
    ]],
  ];
}
function preferencesMenu() {
  return [
    item("preferences.settings", "Settings"), item("preferences.keybindings", "Keyboard Shortcuts"), "-",
    item("preferences.colorTheme", "Color Theme…"), item("preferences.language", "Display Language…"), item("preferences.font", "Font Size…"), "-",
    item("view.extensions", "Extensions"),
  ];
}
let topMenuIndex = -1;
function buildMenubar() {
  const bar = $("#menubar");
  bar.append(h("img.logo", { src: "dist/logo.svg", alt: "" }));
  menus().forEach(([label], i) => {
    const el = h("div.menu-top", { text: label, role: "menuitem" });
    el.addEventListener("mousedown", (e) => { e.preventDefault(); if (topMenuIndex === i && isMenuOpen()) closeMenu(); else openTopMenu(i); });
    el.addEventListener("mouseenter", () => { if (isMenuOpen() && topMenuIndex >= 0 && topMenuIndex !== i) openTopMenu(i); });
    bar.append(el);
  });
  bar.append(h("div.grow"));
}
function openTopMenu(i) {
  const tops = [...$("#menubar").querySelectorAll(".menu-top")];
  const list = menus();
  i = (i + list.length) % list.length;
  topMenuIndex = i;
  tops.forEach((x, k) => x.classList.toggle("open", k === i));
  const r = tops[i].getBoundingClientRect();
  showMenu(list[i][1](), { x: r.left, y: r.bottom + 2 }, { anchor: tops[i], onClose: () => { tops.forEach((x) => x.classList.remove("open")); topMenuIndex = -1; }, onArrow: (d) => openTopMenu(i + d) });
}

function extensionMenu(where, ctx) {
  const items = ext.menuItems(where).filter((m) => cmd.get(m.command) && (!m.when || cmd.evalWhen(m.when)));
  if (!items.length) return [];
  return ["-", ...items.map((m) => ({ label: cmd.label(cmd.get(m.command)), icon: cmd.get(m.command).icon, run: () => cmd.execute(m.command, ctx) }))];
}

// ---------- settings files ----------
const settingsPath = {};
async function openSettings(kind) {
  const file = kind === "keys" ? "keybindings.json" : "settings.json";
  const p = await call("store:path", file);
  settingsPath[kind === "keys" ? "keybindings" : "settings"] = p;
  const st = await call("fs:stat", p);
  if (!st.exists) await call("store:write", file, kind === "keys" ? "[\n]\n" : settings.userTemplate());
  if (editors.getGroups().length === 1) editors.setLayout("columns2");
  const gs = editors.getGroups();
  const defaults = kind === "keys" ? cmd.defaultKeysDocument() : settings.defaultsDocument();
  editors.openVirtual(kind === "keys" ? "default-keybindings" : "default-settings", kind === "keys" ? t("Default Shortcuts") : t("Default Settings"), defaults, { languageId: "json", group: gs[0], focus: false, icon: "lock" });
  await editors.openFile(p, { group: gs[1] });
}

// ---------- welcome page ----------
async function openWelcome(group) {
  const r = await recent();
  return editors.openHtml("welcome", t("Welcome"), (el, doc) => {
    doc.sessionKey = "welcome";
    const action = (ic, label, run, sub) => h("button", { on: { click: run } }, icon(ic), h("span", label), sub ? h("span.sub", sub) : null);
    el.append(h("div.page",
      h("div.welcome-head", h("img", { src: "dist/logo.svg", alt: "" }), h("div", h("h1", "VelloScript Studio"), h("div.lead", t("The editor made for the VelloScript language. Version {0}, VelloScript {1}.", info.version, info.veloVersion || "?")))),
      h("div.welcome-grid",
        h("div", h("h2", t("Start")), h("div.link-list",
          action("note_add", t("New File"), () => cmd.execute("file.new"), cmd.keyLabel("file.new")),
          action("create_new_folder", t("New VelloScript Project…"), () => cmd.execute("build.newProject")),
          action("folder_open", t("Open Folder…"), () => cmd.execute("file.openFolder"), cmd.keyLabel("file.openFolder")),
          action("file_open", t("Open File…"), () => cmd.execute("file.open"), cmd.keyLabel("file.open")),
          action("school", t("Open a VelloScript Example"), () => openExample())),
          h("h2", t("Recent")), h("div.link-list", ...((r.folders || []).slice(0, 6).map((p) => action("folder", basename(p), () => openFolder(p), dirname(p)))), ...((r.files || []).slice(0, 4).map((p) => action("bolt", basename(p), () => openPath(p), dirname(p)))), !(r.folders || []).length && !(r.files || []).length ? h("div.empty", t("Nothing yet.")) : null)),
        h("div", h("h2", t("Learn")), h("div.link-list",
          action("menu_book", t("VelloScript Documentation"), () => cmd.execute("help.docs")),
          action("extension", t("Write an Extension"), () => cmd.execute("help.extensionApi")),
          action("palette", t("Pick a Color Theme"), () => cmd.execute("preferences.colorTheme")),
          action("translate", t("Display Language"), () => cmd.execute("preferences.language"), LANG_NAMES[getLang()])),
          h("h2", t("Shortcuts")), h("div.tips",
            ...[["goto.anything", "Go to a file, line or symbol"], ["commandPalette.show", "Every command"], ["build.run", "Run the program"], ["search.findInFiles", "Find in all files"], ["goto.symbol", "Functions and classes in this file"], ["layout.columns2", "Two columns"]]
              .flatMap(([id, label]) => [h("kbd", cmd.keyLabel(id)), h("span", t(label))]),
            h("kbd", isMac ? "⌘D" : "Ctrl+D"), h("span", t("Select the next match (more cursors)")),
            h("kbd", isMac ? "⇧⌘L" : "Ctrl+Shift+L"), h("span", t("A cursor on every selected line")))))));
  }, { icon: "waving_hand", group });
}

async function openExample() {
  const examples = [
    ["Hello", 'print("Hello, VelloScript!")\n\nlet name = input("Your name: ")\nprint("Nice to meet you, {name}!")\n'],
    ["Classes", "class Shape {\n  name = \"shape\"\n  fn area() = 0\n  fn describe() = \"{self.name} with area {self.area():.2f}\"\n}\n\nclass Circle extends Shape {\n  radius = 1.0\n  fn init(radius) {\n    self.name = \"circle\"\n    self.radius = radius\n  }\n  fn area() = pi * self.radius ** 2\n}\n\nprint(Circle(2).describe())\n"],
    ["Pattern matching", "enum Color { Red, Green, Blue }\n\nfn describe(v) = match v {\n  0 => \"zero\",\n  1..10 => \"small\",\n  str s => \"text: {s}\",\n  [a, b] => \"pair {a}, {b}\",\n  _ => \"something else\"\n}\n\nfor v in [0, 5, \"hi\", [1, 2], 99] {\n  print(describe(v))\n}\n"],
    ["Window with a button", "use ui\n\nvar count = 0\nui.app(\"Counter\", fn() {\n  ui.column(\n    ui.text(\"Clicked {count} times\"),\n    ui.button(\"Click me\", fn() { count += 1 })\n  )\n})\n"],
    ["Math and lists", "use math\n\nlet numbers = [3, 1, 4, 1, 5, 9, 2, 6]\nprint(\"Sorted: {numbers.sorted()}\")\nprint(\"Squares of even numbers: {[n * n for n in numbers if n % 2 == 0]}\")\nprint(\"Primes up to 50: {math.primes(50)}\")\nprint(\"sqrt(2) = {math.sqrt(2):.6f}\")\n"],
  ];
  const r = await quickPick(examples.map(([label, code]) => ({ label: t(label), icon: "bolt", data: code })), { placeholder: t("Open a VelloScript example") });
  if (r) editors.newUntitled({ text: r.data, title: r.label.toLowerCase().replace(/\s+/g, "-") + ".velo" });
}

// ---------- updates ----------
let updateAvailable = null;
async function checkUpdates(manual) {
  try {
    const r = await call("app:check-update");
    if (r.newer) {
      updateAvailable = r;
      renderStatus();
      const dl = t("Download");
      const b = await notify(t("VelloScript Studio {0} is available. You have {1}.", r.latest, r.current), { buttons: [dl, t("Later")], primary: dl });
      if (b === dl) call("app:open-external", r.url);
    } else if (manual) notify(t("You have the newest VelloScript Studio ({0}).", r.current), { kind: "success" });
  } catch (e) { if (manual) notify(t("Could not check for updates: {0}", e.message), { kind: "warning" }); }
}

// ---------- commands ----------
function registerCommands() {
  const R = (id, title, run, extra = {}) => cmd.register(id, { title, run, ...extra });
  const F = "File", V = "View", G = "Go", B = "Run", P = "Preferences", H = "Help", X = "Extensions", L = "Layout";
  R("file.new", "New File", () => editors.newUntitled(), { category: F, icon: "note_add" });
  R("file.open", "Open File…", async () => { for (const p of await call("dialog:open-files")) await openPath(p); }, { category: F, icon: "file_open" });
  R("file.openFolder", "Open Folder…", () => openFolder(), { category: F, icon: "folder_open" });
  R("file.closeFolder", "Close Folder", () => closeFolder(), { category: F });
  R("file.openRecent", "Open Recent…", async () => {
    const r = await recent();
    const items = [...(r.folders || []).map((p) => ({ label: basename(p), description: p, icon: "folder", data: p })), ...(r.files || []).map((p) => ({ label: basename(p), description: p, icon: "draft", data: p }))];
    const x = await quickPick(items, { placeholder: t("Open a recent folder or file"), matchDescription: true });
    if (x) openPath(x.data);
  }, { category: F });
  R("file.save", "Save", () => editors.save(), { category: F, icon: "save" });
  R("file.saveAs", "Save As…", () => editors.saveAs(), { category: F });
  R("file.saveAll", "Save All", () => editors.saveAll(), { category: F });
  R("file.revert", "Revert File", async () => {
    const d = editors.activeDoc();
    if (!d || !d.path) return;
    const info2 = await call("fs:read-file", d.path);
    d.model.setValue(info2.text);
    d.savedAlt = d.model.getAlternativeVersionId();
    editors.renderTabs();
  }, { category: F });
  R("window.new", "New Window", () => call("app:new-window"), { category: "Window" });
  R("window.close", "Close Window", () => closeWindow(), { category: "Window" });
  R("app.quit", "Exit", async () => { saveSession(); if (!settings.get("workbench.hotExit") && editors.dirtyDocs().length) { await closeWindow(); return; } call("app:quit"); }, { category: "Window" });
  R("view.closeTab", "Close File", () => editors.closeActive(), { category: V });
  R("view.closeAllTabs", "Close All Files", () => editors.closeAll(), { category: V });
  R("view.reopenClosedTab", "Reopen Closed File", () => editors.reopenClosed(), { category: V });
  R("commandPalette.show", "Show All Commands", () => quickopen.open(">"), { category: V, icon: "terminal" });
  R("goto.anything", "Go to Anything…", () => quickopen.open(""), { category: G, icon: "search" });
  R("goto.symbol", "Go to Symbol…", () => quickopen.open("@"), { category: G, icon: "function" });
  R("goto.symbolInProject", "Go to Symbol in Folder…", () => quickopen.projectSymbols(), { category: G });
  R("goto.line", "Go to Line…", () => quickopen.open(":"), { category: G, icon: "pin" });
  R("goto.back", "Back", () => editors.navigate(-1), { category: G });
  R("goto.forward", "Forward", () => editors.navigate(1), { category: G });
  R("goto.nextProblem", "Next Problem", () => cmd.execute("editor.action.marker.nextInFiles"), { category: G });
  R("goto.previousProblem", "Previous Problem", () => cmd.execute("editor.action.marker.prevInFiles"), { category: G });
  R("goto.nextResult", "Next Result", () => searchView.step(1), { category: G });
  R("goto.previousResult", "Previous Result", () => searchView.step(-1), { category: G });
  R("search.findInFiles", "Find in Files…", () => { showView("search"); const ed = editors.activeEditor(); const sel = ed && ed.getModel() ? ed.getModel().getValueInRange(ed.getSelection()) : ""; searchView.focus(sel && !sel.includes("\n") ? sel : ""); }, { category: "Find", icon: "manage_search" });
  R("search.replaceInFiles", "Replace in Files…", () => { showView("search"); searchView.focus("", { replace: true }); }, { category: "Find" });
  R("build.run", "Run", () => build.run(), { category: B, icon: "play_arrow" });
  R("build.check", "Check for Errors", () => build.check(), { category: B, icon: "fact_check" });
  R("build.choose", "Run With…", () => build.choose(), { category: B, icon: "construction" });
  R("build.stop", "Stop", () => build.stop(), { category: B, icon: "stop" });
  for (const s of build.BUILTIN) if (!["run", "check"].includes(s.id)) R("build." + s.id, s.name.replace(/^VelloScript: /, ""), () => build.runSystem(s), { category: B, icon: s.icon });
  R("build.newProject", "New VelloScript Project…", () => build.newProject(), { category: B, icon: "create_new_folder" });
  R("tools.runCommand", "Run a Command…", async () => {
    const line = await inputBox({ title: t("Run a Command"), prompt: t("Runs in the open folder. The output goes to the Output panel."), placeholder: "velo version" });
    if (!line) return;
    const parts = line.match(/"[^"]*"|\S+/g).map((p) => p.replace(/^"|"$/g, ""));
    if (parts[0] === "velo") return build.runSystem({ id: "custom", name: line, args: () => parts.slice(1), input: true, noFile: true });
    const shell = settings.get("terminal.shell");
    const raw = shell ? { cmd: shell, args: [window.studio.platform === "win32" ? "/c" : "-c", line] } : { cmd: line, args: [], shell: true };
    togglePanel(true); panel.showPage("output"); panel.showChannel("build"); panel.clear("build");
    panel.append("build", "> " + line + "\n", "sys");
    const r = await build.runProcess(raw.cmd, raw.args, { cwd: root || info.home, shell: raw.shell });
    panel.append("build", r.stdout); if (r.stderr) panel.append("build", r.stderr, "err");
    panel.append("build", `\n[${t("exit code {0}", r.code)}]\n`, r.code ? "err" : "ok");
  }, { category: "Tools", icon: "terminal" });
  R("view.toggleSidebar", "Toggle Side Bar", () => toggleSidebar(), { category: V });
  R("view.togglePanel", "Toggle Panel", () => togglePanel(), { category: V });
  R("view.explorer", "Show Explorer", () => showView("explorer"), { category: V, icon: "folder_copy" });
  R("view.outline", "Show Outline", () => showView("outline"), { category: V, icon: "account_tree" });
  R("view.extensions", "Show Extensions", () => showView("extensions"), { category: V, icon: "extension" });
  R("view.problems", "Show Problems", () => { togglePanel(true); panel.showPage("problems"); }, { category: V });
  R("view.output", "Show Output", () => { togglePanel(true); panel.showPage("output"); }, { category: V });
  R("view.fullScreen", "Toggle Full Screen", () => call("app:toggle-fullscreen"), { category: V });
  R("view.distractionFree", "Toggle Distraction Free Mode", async () => { const on = !document.body.classList.contains("zen"); document.body.classList.toggle("zen", on); await call("app:set-fullscreen", on); }, { category: V });
  R("view.toggleWordWrap", "Toggle Word Wrap", () => settings.update("editor.wordWrap", settings.get("editor.wordWrap") === "off" ? "on" : "off"), { category: V });
  const S = "Selection";
  R("selection.toggleColumn", "Toggle Column Selection Mode", async () => { await settings.update("editor.columnSelection", !settings.get("editor.columnSelection")); editors.focusActive(); }, { category: S });
  R("selection.normal", "Back to Normal Selection", async () => {
    if (settings.get("editor.columnSelection")) await settings.update("editor.columnSelection", false);
    const ed = editors.activeEditor();
    if (ed && ed.getModel()) ed.setPosition(ed.getPosition());
    editors.focusActive();
  }, { category: S });
  R("view.toggleMinimap", "Toggle Minimap", () => settings.update("editor.minimap", !settings.get("editor.minimap")), { category: V });
  let zoom = 0;
  const setZoom = (z) => { zoom = Math.max(-5, Math.min(8, z)); document.body.style.zoom = String(1 + zoom * 0.1); for (const g of editors.getGroups()) g.editor.layout(); };
  R("view.zoomIn", "Zoom In", () => setZoom(zoom + 1), { category: V });
  R("view.zoomOut", "Zoom Out", () => setZoom(zoom - 1), { category: V });
  R("view.zoomReset", "Reset Zoom", () => setZoom(0), { category: V });
  for (const [k, v] of Object.entries({ single: "Single", columns2: "Two Columns", columns3: "Three Columns", rows2: "Two Rows", grid4: "Grid of Four" })) R("layout." + k, v, () => editors.setLayout(k), { category: L, icon: "view_column" });
  R("layout.closeGroup", "Close Group", () => { editors.closeGroup(); editors.focusActive(); }, { category: L });
  R("layout.splitRight", "Split Editor Right", () => {
    const d = editors.activeDoc();
    const cur = editors.getActiveGroup();
    const n = editors.getGroups().length;
    if (n === 1) editors.setLayout("columns2");
    else if (n === 2 && editors.getGroups().indexOf(cur) === 1) editors.setLayout("columns3");
    const gs = editors.getGroups();
    const to = gs[gs.indexOf(cur) + 1] || gs[gs.length - 1];
    if (d && d.path) editors.openFile(d.path, { group: to });
  }, { category: L });
  for (const n of [1, 2, 3, 4]) {
    cmd.register("group.focus" + n, { title: t("Focus Group {0}", n), category: L, run: () => editors.focusGroup(n), palette: n <= 2 });
    cmd.register("group.moveTo" + n, { title: t("Move File to Group {0}", n), category: L, run: () => editors.moveActiveToGroup(n), palette: n <= 2 });
  }
  R("group.focusNext", "Focus Next Group", () => editors.focusNextGroup(1), { category: L });
  R("group.focusPrevious", "Focus Previous Group", () => editors.focusNextGroup(-1), { category: L });
  for (let n = 1; n <= 8; n++) cmd.register("tab.go" + n, { title: `Tab ${n}`, run: () => editors.goTab(n), palette: false });
  cmd.register("tab.goLast", { title: "Last Tab", run: () => editors.goTab(-1), palette: false });
  R("tab.next", "Next Tab", () => editors.nextTab(1), { category: V });
  R("tab.previous", "Previous Tab", () => editors.nextTab(-1), { category: V });
  R("edit.deleteToLineEnd", "Delete to End of Line", () => editAt((ed, s) => ({ range: new monaco.Range(s.positionLineNumber, s.positionColumn, s.positionLineNumber, ed.getModel().getLineMaxColumn(s.positionLineNumber)), text: "" })), { category: "Edit" });
  R("edit.deleteToLineStart", "Delete to Start of Line", () => editAt((ed, s) => ({ range: new monaco.Range(s.positionLineNumber, 1, s.positionLineNumber, s.positionColumn), text: "" })), { category: "Edit" });
  R("edit.zenWrap", "Wrap Paragraph at Ruler", () => {
    const ed = editors.activeEditor();
    if (!ed) return;
    const width = (settings.get("editor.rulers")[0]) || settings.get("editor.wordWrapColumn") || 80;
    const s = ed.getSelection();
    const m = ed.getModel();
    const r = new monaco.Range(s.startLineNumber, 1, s.endLineNumber, m.getLineMaxColumn(s.endLineNumber));
    const text = m.getValueInRange(r);
    const ind = (/^\s*(#\s?)?/.exec(text) || [""])[0];
    const words = text.split(/\s+/).map((w) => w.replace(/^#$/, "")).filter(Boolean);
    const lines = []; let cur = ind;
    for (const w of words) { if (cur.length + w.length + 1 > width && cur.trim()) { lines.push(cur.trimEnd()); cur = ind; } cur += (cur === ind ? "" : " ") + w; }
    if (cur.trim()) lines.push(cur.trimEnd());
    ed.executeEdits("wrap", [{ range: r, text: lines.join(m.getEOL()) }]);
  }, { category: "Edit" });
  R("velo.insertSnippet", "Insert Snippet…", async () => {
    const ed = editors.activeEditor();
    if (!ed) return;
    const { SNIPPETS } = await import("./velo/language.js");
    const r = await quickPick(SNIPPETS.map(([p, body, d]) => ({ label: p, description: t(d), icon: "code_blocks", data: body })), { placeholder: t("Insert a VelloScript snippet"), matchDescription: true, restoreFocusTo: () => ed.focus() });
    if (r) { ed.focus(); ed.getContribution("snippetController2").insert(r.data); }
  }, { category: "VelloScript", icon: "code_blocks" });
  R("velo.format", "Format VelloScript File", () => cmd.execute("editor.action.formatDocument"), { category: "VelloScript" });
  R("velo.reference", "VelloScript: Look Up a Module…", async () => {
    const items = [];
    for (const [name, m] of Object.entries(API.modules)) items.push({ label: name, description: m.description, icon: "deployed_code", data: { name } });
    const r = await quickPick(items, { placeholder: t("VelloScript standard modules"), matchDescription: true });
    if (!r) return;
    const mod = API.modules[r.data.name];
    const r2 = await quickPick(mod.members.map((x) => ({ label: x.kind === "constant" ? x.name : `${x.name}(${(x.params || []).join(", ")})`, description: x.kind, data: x })), { placeholder: t("Insert from {0}", r.data.name) });
    if (!r2) return;
    const ed = editors.activeEditor();
    if (ed) { ed.focus(); ed.getContribution("snippetController2").insert(`${r.data.name}.${r2.data.name}${r2.data.kind === "constant" ? "" : "($0)"}`); }
  }, { category: "VelloScript", icon: "deployed_code" });
  R("preferences.settings", "Open Settings", () => openSettings("settings"), { category: P, icon: "settings" });
  R("preferences.keybindings", "Open Keyboard Shortcuts", () => openSettings("keys"), { category: P, icon: "keyboard" });
  R("preferences.colorTheme", "Color Theme…", async () => {
    const cur = settings.get("workbench.colorTheme");
    const r = await quickPick(themes.list().map((th) => ({ label: th.name, description: th.type === "light" ? t("light") : t("dark"), icon: th.name === cur ? "check" : "palette", data: th.name })), {
      placeholder: t("Pick a color theme (the arrows preview it)"),
      onActive: (it) => it && themes.apply(it.data),
      restoreFocusTo: editors.focusActive,
    });
    if (r) settings.update("workbench.colorTheme", r.data); else themes.apply(cur);
  }, { category: P, icon: "palette" });
  R("preferences.language", "Display Language…", async () => {
    const cur = settings.get("workbench.language");
    const r = await quickPick([...Object.entries(LANG_NAMES).map(([k, v]) => ({ label: v, description: k === "en" ? t("default") : "", icon: cur === k ? "check" : "translate", data: k })),
      { label: t("Automatic (system language)"), icon: cur === "auto" ? "check" : "computer", data: "auto" }], { placeholder: t("Language of the interface"), restoreFocusTo: editors.focusActive });
    if (r && r.data !== cur) { langPicked = true; await settings.update("workbench.language", r.data); }
  }, { category: P, icon: "translate" });
  R("preferences.font", "Font Size…", async () => {
    const r = await quickPick([11, 12, 13, 14, 15, 16, 18, 20, 22, 24].map((n) => ({ label: n + " px", icon: n === settings.get("editor.fontSize") ? "check" : "format_size", data: n })), { placeholder: t("Editor font size") });
    if (r) settings.update("editor.fontSize", r.data);
  }, { category: P });
  R("extensions.reload", "Reload Extensions", () => ext.reload(), { category: X, icon: "refresh" });
  R("extensions.openFolder", "Open Extensions Folder", async () => call("app:show-in-folder", (await call("ext:dir")) + (window.studio.platform === "win32" ? "\\." : "/.")), { category: X });
  R("extensions.installFromFile", "Install Extension from File…", async () => {
    const files = await call("dialog:open-files", { filters: [{ name: "Extension", extensions: ["zip", "velox"] }] });
    if (files[0]) ext.installFrom(files[0]);
  }, { category: X, icon: "upload_file" });
  R("extensions.installFromFolder", "Install Extension from Folder…", async () => { const d = await call("dialog:open-folder"); if (d) ext.installFrom(d); }, { category: X });
  R("extensions.create", "Create a New Extension…", async () => {
    const display = await inputBox({ title: t("New Extension"), prompt: t("Name shown to people, for example \"Todo Highlighter\""), validate: (v) => (v.trim() ? null : t("Type a name.")) });
    if (!display) return;
    const name = display.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-extension";
    try {
      const dir = await call("ext:scaffold", name, display.trim());
      await ext.reload();
      const b = await notify(t("Created the extension {0}. Its command \"Say Hello\" is in the Command Palette.", display), { kind: "success", buttons: [t("Open Its Folder"), t("Read the API")] });
      if (b === t("Open Its Folder")) { await openFolder(dir); await editors.openFile(join(dir, "extension.js")); }
      else if (b) cmd.execute("help.extensionApi");
    } catch (e) { notify(e.message, { kind: "error" }); }
  }, { category: X, icon: "add_box" });
  R("help.welcome", "Welcome", () => openWelcome(), { category: H, icon: "waving_hand" });
  R("help.docs", "VelloScript Documentation", () => call("app:open-external", "https://iagolirapasssos.github.io/velo-lang/docs/getting-started.html"), { category: H, icon: "menu_book" });
  R("help.extensionApi", "Extension API", () => call("app:open-external", "https://github.com/iagolirapasssos/velo-lang/blob/main/studio/docs/EXTENSIONS.md"), { category: H, icon: "extension" });
  R("help.playground", "VelloScript Playground", () => call("app:open-external", "https://iagolirapasssos.github.io/velo-lang/playground.html"), { category: H });
  R("help.repository", "VelloScript on GitHub", () => call("app:open-external", "https://github.com/iagolirapasssos/velo-lang"), { category: H });
  R("help.reportIssue", "Report a Problem", () => call("app:open-external", "https://github.com/iagolirapasssos/velo-lang/issues"), { category: H });
  R("help.shortcuts", "Keyboard Shortcuts Reference", () => openSettings("keys"), { category: H });
  R("help.checkUpdates", "Check for Updates", () => checkUpdates(true), { category: H });
  R("help.about", "About VelloScript Studio", () => ask(`VelloScript Studio ${info.version}`, [t("OK")], { type: "info", detail: `VelloScript ${info.veloVersion || "?"}\n${info.web ? t("Web version, in your browser") : `Electron ${info.electron}\n${info.platform} ${info.arch}`}\n\n${t("Code editor component: Monaco Editor (MIT). Icons: Material Symbols (Apache 2.0).")}` }), { category: H, icon: "info" });
  R("help.desktopApp", "Get the Desktop App", () => call("app:open-external", "https://iagolirapasssos.github.io/velo-lang/#studio"), { category: H, icon: "download" });
  if (WEB) {
    R("file.download", "Download File", async () => { const d = editors.activeDoc(); if (!d || !d.path) { notify(t("Save the file first, then download it."), { kind: "info" }); return; } if (editors.isDirty(d)) await editors.save(d); await window.studio.download(d.path); }, { category: F, icon: "download" });
    R("file.downloadFolder", "Download Folder as .zip", async () => { if (!root) { notify(t("Open a folder first."), { kind: "info" }); return; } await editors.saveAll(); await window.studio.download(root); }, { category: F, icon: "folder_zip" });
    R("file.upload", "Upload Files…", async () => { if (!root) { notify(t("Open a folder first."), { kind: "info" }); return; } const list = await window.studio.upload(root); if (list.length) { openPath(list[0]); } }, { category: F, icon: "upload" });
  }
  R("developer.toggleDevTools", "Toggle Developer Tools", () => call("app:devtools"), { category: "Developer" });
  R("developer.reload", "Reload Window", () => restart(), { category: "Developer" });
  R("developer.inspectTokens", "Inspect Editor Tokens", () => cmd.execute("editor.action.inspectTokens"), { category: "Developer" });
  R("edit.undo", "Undo", () => { const ed = editors.activeEditor(); if (ed) { ed.focus(); ed.trigger("menu", "undo", null); } }, { category: "Edit" });
  R("edit.redo", "Redo", () => { const ed = editors.activeEditor(); if (ed) { ed.focus(); ed.trigger("menu", "redo", null); } }, { category: "Edit" });
}

function editAt(fn) {
  const ed = editors.activeEditor();
  if (!ed) return;
  ed.executeEdits("cmd", ed.getSelections().map((s) => fn(ed, s)));
}

// right-click in the editor: extension items
document.addEventListener("contextmenu", (e) => { if (!e.target.closest(".monaco-editor") && !e.target.closest("input, textarea, .output")) e.preventDefault(); });

boot().catch((e) => {
  console.error(e);
  document.body.append(h("pre", { style: { position: "fixed", inset: "40px", color: "var(--error)", whiteSpace: "pre-wrap", zIndex: 999 } }, "VelloScript Studio could not start:\n" + (e.stack || e)));
});

export { parseJsonc, closeQuickPick };
