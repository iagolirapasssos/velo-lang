// Settings: defaults, the user's settings.json (JSON with comments) and per-language blocks such as "[velo]".
import { parseJsonc, Emitter, call } from "./util.js";

export const DEFAULTS = {
  "editor.fontSize": [14, "Font size in pixels."],
  "editor.fontFamily": ["'JetBrains Mono', 'Cascadia Code', 'Fira Code', 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace", "Font for code."],
  "editor.fontLigatures": [true, "Join characters such as => into one shape when the font supports it."],
  "editor.lineHeight": [0, "Line height in pixels. 0 picks one from the font size."],
  "editor.tabSize": [4, "Spaces per indentation level."],
  "editor.insertSpaces": [true, "Indent with spaces (false: tabs)."],
  "editor.detectIndentation": [true, "Use the indentation already in the file."],
  "editor.wordWrap": ["off", "\"off\", \"on\" or \"bounded\" (wrap at editor.wordWrapColumn)."],
  "editor.wordWrapColumn": [100, "Column for bounded wrapping."],
  "editor.minimap": [true, "Show the code minimap on the right."],
  "editor.minimapRenderCharacters": [false, "Draw letters in the minimap instead of blocks."],
  "editor.lineNumbers": ["on", "\"on\", \"off\" or \"relative\"."],
  "editor.rulers": [[], "Vertical lines at these columns, for example [80, 100]."],
  "editor.renderWhitespace": ["selection", "\"none\", \"selection\", \"boundary\" or \"all\"."],
  "editor.cursorStyle": ["line", "\"line\", \"block\" or \"underline\"."],
  "editor.cursorBlinking": ["smooth", "\"blink\", \"smooth\", \"phase\", \"expand\" or \"solid\"."],
  "editor.smoothScrolling": [true, "Animate scrolling."],
  "editor.bracketPairColorization": [true, "Color matching brackets by depth."],
  "editor.indentGuides": [true, "Show indentation guides."],
  "editor.stickyScroll": [true, "Keep the current function or class line at the top while scrolling."],
  "editor.scrollBeyondLastLine": [true, "Allow scrolling past the last line."],
  "editor.formatOnSave": [false, "Format VelloScript files when saving."],
  "editor.trimTrailingWhitespaceOnSave": [true, "Remove spaces at the end of lines when saving."],
  "editor.insertFinalNewline": [true, "End files with a new line when saving."],
  "editor.autoSave": ["off", "\"off\", \"afterDelay\" or \"onFocusChange\"."],
  "editor.autoSaveDelay": [1000, "Milliseconds before an automatic save (afterDelay)."],
  "editor.wordBasedSuggestions": [true, "Suggest words from the open files."],
  "editor.suggestOnTriggerCharacters": [true, "Show suggestions after typing . or a space after use."],
  "editor.acceptSuggestionOnEnter": ["on", "\"on\", \"smart\" or \"off\"."],
  "editor.inlayHints": [true, "Show parameter names and other hints inside the code when extensions provide them."],
  "editor.linkedEditing": [false, "Rename matching names together while typing."],
  "editor.mouseWheelZoom": [true, "Change the font size with Ctrl + mouse wheel."],
  "editor.multiCursorModifier": ["alt", "Key to add cursors with the mouse: \"alt\" or \"ctrlCmd\"."],
  "editor.columnSelection": [false, "Mouse drag and Shift+arrows select columns (F6 turns it on and off; Shift+Alt+drag works without it)."],
  "workbench.colorTheme": ["VelloScript Dark", "Color theme for the editor and the window."],
  "workbench.language": ["en", "Interface language: \"en\" (English, the default), \"pt\", \"es\" or \"auto\" (the language of the system)."],
  "workbench.sideBar.visible": [true, "Show the side bar."],
  "workbench.sideBar.width": [260, "Width of the side bar in pixels."],
  "workbench.statusBar.visible": [true, "Show the status bar."],
  "workbench.menuBar.visible": [true, "Show the menu bar at the top of the window."],
  "workbench.activityBar.visible": [true, "Show the icons on the left edge."],
  "workbench.tabs.visible": [true, "Show tabs above the editor."],
  "workbench.tabs.preview": [true, "A file opened with one click from the side bar replaces the previous one until you edit it."],
  "workbench.restoreSession": [true, "Reopen the folder and files from the last time."],
  "workbench.hotExit": [true, "Keep unsaved changes when closing and bring them back on the next start."],
  "workbench.checkForUpdates": [true, "Look for a newer VelloScript Studio once a day."],
  "workbench.welcome": [true, "Show the welcome page when no file is open."],
  "files.exclude": [[".git", "node_modules", "dist", ".DS_Store", "**/*.velo.mjs"], "Names or patterns to hide in the side bar, Go to Anything and Find in Files."],
  "files.autoReveal": [true, "Select the open file in the side bar."],
  "files.encoding": ["utf8", "Files are read and written as UTF-8."],
  "files.eol": ["auto", "Line endings for new files: \"auto\", \"LF\" or \"CRLF\"."],
  "velo.executable": ["", "Path to a velo program to use instead of the one inside VelloScript Studio."],
  "velo.liveErrors": [true, "Check VelloScript code while typing and underline errors."],
  "velo.liveErrorsDelay": [350, "Milliseconds to wait after typing before checking."],
  "velo.messagesLanguage": ["auto", "Language of VelloScript compiler messages: \"auto\" (the interface language), \"en\", \"pt\" or \"es\"."],
  "velo.runArgs": [[], "Arguments given to programs run with Ctrl+B."],
  "velo.saveBeforeRun": [true, "Save the file before running it."],
  "velo.clearOutputOnRun": [true, "Clear the output panel before each run."],
  "velo.previewForWindows": [true, "Programs that use ui, g3d or dom open in a VelloScript Studio preview window."],
  "search.maxResults": [5000, "Most matches shown by Find in Files."],
  "extensions.disabled": [[], "Ids of extensions that are turned off."],
  "extensions.allowProcess": [[], "Ids of extensions you allowed to run programs on this computer."],
  "terminal.shell": ["", "Shell for Tools > Run Command. Empty: the system default."],
  "[velo]": [{ "editor.tabSize": 2 }, "Settings only for VelloScript files."],
};

