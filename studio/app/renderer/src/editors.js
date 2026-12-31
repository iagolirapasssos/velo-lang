// Open files, tabs and editor groups (split layouts), saving, and the session that comes back on restart.
import * as monaco from "./monaco.js";
import { h, icon, basename, dirname, extname, relative, samePath, Emitter, debounce, call, isMac, $ } from "./util.js";
import { t } from "./i18n.js";
import * as settings from "./settings.js";
import * as cmd from "./commands.js";
import { notify, showMenu, ask } from "./ui.js";
import { LANG } from "./velo/language.js";
import { formatVelo } from "./velo/format.js";

export const onDidChangeActive = new Emitter();
export const onDidOpen = new Emitter();
export const onDidClose = new Emitter();
export const onDidSave = new Emitter();
export const onDidChangeContent = new Emitter();
export const onDidChangeTabs = new Emitter();
export const onDidChangeCursor = new Emitter();

const docs = new Map(); // key -> doc
let groups = [];
let activeGroup = null;
let layout = "single";
let untitledSeq = 0;
const closedStack = [];
let host = null; // workbench callbacks: { root(), revealInTree(path), breadcrumbsSymbols(model, pos) }
let container = null;

export const allDocs = () => [...docs.values()];
export const dirtyDocs = () => allDocs().filter(isDirty);
export const getGroups = () => groups;
export const getActiveGroup = () => activeGroup;
export const activeDoc = () => (activeGroup && activeGroup.active) || null;
export const activeEditor = () => (activeGroup && activeGroup.active && activeGroup.active.kind === "text" ? activeGroup.editor : null);
export const getLayout = () => layout;
export const isDirty = (d) => d.kind === "text" && !d.readOnly && (d.untitled ? d.model.getValueLength() > 0 || d.restoredDirty : d.model.getAlternativeVersionId() !== d.savedAlt);

// ---------- languages by file ----------
const LANG_BY_EXT = { ".velo": LANG, ".vello": LANG, ".js": "javascript", ".mjs": "javascript", ".cjs": "javascript", ".ts": "typescript", ".py": "python", ".cpp": "cpp", ".cc": "cpp", ".cxx": "cpp", ".c": "cpp", ".h": "cpp", ".hpp": "cpp", ".md": "markdown", ".json": "json", ".jsonc": "json", ".html": "html", ".htm": "html", ".css": "css", ".sh": "shell", ".bash": "shell", ".yml": "yaml", ".yaml": "yaml", ".xml": "xml", ".svg": "xml", ".ini": "ini", ".toml": "ini", ".txt": "plaintext" };
const extraLangs = new Map(); // ".ext" -> languageId (from extensions)
export function registerLanguageExtension(ext, id) { extraLangs.set(ext.toLowerCase(), id); }
export function languageFor(path) {
  const e = extname(path);
  return extraLangs.get(e) || LANG_BY_EXT[e] || (basename(path).toLowerCase() === "dockerfile" ? "plaintext" : "plaintext");
}
export function fileIcon(path, isDir, open) {
  if (isDir) return { name: open ? "folder_open" : "folder", cls: "ext-folder" };
  const e = extname(path);
  if (e === ".velo" || e === ".vello") return { name: "bolt", cls: "ext-velo" };
  return { name: { ".js": "javascript", ".mjs": "javascript", ".ts": "javascript", ".py": "code", ".cpp": "code", ".c": "code", ".h": "code", ".md": "article", ".json": "data_object", ".html": "html", ".css": "css", ".png": "image", ".jpg": "image", ".svg": "image", ".zip": "folder_zip", ".txt": "description" }[e] || "draft", cls: "" };
}

// ---------- editor options ----------
function editorOptions(languageId) {
  const g = (k) => settings.get(k, languageId);
  const ww = g("editor.wordWrap");
  return {
    fontSize: g("editor.fontSize"),
    fontFamily: g("editor.fontFamily"),
    fontLigatures: g("editor.fontLigatures"),
    lineHeight: g("editor.lineHeight") || 0,
    wordWrap: ww === "bounded" ? "bounded" : ww === "on" ? "on" : "off",
    wordWrapColumn: g("editor.wordWrapColumn"),
    minimap: { enabled: !!g("editor.minimap"), renderCharacters: !!g("editor.minimapRenderCharacters"), scale: 1, showSlider: "mouseover" },
    lineNumbers: g("editor.lineNumbers"),
    rulers: g("editor.rulers"),
    renderWhitespace: g("editor.renderWhitespace"),
    cursorStyle: g("editor.cursorStyle"),
    cursorBlinking: g("editor.cursorBlinking"),
    cursorSmoothCaretAnimation: "on",
    smoothScrolling: g("editor.smoothScrolling"),
    bracketPairColorization: { enabled: !!g("editor.bracketPairColorization") },
    guides: { indentation: !!g("editor.indentGuides"), bracketPairs: "active" },
    stickyScroll: { enabled: !!g("editor.stickyScroll") },
    scrollBeyondLastLine: !!g("editor.scrollBeyondLastLine"),
    wordBasedSuggestions: g("editor.wordBasedSuggestions") ? "allDocuments" : "off",
    suggestOnTriggerCharacters: !!g("editor.suggestOnTriggerCharacters"),
    acceptSuggestionOnEnter: g("editor.acceptSuggestionOnEnter"),
    inlayHints: { enabled: g("editor.inlayHints") ? "on" : "off" },
    linkedEditing: !!g("editor.linkedEditing"),
    mouseWheelZoom: !!g("editor.mouseWheelZoom"),
    multiCursorModifier: g("editor.multiCursorModifier"),
    columnSelection: !!g("editor.columnSelection"),
    automaticLayout: true,
    fixedOverflowWidgets: true,
    padding: { top: 6 },
    renderLineHighlight: "all",
    occurrencesHighlight: "singleFile",
    selectionHighlight: true,
    matchBrackets: "always",
    folding: true,
    showFoldingControls: "mouseover",
    dragAndDrop: true,
    copyWithSyntaxHighlighting: false,
    emptySelectionClipboard: true,
    find: { addExtraSpaceOnTop: false, seedSearchStringFromSelection: "selection", autoFindInSelection: "multiline" },
    suggest: { showStatusBar: true, preview: true, showWords: true },
    quickSuggestions: { other: true, comments: false, strings: false },
    parameterHints: { enabled: true, cycle: true },
    colorDecorators: true,
    contextmenu: true,
    "semanticHighlighting.enabled": true,
    tabCompletion: "on",
    snippetSuggestions: "inline",
  };
}

