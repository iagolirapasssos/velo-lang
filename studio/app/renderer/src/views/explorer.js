// The Explorer: open files and the folder tree, with file operations.
import { h, icon, basename, dirname, join, relative, samePath, call, isMac, debounce } from "../util.js";
import { t } from "../i18n.js";
import * as editors from "../editors.js";
import * as settings from "../settings.js";
import * as cmd from "../commands.js";
import { showMenu, inputBox, notify, ask } from "../ui.js";

let root = null;
let el, tree, openList, titleEl;
const expanded = new Set();
const children = new Map(); // dir -> entries
let selected = null;
let host;
let openSectionOpen = true, folderSectionOpen = true;

export const getRoot = () => root;
export const expandedDirs = () => [...expanded];

export function create(workbenchHost) {
  host = workbenchHost;
  titleEl = h("span.grow", t("Explorer"));
  const tools = h("span",
    h("button.tool", { title: t("New File"), on: { click: () => newFile() } }, icon("note_add", "small")),
    h("button.tool", { title: t("New Folder"), on: { click: () => newFolder() } }, icon("create_new_folder", "small")),
    h("button.tool", { title: t("Refresh"), on: { click: () => refresh() } }, icon("refresh", "small")),
    h("button.tool", { title: t("Collapse All"), on: { click: () => { expanded.clear(); if (root) expanded.add(root); render(); } } }, icon("unfold_less", "small")));
  openList = h("div.tree");
  tree = h("div.tree", { tabindex: "0" });
  el = h("div.view", { dataset: { view: "explorer" } },
    h("div.view-title", titleEl, tools),
    h("div.view-body", h("div.section"), openList, tree));
  tree.addEventListener("keydown", treeKeys);
  tree.addEventListener("contextmenu", (e) => { if (e.target === tree && root) { e.preventDefault(); itemMenu({ path: root, dir: true }, e); } });
  editors.onDidChangeTabs.on(renderOpen);
  editors.onDidChangeActive.on(renderOpen);
  editors.onDidChangeContent.on(debounce(renderOpen, 200));
  return el;
}

export async function setRoot(dir, opts = {}) {
  root = dir;
  children.clear();
  expanded.clear();
  if (dir) {
    expanded.add(dir);
    for (const d of opts.expanded || []) expanded.add(d);
    call("fs:watch", dir).catch(() => {});
  } else call("fs:unwatch").catch(() => {});
  await render();
}

async function load(dir) {
  try { children.set(dir, await call("fs:read-dir", dir, settings.get("files.exclude"))); }
  catch { children.set(dir, []); }
  return children.get(dir);
}

export const refresh = debounce(async (paths) => {
  if (!root) return;
  if (paths && paths.length) {
    const dirs = new Set(paths.map((p) => dirname(p)));
    for (const d of dirs) if (children.has(d)) await load(d);
    for (const p of paths) if (children.has(p)) await load(p);
  } else children.clear();
  await render();
}, 120);

function renderOpen() {
  openList.textContent = "";
  const all = [];
  for (const g of editors.getGroups()) for (const d of g.docs) if (!all.includes(d)) all.push(d);
  const head = h("div.section-head", { on: { click: () => { openSectionOpen = !openSectionOpen; renderOpen(); } } }, icon(openSectionOpen ? "expand_more" : "chevron_right", "small"), h("span.grow", t("Open Editors")));
  openList.append(head);
  if (!openSectionOpen) return;
  const active = editors.activeDoc();
  for (const d of all) {
    const fi = d.icon ? { name: d.icon, cls: "" } : editors.fileIcon(d.path || ".velo", false);
    const row = h("div.row" + (d === active ? ".selected" : ""), { style: { paddingLeft: "10px" }, title: d.path || d.title },
      h("span.twisty"), icon(fi.name, "ficon " + fi.cls), h("span.label", d.title || basename(d.path)), d.path ? h("span.desc", relative(root, dirname(d.path)) === dirname(d.path) ? "" : relative(root, dirname(d.path))) : null,
      editors.isDirty(d) ? h("span.dirty-dot") : h("span.actions", h("button.tool", { title: t("Close"), on: { click: (e) => { e.stopPropagation(); editors.closeDoc(d); } } }, icon("close", "tiny"))));
    row.addEventListener("click", () => editors.activateDoc(d));
    row.addEventListener("mousedown", (e) => { if (e.button === 1) { e.preventDefault(); editors.closeDoc(d); } });
    openList.append(row);
  }
}

