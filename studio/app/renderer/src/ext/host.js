// Extensions, on the window's side: reads each package.json, applies what it adds without code
// (themes, snippets, languages, commands, shortcuts, menus, build systems, settings) and runs
// the extension's code in the extension host worker, answering its API calls.
import * as monaco from "../monaco.js";
import { h, call, Emitter, debounce, isMac } from "../util.js";
import { t, getLang } from "../i18n.js";
import * as cmd from "../commands.js";
import * as settings from "../settings.js";
import * as themes from "../themes.js";
import * as editors from "../editors.js";
import { notify, quickPick, inputBox, ask } from "../ui.js";

export const onDidChange = new Emitter();
let worker = null;
let wb = null; // workbench services
let list = []; // { id, dir, builtin, manifest, readme, error, enabled, active, activationError }
const pendingCalls = new Map();
let seq = 0;
const subscriptions = new Set(); // events the worker listens to
const providerDisposables = new Map(); // handle -> monaco disposable
const commandHandles = new Map(); // command id -> handle
const contributedMenus = []; // { where, command, when, title, extId }
export const buildSystems = []; // { name, cmd, selector, cwd, env, extId }
const outputChannels = new Map();
const statusItems = new Map();
const webviews = new Map();
const diagnostics = new Map(); // collection id -> { owner, paths:Set }
const stateCache = { data: null };

export const extensions = () => list;
export const menuItems = (where) => contributedMenus.filter((m) => m.where === where);

async function loadState() {
  if (stateCache.data) return stateCache.data;
  try { stateCache.data = JSON.parse((await call("store:read", "extension-state.json")) || "{}"); } catch { stateCache.data = {}; }
  return stateCache.data;
}
const saveState = debounce(() => call("store:write", "extension-state.json", JSON.stringify(stateCache.data || {})), 500);

// ---------- start ----------
export async function start(services) {
  wb = services;
  await reload(true);
  editors.onDidOpen.on((d) => { if (d.kind === "text") { activateByEvent("onLanguage:" + d.languageId); fire("didOpen", snapshotDoc(d)); } });
  editors.onDidClose.on((d) => fire("didClose", { path: d.path, uri: d.model ? d.model.uri.toString() : null }));
  editors.onDidSave.on((d) => fire("didSave", snapshotDoc(d)));
  const changed = new Map();
  const flush = debounce(() => { for (const d of changed.values()) if (!d.model.isDisposed()) fire("didChange", snapshotDoc(d)); changed.clear(); }, 150);
  editors.onDidChangeContent.on(({ doc }) => { if (subscriptions.has("didChange")) { changed.set(doc.key, doc); flush(); } });
  editors.onDidChangeActive.on(debounce(() => fire("activeEditor", snapshotEditor()), 50));
  settings.onDidChange.on(() => { fire("config", { settings: settings.all() }); });
}

export async function reload(first = false) {
  if (worker) {
    for (const x of list.filter((e) => e.active)) await send({ t: "deactivate", extId: x.id }, "deactivated").catch(() => {});
    worker.terminate();
    worker = null;
  }
  cleanupContributions();
  let found = [];
  try { found = await call("ext:list"); } catch (e) { notify(t("Could not read the extensions: {0}", e.message), { kind: "error" }); }
  const disabled = new Set(settings.get("extensions.disabled") || []);
  list = found.map((x) => ({ ...x, enabled: !x.error && !disabled.has(x.id), active: false }));
  for (const x of list) if (x.enabled) { try { applyContributions(x); } catch (e) { x.error = String(e.message || e); } }
  cmd.setExtensionBindings(contributedKeys);
  await cmd.loadBindings();
  themes.apply(settings.get("workbench.colorTheme"));
  startWorker();
  const startup = list.filter((x) => x.enabled && x.manifest.main && (!(x.manifest.activationEvents || []).length || (x.manifest.activationEvents || []).some((e) => e === "*" || e === "onStartup")));
  for (const x of startup) await activate(x);
  for (const d of editors.allDocs()) if (d.kind === "text") await activateByEvent("onLanguage:" + d.languageId);
  onDidChange.fire();
  if (!first) wb.statusMessage(t("Extensions reloaded."));
}

