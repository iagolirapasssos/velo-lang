// Commands and keyboard shortcuts. Every action in VelloScript Studio is a command with an id,
// so menus, the Command Palette, shortcuts and extensions all use the same list.
import { isMac, parseJsonc, Emitter, call } from "./util.js";
import { t } from "./i18n.js";

const commands = new Map(); // id -> { id, title, category, run, when, icon, palette }
export const onDidChangeCommands = new Emitter();

export function register(id, opts) {
  const c = typeof opts === "function" ? { run: opts } : opts;
  commands.set(id, { id, palette: true, ...c });
  onDidChangeCommands.fire();
  return { dispose: () => { if (commands.get(id) && commands.get(id).run === c.run) { commands.delete(id); onDidChangeCommands.fire(); } } };
}
export const get = (id) => commands.get(id);
export function removeWhere(fn) { for (const [id, c] of [...commands]) if (fn(c)) commands.delete(id); onDidChangeCommands.fire(); }
export const list = () => [...commands.values()];

let editorBridge = null; // set by the editors: runs Monaco actions in the focused editor
export function setEditorBridge(fn) { editorBridge = fn; }

export async function execute(id, ...args) {
  const c = commands.get(id);
  if (c) {
    if (c.when && !evalWhen(c.when)) return undefined;
    return c.run(...args);
  }
  if (editorBridge && (id.startsWith("editor.") || id.startsWith("actions.") || id.startsWith("cursor"))) return editorBridge(id, args[0]);
  throw new Error(t("Unknown command: {0}", id));
}

export const label = (c) => (c.category ? `${t(c.category)}: ${t(c.title)}` : t(c.title || c.id));

// ---------- context keys for "when" ----------
const ctx = new Map();
export function setContext(key, value) { ctx.set(key, value); }
export function getContext(key) { return ctx.get(key); }
export function evalWhen(expr) {
  if (!expr) return true;
  return expr.split("||").some((part) => part.split("&&").every((term) => {
    term = term.trim();
    if (!term) return true;
    let m;
    if ((m = /^(!?)([\w.]+)$/.exec(term))) return m[1] ? !ctx.get(m[2]) : !!ctx.get(m[2]);
    if ((m = /^([\w.]+)\s*(==|!=)\s*'?([^']*)'?$/.exec(term))) { const v = String(ctx.get(m[1]) ?? ""); return m[2] === "==" ? v === m[3] : v !== m[3]; }
    return false;
  }));
}

