// Go to Anything (Ctrl+P): files, then ":line", "@symbol", "#text" and ">command", like Sublime Text.
import * as monaco from "./monaco.js";
import { basename, dirname, relative, fuzzy, call } from "./util.js";
import { t } from "./i18n.js";
import * as cmd from "./commands.js";
import * as editors from "./editors.js";
import * as settings from "./settings.js";
import { quickPick } from "./ui.js";
import { flattenSymbols } from "./velo/symbols.js";

let host;
let fileCache = null; // { root, files }
const recent = []; // recently opened paths
const recentCommands = [];

export function init(workbenchHost) {
  host = workbenchHost;
  editors.onDidChangeActive.on((d) => {
    if (d && d.path) { const i = recent.indexOf(d.path); if (i >= 0) recent.splice(i, 1); recent.unshift(d.path); if (recent.length > 50) recent.pop(); }
  });
}
export function invalidateFiles() { fileCache = null; }
async function files() {
  const root = host.root();
  if (!root) return [];
  if (fileCache && fileCache.root === root) return fileCache.files;
  const list = await call("fs:walk", root, settings.get("files.exclude"));
  fileCache = { root, files: list };
  return list;
}

const KIND_ICON = { function: "function", class: "category", enum: "list", constant: "lock", variable: "data_object", field: "label", member: "radio_button_checked" };

export async function open(prefix = "") {
  const before = editors.activeDoc();
  const ed = editors.activeEditor();
  const startView = ed ? ed.saveViewState() : null;
  let previewing = false;
  const allFiles = await files();
  const root = host.root();
  const result = await quickPick(null, {
    value: prefix,
    placeholder: t("Go to file (type : for a line, @ for a symbol, # for text, > for a command)"),
    icon: "search",
    noFilter: true,
    restoreFocusTo: editors.focusActive,
    onChange(q) {
      if (q.startsWith(">")) return commandItems(q.slice(1));
      const at = q.indexOf("@"), colon = q.lastIndexOf(":"), hash = q.indexOf("#");
      if (q.startsWith(":")) return [{ label: t("Go to line {0}", q.slice(1) || "…"), icon: "pin", data: { line: q.slice(1) } }];
      if (q.startsWith("@")) return symbolItems(q.slice(1));
      if (q.startsWith("#")) return textItems(q.slice(1));
      let fileQ = q, suffix = null;
      if (at > 0) { fileQ = q.slice(0, at); suffix = { sym: q.slice(at + 1) }; }
      else if (colon > 0 && /^\d*$/.test(q.slice(colon + 1))) { fileQ = q.slice(0, colon); suffix = { line: q.slice(colon + 1) }; }
      else if (hash > 0) { fileQ = q.slice(0, hash); suffix = { text: q.slice(hash + 1) }; }
      return fileItems(fileQ, allFiles, root, suffix);
    },
    onActive(it) {
      // preview lines and symbols in the current file while choosing
      if (!it || !it.data || !ed) return;
      if (it.data.line && /^\d+$/.test(it.data.line)) { ed.revealLineInCenter(+it.data.line); ed.setPosition({ lineNumber: +it.data.line, column: 1 }); previewing = true; }
      if (it.data.symbol) { ed.revealLineInCenter(it.data.symbol.line); ed.setSelection({ startLineNumber: it.data.symbol.line, startColumn: it.data.symbol.col, endLineNumber: it.data.symbol.line, endColumn: it.data.symbol.col + it.data.symbol.name.length }); previewing = true; }
      if (it.data.match) { ed.setSelection(it.data.match); ed.revealRangeInCenter(it.data.match); previewing = true; }
    },
  });
  if (!result) {
    if (previewing && ed && startView && editors.activeDoc() === before) ed.restoreViewState(startView);
    return;
  }
  const d = result.data || {};
  if (d.command) { remember(d.command); return cmd.execute(d.command); }
  editors.recordNavigation();
  if (d.path) {
    await editors.openFile(d.path);
    const e2 = editors.activeEditor();
    if (!e2) return;
    if (d.suffix && d.suffix.line) goLine(e2, d.suffix.line);
    if (d.suffix && d.suffix.sym != null) { const s = bestSymbol(e2.getModel(), d.suffix.sym); if (s) selectSymbol(e2, s); }
    if (d.suffix && d.suffix.text) { const m = e2.getModel().findNextMatch(d.suffix.text, { lineNumber: 1, column: 1 }, false, false, null, false); if (m) { e2.setSelection(m.range); e2.revealRangeInCenter(m.range); } }
    return;
  }
  if (ed && d.line) goLine(ed, d.line);
  if (ed && d.symbol) selectSymbol(ed, d.symbol);
  if (ed && d.match) { ed.setSelection(d.match); ed.revealRangeInCenter(d.match); }
  editors.focusActive();
}