function startWorker() {
  worker = new Worker("dist/ext-worker.js", { type: "module", name: "VelloScript Studio extension host" });
  worker.onmessage = (e) => onMessage(e.data);
  worker.onerror = (e) => wb.log("extensions", t("The extension host stopped: {0}", e.message), "error");
  worker.postMessage({ t: "init", env: { version: wb.info.version, platform: window.studio.platform, lang: getLang(), root: wb.root(), settings: settings.all() } });
}

function send(msg, replyType) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pendingCalls.set(id, { resolve, reject, replyType });
    worker.postMessage({ ...msg, id });
  });
}
function invoke(handle, ...args) {
  return new Promise((resolve, reject) => {
    if (!worker) return reject(new Error("no extension host"));
    const id = ++seq;
    pendingCalls.set(id, { resolve, reject });
    worker.postMessage({ t: "invoke", id, handle, args: JSON.parse(JSON.stringify(args)) });
  });
}
function fire(name, data) { if (worker && subscriptions.has(name)) worker.postMessage({ t: "event", name, data }); }
export function fireRootChanged(root) { if (worker) { worker.postMessage({ t: "event", name: "root", data: { root } }); } }

async function activate(x) {
  if (x.active || !x.enabled || !x.manifest.main) return;
  const caps = x.manifest.capabilities || [];
  let allowProcess = false;
  if (caps.includes("process")) {
    const allowed = settings.get("extensions.allowProcess") || [];
    if (allowed.includes(x.id) || x.builtin) allowProcess = true;
    else {
      const yes = t("Allow"), no = t("Not Now");
      const r = await notify(t("The extension {0} asks to run programs on this computer. Allow it only if you trust its author.", x.manifest.displayName || x.id), { kind: "warning", buttons: [yes, no], primary: yes });
      if (r === yes) { allowProcess = true; await settings.update("extensions.allowProcess", [...allowed, x.id]); }
    }
  }
  const st = await loadState();
  x.active = true;
  const r = await send({ t: "activate", ext: { id: x.id, url: window.studio.extensionUrl ? window.studio.extensionUrl(x) : `velo-ext://${x.id}/`, manifest: x.manifest, process: allowProcess, globalState: (st[x.id] || {}).global || {}, workspaceState: ((st[x.id] || {}).workspace || {})[wb.root() || ""] || {} } }, "activated");
  if (!r.ok) {
    x.activationError = r.error;
    wb.log("extensions", `[${x.id}] ${r.error}`, "error");
    notify(t("The extension {0} failed to start.", x.manifest.displayName || x.id), { kind: "error", buttons: [t("Show Output")] }).then((b) => { if (b) wb.showOutput("extensions"); });
  } else x.activationError = null;
  onDidChange.fire();
}

export async function activateByEvent(event) {
  for (const x of list) {
    if (x.active || !x.enabled || !x.manifest.main) continue;
    if ((x.manifest.activationEvents || []).includes(event)) await activate(x);
  }
}

// ---------- messages from the worker ----------
async function onMessage(m) {
  if (m.t === "reply" || m.t === "result" || m.t === "activated" || m.t === "deactivated") {
    const p = pendingCalls.get(m.id);
    if (!p) return;
    pendingCalls.delete(m.id);
    if (m.t === "result") { if (m.ok) p.resolve(m.value); else p.reject(new Error(m.error)); }
    else p.resolve(m);
    return;
  }
  if (m.t === "subscribe") { subscriptions.add(m.name); return; }
  if (m.t === "log") { wb.log("extensions", m.text, m.level); return; }
  if (m.t === "call") {
    let ok = true, value, error;
    try { value = await api(m.method, m.args); } catch (e) { ok = false; error = String(e.message || e); }
    if (!worker) return;
    try { worker.postMessage({ t: "reply", id: m.id, ok, value: value === undefined ? null : JSON.parse(JSON.stringify(value)), error }); }
    catch { worker.postMessage({ t: "reply", id: m.id, ok: false, error: "The result could not be sent." }); }
  }
}