// ---------- shortcuts ----------
// "primary" means Ctrl on Windows and Linux and Cmd on macOS. A space separates the keys of a chord.
export const DEFAULT_KEYS = [
  // files
  ["primary+n", "file.new"], ["primary+o", "file.open"], ["primary+k primary+o", "file.openFolder"], ["primary+shift+n", "window.new"],
  ["primary+s", "file.save"], ["primary+shift+s", "file.saveAs"], ["primary+alt+s", "file.saveAll"],
  ["primary+w", "view.closeTab"], ["primary+f4", "view.closeTab", "", "win"], ["primary+shift+t", "view.reopenClosedTab"], ["primary+k primary+w", "view.closeAllTabs"],
  ["primary+shift+w", "window.close"],
  // in a browser tab Ctrl+N, Ctrl+W and Ctrl+Shift+T belong to the browser: these work there
  ["alt+n", "file.new", "", "web"], ["alt+w", "view.closeTab", "", "web"], ["alt+shift+t", "view.reopenClosedTab", "", "web"],
  // find and go to
  ["primary+p", "goto.anything"], ["primary+e", "goto.anything"], ["primary+shift+p", "commandPalette.show"], ["f1", "commandPalette.show"],
  ["primary+r", "goto.symbol"], ["primary+shift+r", "goto.symbolInProject"], ["primary+g", "goto.line", "", "notmac"], ["ctrl+g", "goto.line", "", "mac"],
  ["primary+shift+f", "search.findInFiles"], ["primary+shift+h", "search.replaceInFiles"],
  ["alt+left", "goto.back"], ["alt+right", "goto.forward"], ["ctrl+-", "goto.back", "", "mac"], ["ctrl+shift+-", "goto.forward", "", "mac"],
  ["f8", "goto.nextProblem"], ["shift+f8", "goto.previousProblem"], ["f4", "goto.nextResult"], ["shift+f4", "goto.previousResult"],
  // build
  ["primary+b", "build.run"], ["f5", "build.run"], ["primary+shift+b", "build.choose"], ["shift+f5", "build.stop"], ["primary+alt+c", "build.stop"], ["primary+f5", "build.check"],
  // view
  ["primary+k primary+b", "view.toggleSidebar"], ["primary+`", "view.togglePanel"], ["primary+shift+y", "view.togglePanel"], ["primary+shift+e", "view.explorer"], ["primary+shift+x", "view.extensions"], ["primary+shift+o", "view.outline"],
  ["primary+shift+m", "view.problems"], ["primary+shift+u", "view.output"],
  ["f11", "view.fullScreen", "", "notmac"], ["ctrl+primary+f", "view.fullScreen", "", "mac"], ["shift+f11", "view.distractionFree"],
  ["primary+=", "view.zoomIn"], ["primary+shift+=", "view.zoomIn"], ["primary+-", "view.zoomOut"], ["primary+0", "view.zoomReset"],
  ["alt+shift+1", "layout.single"], ["alt+shift+2", "layout.columns2"], ["alt+shift+3", "layout.columns3"], ["alt+shift+5", "layout.grid4"], ["alt+shift+8", "layout.rows2"],
  ["primary+\\", "layout.splitRight"],
  ["primary+1", "group.focus1"], ["primary+2", "group.focus2"], ["primary+3", "group.focus3"], ["primary+4", "group.focus4"],
  ["primary+shift+1", "group.moveTo1"], ["primary+shift+2", "group.moveTo2"], ["primary+shift+3", "group.moveTo3"], ["primary+shift+4", "group.moveTo4"],
  ["alt+1", "tab.go1"], ["alt+2", "tab.go2"], ["alt+3", "tab.go3"], ["alt+4", "tab.go4"], ["alt+5", "tab.go5"], ["alt+6", "tab.go6"], ["alt+7", "tab.go7"], ["alt+8", "tab.go8"], ["alt+9", "tab.goLast"],
  ["ctrl+tab", "tab.next"], ["ctrl+shift+tab", "tab.previous"], ["primary+pagedown", "tab.next"], ["primary+pageup", "tab.previous"],
  ["primary+alt+right", "tab.next", "", "mac"], ["primary+alt+left", "tab.previous", "", "mac"],
  ["primary+k primary+left", "group.focusPrevious"], ["primary+k primary+right", "group.focusNext"],
  // preferences
  ["primary+,", "preferences.settings"], ["primary+k primary+s", "preferences.keybindings"], ["primary+k primary+t", "preferences.colorTheme"],
  // editing, Sublime Text style
  ["primary+shift+l", "editor.action.insertCursorAtEndOfEachLineSelected", "editorTextFocus"],
  ["alt+f3", "editor.action.selectHighlights", "editorTextFocus"], ["primary+ctrl+g", "editor.action.selectHighlights", "editorTextFocus", "mac"],
  ["primary+k primary+d", "editor.action.moveSelectionToNextFindMatch", "editorTextFocus"],
  ["primary+shift+d", "editor.action.copyLinesDownAction", "editorTextFocus"],
  ["primary+shift+up", "editor.action.moveLinesUpAction", "editorTextFocus"], ["primary+shift+down", "editor.action.moveLinesDownAction", "editorTextFocus"],
  ["primary+j", "editor.action.joinLines", "editorTextFocus"],
  ["primary+m", "editor.action.jumpToBracket", "editorTextFocus"], ["primary+shift+space", "editor.action.smartSelect.expand", "editorTextFocus"],
  ["primary+alt+up", "editor.action.insertCursorAbove", "editorTextFocus"], ["primary+alt+down", "editor.action.insertCursorBelow", "editorTextFocus"],
  ["primary+k primary+u", "editor.action.transformToUppercase", "editorTextFocus"], ["primary+k primary+l", "editor.action.transformToLowercase", "editorTextFocus"],
  ["primary+k primary+c", "editor.action.addCommentLine", "editorTextFocus"], ["primary+k primary+shift+c", "editor.action.removeCommentLine", "editorTextFocus"],
  ["primary+shift+/", "editor.action.blockComment", "editorTextFocus"],
  ["primary+k primary+0", "editor.unfoldAll", "editorTextFocus"], ["primary+k primary+j", "editor.unfoldAll", "editorTextFocus"],
  ["primary+k primary+1", "editor.foldLevel1", "editorTextFocus"], ["primary+k primary+2", "editor.foldLevel2", "editorTextFocus"], ["primary+k primary+3", "editor.foldLevel3", "editorTextFocus"],
  ["primary+k primary+k", "edit.deleteToLineEnd", "editorTextFocus"], ["primary+k primary+backspace", "edit.deleteToLineStart", "editorTextFocus"],
  ["primary+shift+enter", "editor.action.insertLineBefore", "editorTextFocus"],
  ["f9", "editor.action.sortLinesAscending", "editorTextFocus"], ["primary+f9", "editor.action.sortLinesDescending", "editorTextFocus"],
  ["primary+alt+f", "editor.action.formatDocument", "editorTextFocus"],
  ["primary+k primary+z", "edit.zenWrap", "editorTextFocus"],
  // F6 is free in browsers and in the window managers of Linux, unlike Shift+Alt+drag and Ctrl+Shift+Alt+arrows
  ["f6", "selection.toggleColumn"], ["shift+f6", "selection.normal"],
  ["primary+alt+w", "view.toggleWordWrap"], ["alt+z", "view.toggleWordWrap"],
];

