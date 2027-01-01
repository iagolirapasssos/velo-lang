// Random numbers that can be repeated: the sequence that `random.seed` starts, generators of their own
// (random.generator) and the seeds of the tasks that `parallel` sends to workers.
//
// Two generators:
//   mulberry32 (Tommy Ettinger): random.seed(n) with a whole number of 32 bits. It is the one VelloScript always had,
//     so a program with a seed keeps its numbers.
//   sfc32 (Chris Doty-Humphrey, PractRand): 128 bits of state and 53 random bits in each number. Everything else uses it:
//     random.generator, seeds that are text or do not fit in 32 bits, and the tasks of parallel.

const mix = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
// four 32-bit words from any list of parts (murmur3, one lane for each word): parts that differ in one bit give unrelated words
export function words(...parts) {
  const s = parts.map((p) => `${typeof p}:${typeof p === "string" ? p.length + ":" : ""}${String(p)}`).join("|");
  return [0x9e3779b9, 0x243f6a88, 0xb7e15162, 0xdeadbeef].map((start) => {
    let h = start;
    for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 0xcc9e2d51); h = (h << 15) | (h >>> 17); h = (Math.imul(h, 5) + 0xe6546b64) | 0; }
    return mix(h ^ s.length);
  });
}
// the same for whole numbers of 32 bits, without going through text
const hashed = (label, ints) => [0x9e3779b9, 0x243f6a88, 0xb7e15162, 0xdeadbeef].map((start) => {
  let h = start ^ label;
  for (const x of ints) { let k = Math.imul(x, 0xcc9e2d51); k = (k << 15) | (k >>> 17); h ^= Math.imul(k, 0x1b873593); h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0xe6546b64) | 0; }
  return mix(h ^ ints.length);
});
const mulberry = (seed) => {
  let s = seed | 0;
  return {
    next() { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; },
    state: () => ["mulberry32", s],
  };
};
const sfc = (a, b, c, d) => {
  const step = () => { const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (((c << 21) | (c >>> 11)) + t) | 0; return t >>> 0; };
  return { step, next() { const hi = step() >>> 5, lo = step() >>> 6; return (hi * 67108864 + lo) / 9007199254740992; }, state: () => ["sfc32", a, b, c, d] };
};
export function strong(...parts) {
  return warm(words(...parts));
}
function warm(w) {
  const g = sfc(w[0] | 0, w[1] | 0, w[2] | 0, w[3] | 0);
  for (let i = 0; i < 16; i++) g.step();
  return g;
}
const from = (st) => {
  if (Array.isArray(st) && st[0] === "mulberry32" && st.length === 2) return mulberry(st[1]);
  if (Array.isArray(st) && st[0] === "sfc32" && st.length === 5) return sfc(st[1], st[2], st[3], st[4]);
  throw new TypeError("random: this is not a state that state() gave");
};

// ---------- the sequence that random.seed starts ----------
let cur = null;          // null: no seed, so Math.random
let root = null, forks = 0; // what the tasks of parallel start from
export const next = () => (cur === null ? Math.random() : cur.next());
export function seed(s) {
  if (s === null || s === undefined) { cur = root = null; return; }
  const small = typeof s === "number" && Number.isInteger(s) && s >= -2147483648 && s <= 4294967295;
  cur = small ? mulberry(s) : strong("seed", s);
  root = words("root", s); forks = 0;
}
export const state = () => { if (cur === lazy) wake(); return cur === null ? null : { now: cur.state(), root: root.slice(), forks }; };
export function restore(st) {
  if (st === null || st === undefined) { cur = root = null; return; }
  cur = from(st.now); root = Array.from(st.root); forks = st.forks;
}
// parallel: each call gets a base of its own, and each task a generator that depends on the base and on its place in the
// list, never on which worker runs it. Without a seed the base is null and each task is random.
// Most tasks draw nothing, so the generator is only made when the first number is asked for.
let later = null;
const wake = () => { const ints = [...later[0], later[1] | 0, Math.floor(later[1] / 4294967296)]; later = null; cur = warm(hashed(1, ints)); root = hashed(2, ints); forks = 0; };
const lazy = { next() { wake(); return cur.next(); } };
export const fork = () => { if (cur === lazy) wake(); return cur === null ? null : [...root, forks++]; };
export function task(base, i) {
  if (!base) { cur = root = later = null; return; }
  later = [base, i]; cur = lazy;
}

