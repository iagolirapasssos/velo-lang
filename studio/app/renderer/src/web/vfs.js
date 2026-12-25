// The file system of the web version. Paths look like the desktop ones ("/Velo Projects/hello/main.velo"):
//   /Velo Projects   projects kept in this browser (IndexedDB)
//   /Computer/<name> folders on this computer, opened with the File System Access API (Chrome, Edge, Opera)
//   /Opened          single files opened or dropped into the page (kept in this browser too)
//   /.extensions     installed extensions (IndexedDB, also read by the service worker)
//   /.studio         settings, shortcuts and the session (localStorage, so they are saved at once)
export const PROJECTS = "/Velo Projects", COMPUTER = "/Computer", OPENED = "/Opened", EXTENSIONS = "/.extensions", USER = "/.studio";

const err = (message, code) => Object.assign(new Error(message), { code });
export const norm = (p) => {
  const out = [];
  for (const s of String(p).replace(/\\/g, "/").split("/")) { if (!s || s === ".") continue; if (s === "..") out.pop(); else out.push(s); }
  return "/" + out.join("/");
};
export const dirname = (p) => { const n = norm(p); const i = n.lastIndexOf("/"); return i <= 0 ? "/" : n.slice(0, i); };
export const basename = (p) => norm(p).split("/").pop();
export const join = (...ps) => norm(ps.join("/"));
const enc = new TextEncoder(), dec = new TextDecoder();
export const toBytes = (d) => (typeof d === "string" ? enc.encode(d) : d instanceof Uint8Array ? d : new Uint8Array(d));
export const toText = (d) => (typeof d === "string" ? d : dec.decode(d));

// ---------- IndexedDB (shared with the service worker) ----------
const DB = "velo-studio", FILES = "files", HANDLES = "handles";
let dbp = null;
export function db() {
  return (dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(FILES); r.result.createObjectStore(HANDLES); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => res(out && "result" in out ? out.result : out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || err("The browser refused to save (storage may be full).", "EQUOTA"));
  });
}

