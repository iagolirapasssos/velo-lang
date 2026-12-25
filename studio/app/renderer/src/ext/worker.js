// The extension host: a Web Worker where all extensions run, apart from the window.
// Extensions see only the `velo` API below. Each call goes to the window as a message.
import { compile, tokenize, VeloError, VERSION as VELO_VERSION } from "../../../../../src/compiler/index.js";

const pending = new Map(); // call id -> {resolve, reject}
let seq = 0;
const handlers = new Map(); // handle -> function (commands, providers, listeners)
let handleSeq = 0;
const listeners = new Map(); // event name -> Set(fn)
const extensions = new Map(); // id -> { module, context }
let env = {};

const post = (m) => self.postMessage(m);
function callHost(method, ...args) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    post({ t: "call", id, method, args: clone(args) });
  });
}
function clone(v) {
  // drop functions and other values that cannot be sent
  return JSON.parse(JSON.stringify(v ?? null, (k, x) => (typeof x === "function" ? undefined : x)));
}
function addHandler(fn) { const h = ++handleSeq; handlers.set(h, fn); return h; }

class Disposable {
  constructor(fn) { this._fn = fn; }
  static from(...items) { return new Disposable(() => items.forEach((i) => i && i.dispose && i.dispose())); }
  dispose() { if (this._fn) { const f = this._fn; this._fn = null; f(); } }
}
class EventEmitter {
  constructor() { this._l = new Set(); this.event = (fn) => { this._l.add(fn); return new Disposable(() => this._l.delete(fn)); }; }
  fire(v) { for (const fn of [...this._l]) { try { fn(v); } catch (e) { console.error(e); } } }
  dispose() { this._l.clear(); }
}
function on(name, fn) {
  if (!listeners.has(name)) { listeners.set(name, new Set()); post({ t: "subscribe", name }); }
  listeners.get(name).add(fn);
  return new Disposable(() => listeners.get(name).delete(fn));
}

