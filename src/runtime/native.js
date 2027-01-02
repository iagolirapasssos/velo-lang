// The functions marked @native (src/compiler/native.js): loads their WebAssembly, copies lists in and out, and runs the
// JavaScript version when WebAssembly is missing, when a value is not what the function was compiled for, or when the
// WebAssembly version stops. It never changes anything of the program before it ends well, so starting again is safe.
import { R, mod } from "./core.js";
import { b } from "./builtins.js";
import { STD } from "./std/index.js";
import * as rng from "./std/rng.js";

const imports = { rand: rng.next, mod, "b.round": (x) => b.round(x), "math.round": (x) => b.round(x), "math.radians": STD.math.radians, "math.degrees": STD.math.degrees };
const js = (name) => imports[name] || Math[name.slice(5)];
const PLAIN = 65536 * 16; // more than this many bytes of lists are given back to the system after the call
// VELO_NATIVE=0 runs only the JavaScript versions; VELO_NATIVE=must is for tests: a version that does not load is an error
const mode = typeof process !== "undefined" && process.env ? process.env.VELO_NATIVE : undefined;
let deep = 0; // above zero while a JavaScript version runs because the WebAssembly one stopped

// Node.js compiles WebAssembly quickly and badly first, and a long loop never changes to the good version while it runs.
// It can be told to start with the good one.
function build(bytes) {
  let v8 = null;
  try { if (typeof process !== "undefined" && !process.versions.bun && process.versions.node) v8 = process.getBuiltinModule ? process.getBuiltinModule("node:v8") : R.node.module.createRequire(import.meta.url)("node:v8"); } catch { v8 = null; }
  if (!v8) return { module: new WebAssembly.Module(bytes), best: typeof process !== "undefined" && !!process.versions?.bun };
  v8.setFlagsFromString("--no-liftoff");
  try { return { module: new WebAssembly.Module(bytes), best: true }; } finally { v8.setFlagsFromString("--liftoff"); }
}