// ---------- drivers ----------
/** Files kept in memory and saved to IndexedDB (or localStorage). Entries: { dir, data, mtime, handle } */
class MemDriver {
  constructor(prefix, persist) { this.prefix = prefix; this.persist = persist; this.map = new Map([["/", { dir: true, mtime: Date.now() }]]); }
  async load() {
    if (this.persist === "idb") {
      const d = await db();
      await new Promise((res, rej) => {
        const t = d.transaction(FILES, "readonly");
        const r = t.objectStore(FILES).openCursor(IDBKeyRange.bound(this.prefix + "/", this.prefix + "/\uffff"));
        r.onsuccess = () => { const c = r.result; if (!c) return res(); this.map.set(c.key.slice(this.prefix.length), c.value); c.continue(); };
        r.onerror = () => rej(r.error);
      });
    } else if (this.persist === "local") {
      const k = "velo-studio-fs:" + this.prefix;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith(k + "/")) { try { this.map.set(key.slice(k.length), JSON.parse(localStorage.getItem(key))); } catch {} }
      }
    }
    // make sure every parent folder exists
    for (const p of [...this.map.keys()]) for (let d = dirname(p); d !== "/"; d = dirname(d)) if (!this.map.has(d)) this.map.set(d, { dir: true, mtime: Date.now() });
  }
  save(rel, entry) {
    if (this.persist === "idb") return tx(FILES, "readwrite", (s) => (entry ? s.put(entry, this.prefix + rel) : s.delete(this.prefix + rel)));
    if (this.persist === "local") {
      const k = "velo-studio-fs:" + this.prefix + rel;
      if (!entry) localStorage.removeItem(k);
      else try { localStorage.setItem(k, JSON.stringify({ ...entry, data: entry.data == null ? undefined : toText(entry.data) })); }
      catch { throw err("The browser's storage is full.", "EQUOTA"); }
    }
  }
  get(rel) { return this.map.get(rel); }
  async list(rel) {
    const e = this.map.get(rel);
    if (!e) throw err("Not found: " + rel, "ENOENT");
    if (!e.dir) throw err("Not a folder", "ENOTDIR");
    const pre = rel === "/" ? "/" : rel + "/";
    const out = [];
    for (const [p, v] of this.map) if (p !== rel && p.startsWith(pre) && !p.slice(pre.length).includes("/")) out.push({ name: p.slice(pre.length), dir: !!v.dir });
    return out;
  }
  async read(rel) {
    const e = this.map.get(rel);
    if (!e) throw err("Not found: " + rel, "ENOENT");
    if (e.dir) throw err("This is a folder.", "EISDIR");
    if (e.handle) { await permit(e.handle, "read"); return new Uint8Array(await (await e.handle.getFile()).arrayBuffer()); }
    if (e.file) return new Uint8Array(await e.file.arrayBuffer());
    return toBytes(e.data ?? "");
  }
  async stat(rel) {
    const e = this.map.get(rel);
    if (!e) return { exists: false };
    if (e.handle && !e.dir) { try { await permit(e.handle, "read"); const f = await e.handle.getFile(); return { exists: true, dir: false, size: f.size, mtime: f.lastModified }; } catch { return { exists: false }; } }
    return { exists: true, dir: !!e.dir, size: e.dir ? 0 : e.file ? e.file.size : toBytes(e.data ?? "").length, mtime: e.mtime };
  }
  async write(rel, data, { create = false } = {}) {
    const old = this.map.get(rel);
    if (old && old.dir) throw err("This is a folder.", "EISDIR");
    if (create && old) throw err("Something with that name already exists.", "EEXIST");
    await this.mkdir(dirname(rel));
    const mtime = Date.now();
    if (old && old.handle) {
      await permit(old.handle, "readwrite");
      const w = await old.handle.createWritable(); await w.write(toBytes(data)); await w.close();
      old.mtime = mtime;
      return mtime;
    }
    const entry = { dir: false, data: typeof data === "string" ? data : toBytes(data), mtime };
    this.map.set(rel, entry);
    await this.save(rel, entry);
    return mtime;
  }
  async mkdir(rel) {
    const chain = [];
    for (let d = rel; d !== "/" && !this.map.has(d); d = dirname(d)) chain.unshift(d);
    for (const d of chain) { const e = { dir: true, mtime: Date.now() }; this.map.set(d, e); await this.save(d, e); }
    const e = this.map.get(rel);
    if (e && !e.dir) throw err("A file has that name.", "EEXIST");
  }
  async remove(rel) {
    const pre = rel + "/";
    for (const p of [...this.map.keys()]) if (p === rel || p.startsWith(pre)) { this.map.delete(p); await this.save(p, null); }
  }
  /** Put an existing entry (a file handle or a File) at rel. */
  async attach(rel, entry) { await this.mkdir(dirname(rel)); this.map.set(rel, entry); if (!entry.file) await this.save(rel, entry); }
}

async function permit(handle, mode) {
  if (!handle.queryPermission) return;
  if ((await handle.queryPermission({ mode })) === "granted") return;
  if (navigator.userActivation && !navigator.userActivation.isActive) throw err("VelloScript Studio needs your permission again for this folder: open it from File > Open Folder.", "EPERM");
  if ((await handle.requestPermission({ mode })) !== "granted") throw err("The browser did not allow access to this folder.", "EPERM");
}

