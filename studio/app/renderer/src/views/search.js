// Find in Files (Ctrl+Shift+F) and Replace in Files.
import { h, icon, basename, dirname, relative, call, debounce } from "../util.js";
import { t } from "../i18n.js";
import * as editors from "../editors.js";
import * as settings from "../settings.js";
import { notify, ask } from "../ui.js";

let el, q, rep, inc, exc, summary, results, replaceRow, moreRow;
const opt = { regex: false, caseSensitive: false, wholeWord: false };
let host, last = null, flat = [], cursor = -1;
const collapsed = new Set();

export function create(workbenchHost) {
  host = workbenchHost;
  const toggle = (key, label, title) => {
    const b = h("button.tool", { title, text: label });
    b.onclick = () => { opt[key] = !opt[key]; b.classList.toggle("on", opt[key]); run(); };
    return b;
  };
  q = h("input.field", { placeholder: t("Search"), spellcheck: false });
  rep = h("input.field", { placeholder: t("Replace"), spellcheck: false });
  inc = h("input.field", { placeholder: t("Files to include (e.g. *.velo, src/**)"), spellcheck: false });
  exc = h("input.field", { placeholder: t("Files to exclude"), spellcheck: false });
  replaceRow = h("div.line", { style: { display: "none" } }, rep, h("button.tool", { title: t("Replace All"), on: { click: replaceAll } }, icon("find_replace", "small")));
  moreRow = h("div.more", { style: { display: "none" } }, inc, exc);
  summary = h("div.search-summary");
  results = h("div.tree");
  el = h("div.view", { dataset: { view: "search" } },
    h("div.view-title", h("span.grow", t("Search")),
      h("button.tool", { title: t("Toggle Replace"), on: { click: () => showReplace(replaceRow.style.display === "none") } }, icon("swap_vert", "small")),
      h("button.tool", { title: t("More Options"), on: { click: () => { moreRow.style.display = moreRow.style.display === "none" ? "" : "none"; } } }, icon("more_horiz", "small")),
      h("button.tool", { title: t("Clear"), on: { click: () => { q.value = ""; rep.value = ""; results.textContent = ""; summary.textContent = ""; flat = []; } } }, icon("clear_all", "small"))),
    h("div.search-form",
      h("div.search-box", q, h("div.toggles", toggle("caseSensitive", "Aa", t("Match Case")), toggle("wholeWord", "ab", t("Whole Word")), toggle("regex", ".*", t("Regular Expression")))),
      replaceRow, moreRow),
    summary,
    h("div.view-body", results));
  const go = debounce(run, 350);
  for (const i of [q, inc, exc]) i.addEventListener("input", go);
  q.addEventListener("keydown", (e) => { if (e.key === "Enter") { go.cancel(); run(); } if (e.key === "Escape") editors.focusActive(); });
  rep.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) replaceAll(); });
  return el;
}

export function focus(text, opts = {}) {
  if (text) q.value = text;
  if (opts.replace) showReplace(true);
  if (opts.folder) { moreRow.style.display = ""; inc.value = relative(host.root(), opts.folder).replace(/\\/g, "/") + "/**"; }
  q.focus();
  q.select();
  if (q.value) run();
}
function showReplace(on) { replaceRow.style.display = on ? "" : "none"; if (on) rep.focus(); }

async function run() {
  const root = host.root();
  results.textContent = "";
  flat = []; cursor = -1;
  if (!q.value) { summary.textContent = ""; return; }
  if (!root) { summary.textContent = t("Open a folder to search in its files."); return; }
  if (opt.regex) { try { new RegExp(q.value, "u"); } catch (e) { summary.textContent = t("Invalid pattern: {0}", e.message); return; } }
  summary.textContent = t("Searching…");
  const query = { query: q.value, ...opt, include: inc.value, exclude: exc.value, excludeSetting: settings.get("files.exclude"), maxMatches: settings.get("search.maxResults") };
  const mine = (last = {});
  let r;
  try { r = await call("fs:search", root, query); } catch (e) { summary.textContent = e.message; return; }
  if (mine !== last) return;
  last.result = r; last.query = query;
  render(r);
}

function render(r) {
  results.textContent = "";
  flat = [];
  const files = r.results.length;
  summary.textContent = r.total ? t("{0} results in {1} files", r.total, files) + (r.truncated ? " " + t("(more not shown)") : "") : t("No results.");
  for (const f of r.results) {
    const open = !collapsed.has(f.file);
    const fi = editors.fileIcon(f.file, false);
    const head = h("div.row", { title: f.file },
      h("span.twisty", icon(open ? "expand_more" : "chevron_right")), icon(fi.name, "ficon " + fi.cls),
      h("span.label", basename(f.file)), h("span.desc", dirname(f.rel) === "." ? "" : dirname(f.rel)), h("span.desc", String(f.matches.length)));
    head.onclick = () => { if (open) collapsed.add(f.file); else collapsed.delete(f.file); render(r); };
    results.append(head);
    if (!open) continue;
    for (const m of f.matches) {
      const pre = m.text.slice(Math.max(0, m.col - 1 - 40), m.col - 1).replace(/^\s+/, "");
      const hit = m.text.slice(m.col - 1, m.col - 1 + m.length);
      const post = m.text.slice(m.col - 1 + m.length, m.col - 1 + m.length + 120);
      const row = h("div.row.match-row", h("span.ln", String(m.line)), h("span.label", pre, h("mark", hit), post));
      const item = { file: f.file, m, row };
      flat.push(item);
      row.onclick = () => openMatch(item);
      results.append(row);
    }
  }
}

function openMatch(item) {
  cursor = flat.indexOf(item);
  for (const x of flat) x.row.classList.toggle("selected", x === item);
  editors.openFile(item.file, { selection: { startLineNumber: item.m.line, startColumn: item.m.col, endLineNumber: item.m.line, endColumn: item.m.col + item.m.length }, preview: true });
}

/** F4 / Shift+F4: next or previous result (search results or build errors). */
export function step(dir) {
  if (!flat.length) return false;
  cursor = (cursor + dir + flat.length) % flat.length;
  openMatch(flat[cursor]);
  flat[cursor].row.scrollIntoView({ block: "nearest" });
  return true;
}

async function replaceAll() {
  if (!last || !last.result || !last.result.total) { await run(); if (!last || !last.result || !last.result.total) return; }
  const r = last.result;
  const files = r.results.map((x) => x.file);
  const ok = await ask(t("Replace {0} matches in {1} files with \"{2}\"?", r.total, files.length, rep.value), [t("Replace"), t("Cancel")], { type: "warning" });
  if (ok !== 0) return;
  // open files with unsaved changes are changed in the editor, the rest on disk
  const onDisk = [];
  for (const f of files) {
    const d = editors.findDoc(f);
    if (d && editors.isDirty(d)) {
      const flags = (last.query.caseSensitive ? "g" : "gi") + "u";
      let src = last.query.regex ? last.query.query : last.query.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (last.query.wholeWord) src = "\\b" + src + "\\b";
      const text = d.model.getValue();
      const next = last.query.regex ? text.replace(new RegExp(src, flags), rep.value) : text.replace(new RegExp(src, flags), () => rep.value);
      d.model.pushEditOperations([], [{ range: d.model.getFullModelRange(), text: next }], () => null);
    } else onDisk.push(f);
  }
  const res = await call("fs:replace", host.root(), last.query, rep.value, onDisk);
  await editors.checkDiskChanges(onDisk);
  notify(t("Replaced {0} matches.", r.total), { kind: "success" });
  void res;
  run();
}