// ---------- the functions, over any generator ----------
export function kit(u, toList) {
  const check = (ok, text) => { if (!ok) throw new RangeError("random: " + text); };
  // Marsaglia's polar method; its second number is dropped, so state() holds all there is to save
  const normal = () => {
    for (;;) { const a = 2 * u() - 1, b = 2 * u() - 1, s = a * a + b * b; if (s < 1 && s > 0) return a * Math.sqrt((-2 * Math.log(s)) / s); }
  };
  // Marsaglia and Tsang, ACM Trans. Math. Softw. 26, 363 (2000)
  const gamma = (k) => {
    if (k < 1) return gamma(k + 1) * Math.exp(Math.log(1 - u()) / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { const x = normal(), v = (1 + c * x) ** 3; if (v > 0 && Math.log(1 - u()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
  };
  // whole numbers of Poisson and the binomial: large means are cut in halves with a gamma and a beta (Ahrens and Dieter, 1974)
  const poisson = (mu) => {
    let n = 0;
    while (mu > 30) { const m = Math.floor((mu * 7) / 8), x = gamma(m); if (x > mu) return n + binomial(m - 1, mu / x); n += m; mu -= x; }
    const L = Math.exp(-mu); let p = 1 - u();
    while (p > L) { n++; p *= 1 - u(); }
    return n;
  };
  const binomial = (n, p) => {
    let k = 0;
    while (n > 40) { const a = 1 + Math.floor(n / 2), b = n + 1 - a, x = gamma(a), y = x / (x + gamma(b)); if (y >= p) { n = a - 1; p /= y; } else { k += a; n = b - 1; p = (p - y) / (1 - y); } }
    for (let i = 0; i < n; i++) if (u() < p) k++;
    return k;
  };
  const index = (n) => Math.floor(u() * n);
  const shuffle = (xs) => { const a = toList(xs).slice(); for (let i = a.length - 1; i > 0; i--) { const j = index(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return {
    normal,
    exponential: (mean = 1) => -mean * Math.log(1 - u()),
    gamma: (shape, scale = 1) => { check(shape > 0 && scale > 0, "gamma needs a shape and a scale above zero"); return gamma(shape) * scale; },
    beta: (a, b) => { check(a > 0 && b > 0, "beta needs two numbers above zero"); const x = gamma(a); return x / (x + gamma(b)); },
    poisson: (mean) => { check(mean >= 0 && mean < 1e15, "poisson needs a mean of zero or more"); return poisson(mean); },
    binomial: (n, p) => { check(Number.isInteger(n) && n >= 0 && p >= 0 && p <= 1, "binomial needs a whole number of tries and a chance from 0 to 1"); return binomial(n, p); },
    shuffle, index,
  };
}

// random.generator(seed, stream): numbers of its own, that nothing else in the program can move
export class Generator {
  constructor(g, toList) { this.g = g; this.k = kit(() => this.g.next(), toList); this.toList = toList; }
  float(a = 0, c = 1) { return a + this.g.next() * (c - a); }
  int(a, c) { return a + Math.floor(this.g.next() * (c - a + 1)); }
  bool(p = 0.5) { return this.g.next() < p; }
  gauss(mean = 0, deviation = 1) { return mean + deviation * this.k.normal(); }
  exponential(mean = 1) { return this.k.exponential(mean); }
  gamma(shape, scale = 1) { return this.k.gamma(shape, scale); }
  beta(a, b) { return this.k.beta(a, b); }
  poisson(mean) { return this.k.poisson(mean); }
  binomial(n, p) { return this.k.binomial(n, p); }
  choice(xs) { const a = this.toList(xs); return a[this.k.index(a.length)]; }
  shuffle(xs) { return this.k.shuffle(xs); }
  sample(xs, k) { return this.k.shuffle(xs).slice(0, k); }
  floats(n) { return Array.from({ length: n }, () => this.g.next()); }
  gausses(n, mean = 0, deviation = 1) { return Array.from({ length: n }, () => this.gauss(mean, deviation)); }
  // where the generator is, as data that can be saved in a JSON file
  state() { return this.g.state(); }
  restore(st) { this.g = from(st); this.k = kit(() => this.g.next(), this.toList); return this; }
  to_str() { return "random.generator"; }
}