function snapshotDoc(d) {
  if (!d || d.kind !== "text") return null;
  return { uri: d.model.uri.toString(), path: d.path || null, title: d.title || null, languageId: d.languageId, version: d.model.getVersionId(), isDirty: editors.isDirty(d), text: d.model.getValue(), eol: d.model.getEOL() === "\r\n" ? "CRLF" : "LF" };
}
const pos = (p) => ({ line: p.lineNumber, column: p.column });
const range = (r) => ({ start: { line: r.startLineNumber, column: r.startColumn }, end: { line: r.endLineNumber, column: r.endColumn } });
const toMonacoRange = (r) => (r && r.start ? new monaco.Range(r.start.line, r.start.column, r.end.line, r.end.column) : r && r.line ? new monaco.Range(r.line, r.column, r.line, r.column) : null);
function snapshotEditor() {
  const g = editors.getActiveGroup();
  const d = editors.activeDoc();
  if (!g || !d || d.kind !== "text") return null;
  return { id: d.key, document: snapshotDoc(d), selections: (g.editor.getSelections() || []).map((s) => ({ ...range(s), anchor: { line: s.selectionStartLineNumber, column: s.selectionStartColumn }, active: { line: s.positionLineNumber, column: s.positionColumn } })) };
}
function editorFor(id) {
  for (const g of editors.getGroups()) if (g.active && g.active.key === id) return { g, d: g.active };
  const d = editors.allDocs().find((x) => x.key === id);
  return d ? { g: null, d } : null;
}

const KIND = { text: 18, method: 0, function: 1, constructor: 2, field: 3, variable: 4, class: 5, interface: 7, module: 8, property: 9, unit: 12, value: 13, enum: 15, keyword: 17, snippet: 27, color: 19, file: 20, reference: 21, folder: 23, constant: 14, struct: 6, event: 10, operator: 11, typeParameter: 24 };