export class NativeModule {
  // specs: [name, params, result, uses random numbers]
  constructor(code, names, specs) { this.code = code; this.names = names; this.fns = specs.map(([name, params, ret, rand]) => ({ name, params, ret, rand, run: null, stops: 0, off: false, calls: 0 })); this.state = 0; }
  // f.toString() gives the JavaScript version, which parallel can send to a worker
  named(f, source) { Object.defineProperty(f, "toString", { value: () => Function.prototype.toString.call(source), configurable: true }); }
  load() {
    this.state = 2;
    try {
      if (typeof WebAssembly === "undefined" || mode === "0") return;
      const text = atob(this.code), bytes = new Uint8Array(text.length);
      for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
      const { module, best } = build(bytes);
      this.module = module; this.best = best; this.code = null;
      this.start(); this.state = 1;
    } catch (e) { if (mode === "must") throw e; this.state = 2; } // no SIMD, or a page that does not allow WebAssembly
  }
  start() {
    const e = new WebAssembly.Instance(this.module, { m: Object.fromEntries(this.names.map((n) => [n, js(n)])) }).exports;
    this.memory = e.memory; this.top = e.top; this.heap = new Float64Array(e.memory.buffer);
    this.fns.forEach((f, i) => { f.run = e["f" + i]; });
  }
  // the WebAssembly version, or null when the JavaScript one has to run
  on(i) {
    if (this.state === 0) this.load();
    const f = this.fns[i];
    if (this.state !== 1 || f.off || deep > 0) return null;
    // browsers start with the quick version, which is slower than JavaScript: it is only worth it when called many times
    if (!this.best && f.calls < 10) { f.calls++; return null; }
    return f.run;
  }
  // after an error of the WebAssembly version
  stopped(i, err, source, args) {
    if (!(err instanceof WebAssembly.RuntimeError) && !(err instanceof RangeError)) throw err;
    const f = this.fns[i];
    this.top.value = 16;
    if (++f.stops >= 8) f.off = true; // it always stops: do not try any more
    return this.plain(source, args);
  }
  // the JavaScript version, and the JavaScript version of the @native functions that it calls: going to WebAssembly
  // in the middle would copy the lists again in each of those calls
  plain(source, args) {
    deep++;
    try { return source(...args); } finally { deep--; }
  }
  call(i, source, args) {
    const run = this.on(i), f = this.fns[i];
    if (run === null) {
      if (this.state !== 1 || f.off || deep > 0) return source(...args);
      // a call that takes long is heavy work: the next ones are worth it
      const t = performance.now();
      try { return this.plain(source, args); } finally { if (performance.now() - t > 16) f.calls = 10; }
    }
    const plan = this.measure(f, args);
    if (plan === null) return this.plain(source, args);
    const before = f.rand ? rng.state() : null;
    let out;
    try {
      const need = Math.ceil((plan.top - this.memory.buffer.byteLength) / 65536);
      if (need > 0) this.memory.grow(need);
      if (this.heap.buffer !== this.memory.buffer) this.heap = new Float64Array(this.memory.buffer);
      if (!this.copyIn(plan)) return this.plain(source, args);
      this.top.value = plan.top;
      out = run(...plan.values);
    } catch (err) {
      if (f.rand) rng.restore(before);
      return this.stopped(i, err, source, args);
    }
    f.stops = 0;
    if (this.heap.buffer !== this.memory.buffer) this.heap = new Float64Array(this.memory.buffer);
    for (const c of plan.lists) if (c.write) this.copyOut(c);
    if (f.ret === "A" || f.ret === "L") { const at = this.heap[0] / 8; out = this.heap.slice(at, at + this.heap[1]); if (f.ret === "L") out = Array.from(out); }
    else if (f.ret === "b") out = out !== 0;
    if (this.memory.buffer.byteLength > PLAIN * 64) this.start(); // the memory of WebAssembly never gets smaller
    return out;
  }
  // where each list goes, or null when some value is not what the function expects
  measure(f, args) {
    const values = [], lists = [];
    let top = 16;
    if (args.length !== f.params.length) return null;
    const changes = f.params.some((p) => p[1] === "!"), seen = changes ? new Map() : null;
    for (let k = 0; k < args.length; k++) {
      const x = args[k], p = f.params[k], kind = p[0];
      if (kind === "i") { if (!Number.isSafeInteger(x)) return null; values.push(x); continue; }
      if (kind === "f") { if (typeof x !== "number") return null; values.push(x); continue; }
      if (kind === "b") { if (typeof x !== "boolean") return null; values.push(x ? 1 : 0); continue; }
      const write = p[1] === "!", plain = Array.isArray(x);
      if (!plain && !(ArrayBuffer.isView(x) && x.length !== undefined && typeof x[0] !== "bigint" && x.buffer instanceof ArrayBuffer && (kind === "F" || kind === "I"))) return null;
      if (kind === "F" || kind === "I" || kind === "B") {
        if (write && (plain ? Object.isFrozen(x) : !(x instanceof Float64Array))) return null;
        if (seen) {
          // the same list twice is one list; two blocks over the same bytes are left to JavaScript
          const same = seen.get(x);
          if (same) { if (same.kind !== kind) return null; same.write = same.write || write; values.push(same.at, x.length); continue; }
          if (!plain) { if (seen.has(x.buffer)) return null; seen.set(x.buffer, true); }
        }
        const c = { kind, x, at: top, n: x.length, write };
        if (seen) seen.set(x, c);
        lists.push(c); values.push(top, x.length); top += kind === "B" ? (x.length + 7) & -8 : x.length * 8;
      } else {
        const rows = x.length, cols = rows ? (Array.isArray(x[0]) || x[0] instanceof Float64Array ? x[0].length : -1) : 0;
        if (cols < 0) return null;
        // the same table twice is one table: matmul(a, a)
        const same = seen && seen.get(x);
        if (same) { if (same.kind !== kind) return null; same.write = same.write || write; values.push(same.at, rows, cols); continue; }
        for (let r = 0; r < rows; r++) {
          const row = x[r];
          if (!(Array.isArray(row) || row instanceof Float64Array) || row.length !== cols || (write && Array.isArray(row) && Object.isFrozen(row))) return null;
          if (seen) { if (seen.has(row)) return null; seen.set(row, true); if (!Array.isArray(row)) { if (seen.has(row.buffer) || !(row.buffer instanceof ArrayBuffer)) return null; seen.set(row.buffer, true); } }
        }
        const c = { kind, x, at: top, n: cols, write };
        if (seen) seen.set(x, c);
        lists.push(c); values.push(top, rows, cols); top += kind === "N" ? (rows * cols + 7) & -8 : rows * cols * 8;
      }
    }
    return top > 2 ** 31 ? null : { values, lists, top };
  }
  copyIn(plan) {
    const H = this.heap;
    const put = (x, at, n, kind) => {
      if (kind === "F" && x instanceof Float64Array) { H.set(x, at); return true; }
      if (kind === "B") { const H1 = new Uint8Array(H.buffer, at, n); for (let i = 0; i < n; i++) { const v = x[i]; if (typeof v !== "boolean") return false; H1[i] = v ? 1 : 0; } return true; }
      const whole = kind === "I";
      for (let i = 0; i < n; i++) { const v = x[i]; if (typeof v !== "number" || (whole && (!Number.isSafeInteger(v) || (v === 0 && 1 / v < 0)))) return false; H[at + i] = v; }
      return true;
    };
    for (const c of plan.lists) {
      const unit = c.kind === "B" || c.kind === "N" ? 1 : 8;
      if ("FIB".includes(c.kind)) { if (!put(c.x, c.at / unit, c.n, c.kind)) return false; } else for (let r = 0; r < c.x.length; r++) if (!put(c.x[r], c.at / unit + r * c.n, c.n, c.kind === "J" ? "I" : c.kind === "N" ? "B" : "F")) return false;
    }
    return true;
  }
  copyOut(c) {
    const H = this.heap;
    const bool = c.kind === "B" || c.kind === "N", unit = bool ? 1 : 8, H1 = bool && new Uint8Array(H.buffer);
    const take = (x, at, n) => { if (x instanceof Float64Array) x.set(H.subarray(at, at + n)); else if (bool) for (let i = 0; i < n; i++) x[i] = H1[at + i] !== 0; else for (let i = 0; i < n; i++) x[i] = H[at + i]; };
    if ("FIB".includes(c.kind)) take(c.x, c.at / unit, c.n); else for (let r = 0; r < c.x.length; r++) take(c.x[r], c.at / unit + r * c.n, c.n);
  }
}