export function applySettings() {
  for (const g of groups) {
    const d = g.active;
    g.editor.updateOptions(editorOptions(d && d.kind === "text" ? d.languageId : undefined));
  }
  for (const d of docs.values()) if (d.kind === "text") applyModelOptions(d);
  document.body.classList.toggle("hide-tabs", !settings.get("workbench.tabs.visible"));
}
function applyModelOptions(d) {
  const lang = d.languageId;
  const opts = { tabSize: settings.get("editor.tabSize", lang), insertSpaces: settings.get("editor.insertSpaces", lang) };
  if (settings.get("editor.detectIndentation", lang) && !d.indentDetected) {
    d.model.detectIndentation(opts.insertSpaces, opts.tabSize);
    d.indentDetected = true;
    const o = d.model.getOptions();
    if (d.model.getLineCount() < 3) d.model.updateOptions(opts);
    else d.model.updateOptions({ tabSize: o.tabSize, insertSpaces: o.insertSpaces });
  } else if (!settings.get("editor.detectIndentation", lang)) d.model.updateOptions(opts);
}

// ---------- groups ----------
let groupSeq = 0;
function createGroup() {
  const id = ++groupSeq;
  const tabs = h("div.tabs", { role: "tablist" });
  const crumbs = h("div.breadcrumbs");
  const monacoHost = h("div.monaco-host");
  const htmlHost = h("div.html-host");
  const emptyHint = h("div.group-empty",
    h("div", h("img.logo-big", { src: "dist/logo.svg", alt: "" }),
      h("div.hints",
        h("span", t("Go to File")), h("span", h("kbd", cmd.keyLabel("goto.anything") || "Ctrl+P")),
        h("span", t("Command Palette")), h("span", h("kbd", cmd.keyLabel("commandPalette.show") || "Ctrl+Shift+P")),
        h("span", t("Run")), h("span", h("kbd", cmd.keyLabel("build.run") || "Ctrl+B")),
        h("span", t("Find in Files")), h("span", h("kbd", cmd.keyLabel("search.findInFiles") || "Ctrl+Shift+F")))));
  const body = h("div.body", monacoHost, htmlHost, emptyHint, h("div.drop-zone"));
  const closeGroupBtn = h("button.group-close", { title: t("Close Group"), "aria-label": t("Close Group") }, icon("close", "small"));
  const el = h("div.group.empty-group", { dataset: { group: id } }, tabs, crumbs, body, closeGroupBtn);
  const editor = monaco.editor.create(monacoHost, { ...editorOptions(), model: null, theme: "velo-theme", ariaLabel: "Editor" });
  const g = { id, el, tabs, crumbs, monacoHost, htmlHost, emptyHint, editor, docs: [], active: null, viewStates: new Map() };
  editor.onDidFocusEditorText(() => { setActiveGroup(g); cmd.setContext("editorTextFocus", true); cmd.setContext("editorFocus", true); });
  editor.onDidBlurEditorText(() => { cmd.setContext("editorTextFocus", false); cmd.setContext("editorFocus", false); });
  editor.onDidChangeCursorPosition((e) => {
    if (g === activeGroup) onDidChangeCursor.fire({ editor, e });
    renderCrumbs(g);
    if (e.reason === 3 /* explicit jump */ || e.source === "api") pushNav(g);
  });
  editor.onDidChangeCursorSelection(() => { if (g === activeGroup) onDidChangeCursor.fire({ editor }); });
  editor.onMouseDown(() => setActiveGroup(g));
  el.addEventListener("mousedown", () => setActiveGroup(g), true);
  // drag a tab or a file to this group
  el.addEventListener("dragover", (e) => {
    if (e.dataTransfer.types.includes("application/x-velo-tab") || e.dataTransfer.types.includes("application/x-velo-path") || e.dataTransfer.types.includes("Files")) { e.preventDefault(); el.classList.add("dropping"); }
  });
  el.addEventListener("dragleave", (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove("dropping"); });
  el.addEventListener("drop", async (e) => {
    el.classList.remove("dropping");
    const tab = e.dataTransfer.getData("application/x-velo-tab");
    const p = e.dataTransfer.getData("application/x-velo-path");
    if (tab) { e.preventDefault(); e.stopPropagation(); const d = docs.get(tab); if (d) moveDoc(d, groupOf(d), g); return; }
    if (p) { e.preventDefault(); e.stopPropagation(); openFile(p, { group: g }); return; }
    if (e.dataTransfer.files.length) {
      e.preventDefault(); e.stopPropagation();
      for (const f of e.dataTransfer.files) { const fp = window.studio.pathForFile(f); if (fp) host.openPath(fp, { group: g }); }
    }
  });
  closeGroupBtn.addEventListener("click", () => { closeGroup(g); focusActive(); });
  tabs.addEventListener("dblclick", (e) => { if (e.target === tabs || e.target.classList.contains("tabs-fill")) newUntitled({ group: g }); });
  return g;
}