async function api(method, args) {
  switch (method) {
    case "commands.register": {
      const [id, handle] = args;
      commandHandles.set(id, handle);
      const existing = cmd.get(id);
      const meta = contributedCommands.get(id) || {};
      cmd.register(id, { title: meta.title || existing?.title || id, category: meta.category || existing?.category, icon: meta.icon, run: (...a) => invoke(handle, ...a), fromExtension: true });
      return true;
    }
    case "commands.unregister": { const [id, handle] = args; if (commandHandles.get(id) === handle) commandHandles.delete(id); return true; }
    case "commands.execute": return cmd.execute(args[0], ...args.slice(1));
    case "commands.list": return cmd.list().map((c) => c.id);
    case "window.message": {
      const [kind, msg, items] = args;
      return notify(String(msg), { kind, buttons: (items || []).map(String), source: t("Extension") });
    }
    case "window.statusMessage": wb.statusMessage(args[0], args[1]); return true;
    case "window.quickPick": {
      const [items, opts] = args;
      const r = await quickPick(items.map((x, i) => ({ ...x, data: i })), { placeholder: opts.placeHolder || opts.placeholder || "", matchDescription: true, restoreFocusTo: editors.focusActive });
      return r ? r.data : null;
    }
    case "window.inputBox": {
      const o = args[0] || {};
      return (await inputBox({ title: o.title || o.prompt || "", prompt: o.title ? o.prompt : "", value: o.value, placeholder: o.placeHolder || o.placeholder, password: o.password, restoreFocusTo: editors.focusActive })) ?? null;
    }
    case "window.activeEditor": return snapshotEditor();
    case "window.open": { const [p, o] = args; const d = await editors.openFile(p, { line: o && o.line, column: o && o.column, preview: o && o.preview }); return !!d; }
    case "editor.applyEdits": {
      const [id, , edits] = args;
      const e = editorFor(id);
      if (!e) return false;
      const ops = edits.map((x) => ({ range: toMonacoRange(x.range), text: x.text, forceMoveMarkers: true }));
      if (e.g) { e.g.editor.pushUndoStop(); e.g.editor.executeEdits("extension", ops); e.g.editor.pushUndoStop(); }
      else e.d.model.pushEditOperations([], ops, () => null);
      return true;
    }
    case "editor.insertSnippet": {
      const [id, snippet, at] = args;
      const e = editorFor(id);
      if (!e || !e.g) return false;
      if (at) e.g.editor.setPosition({ lineNumber: at.line, column: at.column });
      e.g.editor.focus();
      e.g.editor.getContribution("snippetController2").insert(String(snippet));
      return true;
    }
    case "editor.setSelections": {
      const [id, sels] = args;
      const e = editorFor(id);
      if (!e || !e.g) return false;
      e.g.editor.setSelections(sels.map((s) => { const r = toMonacoRange(s.start ? s : { start: s, end: s }); return new monaco.Selection(r.startLineNumber, r.startColumn, r.endLineNumber, r.endColumn); }));
      return true;
    }
    case "editor.revealLine": { const [id, line] = args; const e = editorFor(id); if (e && e.g) e.g.editor.revealLineInCenter(line); return true; }
    case "output.create": { const [id, name] = args; outputChannels.set(id, name); wb.createOutputChannel(name); return true; }
    case "output.append": wb.log(outputChannels.get(args[0]), args[1], "plain"); return true;
    case "output.clear": wb.clearOutput(outputChannels.get(args[0])); return true;
    case "output.show": wb.showOutput(outputChannels.get(args[0])); return true;
    case "output.dispose": outputChannels.delete(args[0]); return true;
    case "statusBar.update": { const [id, state] = args; statusItems.set(id, state); wb.setExtensionStatusItems([...statusItems.values()]); return true; }
    case "statusBar.dispose": statusItems.delete(args[0]); wb.setExtensionStatusItems([...statusItems.values()]); return true;
    case "webview.create": { const [id, viewType, title] = args; openWebview(id, viewType, title); return true; }
    case "webview.html": { const w = webviews.get(args[0]); if (w) { w.html = args[1]; w.frame.srcdoc = wrapWebview(args[1]); } return true; }
    case "webview.post": { const w = webviews.get(args[0]); if (w && w.frame.contentWindow) w.frame.contentWindow.postMessage({ __velo: true, data: args[1] }, "*"); return true; }
    case "webview.title": { const w = webviews.get(args[0]); if (w) { w.doc.title = args[1]; editors.renderTabs(); } return true; }
    case "webview.reveal": { const w = webviews.get(args[0]); if (w) editors.activateDoc(w.doc); return true; }
    case "webview.dispose": { const w = webviews.get(args[0]); if (w) editors.closeDoc(w.doc, undefined, { force: true }); return true; }
    case "workspace.findFiles": {
      const [glob] = args;
      const root = wb.root();
      if (!root) return [];
      const files = await call("fs:walk", root, settings.get("files.exclude"));
      const re = globRe(glob || "**/*");
      return files.filter((f) => re.test(f.slice(root.length + 1).replace(/\\/g, "/"))).slice(0, 5000);
    }
    case "workspace.readFile": return (await call("fs:read-file", checkPath(args[0], false))).text;
    case "workspace.writeFile": await call("fs:write-file", checkPath(args[0], true), String(args[1])); await editors.checkDiskChanges([args[0]]); return true;
    case "workspace.openDocument": {
      const d = editors.findDoc(args[0]);
      if (d) return snapshotDoc(d);
      const info = await call("fs:read-file", checkPath(args[0], false));
      return { uri: monaco.Uri.file(args[0]).toString(), path: args[0], languageId: editors.languageFor(args[0]), version: 1, isDirty: false, text: info.text, eol: info.eol };
    }
    case "workspace.documents": return editors.allDocs().filter((d) => d.kind === "text").map(snapshotDoc);
    case "settings.update": await settings.update(args[0], args[1]); return true;
    case "providers.register": registerProvider(...args); return true;
    case "providers.unregister": { const d = providerDisposables.get(args[0]); if (d) { d.dispose(); providerDisposables.delete(args[0]); } return true; }
    case "diagnostics.set": {
      const [id, owner, path, diags] = args;
      const entry = diagnostics.get(id) || { owner: "ext-" + id + "-" + owner, paths: new Set() };
      diagnostics.set(id, entry);
      entry.paths.add(path);
      const d = editors.findDoc(path) || editors.allDocs().find((x) => x.model && x.model.uri.toString() === path);
      const model = d ? d.model : monaco.editor.getModel(monaco.Uri.file(path));
      if (model) monaco.editor.setModelMarkers(model, entry.owner, diags.map((x) => ({ ...rangeToMarker(x.range), message: String(x.message), severity: { error: 8, warning: 4, info: 2, hint: 1 }[x.severity || "error"] || 8, source: x.source || owner })));
      wb.problemsChanged();
      return true;
    }
    case "diagnostics.clear": {
      const entry = diagnostics.get(args[0]);
      if (entry) { for (const m of monaco.editor.getModels()) monaco.editor.setModelMarkers(m, entry.owner, []); diagnostics.delete(args[0]); wb.problemsChanged(); }
      return true;
    }
    case "languages.register": { const i = args[0]; monaco.languages.register({ id: i.id, extensions: i.extensions, aliases: i.aliases }); for (const e of i.extensions || []) editors.registerLanguageExtension(e, i.id); return true; }
    case "languages.monarch": monaco.languages.setMonarchTokensProvider(args[0], args[1]); return true;
    case "languages.configuration": monaco.languages.setLanguageConfiguration(args[0], args[1]); return true;
    case "languages.list": return monaco.languages.getLanguages().map((l) => l.id);
    case "state.update": {
      const [extId, scope, data] = args;
      const st = await loadState();
      st[extId] = st[extId] || {};
      if (scope === "global") st[extId].global = data;
      else { st[extId].workspace = st[extId].workspace || {}; st[extId].workspace[wb.root() || ""] = data; }
      saveState();
      return true;
    }
    case "process.run": {
      const [extId, command, cmdArgs, opts] = args;
      const x = list.find((e) => e.id === extId);
      if (!x || !(x.manifest.capabilities || []).includes("process") || !(x.builtin || (settings.get("extensions.allowProcess") || []).includes(extId))) throw new Error("This extension may not run programs.");
      return wb.runProcess(String(command), (cmdArgs || []).map(String), { cwd: opts.cwd || wb.root() || undefined, input: opts.input });
    }
    case "env.openExternal": return call("app:open-external", String(args[0]));
    case "env.clipboardWrite": await navigator.clipboard.writeText(String(args[0])); return true;
    case "env.clipboardRead": return navigator.clipboard.readText();
    default: throw new Error("Unknown call: " + method);
  }
}