let bindings = []; // { keys: ["ctrl+k", "ctrl+b"], command, args, when, source }
export const onDidChangeBindings = new Emitter();
let extBindings = [];

function norm(key, platform) {
  return key.trim().toLowerCase().split(/\s+/).map((chord) => {
    const parts = chord.split("+").map((p) => p === "" ? "+" : p);
    // allow "ctrl++" for plus
    const mods = new Set(), keys = [];
    for (const p of parts) {
      const q = p === "primary" ? (platform === "mac" ? "meta" : "ctrl") : p === "cmd" || p === "win" || p === "super" ? "meta" : p === "option" ? "alt" : p;
      if (["ctrl", "shift", "alt", "meta"].includes(q)) mods.add(q); else keys.push(q);
    }
    return ["ctrl", "shift", "alt", "meta"].filter((m) => mods.has(m)).concat(keys).join("+");
  });
}
const PLATFORM = isMac ? "mac" : window.studio.platform === "win32" ? "win" : "linux";
const platformOk = (p) => !p || p === PLATFORM || (p === "notmac" && PLATFORM !== "mac") || (p === "web" && !!window.studio.web);

export async function loadBindings() {
  const list = DEFAULT_KEYS.filter((b) => platformOk(b[3])).map(([key, command, when]) => ({ keys: norm(key, PLATFORM), command, when, source: "default" }));
  for (const b of extBindings) list.push(b);
  let userList = [];
  const text = await call("store:read", "keybindings.json");
  if (text == null) await call("store:write", "keybindings.json", USER_KEYS_TEMPLATE);
  else { try { userList = parseJsonc(text) || []; } catch (e) { console.warn("keybindings.json:", e.message); } }
  for (const u of Array.isArray(userList) ? userList : []) {
    if (!u || !u.command) continue;
    const key = (isMac && u.mac) || (!isMac && PLATFORM === "win" && u.win) || (PLATFORM === "linux" && u.linux) || u.key;
    if (u.command.startsWith("-")) {
      const cmd = u.command.slice(1);
      const kept = list.filter((b) => !(b.command === cmd && (!key || b.keys.join(" ") === norm(key, PLATFORM).join(" "))));
      list.length = 0;
      list.push(...kept);
      continue;
    }
    if (key) list.unshift({ keys: norm(key, PLATFORM), command: u.command, args: u.args, when: u.when, source: "user" });
  }
  bindings = list;
  onDidChangeBindings.fire();
}

export function setExtensionBindings(list) {
  extBindings = list.filter((b) => b.key || b.mac).map((b) => ({ keys: norm((isMac && b.mac) || b.key, PLATFORM), command: b.command, args: b.args, when: b.when, source: "extension" }));
}