function setActiveGroup(g) {
  if (activeGroup === g) return;
  activeGroup = g;
  for (const x of groups) x.el.classList.toggle("focused", x === g);
  onDidChangeActive.fire(g.active);
  host && host.saveSession();
}

const LAYOUTS = {
  single: { n: 1, cls: "", cols: "1fr", rows: "1fr" },
  columns2: { n: 2, cls: "", cols: "1fr 1fr", rows: "1fr" },
  columns3: { n: 3, cls: "", cols: "1fr 1fr 1fr", rows: "1fr" },
  rows2: { n: 2, cls: "rows", cols: "1fr", rows: "1fr 1fr" },
  grid4: { n: 4, cls: "grid", cols: "1fr 1fr", rows: "1fr 1fr" },
};

export function setLayout(name) {
  const L = LAYOUTS[name] || LAYOUTS.single;
  layout = LAYOUTS[name] ? name : "single";
  while (groups.length < L.n) { const g = createGroup(); groups.push(g); container.append(g.el); }
  while (groups.length > L.n) {
    const g = groups.pop();
    const target = groups[groups.length - 1];
    for (const d of [...g.docs]) moveDoc(d, g, target, { focus: false });
    g.editor.dispose();
    g.el.remove();
    if (activeGroup === g) activeGroup = target;
  }
  container.className = L.cls;
  container.style.gridTemplateColumns = L.cols;
  container.style.gridTemplateRows = L.rows;
  if (!activeGroup || !groups.includes(activeGroup)) activeGroup = groups[0];
  for (const x of groups) x.el.classList.toggle("focused", x === activeGroup);
  for (const g of groups) g.editor.layout();
  host && host.saveSession();
}

/** Removes one group of a split layout. Files still open in it move to the group next to it. */
export function closeGroup(g = activeGroup) {
  const i = groups.indexOf(g);
  if (i < 0 || groups.length < 2) return;
  const wasActive = g === activeGroup;
  const target = groups[i - 1] || groups[i + 1];
  const shown = target.active;
  for (const d of [...g.docs]) moveDoc(d, g, target, { focus: false });
  if (shown && !wasActive) show(target, shown);
  groups.splice(i, 1);
  g.editor.dispose();
  g.el.remove();
  if (wasActive) activeGroup = target;
  setLayout({ 1: "single", 2: "columns2", 3: "columns3" }[groups.length]);
  if (wasActive) onDidChangeActive.fire(target.active);
}

export function focusGroup(n) {
  if (n > groups.length) setLayout(n === 2 ? "columns2" : n === 3 ? "columns3" : "grid4");
  const g = groups[n - 1];
  setActiveGroup(g);
  focusActive();
}
export function focusNextGroup(dir) {
  const i = groups.indexOf(activeGroup);
  const g = groups[(i + dir + groups.length) % groups.length];
  setActiveGroup(g);
  focusActive();
}
export function moveActiveToGroup(n) {
  const d = activeDoc();
  if (!d) return;
  if (n > groups.length) setLayout(n === 2 ? "columns2" : n === 3 ? "columns3" : "grid4");
  moveDoc(d, activeGroup, groups[n - 1]);
}
export function focusActive() {
  const d = activeDoc();
  if (d && d.kind === "text") activeGroup.editor.focus();
  else if (d && d.el) d.el.focus && d.el.focus();
}

const groupOf = (d) => groups.find((g) => g.docs.includes(d));

function moveDoc(d, from, to, opts = {}) {
  if (!from || from === to) return;
  const vs = from.viewStates.get(d);
  removeFromGroup(d, from);
  if (!to.docs.includes(d)) to.docs.push(d);
  if (vs) to.viewStates.set(d, vs);
  show(to, d);
  if (opts.focus !== false) { setActiveGroup(to); focusActive(); }
  renderTabs(from); renderTabs(to);
  host && host.saveSession();
}

function removeFromGroup(d, g) {
  const i = g.docs.indexOf(d);
  if (i < 0) return;
  if (g.active === d) g.viewStates.set(d, d.kind === "text" ? g.editor.saveViewState() : null);
  g.docs.splice(i, 1);
  if (g.active === d) {
    const next = g.docs[Math.min(i, g.docs.length - 1)] || null;
    if (next) show(g, next);
    else { g.active = null; g.editor.setModel(null); detachHtml(g); g.el.classList.add("empty-group"); g.el.classList.remove("html"); renderCrumbs(g); if (g === activeGroup) onDidChangeActive.fire(null); }
  }
}