/** A folder on this computer (File System Access API). */
class FsaDriver {
  constructor(handle) { this.root = handle; }
  async dirHandle(rel, create = false) {
    let h = this.root;
    for (const s of rel.split("/").filter(Boolean)) h = await h.getDirectoryHandle(s, { create });
    return h;
  }
  async fileHandle(rel, create = false) { return (await this.dirHandle(dirname(rel), create)).getFileHandle(basename(rel), { create }); }
  async list(rel) {
    await permit(this.root, "read");
    const out = [];
    for await (const [name, h] of (await this.dirHandle(rel)).entries()) out.push({ name, dir: h.kind === "directory" });
    return out;
  }
  async read(rel) { await permit(this.root, "read"); return new Uint8Array(await (await (await this.fileHandle(rel)).getFile()).arrayBuffer()); }
  async stat(rel) {
    try {
      await permit(this.root, "read");
      if (rel === "/") return { exists: true, dir: true, size: 0, mtime: 0 };
      const parent = await this.dirHandle(dirname(rel));
      try { const f = await (await parent.getFileHandle(basename(rel))).getFile(); return { exists: true, dir: false, size: f.size, mtime: f.lastModified }; }
      catch { await parent.getDirectoryHandle(basename(rel)); return { exists: true, dir: true, size: 0, mtime: 0 }; }
    } catch { return { exists: false }; }
  }
  async write(rel, data, { create = false } = {}) {
    await permit(this.root, "readwrite");
    if (create && (await this.stat(rel)).exists) throw err("Something with that name already exists.", "EEXIST");
    const w = await (await this.fileHandle(rel, true)).createWritable();
    await w.write(toBytes(data)); await w.close();
    return Date.now();
  }
  async mkdir(rel) { await permit(this.root, "readwrite"); await this.dirHandle(rel, true); }
  async remove(rel) { await permit(this.root, "readwrite"); await (await this.dirHandle(dirname(rel))).removeEntry(basename(rel), { recursive: true }); }
}

// ---------- mounts ----------
const mounts = new Map(); // prefix -> driver
const projects = new MemDriver(PROJECTS, "idb"), opened = new MemDriver(OPENED, "idb"), extensions = new MemDriver(EXTENSIONS, "idb"), user = new MemDriver(USER, "local");
let computerNames = [];

export async function init() {
  await Promise.all([projects.load(), opened.load(), extensions.load(), user.load()]);
  mounts.set(PROJECTS, projects); mounts.set(OPENED, opened); mounts.set(EXTENSIONS, extensions); mounts.set(USER, user);
  try {
    const hs = await tx(HANDLES, "readonly", (s) => s.getAll());
    const keys = await tx(HANDLES, "readonly", (s) => s.getAllKeys());
    keys.forEach((k, i) => { mounts.set(k, new FsaDriver(hs[i])); computerNames.push(k); });
  } catch {}
}
export const hasFolderPicker = () => typeof window !== "undefined" && "showDirectoryPicker" in window;

/** Add a folder from this computer and give back its path. */
export async function mountComputerFolder(handle) {
  let p = join(COMPUTER, handle.name), n = 2;
  while (mounts.has(p)) {
    const same = mounts.get(p).root && (await mounts.get(p).root.isSameEntry(handle).catch(() => false));
    if (same) { mounts.set(p, new FsaDriver(handle)); await tx(HANDLES, "readwrite", (s) => s.put(handle, p)); return p; }
    p = join(COMPUTER, `${handle.name} (${n++})`);
  }
  mounts.set(p, new FsaDriver(handle));
  computerNames.push(p);
  await tx(HANDLES, "readwrite", (s) => s.put(handle, p));
  return p;
}
/** Add single files (File System Access handles or plain File objects) under /Opened. */
export async function addOpenedFile(fileOrHandle) {
  const name = fileOrHandle.name;
  let p = join(OPENED, name), n = 2;
  while (opened.get(p.slice(OPENED.length))) {
    const e = opened.get(p.slice(OPENED.length));
    if (e.handle && fileOrHandle.isSameEntry && (await e.handle.isSameEntry(fileOrHandle).catch(() => false))) return p;
    p = join(OPENED, name.replace(/(\.[^.]*)?$/, ` (${n++})$1`));
  }
  const rel = p.slice(OPENED.length);
  if (fileOrHandle.kind === "file") await opened.attach(rel, { dir: false, handle: fileOrHandle, mtime: Date.now() });
  else await opened.write(rel, new Uint8Array(await fileOrHandle.arrayBuffer()));
  return p;
}

