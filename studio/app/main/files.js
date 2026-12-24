// File system work for the renderer: read, write, list, walk, search and watch folders.
"use strict";
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { shell } = require("electron");

const MAX_FILE = 50 * 1024 * 1024;
const DEFAULT_EXCLUDE = [".git", "node_modules", ".DS_Store", "dist", ".velo-cache", "__pycache__", ".svn", ".hg"];

function isBinary(buf) {
  const n = Math.min(buf.length, 8000);
  for (let i = 0; i < n; i++) if (buf[i] === 0) return true;
  return false;
}

/** Simple glob to RegExp: * ** ? and {a,b}. Matches against a path with / separators. */
function globToRe(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; }
      else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else if (c === "{") { const j = glob.indexOf("}", i); if (j < 0) { re += "\\{"; continue; } re += "(?:" + glob.slice(i + 1, j).split(",").map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")).join("|") + ")"; i = j; }
    else re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp("(^|/)" + re + "($|/)", "i");
}
const toPosix = (p) => p.split(path.sep).join("/");

function makeFilter(exclude = []) {
  const names = new Set(DEFAULT_EXCLUDE.filter((n) => !exclude.includes("!" + n)));
  const res = [];
  for (const g of exclude) {
    if (g.startsWith("!")) continue;
    if (/[*?{/]/.test(g)) res.push(globToRe(g));
    else names.add(g);
  }
  return (rel, name) => names.has(name) || res.some((r) => r.test(rel));
}

async function walk(root, { exclude = [], limit = 30000 } = {}) {
  const skip = makeFilter(exclude);
  const out = [];
  const stack = [root];
  while (stack.length && out.length < limit) {
    const dir = stack.pop();
    let ents;
    try { ents = await fsp.readdir(dir, { withFileTypes: true }); } catch { continue; }
    for (const ent of ents) {
      const full = path.join(dir, ent.name);
      const rel = toPosix(path.relative(root, full));
      if (skip(rel, ent.name)) continue;
      if (ent.isDirectory()) stack.push(full);
      else if (ent.isFile() || ent.isSymbolicLink()) { out.push(full); if (out.length >= limit) break; }
    }
  }
  return out;
}

async function search(root, q) {
  const flags = q.caseSensitive ? "g" : "gi";
  let source = q.regex ? q.query : q.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (q.wholeWord) source = "\\b" + source + "\\b";
  const re = new RegExp(source, flags + "u");
  const include = (q.include || "").split(",").map((s) => s.trim()).filter(Boolean).map(globToRe);
  const filesList = await walk(root, { exclude: [...(q.exclude || "").split(",").map((s) => s.trim()).filter(Boolean), ...(q.excludeSetting || [])] });
  const results = [];
  let total = 0;
  const maxMatches = q.maxMatches || 5000;
  for (const file of filesList) {
    if (total >= maxMatches) break;
    const rel = toPosix(path.relative(root, file));
    if (include.length && !include.some((r) => r.test(rel))) continue;
    let buf;
    try { const st = await fsp.stat(file); if (st.size > 5 * 1024 * 1024) continue; buf = await fsp.readFile(file); } catch { continue; }
    if (isBinary(buf)) continue;
    const text = buf.toString("utf8");
    const lines = text.split(/\r?\n/);
    const matches = [];
    for (let i = 0; i < lines.length && total < maxMatches; i++) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(lines[i]))) {
        matches.push({ line: i + 1, col: m.index + 1, length: m[0].length, text: lines[i].slice(0, 400) });
        total++;
        if (!m[0].length) re.lastIndex++;
        if (total >= maxMatches) break;
      }
    }
    if (matches.length) results.push({ file, rel, matches });
  }
  return { results, total, truncated: total >= maxMatches };
}

async function replaceInFiles(root, q, replacement, onlyFiles) {
  const flags = q.caseSensitive ? "g" : "gi";
  let source = q.regex ? q.query : q.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (q.wholeWord) source = "\\b" + source + "\\b";
  const re = new RegExp(source, flags + "u");
  let changed = 0, count = 0;
  for (const file of onlyFiles) {
    if (!path.resolve(file).startsWith(path.resolve(root))) continue;
    const text = await fsp.readFile(file, "utf8");
    const n = (text.match(re) || []).length;
    const next = q.regex ? text.replace(re, replacement) : text.replace(re, () => replacement);
    if (n) { await fsp.writeFile(file, next); changed++; count += n; }
  }
  return { files: changed, count };
}