function detachHtml(g) { g.htmlHost.textContent = ""; }

function show(g, d) {
  if (g.active && g.active !== d && g.active.kind === "text") g.viewStates.set(g.active, g.editor.saveViewState());
  g.active = d;
  g.el.classList.remove("empty-group");
  if (d.kind === "text") {
    g.el.classList.remove("html");
    detachHtml(g);
    if (g.editor.getModel() !== d.model) g.editor.setModel(d.model);
    g.editor.updateOptions({ ...editorOptions(d.languageId), readOnly: !!d.readOnly });
    const vs = g.viewStates.get(d);
    if (vs) g.editor.restoreViewState(vs);
  } else {
    g.el.classList.add("html");
    g.editor.setModel(null);
    detachHtml(g);
    g.htmlHost.append(d.el);
    if (d.onShow) d.onShow();
  }
  renderTabs(g);
  renderCrumbs(g);
  if (g === activeGroup) onDidChangeActive.fire(d);
  if (d.path && settings.get("files.autoReveal") && host) host.revealInTree(d.path, false);
}

// ---------- tabs ----------
function tabTitle(d) { return d.title || (d.path ? basename(d.path) : "Untitled"); }
function tabDescription(d, g) {
  if (!d.path) return "";
  const same = allDocs().filter((x) => x !== d && x.path && basename(x.path) === basename(d.path));
  if (!same.length) return "";
  return basename(dirname(d.path));
}

export function renderTabs(g) {
  if (!g) { groups.forEach(renderTabs); return; }
  g.tabs.textContent = "";
  for (const d of g.docs) {
    const ic = d.icon ? { name: d.icon, cls: "" } : fileIcon(d.path || ".velo", false);
    const closeBtn = h("button.close", { title: t("Close") + (cmd.keyLabel("view.closeTab") ? ` (${cmd.keyLabel("view.closeTab")})` : ""), "aria-label": t("Close") }, icon("close", "small"));
    const tab = h("div.tab" + (d === g.active ? ".active" : "") + (isDirty(d) ? ".dirty" : "") + (d.preview ? ".preview" : "") + (d.hasError ? ".has-error" : ""),
      { role: "tab", draggable: true, title: d.path || tabTitle(d), dataset: { key: d.key } },
      icon(ic.name, "small " + ic.cls), h("span.tlabel", tabTitle(d)), tabDescription(d, g) ? h("span.tdesc", tabDescription(d, g)) : null, closeBtn);
    tab.addEventListener("mousedown", (e) => {
      if (e.button === 1) { e.preventDefault(); closeDoc(d, g); return; }
      if (e.button === 0 && !e.target.closest(".close")) { show(g, d); setActiveGroup(g); setTimeout(focusActive); }
    });
    tab.addEventListener("dblclick", () => { if (d.preview) { d.preview = false; renderTabs(g); } });
    closeBtn.addEventListener("click", (e) => { e.stopPropagation(); closeDoc(d, g); });
    tab.addEventListener("contextmenu", (e) => { e.preventDefault(); tabMenu(d, g, e); });
    tab.addEventListener("dragstart", (e) => { e.dataTransfer.setData("application/x-velo-tab", d.key); if (d.path) e.dataTransfer.setData("text/plain", d.path); });
    tab.addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("application/x-velo-tab")) { e.preventDefault(); tab.classList.add("drop-before"); } });
    tab.addEventListener("dragleave", () => tab.classList.remove("drop-before"));
    tab.addEventListener("drop", (e) => {
      tab.classList.remove("drop-before");
      const key = e.dataTransfer.getData("application/x-velo-tab");
      const md = docs.get(key);
      if (!md || md === d) return;
      e.preventDefault(); e.stopPropagation();
      const from = groupOf(md);
      if (from !== g) { removeFromGroup(md, from); renderTabs(from); }
      else g.docs.splice(g.docs.indexOf(md), 1);
      g.docs.splice(g.docs.indexOf(d), 0, md);
      show(g, md);
      setActiveGroup(g);
    });
    g.tabs.append(tab);
  }
  g.tabs.append(h("div.tabs-fill"));
  const act = g.tabs.querySelector(".tab.active");
  if (act) act.scrollIntoView({ block: "nearest", inline: "nearest" });
  onDidChangeTabs.fire(g);
}