const values = {};
for (const [k, [v]] of Object.entries(DEFAULTS)) values[k] = v;

let user = {};
export const onDidChange = new Emitter();
export let loadError = null;

export function get(key, languageId) {
  if (languageId) {
    const blk = `[${languageId}]`;
    if (user[blk] && key in user[blk]) return user[blk][key];
    if (DEFAULTS[blk] && key in DEFAULTS[blk][0]) return DEFAULTS[blk][0][key];
  }
  return key in user ? user[key] : values[key];
}

export function all() { return { ...values, ...user }; }

export async function load() {
  const text = await call("store:read", "settings.json");
  if (text == null) { await call("store:write", "settings.json", userTemplate()); user = {}; return; }
  apply(text);
}

export function apply(text) {
  const before = JSON.stringify(user);
  try { user = parseJsonc(text) || {}; loadError = null; }
  catch (e) { loadError = e.message; return false; }
  if (typeof user !== "object" || Array.isArray(user)) user = {};
  if (JSON.stringify(user) !== before) onDidChange.fire(user);
  return true;
}

/** Changes one setting in settings.json, keeping the rest of the file as the user wrote it when possible. */
export async function update(key, value) {
  let text = (await call("store:read", "settings.json")) || "{\n}\n";
  const json = JSON.stringify(value);
  const re = new RegExp(`("${key.replace(/[.[\]]/g, "\\$&")}"\\s*:\\s*)(?:"(?:[^"\\\\]|\\\\.)*"|\\[[^\\]]*\\]|\\{[^}]*\\}|[^,\\n}]+)`);
  if (re.test(text)) text = text.replace(re, (_, a) => a + json);
  else {
    const i = text.lastIndexOf("}");
    const body = text.slice(0, i).replace(/\s*$/, "");
    const needsComma = /[^{,\s]\s*$/.test(body.replace(/\/\/[^\n]*$/gm, ""));
    text = body + (needsComma ? "," : "") + `\n  "${key}": ${json}\n` + text.slice(i);
  }
  await call("store:write", "settings.json", text);
  apply(text);
}

export function userTemplate() {
  return `// Your VelloScript Studio settings. They replace the defaults on the left.
// Save this file (Ctrl+S) and the changes apply at once.
{
  "workbench.colorTheme": "VelloScript Dark",
  "editor.fontSize": 14
}
`;
}

/** The read-only "Default Settings" document, with each setting described. */
export function defaultsDocument(extra = {}) {
  const lines = ["// Default settings of VelloScript Studio. This file cannot be changed:", "// copy a setting to your settings.json (on the right) to change it.", "{"];
  const entries = [...Object.entries(DEFAULTS), ...Object.entries(extra)];
  entries.forEach(([k, [v, d]], i) => {
    lines.push(`  // ${d}`);
    lines.push(`  "${k}": ${JSON.stringify(v)}${i < entries.length - 1 ? "," : ""}`);
    if (i < entries.length - 1) lines.push("");
  });
  lines.push("}");
  return lines.join("\n") + "\n";
}

/** Settings that extensions add in their package.json ("contributes.configuration"). */
export function registerDefaults(props) {
  for (const [k, p] of Object.entries(props || {})) {
    if (k in DEFAULTS) continue;
    DEFAULTS[k] = [p.default ?? null, p.description || ""];
    values[k] = p.default ?? null;
  }
}
