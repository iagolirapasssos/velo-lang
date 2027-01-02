// Built-in functions available everywhere, plus friendly methods on lists and strings.
import { next as nextRandom } from "./std/rng.js";
import { R, rt, str, repr, reprExact, typeOf, isType, toList, iter, entries, eq, Range, popNamed, isPlainObject, fmt, add, newMap, mapFrom, mapMerge, veloMaps, parseJson, pairs, keepPairs, order, numArg, firstObject } from "./core.js";

function truthy(x) {
  if (x === null || x === undefined || x === false || x === 0 || x === "") return false;
  if (Array.isArray(x) || typeof x === "string") return x.length > 0;
  if (x instanceof Set || x instanceof Map) return x.size > 0;
  if (isPlainObject(x)) return Object.keys(x).length > 0;
  return !Number.isNaN(x);
}
function len(x) {
  if (x === null || x === undefined) return 0;
  if (typeof x === "string" || Array.isArray(x)) return x.length;
  if (x instanceof Set || x instanceof Map) return x.size;
  if (x instanceof Range) return x.length;
  if (typeof x.len === "function") return x.len();
  if (typeof x.length === "number") return x.length;
  if (typeof x === "object") return Object.keys(x).length;
  return 0;
}
function cmp(a, b) {
  if (typeof a === "number" && typeof b === "number") {
    const d = a - b;
    if (d === d) return d;
    // nan goes after every number, so it does not spoil the order of the others; inf - inf is nan too
    return a === b ? 0 : a !== a ? (b !== b ? 0 : 1) : -1;
  }
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = cmp(a[i], b[i]); if (c) return c; }
    return a.length - b.length;
  }
  if (a && typeof a.op_cmp === "function") return a.op_cmp(b);
  // sorted([3, "10", 2]) and sorted([1, nil]) are mistakes: order() explains them
  const bad = (x) => x === null || x === undefined || typeof x === "string" || typeof x === "number" || typeof x === "bigint" || typeof x === "boolean" || Array.isArray(x);
  if (bad(a) || bad(b)) return order(a, b);
  return str(a) < str(b) ? -1 : str(a) > str(b) ? 1 : 0;
}
export { cmp, truthy, len };

function sortedImpl(xs, opts = {}) {
  const key = opts.key || ((x) => x);
  const out = toList(xs).slice().sort((a, b) => cmp(key(a), key(b)));
  return opts.reverse ? out.reverse() : out;
}

// min and max. With a nan among the numbers the answer is nan, wherever it is; with a key, items whose key is nan are passed over
function best(a, way) {
  const o = popNamed(a), xs = a.length === 1 ? toList(a[0]) : a, key = o.key;
  if (!xs.length) return [].reduce(() => 0);
  let m = xs[0], km = key ? key(m) : m;
  if (!key && km !== km) return m;
  for (let i = 1; i < xs.length; i++) {
    const x = xs[i], k = key ? key(x) : x;
    if (k !== k) { if (key) continue; return k; }
    if (km !== km || (way < 0 ? cmp(k, km) < 0 : cmp(k, km) > 0)) { m = x; km = k; }
  }
  return m;
}

function readLine(prompt = "") {
  R.beforeRead?.(); // the keyboard is ready before the question shows, so a key typed right then is not lost
  if (prompt) R.out(prompt);
  if (R.readLine) return R.readLine();
  if (typeof window !== "undefined" && window.prompt) return window.prompt(prompt) ?? "";
  return "";
}