function tabMenu(d, g, e) {
  showMenu([
    { label: t("Close"), keys: cmd.keyLabel("view.closeTab"), run: () => closeDoc(d, g) },
    { label: t("Close Others"), run: () => closeMany(g.docs.filter((x) => x !== d), g) },
    { label: t("Close Tabs to the Right"), run: () => closeMany(g.docs.slice(g.docs.indexOf(d) + 1), g) },
    { label: t("Close Saved"), run: () => closeMany(g.docs.filter((x) => !isDirty(x)), g) },
    { label: t("Close All"), keys: cmd.keyLabel("view.closeAllTabs"), run: () => closeMany([...g.docs], g) },
    "-",
    { label: t("Copy Path"), hidden: !d.path, run: () => navigator.clipboard.writeText(d.path) },
    { label: t("Copy Relative Path"), hidden: !d.path, run: () => navigator.clipboard.writeText(relative(host.root(), d.path)) },
    { label: t("Reveal in Side Bar"), hidden: !d.path, run: () => host.revealInTree(d.path, true) },
    window.studio.web ? { label: t("Download File"), hidden: !d.path, run: () => window.studio.download(d.path) } : { label: isMac ? t("Reveal in Finder") : t("Show in Folder"), hidden: !d.path, run: () => call("app:show-in-folder", d.path) },
    "-",
    { label: t("Split Right"), run: () => { if (groups.length === 1) setLayout("columns2"); const to = groups[(groups.indexOf(g) + 1) % groups.length]; openDocIn(d, to); } },
    { label: t("Keep Open"), hidden: !d.preview, run: () => { d.preview = false; renderTabs(g); } },
  ], { x: e.clientX, y: e.clientY });
}

function renderCrumbs(g) {
  const d = g.active;
  g.crumbs.textContent = "";
  if (!d || d.kind !== "text") return;
  const parts = d.path ? relative(host.root(), d.path).split(/[\\/]/) : [tabTitle(d)];
  parts.forEach((p, i) => {
    if (i) g.crumbs.append(icon("chevron_right", "tiny"));
    const last = i === parts.length - 1;
    const ic = last ? fileIcon(p, false) : { name: "folder", cls: "ext-folder" };
    g.crumbs.append(h("span.crumb", { on: { click: () => { if (d.path) host.revealInTree(last ? d.path : d.path.split(/[\\/]/).slice(0, d.path.split(/[\\/]/).length - (parts.length - 1 - i)).join(window.studio.platform === "win32" ? "\\" : "/"), true); } } }, icon(ic.name, "tiny " + ic.cls), p));
  });
  const pos = g.editor.getPosition();
  const chain = pos && host.symbolChainAt ? host.symbolChainAt(d.model, pos) : [];
  for (const s of chain) {
    g.crumbs.append(icon("chevron_right", "tiny"));
    g.crumbs.append(h("span.crumb", { on: { click: () => host.gotoSymbolPicker && host.gotoSymbolPicker() } }, icon(s.kind === "class" ? "category" : s.kind === "enum" ? "list" : s.kind === "function" ? "function" : "data_object", "tiny"), s.name));
  }
}

// ---------- documents ----------
function keyOf(path) { return "file:" + (window.studio.platform === "win32" ? path.toLowerCase() : path); }
export const findDoc = (path) => docs.get(keyOf(path));

function makeTextDoc({ key, path, text, languageId, title, untitled, readOnly, eol, bom, mtime, uri }) {
  const lang = languageId || (path ? languageFor(path) : LANG);
  const model = monaco.editor.createModel(text, lang, uri || (path ? monaco.Uri.file(path) : monaco.Uri.from({ scheme: "untitled", path: title || "Untitled" })));
  if (eol === "CRLF") model.setEOL(monaco.editor.EndOfLineSequence.CRLF);
  const d = { key, kind: "text", path, model, title, untitled, readOnly, eol: eol || "LF", bom, mtime, languageId: lang, savedAlt: model.getAlternativeVersionId() };
  model.onDidChangeContent((e) => {
    if (d.preview) { d.preview = false; }
    const g = groupOf(d);
    if (g) renderTabs(g);
    onDidChangeContent.fire({ doc: d, e });
    scheduleAutoSave(d);
    host && host.saveSessionSoon();
  });
  model.onDidChangeLanguage(() => { d.languageId = model.getLanguageId(); onDidChangeActive.fire(activeDoc()); });
  docs.set(key, d);
  applyModelOptions(d);
  onDidOpen.fire(d);
  return d;
}

/** Opens a file from disk. opts: { group, preview, line, column, focus, selection } */
export async function openFile(path, opts = {}) {
  let d = findDoc(path);
  if (!d) {
    let info;
    try { info = await call("fs:read-file", path); }
    catch (e) {
      if (e.code === "ENOENT") notify(t("The file {0} does not exist.", basename(path)), { kind: "error" });
      else if (e.code === "EBINARY") { notify(t("{0} is not a text file.", basename(path)), { kind: "warning", buttons: [t("Open with the System")] }).then((b) => { if (b) call("app:show-in-folder", path); }); }
      else notify(e.message, { kind: "error" });
      return null;
    }
    d = findDoc(path) || makeTextDoc({ key: keyOf(path), path, text: info.text, eol: info.eol, bom: info.bom, mtime: info.mtime });
    d.preview = !!opts.preview && settings.get("workbench.tabs.preview");
  } else if (!opts.preview && d.preview) d.preview = false;
  openDocIn(d, opts.group || activeGroup, opts);
  return d;
}