/** Extensions can read and write files in the open folder; other places need the "files" capability. */
function checkPath(p, write) {
  const root = wb.root();
  const inRoot = root && (p === root || p.startsWith(root + (window.studio.platform === "win32" ? "\\" : "/")));
  const open = editors.findDoc(p);
  if (inRoot || (!write && open)) return p;
  throw new Error(write ? "Extensions can write only inside the open folder." : "Extensions can read only the open folder and open files.");
}
function rangeToMarker(r) {
  const m = toMonacoRange(r) || new monaco.Range(1, 1, 1, 2);
  return { startLineNumber: m.startLineNumber, startColumn: m.startColumn, endLineNumber: m.endLineNumber, endColumn: Math.max(m.endColumn, m.startLineNumber === m.endLineNumber ? m.startColumn + 1 : m.endColumn) };
}
function globRe(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") { if (glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; } else re += "[^/]*"; }
    else if (c === "?") re += "[^/]";
    else if (c === "{") { const j = glob.indexOf("}", i); re += "(?:" + glob.slice(i + 1, j).split(",").map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&")).join("|") + ")"; i = j; }
    else re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp("^" + re + "$", "i");
}

// ---------- providers ----------
function docFromModel(model) {
  const d = editors.allDocs().find((x) => x.model === model);
  return d ? snapshotDoc(d) : { uri: model.uri.toString(), path: model.uri.scheme === "file" ? model.uri.fsPath : null, languageId: model.getLanguageId(), version: model.getVersionId(), isDirty: false, text: model.getValue(), eol: "LF" };
}
function registerProvider(kind, handle, languages, extra) {
  const disposables = [];
  const md = (v) => (typeof v === "string" ? { value: v } : v && v.value ? v : { value: String(v ?? "") });
  for (const lang of languages) {
    let d;
    if (kind === "completion") {
      d = monaco.languages.registerCompletionItemProvider(lang, {
        triggerCharacters: extra.triggerCharacters,
        async provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const def = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          let items = await invoke(handle, { document: docFromModel(model), position: pos(position) }).catch((e) => (wb.log("extensions", e.message, "error"), []));
          if (items && items.items) items = items.items;
          return { suggestions: (items || []).map((it) => ({
            label: it.label, kind: typeof it.kind === "number" ? it.kind : KIND[it.kind] ?? KIND.text, detail: it.detail, documentation: it.documentation ? md(it.documentation) : undefined,
            insertText: it.insertText ?? it.label, insertTextRules: /\$\{?\d/.test(it.insertText || "") || it.snippet ? 4 : 0, range: it.range ? toMonacoRange(it.range) : def, sortText: it.sortText, filterText: it.filterText,
            command: it.command ? { id: it.command.command || it.command, title: it.command.title || "", arguments: it.command.arguments } : undefined,
          })) };
        },
      });
    } else if (kind === "hover") {
      d = monaco.languages.registerHoverProvider(lang, {
        async provideHover(model, position) {
          const r = await invoke(handle, { document: docFromModel(model), position: pos(position) }).catch(() => null);
          if (!r) return null;
          const contents = (Array.isArray(r.contents) ? r.contents : [r.contents ?? r]).map(md);
          return { contents, range: r.range ? toMonacoRange(r.range) : undefined };
        },
      });
    } else if (kind === "definition") {
      d = monaco.languages.registerDefinitionProvider(lang, {
        async provideDefinition(model, position) {
          const r = await invoke(handle, { document: docFromModel(model), position: pos(position) }).catch(() => null);
          if (!r) return null;
          return (Array.isArray(r) ? r : [r]).map((l) => ({ uri: l.path ? monaco.Uri.file(l.path) : model.uri, range: toMonacoRange(l.range || { start: l.position, end: l.position }) }));
        },
      });
    } else if (kind === "format") {
      d = monaco.languages.registerDocumentFormattingEditProvider(lang, {
        displayName: "extension",
        async provideDocumentFormattingEdits(model, options) {
          const r = await invoke(handle, { document: docFromModel(model), context: options }).catch((e) => (wb.log("extensions", e.message, "error"), null));
          if (!r) return [];
          if (typeof r === "string") return [{ range: model.getFullModelRange(), text: r }];
          return r.map((e) => ({ range: toMonacoRange(e.range), text: e.text }));
        },
      });
    } else if (kind === "codeActions") {
      d = monaco.languages.registerCodeActionProvider(lang, {
        async provideCodeActions(model, r, context) {
          const res = await invoke(handle, { document: docFromModel(model), range: range(r), context: { diagnostics: context.markers.map((m) => ({ message: m.message, range: range(m), severity: m.severity })) } }).catch(() => null);
          return { actions: (res || []).map((a) => ({
            title: a.title, kind: a.kind || "quickfix", isPreferred: a.isPreferred,
            edit: a.edits ? { edits: a.edits.map((e) => ({ resource: e.path ? monaco.Uri.file(e.path) : model.uri, versionId: undefined, textEdit: { range: toMonacoRange(e.range), text: e.text } })) } : undefined,
            command: a.command ? { id: a.command.command || a.command, title: a.title, arguments: a.command.arguments } : undefined,
          })), dispose() {} };
        },
      });
    } else if (kind === "inlayHints") {
      d = monaco.languages.registerInlayHintsProvider(lang, {
        async provideInlayHints(model, r) {
          const res = await invoke(handle, { document: docFromModel(model), range: range(r) }).catch(() => null);
          return { hints: (res || []).map((x) => ({ label: x.label, position: { lineNumber: x.position.line, column: x.position.column }, kind: x.kind === "type" ? 1 : 2, paddingLeft: x.paddingLeft, paddingRight: x.paddingRight })), dispose() {} };
        },
      });
    } else if (kind === "signature") {
      d = monaco.languages.registerSignatureHelpProvider(lang, {
        signatureHelpTriggerCharacters: extra.triggerCharacters || ["(", ","],
        async provideSignatureHelp(model, position) {
          const r = await invoke(handle, { document: docFromModel(model), position: pos(position) }).catch(() => null);
          if (!r) return null;
          return { value: { signatures: r.signatures.map((s) => ({ label: s.label, documentation: s.documentation ? md(s.documentation) : undefined, parameters: (s.parameters || []).map((p) => ({ label: p.label, documentation: p.documentation })) })), activeSignature: r.activeSignature || 0, activeParameter: r.activeParameter || 0 }, dispose() {} };
        },
      });
    }
    if (d) disposables.push(d);
  }
  providerDisposables.set(handle, { dispose: () => disposables.forEach((x) => x.dispose()) });
}