// Error("message", data). It is also a type (e is Error, fn f(e: Error)) and a class others can extend:
// class NotFound extends Error { path: str = "" } and then throw NotFound("no file", "a.txt")
const BASE_INIT = Object.defineProperty(function init(msg, data) { this.message = msg === undefined ? "" : str(msg); if (data !== undefined) this.data = data; }, "__veloBase", { value: true });
function VError(msg, data) {
  if (new.target) return Reflect.construct(Error, [], new.target);
  const e = new Error(str(msg));
  if (data !== undefined) e.data = data;
  return e;
}
VError.prototype = Object.create(Error.prototype, { init: { value: BASE_INIT, writable: true, configurable: true } });
VError.__veloName = "Error";
VError.__veloFields = ["message"];
Object.defineProperty(VError, "name", { value: "Error" });
// every error is an Error, also the ones JavaScript makes; the classes that extend it work as usual
Object.defineProperty(VError, Symbol.hasInstance, { value(v) { return this === VError ? v instanceof Error : Function.prototype[Symbol.hasInstance].call(this, v); } });
export const b = {
  print(...a) {
    const o = popNamed(a);
    R.out(a.map((x) => str(x)).join(o.sep ?? " ") + (o.end ?? "\n"));
  },
  println(...a) { b.print(...a); },
  input(prompt = "") { return readLine(prompt); },
  len,
  str: (x = "") => str(x),
  repr: (x) => reprExact(x),
  int(x, base = 10) {
    if (typeof x === "number") return Math.trunc(x);
    if (typeof x === "boolean") return x ? 1 : 0;
    if (typeof x === "bigint") return Number(x);
    let s = String(x).trim().replace(/_/g, "");
    // 0x, 0b and 0o prefixes, as in VelloScript number literals
    const pre = /^([-+]?)0([xbo])(.+)$/i.exec(s);
    if (pre) { const b2 = { x: 16, b: 2, o: 8 }[pre[2].toLowerCase()]; if (base === 10 || base === b2) { base = b2; s = pre[1] + pre[3]; } }
    if (base === 10 && /^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(s)) return Math.trunc(Number(s));
    // the whole text must be digits of that base (parseInt alone would read "12abc" as 12)
    const digits = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, base);
    if (!s || !new RegExp(`^[-+]?[${digits}]+$`, "i").test(s)) throw new TypeError(`int(${repr(x)}): not a number`);
    return parseInt(s, base);
  },
  // exact whole numbers of any size: bigint(2) ** 100
  bigint(x) { if (typeof x === "bigint") return x; if (typeof x === "number" && !Number.isInteger(x)) throw new TypeError(rt("bigintWhole", repr(x))); if (typeof x === "number" && !Number.isSafeInteger(x)) throw new RangeError(rt("intTooBig", "bigint", String(x))); return BigInt(typeof x === "string" ? x.trim() : x); },
  float(x) {
    const n = Number(typeof x === "string" ? x.trim().replace(/_/g, "") : x);
    if (Number.isNaN(n) && !(typeof x === "number" || (typeof x === "string" && /^[-+]?nan$/i.test(x.trim())))) throw new TypeError(`float(${repr(x)}): not a number`);
    return n;
  },
  num(x) { return b.float(x); },
  bool: truthy,
  type: typeOf,
  range(a, b2, step = 1) {
    if (b2 === undefined) return new Range(0, a);
    return new Range(a, b2, false, step);
  },
  list: (x) => (x === undefined ? [] : keepPairs(x, Array.from(iter(x)))),
  tuple: (...xs) => Object.freeze(xs.length === 1 && Array.isArray(xs[0]) ? xs[0].slice() : xs),
  dict(x) {
    if (x === undefined) return newMap();
    if (x instanceof Map) return mapFrom(x);
    if (Array.isArray(x)) return mapFrom(x);
    return mapFrom(Object.entries(x));
  },
  set: (x) => new Set(x === undefined ? [] : iter(x)),
  freeze: (x) => Object.freeze(x),
  abs: (x) => (typeof x === "number" ? Math.abs(x) : typeof x === "bigint" ? (x < 0n ? -x : x) : Math.abs(numArg("abs", x))),
  // two numbers, the most common: the first nan, then the first of two equal values, as in best()
  min(x, y, ...a) { return typeof x === "number" && typeof y === "number" && a.length === 0 ? (y < x || (y !== y && x === x) ? y : x) : best(y === undefined && arguments.length < 2 ? (arguments.length ? [x] : []) : [x, y, ...a], -1); },
  max(x, y, ...a) { return typeof x === "number" && typeof y === "number" && a.length === 0 ? (y > x || (y !== y && x === x) ? y : x) : best(y === undefined && arguments.length < 2 ? (arguments.length ? [x] : []) : [x, y, ...a], 1); },
  sum(xs, start = 0) {
    let s = start;
    for (const x of iter(xs)) {
      // sum adds numbers: text would be glued to the 0 ("0ab"), so it is an error with a hint
      if (typeof x === "string" && typeof start === "number") throw new TypeError(rt("sumText"));
      s = add(s, x);
    }
    return s;
  },
  round(x, digits = 0) { if (typeof x === "bigint") return x; x = typeof x === "number" ? x : numArg("round", x); const f = 10 ** digits; return Math.round(x * f) / f; },
  floor: (x) => (typeof x === "bigint" ? x : Math.floor(typeof x === "number" ? x : numArg("floor", x))),
  ceil: (x) => (typeof x === "bigint" ? x : Math.ceil(typeof x === "number" ? x : numArg("ceil", x))),
  sqrt: (x) => Math.sqrt(typeof x === "number" ? x : numArg("sqrt", x)),
  sign: (x) => Math.sign(typeof x === "number" ? x : numArg("sign", x)),
  clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
  lerp: (a, c, t) => a + (c - a) * t,
  sorted(xs, ...rest) { const o = popNamed(rest); if (typeof rest[0] === "function") o.key = rest[0]; return keepPairs(xs, sortedImpl(xs, o)); },
  reversed: (xs) => (typeof xs === "string" ? [...xs].reverse().join("") : keepPairs(xs, toList(xs).slice().reverse())),
  enumerate: (xs, start = 0) => pairs(Array.from(iter(xs), (v, i) => [i + start, v])),
  zip(...ls) { const arrs = ls.map(toList); const n = Math.min(...arrs.map((a) => a.length)); return pairs(Array.from({ length: n }, (_, i) => arrs.map((a) => a[i]))); },
  keys: (m) => (m instanceof Map ? [...m.keys()] : Object.keys(m)),
  values: (m) => (m instanceof Map ? [...m.values()] : Object.values(m)),
  items: (m) => pairs(m instanceof Map ? [...m.entries()] : Object.entries(m)),
  all: (xs, f) => toList(xs).every((x) => truthy(f ? f(x) : x)),
  any: (xs, f) => toList(xs).some((x) => truthy(f ? f(x) : x)),
  filter: (xs, f) => keepPairs(xs, toList(xs).filter((x) => truthy(f(x)))),
  reduce: (xs, f, init) => (init === undefined ? toList(xs).reduce((a, c) => f(a, c)) : toList(xs).reduce((a, c) => f(a, c), init)),
  each(xs, f) { for (const x of iter(xs)) f(x); },
  join: (xs, sep = "") => toList(xs).map((x) => str(x)).join(sep),
  split: (s, sep) => (sep === undefined ? s.trim().split(/\s+/).filter(Boolean) : s.split(sep)),
  char_list: (s) => [...s],
  // an enum value is one of a kind: a copy of Color.Red is Color.Red itself
  copy: (x) => (x && x.__enum ? x : Array.isArray(x) ? keepPairs(x, x.slice()) : x instanceof Set ? new Set(x) : x instanceof Map ? new Map(x) : isPlainObject(x) ? mapMerge(x) : x),
  deepcopy(x) { return deepCopy(x, new Map()); },
  hash(x) { const s = typeof x === "string" ? x : repr(x); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  assert(cond, msg) { if (!truthy(cond)) throw new Error(msg === undefined ? rt("assert") : str(msg)); },
  Error: VError,
  panic(msg) { throw new Error(str(msg)); },
  sleep: (seconds = 0) => new Promise((r) => setTimeout(r, seconds * 1000)),
  chr: (n) => String.fromCodePoint(n),
  ord: (c) => c.codePointAt(0),
  hex: (n) => (n < 0 ? "-0x" + (-n).toString(16) : "0x" + n.toString(16)),
  bin: (n) => (n < 0 ? "-0b" + (-n).toString(2) : "0b" + n.toString(2)),
  exit(code = 0) { if (typeof process !== "undefined" && process.exit) process.exit(code); throw new Error(`exit(${code})`); },
  now: () => Date.now(),
  rand: () => nextRandom(),
  // the very same value: two equal lists are == but not same
  same: (a, b2) => Object.is(a ?? null, b2 ?? null),
  isnil: (x) => x === null || x === undefined,
  is_int: (x) => isType(x, "int"), is_float: (x) => typeof x === "number" && !Number.isInteger(x), is_str: (x) => typeof x === "string",
  is_list: Array.isArray, is_map: (x) => isType(x, "map"), is_fn: (x) => typeof x === "function",
  // anything with fields or items: a map, a list, a set, an object of a class (not nil, text, numbers or functions)
  is_object: (x) => x !== null && typeof x === "object",
  to_js: (x) => plainJs(x, new Map()),
  format(tpl, ...a) { let i = 0; return String(tpl).replace(/\{([^}]*)\}/g, (_, spec) => (spec && !/^[<>^0-9.]/.test(spec) ? str(a[i++]) : fmt(a[i++], spec))); },
  debug(...a) { R.out(a.map((x) => `${repr(x)} (${typeOf(x)})`).join(" ") + "\n"); return a[0]; },
  async fetch_json(url, opts) { const r = await fetch(url, opts); return r.json(); },
  async fetch_text(url, opts) { const r = await fetch(url, opts); return r.text(); },
  pi: Math.PI, inf: Infinity, nan: NaN,
  get argv() { return R.argv; },
};