function openDocIn(d, g, opts = {}) {
  const already = groupOf(d);
  if (!g.docs.includes(d)) {
    // a new preview replaces the old preview tab of the group
    if (d.preview) {
      const old = g.docs.find((x) => x.preview && x !== d && !isDirty(x));
      if (old) { const i = g.docs.indexOf(old); g.docs.splice(i, 0, d); closeDoc(old, g, { force: true }); }
      else g.docs.splice(g.active ? g.docs.indexOf(g.active) + 1 : g.docs.length, 0, d);
    } else g.docs.splice(g.active ? g.docs.indexOf(g.active) + 1 : g.docs.length, 0, d);
  }
  if (already && already !== g && opts.move) removeFromGroup(d, already);
  show(g, d);
  setActiveGroup(g);
  if (d.kind === "text" && (opts.line || opts.selection)) {
    const r = opts.selection || { startLineNumber: opts.line, startColumn: opts.column || 1, endLineNumber: opts.endLine || opts.line, endColumn: opts.endColumn || opts.column || 1 };
    g.editor.setSelection(r);
    g.editor.revealRangeInCenterIfOutsideViewport(r, 0);
  }
  if (opts.focus !== false) setTimeout(focusActive, 0);
  host && host.saveSession();
}

/** Shows a document that is already open, in its group. */
export function activateDoc(d, opts = {}) {
  const g = groupOf(d) || activeGroup;
  openDocIn(d, g, opts);
}

export function newUntitled(opts = {}) {
  const n = ++untitledSeq;
  // a free name: files that came back from the last session may already use "untitled-2.velo"
  const base = opts.title || "untitled.velo";
  let title = base;
  for (let i = 2; monaco.editor.getModel(monaco.Uri.from({ scheme: "untitled", path: title })); i++) title = base.replace(/(\.\w+)?$/, (ext) => `-${i}${ext}`);
  const d = makeTextDoc({ key: "untitled:" + n + ":" + Date.now(), text: opts.text || "", title, untitled: true, languageId: opts.languageId || LANG });
  if (opts.restoredDirty) d.restoredDirty = true;
  openDocIn(d, opts.group || activeGroup, opts);
  return d;
}

/** A read-only or virtual text document (default settings, generated JavaScript...). */
export function openVirtual(key, title, text, opts = {}) {
  let d = docs.get(key);
  if (d) { if (text != null && d.model.getValue() !== text) { d.model.setValue(text); d.savedAlt = d.model.getAlternativeVersionId(); } }
  else d = makeTextDoc({ key, title, text, languageId: opts.languageId || "plaintext", readOnly: opts.readOnly !== false, uri: monaco.Uri.from({ scheme: "velo-studio", path: "/" + key.replace(/[^\w.-]+/g, "-") }) });
  d.icon = opts.icon;
  openDocIn(d, opts.group || activeGroup, opts);
  return d;
}

/** A page in a tab (welcome, extension details, webviews). render(el) fills the page. */
export function openHtml(key, title, render, opts = {}) {
  let d = docs.get(key);
  if (!d) {
    const el = h("div.page-host", { tabindex: "-1", style: { height: "100%" } });
    d = { key, kind: "html", title, icon: opts.icon || "description", el, onShow: opts.onShow, onClose: opts.onClose };
    docs.set(key, d);
    render(el, d);
  } else if (opts.rerender) { d.el.textContent = ""; d.title = title; render(d.el, d); }
  openDocIn(d, opts.group || activeGroup, opts);
  return d;
}

// ---------- saving ----------
export async function save(d = activeDoc(), opts = {}) {
  if (!d || d.kind !== "text" || d.readOnly) return false;
  if (d.untitled || !d.path) return saveAs(d);
  if (d.beforeSave) { const r = await d.beforeSave(d); if (r === false) return false; }
  const ed = groups.find((g) => g.active === d);
  // clean up before saving
  if (d.languageId === LANG && settings.get("editor.formatOnSave", LANG) && !opts.noFormat) {
    const out = formatVelo(d.model.getValue(), d.model.getOptions());
    if (out != null && out !== d.model.getValue()) d.model.pushEditOperations([], [{ range: d.model.getFullModelRange(), text: out }], () => null);
  } else {
    const edits = [];
    if (settings.get("editor.trimTrailingWhitespaceOnSave", d.languageId) && d.languageId !== "markdown") {
      const cursorLines = new Set((ed ? ed.editor.getSelections() : []).map((s) => s.positionLineNumber));
      for (let i = 1; i <= d.model.getLineCount(); i++) {
        const l = d.model.getLineContent(i);
        const m = /[ \t]+$/.exec(l);
        if (m && !(cursorLines.has(i) && m.index + m[0].length === l.length && opts.auto)) edits.push({ range: new monaco.Range(i, m.index + 1, i, l.length + 1), text: "" });
      }
    }
    if (settings.get("editor.insertFinalNewline", d.languageId)) {
      const last = d.model.getLineCount();
      if (d.model.getLineContent(last) !== "") edits.push({ range: new monaco.Range(last, d.model.getLineMaxColumn(last), last, d.model.getLineMaxColumn(last)), text: d.model.getEOL() });
    }
    if (edits.length) d.model.pushEditOperations(ed ? ed.editor.getSelections() : [], edits, () => (ed ? ed.editor.getSelections() : null));
  }
  try {
    const r = await call("fs:write-file", d.path, d.model.getValue(), { bom: d.bom });
    d.mtime = r.mtime;
    d.savedAlt = d.model.getAlternativeVersionId();
    d.restoredDirty = false;
    const g = groupOf(d);
    if (g) renderTabs(g);
    onDidSave.fire(d);
    host && host.saveSession();
    return true;
  } catch (e) {
    notify(t("Could not save {0}: {1}", basename(d.path), e.message), { kind: "error" });
    return false;
  }
}