export async function render() {
  tree.textContent = "";
  if (!root) {
    tree.append(h("div.empty", t("No folder is open."), h("button.btn.primary", { on: { click: () => cmd.execute("file.openFolder") } }, icon("folder_open"), t("Open Folder"))));
    titleEl.textContent = t("Explorer");
    return;
  }
  titleEl.textContent = t("Explorer");
  const head = h("div.section-head", { title: root, on: { click: () => { folderSectionOpen = !folderSectionOpen; render(); } } }, icon(folderSectionOpen ? "expand_more" : "chevron_right", "small"), h("span.grow", basename(root)));
  head.addEventListener("contextmenu", (e) => { e.preventDefault(); itemMenu({ path: root, dir: true }, e); });
  tree.append(head);
  if (!folderSectionOpen) return;
  const frag = document.createDocumentFragment();
  await renderDir(root, 0, frag);
  tree.append(frag);
}

async function renderDir(dir, depth, into) {
  const list = children.get(dir) || (await load(dir));
  for (const ent of list) {
    const isOpen = ent.dir && expanded.has(ent.path);
    const fi = editors.fileIcon(ent.name, ent.dir, isOpen);
    const doc = !ent.dir && editors.findDoc(ent.path);
    const row = h("div.row" + (selected && samePath(selected, ent.path) ? ".selected" : ""), { style: { paddingLeft: 6 + depth * 14 + "px" }, draggable: true, dataset: { path: ent.path, dir: ent.dir ? "1" : "" }, title: ent.path },
      h("span.twisty", ent.dir ? icon(isOpen ? "expand_more" : "chevron_right") : ""),
      icon(fi.name, "ficon " + fi.cls), h("span.label", ent.name),
      doc && editors.isDirty(doc) ? h("span.dirty-dot") : null);
    row.addEventListener("click", (e) => {
      selected = ent.path;
      if (ent.dir) { toggle(ent.path); return; }
      editors.openFile(ent.path, { preview: !e.detail || e.detail === 1, focus: false });
      mark();
    });
    row.addEventListener("dblclick", () => { if (!ent.dir) { const d = editors.findDoc(ent.path); if (d) { d.preview = false; editors.renderTabs(); } editors.focusActive(); } });
    row.addEventListener("mousedown", (e) => { if (e.button === 1 && !ent.dir) { e.preventDefault(); editors.openFile(ent.path); } });
    row.addEventListener("contextmenu", (e) => { e.preventDefault(); selected = ent.path; mark(); itemMenu(ent, e); });
    row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("application/x-velo-path", ent.path); e.dataTransfer.setData("text/plain", ent.path); });
    if (ent.dir) {
      row.addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("application/x-velo-path") || e.dataTransfer.types.includes("Files")) { e.preventDefault(); row.classList.add("drop"); } });
      row.addEventListener("dragleave", () => row.classList.remove("drop"));
      row.addEventListener("drop", (e) => { row.classList.remove("drop"); e.preventDefault(); e.stopPropagation(); dropInto(ent.path, e); });
    }
    into.append(row);
    if (isOpen) await renderDir(ent.path, depth + 1, into);
  }
}