const TYPED_SLICE = Object.getPrototypeOf(Uint8Array).prototype.slice;
// a copy all the way down: lists, maps, sets and objects are new; enum values, functions and classes stay themselves
function deepCopy(x, seen) {
  if (x === null || typeof x !== "object") return x;
  if (x.__enum || x.__veloEnum) return x;
  if (seen.has(x)) return seen.get(x);
  let out;
  if (Array.isArray(x)) {
    // a list of numbers or text has nothing inside to copy: one quick slice
    if (firstObject(x, x.length) === x.length) { out = x.slice(); seen.set(x, out); return keepPairs(x, out); }
    out = []; seen.set(x, out); for (const y of x) out.push(deepCopy(y, seen)); return keepPairs(x, out);
  }
  if (x instanceof DataView) { out = new DataView(x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength)); seen.set(x, out); return out; }
  // a Buffer's own slice() shares memory with it, so copy through the typed array one
  if (ArrayBuffer.isView(x)) { out = TYPED_SLICE.call(x); seen.set(x, out); return out; }
  if (x instanceof Date) return new Date(x.getTime());
  if (x instanceof Set) { out = new Set(); seen.set(x, out); for (const y of x) out.add(deepCopy(y, seen)); return out; }
  if (x instanceof Map) { out = new Map(); seen.set(x, out); for (const [k, y] of x) out.set(deepCopy(k, seen), deepCopy(y, seen)); return out; }
  if (x instanceof Error || x instanceof Promise || x instanceof RegExp) return x;
  out = isPlainObject(x) ? newMap() : Object.create(Object.getPrototypeOf(x));
  seen.set(x, out);
  for (const k of Object.keys(x)) out[k] = deepCopy(x[k], seen);
  return out;
}