export async function saveAs(d = activeDoc()) {
  if (!d || d.kind !== "text") return false;
  const suggestion = d.path || (host.root() ? host.root() + (window.studio.platform === "win32" ? "\\" : "/") + (d.title || "untitled.velo") : d.title || "untitled.velo");
  const p = await call("dialog:save-as", { defaultPath: suggestion });
  if (!p) return false;
  const other = findDoc(p);
  if (other && other !== d) closeDoc(other, groupOf(other), { force: true });
  docs.delete(d.key);
  const g = groupOf(d);
  const text = d.model.getValue();
  const vs = g && g.active === d ? g.editor.saveViewState() : null;
  const nd = makeTextDoc({ key: keyOf(p), path: p, text, eol: d.eol });
  if (g) {
    const i = g.docs.indexOf(d);
    g.docs.splice(i, 1, nd);
    if (g.active === d) { g.active = null; show(g, nd); if (vs) g.editor.restoreViewState(vs); }
  }
  d.model.dispose();
  onDidClose.fire(d);
  nd.savedAlt = -1;
  const ok = await save(nd);
  if (g) renderTabs(g);
  host.revealInTree(p, false);
  return ok;
}

export async function saveAll() {
  for (const d of dirtyDocs()) await save(d);
}

const autoSave = new Map();
function scheduleAutoSave(d) {
  if (settings.get("editor.autoSave") !== "afterDelay" || d.untitled || !d.path) return;
  clearTimeout(autoSave.get(d));
  autoSave.set(d, setTimeout(() => { if (isDirty(d)) save(d, { auto: true }); }, settings.get("editor.autoSaveDelay")));
}
window.addEventListener("blur", () => { if (settings.get("editor.autoSave") === "onFocusChange") for (const d of dirtyDocs()) if (d.path) save(d, { auto: true }); });

// ---------- closing ----------
export async function closeDoc(d, g = groupOf(d), opts = {}) {
  if (!d || !g) return true;
  const elsewhere = groups.some((x) => x !== g && x.docs.includes(d));
  if (!opts.force && !elsewhere && isDirty(d)) {
    const name = tabTitle(d);
    const r = await ask(t("Save the changes to {0}?", name), [t("Save"), t("Don't Save"), t("Cancel")], { detail: t("Your changes are lost if you do not save them."), type: "warning", cancelId: 2 });
    if (r === 2) return false;
    if (r === 0 && !(await save(d))) return false;
  }
  removeFromGroup(d, g);
  renderTabs(g);
  if (!elsewhere) {
    if (d.path) closedStack.push(d.path);
    docs.delete(d.key);
    if (d.kind === "text") setTimeout(() => d.model.dispose(), 0);
    if (d.onClose) d.onClose();
    onDidClose.fire(d);
  }
  // closing the last file of a split closes the split too, so no empty column stays behind
  if (!g.docs.length && layout !== "grid4") closeGroup(g);
  if (g === activeGroup || !groups.includes(g)) setTimeout(focusActive, 0);
  host && host.saveSession();
  return true;
}
async function closeMany(list, g) { for (const d of list) if (!(await closeDoc(d, g))) return false; return true; }
export const closeActive = () => (activeDoc() ? closeDoc(activeDoc(), activeGroup) : closeGroup());
export const closeAll = async () => { for (const g of [...groups]) if (!(await closeMany([...g.docs], g))) return false; return true; };
export async function reopenClosed() { const p = closedStack.pop(); if (p) await openFile(p); }

// ---------- tabs navigation ----------
export function nextTab(dir) {
  const g = activeGroup;
  if (!g || !g.docs.length) return;
  const i = g.docs.indexOf(g.active);
  show(g, g.docs[(i + dir + g.docs.length) % g.docs.length]);
  focusActive();
}
export function goTab(n) {
  const g = activeGroup;
  if (!g || !g.docs.length) return;
  show(g, n < 0 ? g.docs[g.docs.length - 1] : g.docs[Math.min(n, g.docs.length) - 1]);
  focusActive();
}

// ---------- back and forward (Alt+Left / Alt+Right) ----------
const nav = { list: [], i: -1, lock: false };
function pushNav(g) {
  if (nav.lock || !g.active || !g.active.path) return;
  const pos = g.editor.getPosition();
  const last = nav.list[nav.i];
  if (last && last.path === g.active.path && Math.abs(last.line - pos.lineNumber) < 8) { last.line = pos.lineNumber; last.column = pos.column; return; }
  nav.list.splice(nav.i + 1);
  nav.list.push({ path: g.active.path, line: pos.lineNumber, column: pos.column });
  if (nav.list.length > 100) nav.list.shift();
  nav.i = nav.list.length - 1;
}
export async function navigate(dir) {
  const ed = activeEditor();
  if (ed && activeDoc().path && nav.i === nav.list.length - 1) pushNav(activeGroup);
  const ni = nav.i + dir;
  const target = nav.list[ni];
  if (!target) return;
  nav.i = ni;
  nav.lock = true;
  await openFile(target.path, { line: target.line, column: target.column });
  nav.lock = false;
}
export const recordNavigation = () => activeGroup && pushNav(activeGroup);