// ---------- contributions (no code needed) ----------
let contributionDisposables = [];
const contributedCommands = new Map();
let contributedKeys = [];

function cleanupContributions() {
  for (const d of contributionDisposables) { try { d.dispose(); } catch {} }
  contributionDisposables = [];
  for (const d of providerDisposables.values()) d.dispose();
  providerDisposables.clear();
  cmd.removeWhere((c) => c.fromExtension);
  commandHandles.clear();
  contributedCommands.clear();
  contributedKeys = [];
  contributedMenus.length = 0;
  buildSystems.length = 0;
  for (const s of statusItems.keys()) statusItems.delete(s);
  if (wb) wb.setExtensionStatusItems([]);
  for (const e of diagnostics.values()) for (const m of monaco.editor.getModels()) monaco.editor.setModelMarkers(m, e.owner, []);
  diagnostics.clear();
  subscriptions.clear();
}

async function readJson(x, rel) { return JSON.parse(await call("ext:read", x.id, rel)); }

function applyContributions(x) {
  const c = x.manifest.contributes || {};
  for (const th of c.themes || []) {
    readJson(x, th.path).then((json) => {
      json.name = th.label || json.name;
      json.type = json.type || (th.uiTheme === "vs" || th.uiTheme === "light" ? "light" : "dark");
      themes.register(json);
      if (settings.get("workbench.colorTheme") === json.name) themes.apply(json.name);
    }).catch((e) => wb.log("extensions", `[${x.id}] theme ${th.path}: ${e.message}`, "error"));
  }
  for (const s of c.snippets || []) {
    readJson(x, s.path).then((json) => {
      const items = Object.entries(json).map(([name, sn]) => ({ name, prefix: [].concat(sn.prefix || name), body: [].concat(sn.body || []).join("\n"), description: sn.description || name }));
      const d = monaco.languages.registerCompletionItemProvider(s.language, {
        provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const r = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          return { suggestions: items.flatMap((it) => it.prefix.map((p) => ({ label: p, kind: KIND.snippet, insertText: it.body, insertTextRules: 4, documentation: { value: "```\n" + it.body + "\n```" }, detail: it.description + " (" + (x.manifest.displayName || x.id) + ")", range: r }))) };
        },
      });
      contributionDisposables.push(d);
    }).catch((e) => wb.log("extensions", `[${x.id}] snippets ${s.path}: ${e.message}`, "error"));
  }
  for (const l of c.languages || []) {
    monaco.languages.register({ id: l.id, extensions: l.extensions, aliases: l.aliases, filenames: l.filenames });
    for (const e of l.extensions || []) editors.registerLanguageExtension(e, l.id);
    if (l.configuration) readJson(x, l.configuration).then((conf) => contributionDisposables.push(monaco.languages.setLanguageConfiguration(l.id, conf))).catch(() => {});
    if (l.grammar) readJson(x, l.grammar).then((g) => contributionDisposables.push(monaco.languages.setMonarchTokensProvider(l.id, g))).catch((e) => wb.log("extensions", `[${x.id}] grammar: ${e.message}`, "error"));
  }
  for (const k of c.commands || []) {
    contributedCommands.set(k.command, { title: k.title, category: k.category, icon: k.icon });
    if (!cmd.get(k.command) || cmd.get(k.command).fromExtension) {
      cmd.register(k.command, {
        title: k.title, category: k.category, icon: k.icon, fromExtension: true, extId: x.id,
        run: async (...a) => {
          await activateByEvent("onCommand:" + k.command);
          if (!x.active) await activate(x);
          const h = commandHandles.get(k.command);
          if (!h) throw new Error(t("The command {0} is not available.", k.command));
          return invoke(h, ...a);
        },
      });
    }
  }
  for (const k of c.keybindings || []) contributedKeys.push({ key: k.key, mac: k.mac, command: k.command, when: k.when, args: k.args });
  for (const [where, items] of Object.entries(c.menus || {})) {
    for (const it of items) contributedMenus.push({ where, command: it.command, when: it.when, group: it.group, extId: x.id });
  }
  for (const b of c.buildSystems || []) buildSystems.push({ ...b, extId: x.id });
  if (c.configuration) settings.registerDefaults(c.configuration.properties || c.configuration);
}