// ---------- documents and editors (snapshots) ----------
function makeDocument(s) {
  if (!s) return null;
  const lines = s.text.split(/\r?\n/);
  return {
    uri: s.uri, fileName: s.path || s.title, path: s.path, languageId: s.languageId, version: s.version, isDirty: s.isDirty, isUntitled: !s.path, lineCount: lines.length, eol: s.eol,
    getText(range) {
      if (!range) return s.text;
      const out = [];
      for (let l = range.start.line; l <= range.end.line; l++) {
        const t = lines[l - 1] ?? "";
        const a = l === range.start.line ? range.start.column - 1 : 0;
        const b = l === range.end.line ? range.end.column - 1 : t.length;
        out.push(t.slice(a, b));
      }
      return out.join("\n");
    },
    lineAt(line) { return { lineNumber: line, text: lines[line - 1] ?? "", isEmptyOrWhitespace: !(lines[line - 1] || "").trim() }; },
    getWordRangeAtPosition(pos, re = /[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*/g) {
      const t = lines[pos.line - 1] || "";
      const g = new RegExp(re.source, "g");
      let m;
      while ((m = g.exec(t))) { if (m.index <= pos.column - 1 && pos.column - 1 <= m.index + m[0].length) return { start: { line: pos.line, column: m.index + 1 }, end: { line: pos.line, column: m.index + m[0].length + 1 } }; if (!m[0].length) g.lastIndex++; }
      return undefined;
    },
    offsetAt(pos) { let o = 0; for (let i = 0; i < pos.line - 1; i++) o += lines[i].length + 1; return o + pos.column - 1; },
    positionAt(offset) { let o = offset; for (let i = 0; i < lines.length; i++) { if (o <= lines[i].length) return { line: i + 1, column: o + 1 }; o -= lines[i].length + 1; } return { line: lines.length, column: (lines.at(-1) || "").length + 1 }; },
  };
}
function makeEditor(s) {
  if (!s) return null;
  const doc = makeDocument(s.document);
  return {
    id: s.id,
    document: doc,
    selection: s.selections[0],
    selections: s.selections,
    /** edit((builder) => { builder.insert(pos, text); builder.replace(range, text); builder.delete(range) }) */
    async edit(cb) {
      const edits = [];
      cb({
        insert: (pos, text) => edits.push({ range: { start: pos, end: pos }, text }),
        replace: (range, text) => edits.push({ range: range.start ? range : { start: range, end: range }, text }),
        delete: (range) => edits.push({ range, text: "" }),
      });
      return callHost("editor.applyEdits", s.id, s.document.version, edits);
    },
    insertSnippet: (snippet, at) => callHost("editor.insertSnippet", s.id, snippet, at),
    setSelection: (sel) => callHost("editor.setSelections", s.id, [sel]),
    setSelections: (sels) => callHost("editor.setSelections", s.id, sels),
    revealLine: (line) => callHost("editor.revealLine", s.id, line),
  };
}

// ---------- the API ----------
const velo = {
  version: "",
  veloVersion: VELO_VERSION,
  env: {},
  Disposable,
  EventEmitter,
  commands: {
    registerCommand(id, fn) {
      const h = addHandler(fn);
      callHost("commands.register", id, h);
      return new Disposable(() => { handlers.delete(h); callHost("commands.unregister", id, h); });
    },
    executeCommand: (id, ...args) => callHost("commands.execute", id, ...args),
    getCommands: () => callHost("commands.list"),
  },
  window: {
    showInformationMessage: (msg, ...items) => callHost("window.message", "info", msg, items),
    showWarningMessage: (msg, ...items) => callHost("window.message", "warning", msg, items),
    showErrorMessage: (msg, ...items) => callHost("window.message", "error", msg, items),
    setStatusBarMessage: (text, ms = 4000) => { callHost("window.statusMessage", text, ms); return new Disposable(() => callHost("window.statusMessage", "", 0)); },
    async showQuickPick(items, opts = {}) {
      const list = await items;
      const norm = list.map((x) => (typeof x === "string" ? { label: x } : x));
      const i = await callHost("window.quickPick", norm.map(({ label, description, detail, icon }) => ({ label, description, detail, icon })), opts);
      return i == null ? undefined : list[i];
    },
    showInputBox: (opts = {}) => callHost("window.inputBox", opts),
    createOutputChannel(name) {
      const id = ++handleSeq;
      callHost("output.create", id, name);
      return {
        name,
        append: (s) => callHost("output.append", id, String(s)),
        appendLine: (s) => callHost("output.append", id, String(s) + "\n"),
        clear: () => callHost("output.clear", id),
        show: () => callHost("output.show", id),
        dispose: () => callHost("output.dispose", id),
      };
    },
    createStatusBarItem(alignment = "left", priority = 0) {
      const id = ++handleSeq;
      const state = { alignment: alignment === 2 || alignment === "right" ? "right" : "left", priority, text: "", tooltip: "", icon: "", command: null, visible: false, color: "" };
      const sync = () => callHost("statusBar.update", id, state);
      const item = {
        show() { state.visible = true; sync(); },
        hide() { state.visible = false; sync(); },
        dispose() { callHost("statusBar.dispose", id); },
      };
      for (const k of ["text", "tooltip", "icon", "command", "color"]) {
        Object.defineProperty(item, k, { get: () => state[k], set: (v) => { state[k] = v; if (state.visible) sync(); }, enumerable: true });
      }
      return item;
    },
    getActiveEditor: async () => makeEditor(await callHost("window.activeEditor")),
    get activeTextEditor() { throw new Error("Use await velo.window.getActiveEditor() in VelloScript Studio."); },
    onDidChangeActiveEditor: (fn) => on("activeEditor", (s) => fn(makeEditor(s))),
    showTextDocument: (path, opts = {}) => callHost("window.open", path, opts),
    createWebviewPanel(viewType, title, opts = {}) {
      const id = ++handleSeq;
      const msg = new EventEmitter(), disposed = new EventEmitter();
      let html = "";
      callHost("webview.create", id, viewType, title, opts);
      const panel = {
        webview: {
          get html() { return html; },
          set html(v) { html = String(v); callHost("webview.html", id, html); },
          postMessage: (m) => callHost("webview.post", id, m),
          onDidReceiveMessage: msg.event,
        },
        set title(v) { callHost("webview.title", id, String(v)); },
        reveal: () => callHost("webview.reveal", id),
        dispose: () => callHost("webview.dispose", id),
        onDidDispose: disposed.event,
      };
      on("webview:" + id, (e) => (e.type === "message" ? msg.fire(e.data) : (disposed.fire(), listeners.delete("webview:" + id))));
      return panel;
    },
  },
  workspace: {
    get rootPath() { return env.root || null; },
    getConfiguration(section) {
      return {
        get(key, def) { const k = section ? section + "." + key : key; const v = env.settings ? env.settings[k] : undefined; return v === undefined ? def : v; },
        update: (key, value) => callHost("settings.update", section ? section + "." + key : key, value),
      };
    },
    findFiles: (glob, exclude) => callHost("workspace.findFiles", glob, exclude),
    readFile: (path) => callHost("workspace.readFile", path),
    writeFile: (path, text) => callHost("workspace.writeFile", path, text),
    openTextDocument: async (path) => makeDocument(await callHost("workspace.openDocument", path)),
    getOpenDocuments: async () => (await callHost("workspace.documents")).map(makeDocument),
    onDidOpenTextDocument: (fn) => on("didOpen", (s) => fn(makeDocument(s))),
    onDidCloseTextDocument: (fn) => on("didClose", (s) => fn(s)),
    onDidSaveTextDocument: (fn) => on("didSave", (s) => fn(makeDocument(s))),
    onDidChangeTextDocument: (fn) => on("didChange", (s) => fn({ document: makeDocument(s) })),
    onDidChangeConfiguration: (fn) => on("config", (e) => fn(e)),
    onDidChangeWorkspaceFolder: (fn) => on("root", (e) => fn(e)),
  },
  languages: {
    registerCompletionItemProvider(selector, provider, ...triggerCharacters) {
      return provide("completion", selector, provider, { triggerCharacters });
    },
    registerHoverProvider: (selector, provider) => provide("hover", selector, provider),
    registerDefinitionProvider: (selector, provider) => provide("definition", selector, provider),
    registerDocumentFormattingEditProvider: (selector, provider) => provide("format", selector, provider),
    registerCodeActionsProvider: (selector, provider) => provide("codeActions", selector, provider),
    registerInlayHintsProvider: (selector, provider) => provide("inlayHints", selector, provider),
    registerSignatureHelpProvider: (selector, provider, ...triggerCharacters) => provide("signature", selector, provider, { triggerCharacters }),
    createDiagnosticCollection(name = "extension") {
      const id = ++handleSeq;
      return {
        name,
        set: (path, diagnostics) => callHost("diagnostics.set", id, name, path, diagnostics || []),
        delete: (path) => callHost("diagnostics.set", id, name, path, []),
        clear: () => callHost("diagnostics.clear", id),
        dispose: () => callHost("diagnostics.clear", id),
      };
    },
    registerLanguage: (info) => callHost("languages.register", info),
    setMonarchTokensProvider: (id, grammar) => callHost("languages.monarch", id, grammar),
    setLanguageConfiguration: (id, config) => callHost("languages.configuration", id, config),
    getLanguages: () => callHost("languages.list"),
  },
  /** The VelloScript compiler itself, the same one the editor uses. */
  compiler: {
    version: VELO_VERSION,
    compile(src, opts = {}) {
      try { const r = compile(src, opts); return { ok: true, code: r.code }; }
      catch (e) { if (e instanceof VeloError || (e && e.line)) return { ok: false, error: { message: e.message, line: e.line, column: e.col } }; throw e; }
    },
    tokenize(src) { return tokenize(src).map((x) => ({ type: x.type, value: x.type === "string" ? "" : x.value, line: x.line, column: x.col })); },
  },
};

function provide(kind, selector, provider, extra = {}) {
  const h = addHandler(async (args) => {
    const doc = makeDocument(args.document);
    const fn = { completion: "provideCompletionItems", hover: "provideHover", definition: "provideDefinition", format: "provideDocumentFormattingEdits", codeActions: "provideCodeActions", inlayHints: "provideInlayHints", signature: "provideSignatureHelp" }[kind];
    if (!provider[fn]) return null;
    return provider[fn](doc, args.position || args.range, args.context || {});
  });
  const languages = Array.isArray(selector) ? selector.map((s) => (typeof s === "string" ? s : s.language)) : [typeof selector === "string" ? selector : selector.language];
  callHost("providers.register", kind, h, languages, extra);
  return new Disposable(() => { handlers.delete(h); callHost("providers.unregister", h); });
}

// ---------- messages from the window ----------
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.t === "reply") {
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    if (m.ok) p.resolve(m.value); else p.reject(new Error(m.error));
    return;
  }
  if (m.t === "init") {
    env = m.env;
    velo.version = m.env.version;
    velo.env = Object.freeze({ appName: "VelloScript Studio", platform: m.env.platform, language: m.env.lang, openExternal: (url) => callHost("env.openExternal", url), clipboard: { writeText: (s) => callHost("env.clipboardWrite", s), readText: () => callHost("env.clipboardRead") } });
    self.velo = velo;
    return;
  }
  if (m.t === "env") { Object.assign(env, m.env); return; }
  if (m.t === "event") {
    if (m.name === "config") env.settings = m.data.settings;
    if (m.name === "root") env.root = m.data.root;
    for (const fn of listeners.get(m.name) || []) { try { await fn(m.data); } catch (e) { console.error(e); } }
    return;
  }
  if (m.t === "invoke") {
    const fn = handlers.get(m.handle);
    try {
      if (!fn) throw new Error("This command or provider is no longer available.");
      const value = await fn(...(m.args || []));
      post({ t: "result", id: m.id, ok: true, value: clone(value) });
    } catch (e) {
      post({ t: "result", id: m.id, ok: false, error: String((e && e.stack) || e) });
    }
    return;
  }
  if (m.t === "activate") {
    const { ext } = m;
    const context = {
      extensionId: ext.id,
      extensionPath: ext.url,
      extensionUri: ext.url,
      subscriptions: [],
      asAbsolutePath: (rel) => new URL(rel, ext.url).href,
      globalState: memento(ext.id, "global", ext.globalState || {}),
      workspaceState: memento(ext.id, "workspace", ext.workspaceState || {}),
      manifest: ext.manifest,
    };
    if (ext.process) context.process = { run: (command, args = [], opts = {}) => callHost("process.run", ext.id, command, args, opts) };
    try {
      const mod = await import(/* @vite-ignore */ new URL(ext.manifest.main, ext.url).href);
      extensions.set(ext.id, { mod, context });
      const activate = mod.activate || (mod.default && mod.default.activate);
      if (activate) await activate(context, velo);
      post({ t: "activated", id: m.id, extId: ext.id, ok: true });
    } catch (e) {
      post({ t: "activated", id: m.id, extId: ext.id, ok: false, error: String((e && e.stack) || e) });
    }
    return;
  }
  if (m.t === "deactivate") {
    const x = extensions.get(m.extId);
    if (x) {
      try { const d = x.mod.deactivate || (x.mod.default && x.mod.default.deactivate); if (d) await d(); } catch (e) { console.error(e); }
      for (const s of x.context.subscriptions) { try { s.dispose(); } catch {} }
      extensions.delete(m.extId);
    }
    post({ t: "deactivated", id: m.id });
  }
};

function memento(extId, scope, data) {
  return {
    get: (key, def) => (key in data ? data[key] : def),
    keys: () => Object.keys(data),
    update: (key, value) => { if (value === undefined) delete data[key]; else data[key] = value; return callHost("state.update", extId, scope, data); },
  };
}

self.addEventListener("unhandledrejection", (e) => post({ t: "log", level: "error", text: String((e.reason && e.reason.stack) || e.reason) }));
const origError = console.error.bind(console);
console.error = (...a) => { origError(...a); post({ t: "log", level: "error", text: a.map(String).join(" ") }); };
