// parallel: run VelloScript functions on every CPU core (worker threads) and on other computers (velo worker).
//
//   use parallel
//   let squares = await parallel.map(fn(x) => x * x, [1, 2, 3, 4])
//   let parts = await parallel.ranges(0, 1000000, fn(start, end) { ... }, extra, args)
//   let grid = parallel.ints(512 * 512)        # memory that every worker sees
//
// A function sent to workers must be self-contained: it can use its parameters, the standard
// modules (math, random, ...) and functions defined inside it, but not variables from outside.
import { loopsOf } from "../native.js";
import { R, rt, Named, veloMaps, toWire, fromWire, modsOf } from "../core.js";
// only data with an enum in it is converted, and the worker only undoes what was converted
function wireMsg(msg, id) { const w = toWire(msg); return w === msg ? { ...msg, id } : { ...w, id, wire: true }; }
import * as rng from "./rng.js";
import { privateDir, writeAtomic } from "../tmpdir.js";

// Node.js modules: process.getBuiltinModule (Node 20.16+, Bun), or the ones the velo command passes in (R.node)
const builtin = (name) => {
  if (typeof process !== "undefined" && process.getBuiltinModule) {
    try { return process.getBuiltinModule(name); } catch { /* fall through */ }
  }
  const short = name.replace(/^node:/, "");
  try { return (R.node && R.node[short]) || null; } catch { return null; }
};

export const cpus = () => {
  const os = builtin("node:os");
  if (os) return (os.availableParallelism ? os.availableParallelism() : os.cpus().length) || 1;
  if (typeof navigator !== "undefined" && navigator.hardwareConcurrency) return navigator.hardwareConcurrency;
  return 1;
};

// The code that runs inside each worker is in parallel-worker.js (left out of the web page runtime).
import { WORKER_SRC } from "./parallel-worker.js";

let files = null;
async function workerFiles() {
  if (files) return files;
  const fs = builtin("node:fs"), path = builtin("node:path"), os = builtin("node:os"), url = builtin("node:url"), crypto = builtin("node:crypto");
  // a folder only this user can open: files there are run as code, so nobody else may put files in it
  const dir = privateDir({ fs, path, os }, "velo-parallel");
  // the runtime: the file it was loaded from, or (inside the velo executable) its source written to a file
  let runtime = R.runtimeUrl || null;
  // inside an executable the runtime is not a real file (/$bunfs/..., B:\\~BUN\\...): write its source to one
  const realFile = (u) => { try { return /^file:/.test(u) && fs.existsSync(url.fileURLToPath(u)); } catch { return false; } };
  if (!runtime || !realFile(runtime)) {
    const source = typeof R.runtimeSource === "function" ? await R.runtimeSource() : R.runtimeSource;
    if (!source) throw new Error(rt("parallelNoRuntime"));
    const h = crypto.createHash("sha1").update(source).digest("hex").slice(0, 12);
    const f = path.join(dir, `runtime-${h}.mjs`);
    if (!fs.existsSync(f)) writeAtomic({ fs }, f, source);
    runtime = url.pathToFileURL(f).href;
  }
  const h = crypto.createHash("sha1").update(WORKER_SRC).digest("hex").slice(0, 12);
  const worker = path.join(dir, `worker-${h}.mjs`);
  if (!fs.existsSync(worker)) writeAtomic({ fs }, worker, WORKER_SRC);
  return (files = { runtime, worker });
}

// velo worker: the modules named by the job it was sent, used while that job runs
let jobMods = null;
const modsFor = (src) => (jobMods ? jobMods : modsOf(src));

const sourceOf = (f) => {
  if (typeof f === "string") return f; // already source (velo worker)
  if (typeof f !== "function") throw new TypeError(rt("parallelFn"));
  const src = f.toString();
  if (/\[native code\]/.test(src)) throw new TypeError(rt("parallelFn"));
  return src;
};

// the place of the first item of each part in the whole list
const firsts = (parts, from) => { let at = from; return parts.map((p) => { const x = at; at += p.length; return x; }); };
// split start..end into n nearly equal parts
function splitRange(start, end, n) {
  const total = Math.max(0, end - start), parts = [];
  const k = Math.max(1, Math.min(n, total || 1));
  for (let i = 0; i < k; i++) {
    const a = start + Math.floor((total * i) / k), b = start + Math.floor((total * (i + 1)) / k);
    if (b > a || total === 0) parts.push([a, b]);
  }
  return parts;
}
function splitList(items, n) {
  const k = Math.max(1, Math.min(n, items.length)), parts = [];
  for (let i = 0; i < k; i++) parts.push(items.slice(Math.floor((items.length * i) / k), Math.floor((items.length * (i + 1)) / k)));
  return parts.filter((p) => p.length);
}