function fileItems(q, all, root, suffix) {
  const items = [];
  const openDocs = editors.allDocs().filter((x) => x.path);
  if (!q) {
    const seen = new Set();
    for (const p of [...recent, ...openDocs.map((x) => x.path)]) {
      if (seen.has(p)) continue;
      seen.add(p);
      items.push(fileItem(p, root, [], suffix));
      if (items.length >= 30) break;
    }
    if (!items.length) for (const p of all.slice(0, 60)) items.push(fileItem(p, root, [], suffix));
    return items;
  }
  const scored = [];
  const pool = new Set([...all, ...openDocs.map((x) => x.path)]);
  for (const p of pool) {
    const rel = relative(root, p).replace(/\\/g, "/");
    const m = fuzzy(q, rel);
    if (!m) continue;
    const bonus = recent.indexOf(p) >= 0 ? 12 - Math.min(recent.indexOf(p), 10) : 0;
    scored.push({ p, rel, m, score: m.score + bonus + (/\.vell?o$/.test(p) ? 2 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  for (const s of scored.slice(0, 80)) items.push(fileItem(s.p, root, s.m.positions, suffix, s.rel));
  return items;
}
function fileItem(p, root, positions, suffix, rel = relative(root, p).replace(/\\/g, "/")) {
  const name = basename(p);
  const start = rel.length - name.length;
  const fi = editors.fileIcon(p, false);
  return { label: name, description: dirname(rel) === "." || dirname(rel) === rel ? "" : dirname(rel), positions: positions.filter((i) => i >= start).map((i) => i - start), icon: fi.name, iconClass: fi.cls, data: { path: p, suffix } };
}

function symbolItems(q) {
  const ed = editors.activeEditor();
  if (!ed) return [{ label: t("Open a file first."), data: {} }];
  const syms = flattenSymbols(host.symbolsOf(ed.getModel()) || []);
  const out = [];
  for (const s of syms) {
    const name = s.parent ? s.parent + "." + s.name : s.name;
    const m = fuzzy(q, name);
    if (!m) continue;
    out.push({ label: name, description: s.params ? "(" + s.params.join(", ") + ")" : s.kind, detail: t("line {0}", s.line), icon: KIND_ICON[s.kind] || "data_object", positions: m.positions, score: m.score - s.line * 0.0001, data: { symbol: s } });
  }
  if (q) out.sort((a, b) => b.score - a.score);
  return out.length ? out : [{ label: t("No symbols match."), data: {} }];
}
function bestSymbol(model, q) {
  const syms = flattenSymbols(host.symbolsOf(model) || []);
  let best = null, score = -Infinity;
  for (const s of syms) { const m = fuzzy(q, s.name); if (m && m.score > score) { best = s; score = m.score; } }
  return best;
}
function selectSymbol(ed, s) {
  ed.setSelection({ startLineNumber: s.line, startColumn: s.col, endLineNumber: s.line, endColumn: s.col + s.name.length });
  ed.revealLineInCenter(s.line);
}
function goLine(ed, v) {
  const [l, c] = String(v).split(":").map((x) => parseInt(x, 10));
  if (!l) return;
  const model = ed.getModel();
  const line = Math.max(1, Math.min(model.getLineCount(), l));
  ed.setPosition({ lineNumber: line, column: c || model.getLineFirstNonWhitespaceColumn(line) || 1 });
  ed.revealLineInCenter(line);
}
function textItems(q) {
  const ed = editors.activeEditor();
  if (!ed || !q) return [{ label: t("Type text to find in this file."), data: {} }];
  const model = ed.getModel();
  const matches = model.findMatches(q, false, false, false, null, false, 200);
  return matches.map((m) => ({ label: model.getLineContent(m.range.startLineNumber).trim().slice(0, 140), description: t("line {0}", m.range.startLineNumber), icon: "match_word", data: { match: m.range } }));
}

function remember(id) { const i = recentCommands.indexOf(id); if (i >= 0) recentCommands.splice(i, 1); recentCommands.unshift(id); if (recentCommands.length > 10) recentCommands.pop(); }

function commandItems(q) {
  q = q.trim();
  const all = cmd.list().filter((c) => c.palette !== false && c.title && (!c.when || cmd.evalWhen(c.when)));
  const items = [];
  for (const c of all) {
    const label = cmd.label(c);
    const m = q ? fuzzy(q, label) || fuzzy(q, c.id) : { score: 0, positions: [] };
    if (!m) continue;
    const r = recentCommands.indexOf(c.id);
    items.push({ label, keys: cmd.keyLabel(c.id), icon: c.icon || null, positions: fuzzy(q, label) ? m.positions : [], score: m.score + (r >= 0 ? 20 - r : 0), data: { command: c.id }, description: q && !fuzzy(q, label) ? c.id : "" });
  }
  items.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
  if (!q && recentCommands.length) {
    const rec = items.filter((x) => recentCommands.includes(x.data.command)).sort((a, b) => recentCommands.indexOf(a.data.command) - recentCommands.indexOf(b.data.command));
    return [{ separator: true, label: t("Recently used") }, ...rec, { separator: true, label: t("All commands") }, ...items.filter((x) => !recentCommands.includes(x.data.command))];
  }
  return items;
}

/** Go to Symbol in Project (Ctrl+Shift+R). */
export async function projectSymbols() {
  const index = host.workspaceIndex();
  const root = host.root();
  const r = await quickPick((q) => {
    const out = [];
    for (const s of index) {
      const name = s.parent ? s.parent + "." + s.name : s.name;
      const m = fuzzy(q, name);
      if (!m) continue;
      out.push({ label: name, description: relative(root, s.path) + ":" + s.line, icon: KIND_ICON[s.kind] || "data_object", positions: m.positions, score: m.score, data: s });
    }
    return q ? out.sort((a, b) => b.score - a.score).slice(0, 200) : out.slice(0, 200);
  }, { placeholder: t("Go to a function or class in the folder"), restoreFocusTo: editors.focusActive, noFilter: true, emptyText: root ? t("No symbols found.") : t("Open a folder first.") });
  if (r && r.data && r.data.path) { editors.recordNavigation(); await editors.openFile(r.data.path, { line: r.data.line, column: r.data.col }); }
}

export { monaco };
