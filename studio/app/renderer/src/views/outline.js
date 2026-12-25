// The Outline: functions, classes and variables of the open VelloScript file.
import { h, icon, debounce, fuzzy, highlight } from "../util.js";
import { t } from "../i18n.js";
import * as editors from "../editors.js";

let el, list, filter, host;
const KIND_ICON = { function: "function", class: "category", enum: "list", constant: "lock", variable: "data_object", field: "label", member: "radio_button_checked" };

export function create(workbenchHost) {
  host = workbenchHost;
  filter = h("input.field", { placeholder: t("Filter"), spellcheck: false });
  list = h("div.tree");
  el = h("div.view", { dataset: { view: "outline" } },
    h("div.view-title", h("span.grow", t("Outline"))),
    h("div.search-form", filter),
    h("div.view-body", list));
  const update = debounce(render, 250);
  filter.addEventListener("input", render);
  editors.onDidChangeActive.on(render);
  editors.onDidChangeContent.on(update);
  editors.onDidChangeCursor.on(debounce(markCurrent, 150));
  return el;
}

export function render() {
  if (!list) return;
  list.textContent = "";
  const d = editors.activeDoc();
  if (!d || d.kind !== "text") { list.append(h("div.empty", t("Open a VelloScript file to see its outline."))); return; }
  const syms = host.symbolsOf(d.model) || [];
  if (!syms.length) { list.append(h("div.empty", t("No functions or classes in this file."))); return; }
  const q = filter.value.trim();
  const add = (s, depth) => {
    const m = q ? fuzzy(q, s.name) : { positions: [] };
    const kids = (s.children || []).filter((c) => !q || fuzzy(q, c.name));
    if (!m && !kids.length) return;
    const row = h("div.row", { style: { paddingLeft: 10 + depth * 14 + "px" }, dataset: { line: s.line, end: s.endLine || s.line } },
      h("span.twisty"), icon(KIND_ICON[s.kind] || "data_object", "ficon"), h("span.label", m ? highlight(s.name, m.positions) : s.name),
      s.params ? h("span.desc", "(" + s.params.join(", ") + ")") : null);
    row.onclick = () => {
      const ed = editors.activeEditor();
      if (!ed) return;
      editors.recordNavigation();
      ed.setSelection({ startLineNumber: s.line, startColumn: s.col, endLineNumber: s.line, endColumn: s.col + s.name.length });
      ed.revealLineInCenterIfOutsideViewport(s.line);
      ed.focus();
    };
    list.append(row);
    for (const c of s.children || []) add(c, depth + 1);
  };
  for (const s of syms) add(s, 0);
  markCurrent();
}

function markCurrent() {
  const ed = editors.activeEditor();
  if (!ed || !list) return;
  const line = (ed.getPosition() || { lineNumber: 0 }).lineNumber;
  let best = null;
  for (const r of list.querySelectorAll(".row")) {
    r.classList.remove("selected");
    if (+r.dataset.line <= line && line <= +r.dataset.end) best = r;
  }
  if (best) best.classList.add("selected");
}