const watchers = new Map(); // webContents id -> { root, watcher, timer, pending }

function watch(wc, root, send) {
  unwatch(wc.id);
  let watcher;
  const entry = { root, pending: new Set(), timer: null };
  const flush = () => { entry.timer = null; const list = [...entry.pending]; entry.pending.clear(); send(wc, "fs:changed", { root, paths: list }); };
  try {
    watcher = fs.watch(root, { recursive: true }, (type, name) => {
      if (!name) return;
      const rel = toPosix(String(name));
      if (/(^|\/)(\.git|node_modules)(\/|$)/.test(rel)) return;
      entry.pending.add(path.join(root, String(name)));
      if (!entry.timer) entry.timer = setTimeout(flush, 250);
    });
    watcher.on("error", () => {});
  } catch { return false; }
  entry.watcher = watcher;
  watchers.set(wc.id, entry);
  wc.once("destroyed", () => unwatch(wc.id));
  return true;
}
function unwatch(id) {
  const w = watchers.get(id);
  if (w) { try { w.watcher.close(); } catch {} clearTimeout(w.timer); watchers.delete(id); }
}

function register(handle, { send }) {
  handle("fs:read-dir", async (e, dir, exclude = []) => {
    const skip = makeFilter(exclude);
    const ents = await fsp.readdir(dir, { withFileTypes: true });
    const out = [];
    for (const ent of ents) {
      if (skip(ent.name, ent.name)) continue;
      const full = path.join(dir, ent.name);
      let isDir = ent.isDirectory();
      if (ent.isSymbolicLink()) { try { isDir = (await fsp.stat(full)).isDirectory(); } catch {} }
      out.push({ name: ent.name, path: full, dir: isDir });
    }
    out.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }) : a.dir ? -1 : 1));
    return out;
  });
  handle("fs:read-file", async (e, file) => {
    const st = await fsp.stat(file);
    if (st.isDirectory()) throw Object.assign(new Error("This is a folder."), { code: "EISDIR" });
    if (st.size > MAX_FILE) throw Object.assign(new Error("The file is too large to open (over 50 MB)."), { code: "ETOOBIG" });
    const buf = await fsp.readFile(file);
    if (isBinary(buf)) throw Object.assign(new Error("This file is not text."), { code: "EBINARY" });
    let text = buf.toString("utf8");
    let bom = false;
    if (text.charCodeAt(0) === 0xfeff) { text = text.slice(1); bom = true; }
    const eol = /\r\n/.test(text.slice(0, 10000)) ? "CRLF" : "LF";
    return { text, eol, bom, mtime: st.mtimeMs, size: st.size };
  });
  handle("fs:write-file", async (e, file, text, opts = {}) => {
    await fsp.mkdir(path.dirname(file), { recursive: true });
    const data = (opts.bom ? "\ufeff" : "") + text;
    await fsp.writeFile(file, data, "utf8");
    const st = await fsp.stat(file);
    return { mtime: st.mtimeMs };
  });
  handle("fs:stat", async (e, p) => {
    try { const st = await fsp.stat(p); return { exists: true, dir: st.isDirectory(), size: st.size, mtime: st.mtimeMs }; }
    catch { return { exists: false }; }
  });
  handle("fs:mkdir", (e, p) => fsp.mkdir(p, { recursive: true }));
  handle("fs:create-file", async (e, p) => {
    await fsp.mkdir(path.dirname(p), { recursive: true });
    await fsp.writeFile(p, "", { flag: "wx" });
  });
  handle("fs:rename", async (e, from, to) => {
    if (fs.existsSync(to)) throw new Error("Something with that name already exists.");
    await fsp.rename(from, to);
  });
  handle("fs:copy", (e, from, to) => fsp.cp(from, to, { recursive: true, errorOnExist: true, force: false }));
  handle("fs:trash", (e, p) => shell.trashItem(path.resolve(p)));
  handle("fs:walk", (e, root, exclude) => walk(root, { exclude }));
  handle("fs:search", (e, root, q) => search(root, q));
  handle("fs:replace", (e, root, q, replacement, onlyFiles) => replaceInFiles(root, q, replacement, onlyFiles));
  handle("fs:watch", (e, root) => watch(e.sender, root, send));
  handle("fs:unwatch", (e) => unwatch(e.sender.id));
  handle("fs:path-info", (e, p) => ({ sep: path.sep, dirname: path.dirname(p), basename: path.basename(p), resolved: path.resolve(p) }));
}

module.exports = { register, walk, search, globToRe, makeFilter };