/** The shortcut shown next to a command, such as "Ctrl+Shift+P" or "⌘⇧P". */
export function keyLabel(command) {
  const b = bindings.find((x) => x.command === command && x.source !== "hidden");
  return b ? formatKeys(b.keys) : "";
}
export function formatKeys(keys) {
  const MAC = { meta: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧" };
  return keys.map((chord) => chord.split("+").map((p) => {
    if (isMac && MAC[p]) return MAC[p];
    const named = { meta: isMac ? "Cmd" : "Win", ctrl: "Ctrl", alt: "Alt", shift: "Shift", up: "↑", down: "↓", left: "←", right: "→", pageup: "PgUp", pagedown: "PgDn", escape: "Esc", enter: "Enter", backspace: "Backspace", space: "Space", tab: "Tab", delete: "Del" }[p];
    return named || (p.length === 1 ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1));
  }).join(isMac ? "" : "+")).join(" ");
}

const CODE_KEYS = { Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Space: "space", NumpadAdd: "+", NumpadSubtract: "-", IntlBackslash: "\\" };
export function eventKey(e) {
  let k;
  if (/^Key[A-Z]$/.test(e.code)) k = e.code.slice(3).toLowerCase();
  else if (/^Digit\d$/.test(e.code)) k = e.code.slice(5);
  else if (/^Numpad\d$/.test(e.code)) k = e.code.slice(6);
  else if (CODE_KEYS[e.code]) k = CODE_KEYS[e.code];
  else {
    k = e.key.toLowerCase();
    k = { arrowup: "up", arrowdown: "down", arrowleft: "left", arrowright: "right", " ": "space", esc: "escape" }[k] || k;
  }
  if (["control", "shift", "alt", "meta", "os", "altgraph", "dead"].includes(k)) return null;
  const mods = [];
  if (e.ctrlKey) mods.push("ctrl");
  if (e.shiftKey) mods.push("shift");
  if (e.altKey) mods.push("alt");
  if (e.metaKey) mods.push("meta");
  return [...mods, k].join("+");
}

let pending = null; // first key of a chord
let pendingTimer = null;
export const onChordState = new Emitter();

/** Called for every keydown (capture phase). Returns true when a shortcut ran. */
export function handleKeydown(e) {
  if (e.isComposing) return false;
  const key = eventKey(e);
  if (!key) return false;
  const seq = pending ? [pending, key] : [key];
  const matches = bindings.filter((b) => b.keys.length >= seq.length && seq.every((k, i) => b.keys[i] === k) && evalWhen(b.when));
  const exact = matches.find((b) => b.keys.length === seq.length);
  const longer = matches.some((b) => b.keys.length > seq.length);
  if (longer && !pending) {
    pending = key;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pending = null; onChordState.fire(null); }, 3000);
    onChordState.fire(formatKeys([key]));
    e.preventDefault(); e.stopPropagation();
    return true;
  }
  const hadPending = !!pending;
  pending = null;
  clearTimeout(pendingTimer);
  onChordState.fire(null);
  if (exact) {
    e.preventDefault(); e.stopPropagation();
    Promise.resolve().then(() => execute(exact.command, exact.args)).catch((err) => console.error(err));
    return true;
  }
  if (hadPending) { e.preventDefault(); e.stopPropagation(); return true; }
  return false;
}

export const allBindings = () => bindings;

const USER_KEYS_TEMPLATE = `// Your shortcuts. They come before the defaults on the left.
// Example: { "key": "ctrl+alt+r", "command": "build.run" }
// Put "-" before a command to remove its default shortcut: { "key": "ctrl+j", "command": "-editor.action.joinLines" }
[
]
`;

export function defaultKeysDocument() {
  const rows = bindings.filter((b) => b.source !== "user").map((b) => `  { "key": ${JSON.stringify(b.keys.join(" ").replace(/meta/g, "cmd"))}, "command": ${JSON.stringify(b.command)}${b.when ? `, "when": ${JSON.stringify(b.when)}` : ""} }`);
  return `// Default shortcuts of VelloScript Studio (${PLATFORM}). Copy a line to keybindings.json on the right to change it.\n[\n${rows.join(",\n")}\n]\n`;
}