async function dropInto(dir, e) {
  const src = e.dataTransfer.getData("application/x-velo-path");
  const items = src ? [src] : [...e.dataTransfer.files].map((f) => window.studio.pathForFile(f)).filter(Boolean);
  for (const p of items) {
    if (samePath(dirname(p), dir) || samePath(p, dir)) continue;
    const to = join(dir, basename(p));
    try {
      if (src) { await call("fs:rename", p, to); followRename(p, to); }
      else await call("fs:copy", p, to);
    } catch (err) { notify(err.message, { kind: "error" }); }
  }
  refresh([dir, ...items]);
}

function mark() { for (const r of tree.querySelectorAll(".row")) r.classList.toggle("selected", !!selected && samePath(r.dataset.path || "", selected)); }

async function toggle(dir, open) {
  const willOpen = open ?? !expanded.has(dir);
  if (willOpen) { expanded.add(dir); if (!children.has(dir)) await load(dir); } else expanded.delete(dir);
  await render();
  host.saveSession();
}

/** Shows a file in the tree, opening the folders above it. */
export async function reveal(path, focus) {
  if (!root || !path) return;
  const rel = relative(root, path);
  if (rel === path) return;
  const parts = rel.split(/[\\/]/);
  let cur = root;
  for (const p of parts.slice(0, -1)) { cur = join(cur, p); expanded.add(cur); if (!children.has(cur)) await load(cur); }
  selected = path;
  await render();
  const row = [...tree.querySelectorAll(".row")].find((r) => samePath(r.dataset.path || "", path));
  if (row) { row.scrollIntoView({ block: "nearest" }); if (focus) { host.showView("explorer"); tree.focus(); } }
}

function treeKeys(e) {
  const rows = [...tree.querySelectorAll(".row")];
  let i = rows.findIndex((r) => r.classList.contains("selected"));
  const at = rows[i];
  const go = (k) => { const r = rows[Math.max(0, Math.min(rows.length - 1, k))]; if (r) { selected = r.dataset.path; mark(); r.scrollIntoView({ block: "nearest" }); } };
  if (e.key === "ArrowDown") { go(i + 1); e.preventDefault(); }
  else if (e.key === "ArrowUp") { go(i - 1); e.preventDefault(); }
  else if (e.key === "ArrowRight" && at && at.dataset.dir) { toggle(at.dataset.path, true); e.preventDefault(); }
  else if (e.key === "ArrowLeft" && at) { if (at.dataset.dir && expanded.has(at.dataset.path)) toggle(at.dataset.path, false); else { selected = dirname(at.dataset.path); mark(); } e.preventDefault(); }
  else if (e.key === "Enter" && at) { if (at.dataset.dir) toggle(at.dataset.path); else editors.openFile(at.dataset.path); e.preventDefault(); }
  else if (e.key === " " && at && !at.dataset.dir) { editors.openFile(at.dataset.path, { preview: true, focus: false }); e.preventDefault(); }
  else if (e.key === "F2" && at) { rename(at.dataset.path); e.preventDefault(); }
  else if ((e.key === "Delete" || (isMac && e.key === "Backspace" && e.metaKey)) && at) { remove(at.dataset.path); e.preventDefault(); }
}

function targetDir() {
  if (!root) return null;
  if (selected) {
    const ent = [...children.values()].flat().find((x) => samePath(x.path, selected));
    if (ent) return ent.dir ? ent.path : dirname(ent.path);
  }
  return root;
}