// ---------- install, remove, turn on and off ----------
export async function setEnabled(id, on) {
  const cur = new Set(settings.get("extensions.disabled") || []);
  if (on) cur.delete(id); else cur.add(id);
  await settings.update("extensions.disabled", [...cur]);
  await reload();
}
export async function installFrom(path) {
  try {
    const id = await call("ext:install", path);
    await reload();
    notify(t("Installed the extension {0}.", id), { kind: "success" });
    return id;
  } catch (e) { notify(t("Could not install the extension: {0}", e.message), { kind: "error" }); return null; }
}
export async function uninstall(id) {
  const x = list.find((e) => e.id === id);
  if (!x) return;
  const r = await ask(t("Remove the extension {0}?", x.manifest ? x.manifest.displayName || x.id : x.id), [t("Remove"), t("Cancel")], { type: "warning" });
  if (r !== 0) return;
  try { await call("ext:uninstall", id); await reload(); } catch (e) { notify(e.message, { kind: "error" }); }
}

// ---------- webviews ----------
function wrapWebview(html) {
  const css = getComputedStyle(document.documentElement);
  const vars = ["bg", "fg", "muted", "border", "accent", "accent2", "elev", "side", "error", "warning", "success"].map((k) => `--velo-${k}:${css.getPropertyValue("--" + k)};`).join("");
  const bridge = `<script>window.velo={postMessage:(d)=>parent.postMessage({__veloWebview:true,data:d},"*"),onMessage:(fn)=>addEventListener("message",(e)=>{if(e.data&&e.data.__velo)fn(e.data.data)})};<\/script>`;
  const style = `<style>:root{${vars}color-scheme:${document.documentElement.dataset.theme === "light" ? "light" : "dark"}}body{background:var(--velo-bg);color:var(--velo-fg);font:13px/1.5 system-ui,sans-serif;margin:16px}</style>`;
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + style + bridge) : style + bridge + html;
}
function openWebview(id, viewType, title) {
  const frame = h("iframe.webview-frame", { sandbox: "allow-scripts allow-forms allow-modals", title });
  const doc = editors.openHtml("webview:" + id, title, (el) => el.append(frame), {
    icon: "web",
    onClose: () => { webviews.delete(id); fire("webview:" + id, { type: "dispose" }); },
  });
  subscriptions.add("webview:" + id);
  webviews.set(id, { frame, doc, html: "" });
}
window.addEventListener("message", (e) => {
  if (!e.data || !e.data.__veloWebview) return;
  for (const [id, w] of webviews) if (w.frame.contentWindow === e.source) fire("webview:" + id, { type: "message", data: e.data.data });
});