// ---------- loops that the compiler also made in WebAssembly, without being asked (src/compiler/auto.js) ----------
const loops = new Map();
// VELO_AUTO=0 runs only the JavaScript loops; VELO_AUTO=must is for tests: the others run whenever they can
const auto_ = typeof process !== "undefined" && process.env ? process.env.VELO_AUTO : undefined;
export function loop(key, code, names, [params, rand, outs]) {
  if (loops.has(key)) return;
  const m = new NativeModule(code, names, [["loop", params, "", rand]]);
  m.outs = outs; m.spent = 0; m.made = [key, code, names, [params, rand, outs]];
  loops.set(key, m);
}
// the loops of a function that goes to another thread (parallel): what loop() needs there
export const loopsOf = (src) => [...new Set([...src.matchAll(/__v\d*\.auto\("(\w+)"/g)].map((x) => x[1]))].filter((k) => loops.has(k)).map((k) => loops.get(k).made);
export const num = (x) => (typeof x === "number" ? x : 0);
export const many = (x) => (x > 0 ? x : 0);
export function size(x, rows) {
  while (rows-- > 0) { if (!Array.isArray(x)) return 0; x = x[0]; }
  return Array.isArray(x) || ArrayBuffer.isView(x) ? x.length : 0;
}
// work: about how many operations the loop does. Gives the values of the variables that it changed, or null: the loop in
// JavaScript has to run
export function auto(key, work, args) {
  const m = loops.get(key);
  if (m === undefined || auto_ === "0" || deep > 0) return null;
  const f = m.fns[0], must = auto_ === "must";
  if (f.off) return null;
  if (m.state !== 1) {
    // making the WebAssembly takes a few milliseconds: only for loops that take longer than that, in one time or in many
    if (m.state === 2 || ((m.spent += work) < 3e6 && !must)) return null;
    m.load();
    if (m.state !== 1) return null;
  }
  const out = new Float64Array(m.outs);
  if (m.outs) args.push(out);
  const plan = m.measure(f, args);
  if (plan === null) { if (++f.stops >= 4) f.off = true; return null; }
  // the lists are copied in and out: there has to be more to do than that
  if (!must && work < plan.top / 8 * 4) return null;
  const before = f.rand ? rng.state() : null;
  try {
    const need = Math.ceil((plan.top - m.memory.buffer.byteLength) / 65536);
    if (need > 0) m.memory.grow(need);
    if (m.heap.buffer !== m.memory.buffer) m.heap = new Float64Array(m.memory.buffer);
    if (!m.copyIn(plan)) { if (++f.stops >= 4) f.off = true; return null; }
    m.top.value = plan.top;
    f.run(...plan.values);
  } catch (err) {
    if (f.rand) rng.restore(before);
    if (!(err instanceof WebAssembly.RuntimeError) && !(err instanceof RangeError)) throw err;
    m.top.value = 16;
    if (++f.stops >= 2 && !must) f.off = true; // JavaScript does it from the start each time: do not lose that time again
    return null;
  }
  if (m.heap.buffer !== m.memory.buffer) m.heap = new Float64Array(m.memory.buffer);
  for (const c of plan.lists) if (c.write) m.copyOut(c);
  if (m.memory.buffer.byteLength > PLAIN * 64) m.start();
  return out;
}