// velo worker: the random numbers of the job it was sent, {base, first}, while that job starts
let jobRng = null;
const rngFor = () => { const j = jobRng; if (j) { jobRng = null; return j; } return { base: rng.fork(), first: 0 }; };
// in the page itself: the task gets the numbers a worker would give it, and the program goes on with its own afterwards
async function inTask(r, i, run) {
  const mine = rng.state();
  rng.task(r.base, r.first + i);
  try { return await run(); } finally { rng.restore(mine); }
}

class Pool {
  constructor(size) {
    this.size = Math.max(1, Math.floor(size || cpus()));
    this.workers = [];
    this.pending = new Map();
    this.next = 0;
    this.local = !builtin("node:worker_threads"); // the browser: run in this thread, one part after the other
  }
  async start() {
    if (this.workers.length || this.local) return;
    if (this.starting) return this.starting;
    this.starting = this.spawn();
    try { await this.starting; } finally { this.starting = null; }
  }
  async spawn() {
    const { Worker } = builtin("node:worker_threads");
    const { runtime, worker } = await workerFiles();
    for (let i = 0; i < this.size; i++) {
      const w = new Worker(worker, { workerData: { runtime, id: i, lang: R.lang, libBase: R.libBase || null, bundledSrc: R.bundledSrc || null, messages: { outside: rt("parallelOutside", "{0}") } } });
      w.on("message", (m) => {
        const p = this.pending.get(m.id);
        if (!p) return;
        this.pending.delete(m.id);
        this.idle();
        if (m.ok) p.resolve(veloMaps(m.wire ? fromWire(m.value) : m.value));
        else { const e = new Error(m.error); e.name = m.name || "Error"; p.reject(e); }
      });
      w.on("error", (e) => this.failAll(e));
      w.on("exit", (code) => {
        if (w.stopped || !this.workers.includes(w)) return; // closed by the pool, not a crash
        // a worker that stops on its own takes the pool down: every waiting task gets an error
        this.failAll(new Error(rt("parallelWorkerExit", code)));
        this.close();
      });
      w.unref(); // the program can end while the pool waits
      this.workers.push(w);
    }
  }
  // keep the process alive only while work is running
  idle() { const busy = this.pending.size > 0; for (const w of this.workers) busy ? w.ref() : w.unref(); }
  send(i, msg) {
    return new Promise((resolve, reject) => {
      if (!this.workers.length) return reject(new Error(rt("parallelClosed")));
      const id = this.next++;
      this.pending.set(id, { resolve, reject });
      this.idle();
      // a value that cannot travel to a worker is an error for this task, not a program that waits for ever
      try { this.workers[i % this.workers.length].postMessage(wireMsg(msg, id)); }
      catch (e) { this.pending.delete(id); this.idle(); reject(new TypeError(rt("parallelSend", e && e.message ? e.message.split("\n")[0] : String(e)))); }
    });
  }
  async runLocal(src, msg) {
    const f = typeof src === "function" ? src : null;
    if (msg.kind === "map") { const out = []; for (const x of msg.items) out.push(await inTask(msg.rng, out.length, () => f(x))); return out; }
    return f(msg.start, msg.end, ...msg.args);
  }
  // run f(item) for every item; the result list keeps the order of the items
  async map(f, items) {
    const list = Array.from(items);
    if (this.local) return this.runLocal(f, { kind: "map", items: list, rng: rngFor() });
    const src = sourceOf(f), r = rngFor();
    await this.start();
    const parts = splitList(list, this.size);
    const first = firsts(parts, r.first);
    const mods = modsFor(src);
    const results = await Promise.all(parts.map((p, i) => this.send(i, { kind: "map", src, loops: loopsOf(src), items: p, mods, rng: { base: r.base, first: first[i] } })));
    return results.flat();
  }
  // split start..end among the workers: each one runs f(part_start, part_end, ...args) and gives one result
  async ranges(start, end, f, ...args) {
    const parts = splitRange(start, end, this.size);
    const r = rngFor();
    if (this.local) { const out = []; for (const [a, b] of parts) out.push(await inTask(r, a, () => f(a, b, ...args))); return out; }
    const src = sourceOf(f);
    await this.start();
    const mods = modsFor(src);
    return Promise.all(parts.map(([a, b], i) => this.send(i, { kind: "ranges", src, loops: loopsOf(src), start: a, end: b, args, mods, rng: { base: r.base, first: r.first + a } })));
  }
  // run f(worker_number, workers, ...args) once on every worker
  async each(f, ...args) {
    const r = rngFor();
    if (this.local) return [await inTask(r, 0, () => f(0, 1, ...args))];
    const src = sourceOf(f);
    await this.start();
    const mods = modsFor(src);
    return Promise.all(this.workers.map((_, i) => this.send(i, { kind: "ranges", src, loops: loopsOf(src), start: i, end: this.size, args, mods, rng: { base: r.base, first: r.first + i } })));
  }
  failAll(e) {
    const waiting = [...this.pending.values()];
    this.pending.clear();
    for (const p of waiting) p.reject(e);
  }
  // stop the workers; tasks still running end with an error instead of waiting forever
  close() {
    const ws = this.workers;
    this.workers = [];
    if (this.pending.size) this.failAll(new Error(rt("parallelClosed")));
    for (const w of ws) { w.stopped = true; w.terminate(); }
    return null;
  }
  get workers_count() { return this.size; }
  to_str() { return `Pool(${this.size} workers)`; }
}