/** For the Extensions view: what an extension adds, in plain words. */
export function describeContributions(m) {
  const c = (m && m.contributes) || {};
  const out = [];
  if ((c.commands || []).length) out.push([t("Commands"), c.commands.map((x) => (x.category ? x.category + ": " : "") + x.title).join(", ")]);
  if ((c.keybindings || []).length) out.push([t("Shortcuts"), c.keybindings.map((x) => ((isMac && x.mac) || x.key) + " → " + x.command).join(", ")]);
  if ((c.themes || []).length) out.push([t("Color themes"), c.themes.map((x) => x.label).join(", ")]);
  if ((c.snippets || []).length) out.push([t("Snippets"), c.snippets.map((x) => x.language).join(", ")]);
  if ((c.languages || []).length) out.push([t("Languages"), c.languages.map((x) => x.aliases ? x.aliases[0] : x.id).join(", ")]);
  if ((c.buildSystems || []).length) out.push([t("Build systems"), c.buildSystems.map((x) => x.name).join(", ")]);
  if (c.menus) out.push([t("Menus"), Object.keys(c.menus).join(", ")]);
  if (c.configuration) out.push([t("Settings"), Object.keys(c.configuration.properties || c.configuration).join(", ")]);
  if ((m.capabilities || []).length) out.push([t("Permissions"), m.capabilities.map((x) => (x === "process" ? t("run programs") : x)).join(", ")]);
  if (m.main) out.push([t("Code"), m.main + " (" + ((m.activationEvents || []).join(", ") || "onStartup") + ")"]);
  return out;
}