// ---------- files changed on disk ----------
export async function checkDiskChanges(paths) {
  for (const d of docs.values()) {
    if (d.kind !== "text" || !d.path) continue;
    if (paths && !paths.some((p) => samePath(p, d.path))) continue;
    const st = await call("fs:stat", d.path);
    if (!st.exists) { if (!d.deletedNotice) { d.deletedNotice = true; d.restoredDirty = true; const g = groupOf(d); if (g) renderTabs(g); } continue; }
    d.deletedNotice = false;
    if (!d.mtime || Math.abs(st.mtime - d.mtime) < 2) continue;
    let info;
    try { info = await call("fs:read-file", d.path); } catch { continue; }
    if (info.text === d.model.getValue()) { d.mtime = info.mtime; continue; }
    if (!isDirty(d)) {
      d.mtime = info.mtime;
      d.model.pushEditOperations([], [{ range: d.model.getFullModelRange(), text: info.text }], () => null);
      d.savedAlt = d.model.getAlternativeVersionId();
      const g = groupOf(d);
      if (g) renderTabs(g);
    } else if (!d.conflictShown) {
      d.conflictShown = true;
      const keepMine = t("Keep My Version"), reload = t("Load From Disk");
      notify(t("{0} changed on disk and has unsaved changes here.", basename(d.path)), { kind: "warning", buttons: [reload, keepMine] }).then((b) => {
        d.conflictShown = false;
        d.mtime = info.mtime;
        if (b === reload) { d.model.setValue(info.text); d.savedAlt = d.model.getAlternativeVersionId(); const g = groupOf(d); if (g) renderTabs(g); }
      });
    }
  }
}

// ---------- session ----------
export function sessionState() {
  const hot = settings.get("workbench.hotExit");
  return {
    layout,
    active: groups.indexOf(activeGroup),
    groups: groups.map((g) => ({
      active: g.docs.indexOf(g.active),
      docs: g.docs.map((d) => {
        if (d.kind !== "text" || (d.readOnly && !d.sessionKey)) return d.sessionKey ? { special: d.sessionKey } : null;
        const vs = g.active === d ? g.editor.saveViewState() : g.viewStates.get(d);
        const cursor = vs && vs.cursorState && vs.cursorState[0] ? vs.cursorState[0].position : null;
        const scroll = vs && vs.viewState ? vs.viewState.scrollTop : 0;
        const entry = { path: d.path || null, title: d.title, cursor, scroll, preview: !!d.preview, languageId: d.languageId };
        if (hot && isDirty(d)) entry.text = d.model.getValue();
        if (!d.path && !entry.text) return null;
        return entry;
      }).filter(Boolean),
    })),
  };
}

export async function restoreSession(s, openSpecial) {
  if (!s || !s.groups) return;
  setLayout(s.layout || "single");
  for (let gi = 0; gi < s.groups.length && gi < groups.length; gi++) {
    const g = groups[gi];
    const sg = s.groups[gi];
    let activeDocObj = null;
    for (let i = 0; i < sg.docs.length; i++) {
      const e = sg.docs[i];
      let d = null;
      if (e.special) { d = openSpecial && (await openSpecial(e.special, g)); }
      else if (e.path) {
        d = await openFile(e.path, { group: g, focus: false });
        if (d && e.text != null && e.text !== d.model.getValue()) { d.model.setValue(e.text); }
      } else if (e.text != null) {
        d = newUntitled({ group: g, text: e.text, title: e.title, languageId: e.languageId, focus: false, restoredDirty: true });
      }
      if (!d) continue;
      if (d.kind === "text" && e.cursor) d.pendingCursor = e;
      if (i === sg.active) activeDocObj = d;
    }
    if (activeDocObj) show(g, activeDocObj);
    for (const d of g.docs) {
      if (d.pendingCursor) {
        const e = d.pendingCursor;
        delete d.pendingCursor;
        if (g.active === d) { g.editor.setPosition({ lineNumber: e.cursor.lineNumber, column: e.cursor.column }); g.editor.setScrollTop(e.scroll || 0); }
        else g.viewStates.set(d, { cursorState: [{ inSelectionMode: false, selectionStart: e.cursor, position: e.cursor }], viewState: { scrollLeft: 0, firstPosition: { lineNumber: 1, column: 1 }, firstPositionDeltaTop: 0, scrollTop: e.scroll || 0 }, contributionsState: {} });
      }
    }
  }
  const ag = groups[s.active] || groups[0];
  setActiveGroup(ag);
  // files that cannot come back (generated JavaScript, default settings...) must not leave an empty column
  for (const g of [...groups]) if (!g.docs.length) closeGroup(g);
}

// ---------- start ----------
export function init(el, workbenchHost) {
  container = el;
  host = workbenchHost;
  setLayout("single");
  cmd.setEditorBridge(async (id, args) => {
    const ed = activeEditor();
    if (!ed) return;
    ed.focus();
    const action = ed.getAction(id);
    if (action) return action.run(args);
    ed.trigger("keyboard", id, args || null);
  });
  settings.onDidChange.on(applySettings);
  applySettings();
}

export const saveSessionDebounced = debounce(() => host && host.saveSession(), 800);
export { $ };