function locate(path) {
  const p = norm(path);
  let best = null;
  for (const k of mounts.keys()) if ((p === k || p.startsWith(k + "/")) && (!best || k.length > best.length)) best = k;
  if (!best) return { virtual: p };
  return { driver: mounts.get(best), rel: p.slice(best.length) || "/", mount: best };
}
// "/" and "/Computer" are made up of the mounts
function virtualList(p) {
  const names = new Map();
  for (const k of mounts.keys()) {
    if (k.startsWith(USER) || k.startsWith(EXTENSIONS)) continue;
    const pre = p === "/" ? "/" : p + "/";
    if (k.startsWith(pre)) names.set(k.slice(pre.length).split("/")[0], true);
  }
  if (p === "/" && hasFolderPicker()) names.set("Computer", true);
  return [...names.keys()].map((name) => ({ name, dir: true }));
}

export async function list(path) { const l = locate(path); return l.virtual ? virtualList(l.virtual) : l.driver.list(l.rel); }
export async function read(path) { const l = locate(path); if (l.virtual) throw err("This is a folder.", "EISDIR"); return l.driver.read(l.rel); }
export async function readText(path) { return toText(await read(path)); }
export async function stat(path) {
  const l = locate(path);
  if (l.virtual) return l.virtual === "/" || virtualList(l.virtual).length || l.virtual === COMPUTER ? { exists: true, dir: true, size: 0, mtime: 0 } : { exists: false };
  return l.driver.stat(l.rel);
}
export async function write(path, data, opts) { const l = locate(path); if (l.virtual) throw err("Files can be saved in Velo Projects or in a folder you opened.", "EROFS"); return l.driver.write(l.rel, data, opts); }
export async function mkdir(path) { const l = locate(path); if (l.virtual) throw err("Folders can be made in Velo Projects or in a folder you opened.", "EROFS"); return l.driver.mkdir(l.rel); }
export async function remove(path) {
  const l = locate(path);
  if (l.virtual) throw err("This cannot be deleted.", "EPERM");
  if (l.rel === "/") {
    if (l.mount.startsWith(COMPUTER + "/")) { mounts.delete(l.mount); computerNames = computerNames.filter((x) => x !== l.mount); await tx(HANDLES, "readwrite", (s) => s.delete(l.mount)); return; }
    throw err("This folder cannot be deleted.", "EPERM");
  }
  return l.driver.remove(l.rel);
}
export async function copy(from, to) {
  const st = await stat(from);
  if (!st.exists) throw err("Not found: " + from, "ENOENT");
  if ((await stat(to)).exists) throw err("Something with that name already exists.", "EEXIST");
  if (!st.dir) return void (await write(to, await read(from)));
  await mkdir(to);
  for (const e of await list(from)) await copy(join(from, e.name), join(to, e.name));
}
export async function rename(from, to) {
  if ((await stat(to)).exists) throw err("Something with that name already exists.", "EEXIST");
  const a = locate(from), b = locate(to);
  if (a.driver && a.driver === b.driver && a.driver instanceof MemDriver) {
    const pre = a.rel + "/";
    const moves = [...a.driver.map.entries()].filter(([p]) => p === a.rel || p.startsWith(pre));
    await a.driver.mkdir(dirname(b.rel));
    for (const [p] of moves) { a.driver.map.delete(p); await a.driver.save(p, null); }
    for (const [p, v] of moves) { const np = b.rel + p.slice(a.rel.length); a.driver.map.set(np, v); if (!v.file) await a.driver.save(np, v); }
    return;
  }
  await copy(from, to);
  await remove(from);
}
/** Every file under root, skipping what skip(rel, name) says. */
export async function walk(root, skip = () => false, limit = 30000) {
  const out = [];
  const stack = [norm(root)];
  while (stack.length && out.length < limit) {
    const d = stack.pop();
    let ents;
    try { ents = await list(d); } catch { continue; }
    for (const e of ents) {
      const full = join(d, e.name);
      const rel = full.slice(norm(root).length + 1);
      if (skip(rel, e.name)) continue;
      if (e.dir) stack.push(full); else out.push(full);
      if (out.length >= limit) break;
    }
  }
  return out;
}
export const projectNames = async () => (await projects.list("/")).filter((e) => e.dir).map((e) => join(PROJECTS, e.name));
export const isEmpty = () => projects.map.size <= 1;