// Another computer has VelloScript's own libraries (use velloscience), but not the files of this program.
function clusterMods(src) {
  const mods = modsOf(src);
  const own = mods.filter((m) => !m.spec.startsWith("velo-lib:"));
  if (own.length) throw new Error(rt("clusterLocalMod", own.map((m) => m.name).join(", ")));
  return mods.map((m) => ({ name: m.name, spec: m.spec, base: null }));
}

// ---------- many computers: `velo worker` on each one ----------
class Cluster {
  constructor(hosts, token) {
    this.hosts = hosts.map((h) => (/^https?:\/\//.test(h) ? h : "http://" + h).replace(/\/$/, ""));
    this.token = token;
    if (!this.hosts.length) throw new Error(rt("clusterNoHosts"));
  }
  async call(host, body) {
    const r = await fetch(host + "/run", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + (this.token || "") }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({ ok: false, error: `${host}: HTTP ${r.status}` }));
    if (!j.ok) { const e = new Error(`${host}: ${j.error}`); e.name = j.name || "Error"; throw e; }
    return j.value;
  }
  async info() { return Promise.all(this.hosts.map(async (h) => { const r = await fetch(h + "/info", { headers: { authorization: "Bearer " + (this.token || "") } }); return { host: h, ...(await r.json()) }; })); }
  async map(f, items) {
    const src = sourceOf(f);
    const mods = clusterMods(src);
    const parts = splitList(Array.from(items), this.hosts.length), r = rngFor(), first = firsts(parts, r.first);
    const results = await Promise.all(parts.map((p, i) => this.call(this.hosts[i], { kind: "map", src, items: p, mods, rng: { base: r.base, first: first[i] } })));
    return results.flat();
  }
  async ranges(start, end, f, ...args) {
    const src = sourceOf(f);
    const mods = clusterMods(src);
    const plain = args.map((a) => (ArrayBuffer.isView(a) ? Array.from(a) : a)); // memory is not shared between computers
    const parts = splitRange(start, end, this.hosts.length), r = rngFor();
    const results = await Promise.all(parts.map(([a, b], i) => this.call(this.hosts[i], { kind: "ranges", src, start: a, end: b, args: plain, mods, rng: r })));
    return results.flat();
  }
  to_str() { return `Cluster(${this.hosts.join(", ")})`; }
}

let defaultPool = null;
const pool0 = () => (defaultPool ??= new Pool(cpus()));

// memory that every worker of this computer reads and writes (SharedArrayBuffer)
const shared = (Kind, n, fill) => {
  const SAB = typeof SharedArrayBuffer !== "undefined" ? SharedArrayBuffer : ArrayBuffer;
  const a = new Kind(new SAB(Kind.BYTES_PER_ELEMENT * Math.max(0, n | 0)));
  if (fill) a.fill(fill);
  return a;
};

export const parallel = {
  cpus,
  // used by `velo worker`: the modules the job it was sent names, while that job runs
  __mods: (list) => { jobMods = Array.isArray(list) && list.length ? list : null; return null; },
  __rng: (r) => { jobRng = r && (r.base === null || Array.isArray(r.base)) && Number.isInteger(r.first) ? { base: r.base, first: r.first } : null; return null; },
  pool: (n = null) => { if (n instanceof Named) n = n.o.workers ?? n.o.n ?? null; return new Pool(n || cpus()); },
  map: (f, items) => pool0().map(f, items),
  ranges: (start, end, f, ...args) => pool0().ranges(start, end, f, ...args),
  each: (f, ...args) => pool0().each(f, ...args),
  floats: (n, fill = 0) => shared(Float64Array, n, fill),
  ints: (n, fill = 0) => shared(Int32Array, n, fill),
  bytes: (n, fill = 0) => shared(Uint8Array, n, fill),
  // Atomics for counters that many workers change at once
  add: (arr, i, v) => Atomics.add(arr, i, v),
  load: (arr, i) => Atomics.load(arr, i),
  store: (arr, i, v) => Atomics.store(arr, i, v),
  worker_id: () => (R.inWorker ? R.workerId : -1),
  in_worker: () => !!R.inWorker,
  cluster: (hosts, token = null) => {
    if (token instanceof Named) token = token.o.token ?? null; // parallel.cluster(hosts, token: "...")
    return new Cluster(Array.isArray(hosts) ? hosts : [hosts], token);
  },
};