export async function newFile(dir = targetDir()) {
  if (!dir) return editors.newUntitled();
  const name = await inputBox({ title: t("New File"), prompt: t("Name of the new file in {0}", basename(dir)), value: ".velo", selection: [0, 0], validate: validName });
  if (!name) return;
  const p = join(dir, name);
  try { await call("fs:create-file", p); } catch (e) { notify(e.code === "EEXIST" ? t("{0} already exists.", name) : e.message, { kind: "error" }); return; }
  expanded.add(dirname(p));
  await refresh([p]);
  selected = p;
  await editors.openFile(p);
}
export async function newFolder(dir = targetDir()) {
  if (!dir) return;
  const name = await inputBox({ title: t("New Folder"), prompt: t("Name of the new folder in {0}", basename(dir)), validate: validName });
  if (!name) return;
  const p = join(dir, name);
  try { await call("fs:mkdir", p); } catch (e) { notify(e.message, { kind: "error" }); return; }
  expanded.add(dir); expanded.add(p);
  refresh([p]);
}
const validName = (v) => (!v.trim() ? t("Type a name.") : /[<>:"|?*\u0000-\u001f]/.test(v) || v === "." || v === ".." ? t("This name has characters that files cannot have.") : null);

export async function rename(p) {
  const name = await inputBox({ title: t("Rename"), value: basename(p), selection: [0, basename(p).lastIndexOf(".") > 0 ? basename(p).lastIndexOf(".") : basename(p).length], validate: validName });
  if (!name || name === basename(p)) return;
  const to = join(dirname(p), name);
  try { await call("fs:rename", p, to); } catch (e) { notify(e.message, { kind: "error" }); return; }
  followRename(p, to);
  selected = to;
  refresh([p, to]);
}

function followRename(from, to) {
  for (const d of editors.allDocs()) {
    if (!d.path) continue;
    if (samePath(d.path, from) || d.path.startsWith(from + (window.studio.platform === "win32" ? "\\" : "/"))) {
      const np = to + d.path.slice(from.length);
      if (!editors.isDirty(d)) { const g = editors.getGroups().find((x) => x.docs.includes(d)); editors.closeDoc(d, g, { force: true }).then(() => editors.openFile(np, { group: g, focus: false })); }
    }
  }
}

export async function remove(p) {
  const r = await ask(t("Move {0} to the trash?", basename(p)), [t("Move to Trash"), t("Cancel")], { type: "warning", detail: p });
  if (r !== 0) return;
  try { await call("fs:trash", p); } catch (e) { notify(e.message, { kind: "error" }); return; }
  for (const d of editors.allDocs()) if (d.path && (samePath(d.path, p) || d.path.startsWith(p)) && !editors.isDirty(d)) editors.closeDoc(d, undefined, { force: true });
  refresh([p]);
}

function itemMenu(ent, e) {
  const dir = ent.dir ? ent.path : dirname(ent.path);
  const isVelo = !ent.dir && /\.vell?o$/i.test(ent.path);
  showMenu([
    { label: t("New File"), icon: "note_add", run: () => newFile(dir) },
    { label: t("New Folder"), icon: "create_new_folder", run: () => newFolder(dir) },
    "-",
    { label: t("Open to the Side"), hidden: ent.dir, icon: "vertical_split", run: () => { if (editors.getGroups().length === 1) editors.setLayout("columns2"); const gs = editors.getGroups(); editors.openFile(ent.path, { group: gs[(gs.indexOf(editors.getActiveGroup()) + 1) % gs.length] }); } },
    { label: t("Run"), hidden: !isVelo, icon: "play_arrow", run: () => host.runFile(ent.path) },
    { label: t("Find in Folder…"), hidden: !ent.dir, icon: "search", run: () => host.findInFolder(ent.path) },
    "-",
    { label: t("Rename…"), hidden: samePath(ent.path, root), keys: "F2", run: () => rename(ent.path) },
    { label: t("Delete"), hidden: samePath(ent.path, root), icon: "delete", keys: isMac ? "⌘⌫" : "Del", run: () => remove(ent.path) },
    "-",
    { label: t("Copy Path"), run: () => navigator.clipboard.writeText(ent.path) },
    { label: t("Copy Relative Path"), run: () => navigator.clipboard.writeText(relative(root, ent.path)) },
    window.studio.web ? { label: ent.dir ? t("Download Folder as .zip") : t("Download File"), icon: "download", run: () => window.studio.download(ent.path) }
      : { label: isMac ? t("Reveal in Finder") : t("Show in Folder"), run: () => call("app:show-in-folder", ent.path) },
    ...host.extensionMenu("explorer/context", { path: ent.path, isDirectory: !!ent.dir }),
  ], { x: e.clientX, y: e.clientY });
}