// maps as ordinary JavaScript objects, all the way down, for packages that look at their prototype
// (value instanceof Object, value.constructor === Object); everything else stays as it is
function plainJs(x, seen) {
  if (x === null || typeof x !== "object" || !(Array.isArray(x) || isPlainObject(x))) return x;
  if (seen.has(x)) return seen.get(x);
  const out = Array.isArray(x) ? [] : {};
  seen.set(x, out);
  if (Array.isArray(x)) for (const y of x) out.push(plainJs(y, seen));
  // defineProperty: a key called "__proto__" is only a key
  else for (const k of Object.keys(x)) Object.defineProperty(out, k, { value: plainJs(x[k], seen), writable: true, enumerable: true, configurable: true });
  return out;
}

// ---------- friendly methods (non-enumerable, never overwrite existing ones) ----------
function addMethods(proto, methods) {
  for (const [k, fn] of Object.entries(methods)) {
    if (Object.prototype.hasOwnProperty.call(proto, k)) continue;
    Object.defineProperty(proto, k, { value: fn, writable: true, configurable: true, enumerable: false });
  }
}
let installed = false;
export function installMethods() {
  if (installed) return;
  installed = true;
  addMethods(Array.prototype, {
    append(x) { if (arguments.length === 1) this.push(x); else this.push(...arguments); return this; },
    extend(xs) { for (const x of iter(xs)) this.push(x); return this; },
    insert(i, x) { this.splice(i < 0 ? this.length + i : i, 0, x); return this; },
    remove(x) { const i = this.findIndex((y) => eq(x, y)); if (i >= 0) this.splice(i, 1); return i >= 0; },
    remove_at(i) { return this.splice(i < 0 ? this.length + i : i, 1)[0]; },
    clear() { this.length = 0; return this; },
    first() { return this[0] ?? null; },
    last() { return this[this.length - 1] ?? null; },
    is_empty() { return this.length === 0; },
    contains(x) { return this.some((y) => eq(x, y)); },
    count(x) { return typeof x === "function" ? this.filter(x).length : this.filter((y) => eq(x, y)).length; },
    index_of(x) { return this.findIndex((y) => eq(x, y)); },
    sum() { return b.sum(this); },
    avg() { return this.length ? b.sum(this) / this.length : 0; },
    min_value() { return b.min(this); },
    max_value() { return b.max(this); },
    sorted(...a) { return b.sorted(this, ...a); },
    sort_by(f) { return this.sort((x, y) => cmp(f(x), f(y))); },
    reversed() { return this.slice().reverse(); },
    unique() { const out = []; for (const x of this) if (!out.some((y) => eq(x, y))) out.push(x); return out; },
    shuffled() { const a = this.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(nextRandom() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    chunk(n) { if (!(n >= 1) || !Number.isInteger(n)) throw new RangeError(rt("chunkSize", n)); const out = []; for (let i = 0; i < this.length; i += n) out.push(this.slice(i, i + n)); return out; },
    take(n) { return this.slice(0, n); },
    skip(n) { return this.slice(n); },
    each(f) { this.forEach((x, i) => f(x, i)); return this; },
    group_by(f) { const o = newMap(); for (const x of this) { const k = str(f(x)); (o[k] = o[k] || []).push(x); } return o; },
    sum_by(f) { return this.reduce((a, x) => a + f(x), 0); },
    zip(other) { return b.zip(this, other); },
    flatten(depth = Infinity) { return this.flat(depth); },
    join_str(sep = "") { return b.join(this, sep); },
    copy() { return this.slice(); },
    len() { return this.length; },
    to_set() { return new Set(this); },
  });
  addMethods(String.prototype, {
    upper() { return this.toUpperCase(); },
    lower() { return this.toLowerCase(); },
    strip(chars) { if (!chars) return this.trim(); const e = chars.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return this.replace(new RegExp(`^[${e}]+|[${e}]+$`, "g"), ""); },
    lstrip() { return this.trimStart(); },
    rstrip() { return this.trimEnd(); },
    // "são joão" -> "São João": letters with accents count as letters (\b\w does not see them)
    title() { return this.replace(/(^|[^\p{L}\p{M}\p{N}])(\p{L})/gu, (_, sep, c) => sep + c.toUpperCase()); },
    capitalize() { return this.charAt(0).toUpperCase() + this.slice(1).toLowerCase(); },
    contains(s) { return this.includes(s); },
    starts_with(s) { return this.startsWith(s); },
    ends_with(s) { return this.endsWith(s); },
    find(s) { return this.indexOf(s); },
    count(s) { return s ? this.split(s).length - 1 : 0; },
    is_digit() { return /^\d+$/.test(this); },
    is_alpha() { return /^\p{L}+$/u.test(this); },
    is_space() { return /^\s+$/.test(this); },
    is_empty() { return this.length === 0; },
    lines() { return this.split(/\r?\n/); },
    words() { return this.trim().split(/\s+/).filter(Boolean); },
    chars() { return [...this]; },
    reverse() { return [...this].reverse().join(""); },
    replace_all(a, c) { return this.split(a).join(c); },
    format(...a) { return b.format(this, ...a); },
    center(w, ch = " ") { const l = Math.floor((w - this.length) / 2); return this.length >= w ? String(this) : ch.repeat(l) + this + ch.repeat(w - this.length - l); },
    len() { return this.length; },
    to_int() { return b.int(this); },
    to_float() { return b.float(this); },
  });
  addMethods(Number.prototype, {
    times(f) { for (let i = 0; i < this; i++) f(i); },
    to_str() { return str(Number(this)); },
    abs() { return Math.abs(this); },
    round(d = 0) { return b.round(Number(this), d); },
    is_even() { return this % 2 === 0; },
    is_odd() { return Math.abs(this % 2) === 1; },
  });
}
