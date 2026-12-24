// The bottom panel: Output (program runs and extension logs) and Problems.
import * as monaco from "./monaco.js";
import { h, icon, basename, relative, resolveRelative, Emitter } from "./util.js";
import { t } from "./i18n.js";
import * as editors from "./editors.js";

let el, head, body, outputPage, problemsPage, channelSelect, problemsCount, stdinRow, stdinInput, stopBtn;
const channels = new Map(); // name -> { pre, lines }
let current = "build";
let page = "output";
let host;
export const onDidSubmitInput = new Emitter();

export function create(container, workbenchHost) {
  host = workbenchHost;
  el = container;
  channelSelect = h("select.field", { style: { width: "auto", height: "24px", marginRight: "4px" }, title: t("Output channel") });
  channelSelect.onchange = () => showChannel(channelSelect.value);
  problemsCount = h("span.count", "0");
  const tabOut = h("button.panel-tab.active", { on: { click: () => showPage("output") } }, t("Output"));
  const tabProb = h("button.panel-tab", { on: { click: () => showPage("problems") } }, t("Problems"), problemsCount);
  stopBtn = h("button.tool", { title: t("Stop") + " (Shift+F5)", on: { click: () => host.stop() }, style: { display: "none" } }, icon("stop_circle", "small"));
  head = h("div.panel-head", tabOut, tabProb, h("span.grow"), channelSelect, stopBtn,
    h("button.tool", { title: t("Clear Output"), on: { click: () => clear(current) } }, icon("block", "small")),
    h("button.tool", { title: t("Maximize"), on: { click: () => host.toggleMaxPanel() } }, icon("expand_less", "small")),
    h("button.tool", { title: t("Close Panel"), on: { click: () => host.togglePanel(false) } }, icon("close", "small")));
  head.tabs = { output: tabOut, problems: tabProb };
  stdinInput = h("input", { placeholder: t("Type input for the program and press Enter"), spellcheck: false });
  stdinRow = h("div.stdin.off", icon("keyboard_return", "small"), stdinInput);
  stdinInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const v = stdinInput.value; stdinInput.value = ""; append("build", v + "\n", "sys"); onDidSubmitInput.fire(v); e.preventDefault(); }
    if (e.key === "d" && e.ctrlKey) { onDidSubmitInput.fire(null); e.preventDefault(); }
    e.stopPropagation();
  });
  outputPage = h("div.panel-page.active");
  problemsPage = h("div.panel-page", h("div.problems"));
  body = h("div.panel-body", outputPage, problemsPage);
  el.append(head, body);
  channel("build", t("Build"));
  channel("extensions", t("Extensions"));
  showChannel("build");
  monaco.editor.onDidChangeMarkers(() => renderProblems());
  return el;
}

export function channel(name, title) {
  if (channels.has(name)) return channels.get(name);
  const pre = h("pre.output", { tabindex: "0" });
  const c = { name, title: title || name, pre };
  channels.set(name, c);
  channelSelect.append(h("option", { value: name, text: c.title }));
  return c;
}

export function showChannel(name) {
  const c = channel(name);
  current = name;
  channelSelect.value = name;
  outputPage.textContent = "";
  outputPage.append(c.pre);
  if (name === "build") outputPage.append(stdinRow);
  c.pre.scrollTop = c.pre.scrollHeight;
}
export function showPage(p) {
  page = p;
  outputPage.classList.toggle("active", p === "output");
  problemsPage.classList.toggle("active", p === "problems");
  head.tabs.output.classList.toggle("active", p === "output");
  head.tabs.problems.classList.toggle("active", p === "problems");
  channelSelect.style.display = p === "output" ? "" : "none";
  if (p === "problems") renderProblems();
}
export const currentPage = () => page;

const LINK = /((?:[A-Za-z]:)?[^\s:()"'<>]+\.(?:velo|js|mjs|py|cpp|c|h)):(\d+)(?::(\d+))?/g;

/** Adds text to a channel. kind: "out" | "err" | "sys" | "ok" | "plain" */
export function append(name, text, kind = "out") {
  const c = channel(name);
  const atBottom = c.pre.scrollHeight - c.pre.scrollTop - c.pre.clientHeight < 40;
  const span = h("span" + (kind === "err" ? ".err" : kind === "sys" ? ".sys" : kind === "ok" ? ".ok" : ""));
  const clean = String(text).replace(/\x1b\[[0-9;]*m/g, "");
  let last = 0;
  for (const m of clean.matchAll(LINK)) {
    span.append(clean.slice(last, m.index));
    const a = h("span.link", { text: m[0], title: t("Open {0}", m[1]) });
    a.onclick = () => openLink(m[1], +m[2], m[3] ? +m[3] : 1);
    span.append(a);
    last = m.index + m[0].length;
  }
  span.append(clean.slice(last));
  c.pre.append(span);
  // keep the output from growing without end
  while (c.pre.childNodes.length > 5000) c.pre.firstChild.remove();
  if (atBottom) c.pre.scrollTop = c.pre.scrollHeight;
}
function openLink(file, line, col) {
  const base = host.runCwd() || host.root();
  const full = /^([A-Za-z]:)?[\\/]/.test(file) ? file : base ? resolveRelative(base + "/x", file) : file;
  editors.openFile(full, { line, column: col });
}
export function clear(name) { const c = channels.get(name); if (c) c.pre.textContent = ""; }
export function setRunning(on, acceptsInput) {
  stopBtn.style.display = on ? "" : "none";
  stdinRow.classList.toggle("off", !(on && acceptsInput));
  if (on && acceptsInput) setTimeout(() => { if (document.activeElement === document.body) stdinInput.focus(); });
}
export const focusInput = () => stdinInput.focus();

// ---------- problems ----------
export function problemCounts() {
  let errors = 0, warnings = 0;
  for (const m of monaco.editor.getModelMarkers({})) { if (m.severity === 8) errors++; else if (m.severity === 4) warnings++; }
  return { errors, warnings };
}
export function allProblems() {
  return monaco.editor.getModelMarkers({}).filter((m) => m.severity >= 4 || m.owner !== "velo").sort((a, b) => b.severity - a.severity || a.resource.toString().localeCompare(b.resource.toString()) || a.startLineNumber - b.startLineNumber);
}
export function renderProblems() {
  const { errors, warnings } = problemCounts();
  problemsCount.textContent = String(errors + warnings);
  host.problemsChanged && host.problemsChanged();
  if (page !== "problems") return;
  const box = problemsPage.firstChild;
  box.textContent = "";
  const list = allProblems();
  if (!list.length) { box.append(h("div.empty", t("No problems found."))); return; }
  for (const m of list) {
    const d = editors.allDocs().find((x) => x.model && x.model.uri.toString() === m.resource.toString());
    const name = d ? (d.path ? relative(host.root(), d.path) : d.title) : basename(m.resource.path);
    const sev = m.severity === 8 ? "error" : m.severity === 4 ? "warning" : "info";
    const row = h("div.problem", icon(sev === "error" ? "error" : sev === "warning" ? "warning" : "info", "fill sev-" + sev), h("span", m.message), h("span.where", `${name}:${m.startLineNumber}:${m.startColumn}`), m.source ? h("span.where", m.source) : null);
    row.onclick = () => { if (d) editors.activateDoc(d, { line: m.startLineNumber, column: m.startColumn }); };
    box.append(row);
  }
}
