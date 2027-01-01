// The VelloScript standard library. Each entry is a module: `use math`, `use text`, ...
import * as rng from "./rng.js";
import { R, rt, str, repr, typeOf, toList, iter, eq, isPlainObject, fmt, named, Named, newMap, mapFrom, mapMerge, veloMaps, parseJson, pairs } from "../core.js";
import { b, cmp, truthy } from "../builtins.js";
import { ai } from "./ai.js";
import { ui } from "./ui.js";
import { g3d } from "./g3d.js";
import { dom } from "./dom.js";
import { parallel } from "./parallel.js";
import { pq } from "./pq-load.js";
import { gcmEncrypt, gcmDecrypt, scrypt as scryptN, sha256 as sha256n } from "./aes.js";

const node = (what) => {
  if (!R.node) throw new Error(rt("webOnlyNode", what));
  return R.node;
};

// ---------------- math ----------------
const math = {
  pi: Math.PI, e: Math.E, tau: Math.PI * 2, inf: Infinity, nan: NaN, phi: (1 + Math.sqrt(5)) / 2,
  sqrt: Math.sqrt, cbrt: Math.cbrt, pow: Math.pow, exp: Math.exp, log: (x, base) => (base ? Math.log(x) / Math.log(base) : Math.log(x)),
  log2: Math.log2, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
  atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, hypot: Math.hypot,
  floor: Math.floor, ceil: Math.ceil, round: b.round, trunc: Math.trunc, abs: Math.abs, sign: Math.sign,
  min: b.min, max: b.max, clamp: b.clamp, lerp: b.lerp,
  radians: (d) => (d * Math.PI) / 180, degrees: (r) => (r * 180) / Math.PI,
  gcd(a, c) { a = Math.abs(a); c = Math.abs(c); while (c) [a, c] = [c, a % c]; return a; },
  lcm(a, c) { return a && c ? Math.abs(a * c) / math.gcd(a, c) : 0; },
  factorial(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; },
  comb(n, k) { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); },
  perm(n, k = n) { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; },
  is_prime(n) { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; },
  primes(limit) { const s = new Uint8Array(limit + 1), out = []; for (let i = 2; i <= limit; i++) { if (!s[i]) { out.push(i); for (let j = i * i; j <= limit; j += i) s[j] = 1; } } return out; },
  fib(n) { let a = 0, c = 1; for (let i = 0; i < n; i++) [a, c] = [c, a + c]; return a; },
  is_close: (a, c, tol = 1e-9) => Math.abs(a - c) <= tol * Math.max(1, Math.abs(a), Math.abs(c)),
  big: (x) => BigInt(x),
  map_range: (x, a1, a2, b1, b2) => b1 + ((x - a1) * (b2 - b1)) / (a2 - a1),
};

// ---------------- text ----------------
const text = {
  // text that a visitor sent, made safe to put inside HTML (http.serve answers are HTML)
  escape_html: (s) => str(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
  upper: (s) => s.toUpperCase(), lower: (s) => s.toLowerCase(), strip: (s) => s.trim(), title: (s) => s.title(),
  capitalize: (s) => s.capitalize(), reverse: (s) => [...s].reverse().join(""), repeat: (s, n) => s.repeat(n),
  pad_left: (s, n, c = " ") => str(s).padStart(n, c), pad_right: (s, n, c = " ") => str(s).padEnd(n, c), center: (s, n, c = " ") => str(s).center(n, c),
  split: b.split, join: b.join, lines: (s) => s.split(/\r?\n/), words: (s) => s.trim().split(/\s+/).filter(Boolean),
  replace: (s, a, c) => s.split(a).join(c), contains: (s, a) => s.includes(a), starts_with: (s, a) => s.startsWith(a), ends_with: (s, a) => s.endsWith(a),
  count: (s, a) => s.split(a).length - 1, find: (s, a) => s.indexOf(a), is_digit: (s) => /^\d+$/.test(s), is_alpha: (s) => /^\p{L}+$/u.test(s),
  slug: (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  remove_accents: (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  truncate: (s, n, end = "...") => (s.length > n ? s.slice(0, Math.max(0, n - end.length)) + end : s),
  wrap(s, width = 80) { const out = []; let line = ""; for (const w of s.split(/\s+/)) { if ((line + " " + w).trim().length > width) { out.push(line.trim()); line = w; } else line += " " + w; } if (line.trim()) out.push(line.trim()); return out.join("\n"); },
  snake_case: (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[\s-]+/g, "_").toLowerCase(),
  camel_case: (s) => s.toLowerCase().replace(/[_\s-]+(.)/g, (_, c) => c.toUpperCase()),
  kebab_case: (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase(),
  is_palindrome: (s) => { const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""); return t === [...t].reverse().join(""); },
  levenshtein(a, c) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= c.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= c.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === c[j - 1] ? 0 : 1)); return d[a.length][c.length]; },
  format: b.format, chars: (s) => [...s], ord: b.ord, chr: b.chr,
};

// ---------------- lists / maps / sets ----------------
const lists = {
  range: (a, c, s = 1) => [...b.range(a, c, s)], sum: b.sum, min: b.min, max: b.max, sorted: b.sorted, reversed: b.reversed,
  unique: (xs) => toList(xs).unique(), flatten: (xs, d = Infinity) => toList(xs).flat(d), chunk: (xs, n) => toList(xs).chunk(n),
  zip: b.zip, enumerate: b.enumerate, shuffle: (xs) => toList(xs).shuffled(), first: (xs) => toList(xs)[0] ?? null, last: (xs) => toList(xs).at(-1) ?? null,
  count: (xs, x) => toList(xs).count(x), index_of: (xs, x) => toList(xs).index_of(x), group_by: (xs, f) => toList(xs).group_by(f),
  partition: (xs, f) => { const a = [], c = []; for (const x of iter(xs)) (truthy(f(x)) ? a : c).push(x); return [a, c]; },
  fill: (n, v) => Array.from({ length: n }, (_, i) => (typeof v === "function" ? v(i) : v)),
  repeat: (xs, n) => Array.from({ length: n }, () => xs).flat(), product: (xs) => toList(xs).reduce((a, x) => a * x, 1),
  window: (xs, n) => { const a = toList(xs), out = []; for (let i = 0; i + n <= a.length; i++) out.push(a.slice(i, i + n)); return out; },
  binary_search(xs, x) { let lo = 0, hi = xs.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1, c = cmp(xs[m], x); if (!c) return m; if (c < 0) lo = m + 1; else hi = m - 1; } return -1; },
};
const maps = {
  keys: b.keys, values: b.values, items: b.items, has: (m, k) => (m instanceof Map ? m.has(k) : Object.prototype.hasOwnProperty.call(m, k)),
  get: (m, k, d = null) => (m instanceof Map ? (m.has(k) ? m.get(k) : d) : Object.prototype.hasOwnProperty.call(m, k) ? m[k] : d),
  set: (m, k, v) => { if (m instanceof Map) m.set(k, v); else m[k] = v; return m; },
  remove: (m, k) => { if (m instanceof Map) return m.delete(k); const h = k in m; delete m[k]; return h; },
  merge: (...ms) => mapMerge(...ms), size: (m) => (m instanceof Map ? m.size : Object.keys(m).length),
  map_values: (m, f) => mapFrom(Object.entries(m).map(([k, v]) => [k, f(v, k)])),
  filter: (m, f) => mapFrom(Object.entries(m).filter(([k, v]) => truthy(f(k, v)))),
  invert: (m) => mapFrom(Object.entries(m).map(([k, v]) => [str(v), k])),
  from_pairs: (ps) => mapFrom(ps), to_pairs: (m) => pairs(m instanceof Map ? [...m.entries()] : Object.entries(m)),
  counter: (xs) => { const o = newMap(); for (const x of iter(xs)) { const k = str(x); o[k] = (o[k] || 0) + 1; } return o; },
  default_get: (m, k, f) => (k in m ? m[k] : (m[k] = f())),
};
const sets = {
  of: (...xs) => new Set(xs), from: (xs) => new Set(iter(xs)), union: (a, c) => new Set([...a, ...c]),
  intersection: (a, c) => new Set([...a].filter((x) => c.has(x))), difference: (a, c) => new Set([...a].filter((x) => !c.has(x))),
  symmetric_difference: (a, c) => new Set([...a, ...c].filter((x) => a.has(x) !== c.has(x))),
  is_subset: (a, c) => [...a].every((x) => c.has(x)), add: (s, x) => s.add(x), remove: (s, x) => s.delete(x), has: (s, x) => s.has(x), to_list: (s) => [...s],
};

// ---------------- json / csv / base64 ----------------
const json = {
  parse: (s) => parseJson(s), stringify: (v, indent) => JSON.stringify(v, null, indent), pretty: (v) => JSON.stringify(v, null, 2),
  read: (file) => parseJson(node("json.read").fs.readFileSync(file, "utf8")),
  write: (file, v) => node("json.write").fs.writeFileSync(file, JSON.stringify(v, null, 2)),
};
function csvParse(textIn, opts = {}) {
  const sep = opts.sep || ",", rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < textIn.length; i++) {
    const c = textIn[i];
    if (q) { if (c === '"') { if (textIn[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && textIn[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  if (opts.header === false) return rows;
  const [head, ...rest] = rows;
  return rest.filter((r) => r.length > 1 || r[0] !== "").map((r) => mapFrom(head.map((h, i) => [h, opts.raw ? r[i] : autoNum(r[i])])));
}
// numbers become numbers, but codes stay text: a leading zero (CPF, CEP, phone), too many digits for an exact
// number, or spaces around it would be lost or changed by Number()
const autoNum = (v) => {
  if (v === undefined || v === null) return "";
  // nan, inf and -inf the way VelloScript writes them
  if (v === "nan") return NaN; if (v === "inf") return Infinity; if (v === "-inf") return -Infinity;
  if (!/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return v;
  const n = Number(v);
  if (/^-?\d+$/.test(v) && !Number.isSafeInteger(n)) return v;
  return n;
};
function csvStringify(rows, opts = {}) {
  const sep = opts.sep || ",";
  // a number goes with all its digits (print shows 15): what is read back is the same number
  const cell = (v) => (typeof v === "number" ? (opts.digits ? String(Number(v.toPrecision(opts.digits))) : v !== v ? "nan" : String(v).replace("Infinity", "inf")) : str(v));
  const esc = (v) => { const s = cell(v); return /[",\n\r]/.test(s) || s.includes(sep) ? `"${s.replace(/"/g, '""')}"` : s; };
  if (rows.length && !Array.isArray(rows[0])) {
    const head = Object.keys(rows[0]);
    return [head.map(esc).join(sep), ...rows.map((r) => head.map((h) => esc(r[h])).join(sep))].join("\n");
  }
  return rows.map((r) => r.map(esc).join(sep)).join("\n");
}
const csv = {
  parse: csvParse, stringify: csvStringify,
  read: (file, opts) => csvParse(node("csv.read").fs.readFileSync(file, "utf8"), opts),
  write: (file, rows, opts) => node("csv.write").fs.writeFileSync(file, csvStringify(rows, opts)),
};
const utf8ToB64 = (s) => (typeof Buffer !== "undefined" ? Buffer.from(s, "utf8").toString("base64") : btoa(String.fromCharCode(...new TextEncoder().encode(s))));
const b64ToUtf8 = (s) => (typeof Buffer !== "undefined" ? Buffer.from(s, "base64").toString("utf8") : new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))));
const base64 = { encode: utf8ToB64, decode: b64ToUtf8, url_encode: (s) => utf8ToB64(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };

// ---------------- time / date ----------------
const time = {
  now: () => Date.now(), seconds: () => Date.now() / 1000, perf: () => (typeof performance !== "undefined" ? performance.now() : Date.now()),
  sleep: b.sleep,
  measure(f) { const t0 = time.perf(); const r = f(); const done = (v) => ({ value: v, ms: time.perf() - t0 }); return r instanceof Promise ? r.then(done) : done(r); },
  timer() { const t0 = time.perf(); return { elapsed: () => time.perf() - t0 }; },
  every: (seconds, f) => { const h = setInterval(f, seconds * 1000); return { stop: () => clearInterval(h) }; },
  after: (seconds, f) => { const h = setTimeout(f, seconds * 1000); return { cancel: () => clearTimeout(h) }; },
};
const pad2 = (n) => String(n).padStart(2, "0");
// a date: a Date, a text like "2026-03-05" (or any text date.parse reads) or milliseconds since 1970
const parseDay = (s) => {
  const m = typeof s === "string" && /^\s*(\d{4})([-/])(\d{1,2})\2(\d{1,2})(?!\d)(.*)$/s.exec(s);
  if (!m) return new Date(s);
  const d = new Date(+m[1], +m[3] - 1, +m[4]);
  // 2026-02-30 is not a day: JavaScript would quietly make it March 2
  if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[3] - 1 || d.getDate() !== +m[4]) throw new RangeError(rt("badDate", s.trim()));
  return m[2] === "-" && !m[5].trim() ? d : new Date(s);
};
function asDate(d, fn) {
  if (d instanceof Date) return d;
  if (typeof d === "string" || (typeof d === "number" && isFinite(d))) { const r = typeof d === "string" ? parseDay(d) : new Date(d); if (!isNaN(r.getTime())) return r; }
  throw new TypeError(rt("dateArg", fn, d === null || d === undefined ? "nil" : typeof d === "string" ? `text ${repr(d).slice(0, 40)}` : typeOf(d)));
}
const date = {
  // dates without a time ("2026-03-05") are days on the local calendar, not midnight in London (UTC):
  // in Brazil, new Date("2026-03-05") would be the evening of March 4
  now: () => new Date(),
  today: () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; },
  parse: (s) => parseDay(s),
  of: (y, m, d = 1, h = 0, mi = 0, s = 0) => new Date(y, m - 1, d, h, mi, s),
  year: (d) => asDate(d, "year").getFullYear(), month: (d) => asDate(d, "month").getMonth() + 1, day: (d) => asDate(d, "day").getDate(),
  weekday: (d) => asDate(d, "weekday").getDay(), hour: (d) => asDate(d, "hour").getHours(), minute: (d) => asDate(d, "minute").getMinutes(),
  add_days: (d, n) => { const r = new Date(asDate(d, "add_days").getTime()); r.setDate(r.getDate() + n); return r; },
  diff_days: (a, c) => Math.round((asDate(c, "diff_days") - asDate(a, "diff_days")) / 864e5),
  format(d, pattern = "YYYY-MM-DD") {
    d = asDate(d, "format");
    return pattern.replace(/YYYY|MM|DD|HH|mm|ss/g, (t) => ({ YYYY: d.getFullYear(), MM: pad2(d.getMonth() + 1), DD: pad2(d.getDate()), HH: pad2(d.getHours()), mm: pad2(d.getMinutes()), ss: pad2(d.getSeconds()) })[t]);
  },
  iso: (d) => asDate(d, "iso").toISOString(), timestamp: (d) => asDate(d, "timestamp").getTime(), is_leap: (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0,
  days_in_month: (y, m) => new Date(y, m, 0).getDate(),
};

// ---------------- random ----------------
// the generators are in rng.js; rand() and list.shuffled() follow random.seed too
const rnd = rng.next;
const rkit = rng.kit(rnd, toList);
const random = {
  seed: (s) => { rng.seed(s); }, float: (a = 0, c = 1) => a + rnd() * (c - a),
  // one number has 32 random bits after random.seed: a wider range takes two, so no value is left out
  int: (a, c) => { const n = c - a + 1; return a + Math.floor(n > 4294967296 ? ((Math.floor(rnd() * 4194304) * 2147483648 + Math.floor(rnd() * 2147483648)) / 9007199254740992) * n : rnd() * n); },
  choice: (xs) => { const a = toList(xs); return a[Math.floor(rnd() * a.length)]; },
  shuffle: (xs) => rkit.shuffle(xs),
  sample: (xs, k) => random.shuffle(xs).slice(0, k), bool: (p = 0.5) => rnd() < p,
  gauss: (mu = 0, sigma = 1) => mu + sigma * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()),
  string: (n = 8, chars = "abcdefghijklmnopqrstuvwxyz0123456789") => Array.from({ length: n }, () => chars[Math.floor(rnd() * chars.length)]).join(""),
  generator: (s = null, stream = 0) => new rng.Generator(s === null ? rng.strong("free", ...globalThis.crypto.getRandomValues(new Uint32Array(4))) : rng.strong("generator", s, stream), toList),
};

// ---------------- regex ----------------
const re = (p, f = "") => (p instanceof RegExp ? p : new RegExp(p, f));
const regex = {
  compile: re, test: (p, s, f) => re(p, f).test(s), match: (p, s, f) => { const m = re(p, f).exec(s); return m ? [...m] : null; },
  find_all: (p, s, f = "") => [...s.matchAll(re(p, f.includes("g") ? f : f + "g"))].map((m) => (m.length > 1 ? m.slice(1) : m[0])),
  replace: (p, s, r, f = "g") => s.replace(re(p, f), typeof r === "function" ? (...m) => r(m[0], ...m.slice(1, -2)) : r),
  split: (p, s, f) => s.split(re(p, f)), escape: (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  groups: (p, s, f) => { const m = re(p, f).exec(s); return m && m.groups ? mapMerge(m.groups) : null; },
};

// ---------------- fs / path / os / env / process ----------------
const fs = {
  read: (f) => node("fs").fs.readFileSync(f, "utf8"), write: (f, s) => node("fs").fs.writeFileSync(f, str(s)), append: (f, s) => node("fs").fs.appendFileSync(f, str(s)),
  read_bytes: (f) => [...node("fs").fs.readFileSync(f)], write_bytes: (f, bytes) => node("fs").fs.writeFileSync(f, Uint8Array.from(bytes)),
  read_lines: (f) => node("fs").fs.readFileSync(f, "utf8").split(/\r?\n/), exists: (f) => node("fs").fs.existsSync(f),
  is_dir: (f) => { try { return node("fs").fs.statSync(f).isDirectory(); } catch { return false; } },
  is_file: (f) => { try { return node("fs").fs.statSync(f).isFile(); } catch { return false; } },
  list: (d = ".") => node("fs").fs.readdirSync(d), mkdir: (d) => node("fs").fs.mkdirSync(d, { recursive: true }),
  remove: (f) => node("fs").fs.rmSync(f, { recursive: true, force: true }), copy: (a, c) => node("fs").fs.cpSync(a, c, { recursive: true }),
  rename: (a, c) => node("fs").fs.renameSync(a, c), size: (f) => node("fs").fs.statSync(f).size,
  walk(d = ".") { const { fs: F, path: P } = node("fs"); const out = []; const go = (x) => { for (const e of F.readdirSync(x, { withFileTypes: true })) { const p = P.join(x, e.name); if (e.isDirectory()) go(p); else out.push(p); } }; go(d); return out; },
  cwd: () => process.cwd(), temp_dir: () => node("fs").os.tmpdir(),
};
const path = {
  join: (...p) => (R.node ? R.node.path.join(...p) : p.join("/").replace(/\/+/g, "/")), base: (p) => p.split(/[\\/]/).pop(), dir: (p) => p.replace(/[\\/][^\\/]*$/, "") || ".",
  ext: (p) => { const m = /\.[^.\\/]+$/.exec(p); return m ? m[0] : ""; }, stem: (p) => p.split(/[\\/]/).pop().replace(/\.[^.]+$/, ""),
  abs: (p) => node("path").path.resolve(p), sep: R.node ? R.node.path.sep : "/", normalize: (p) => (R.node ? R.node.path.normalize(p) : p),
};
const os = {
  name: () => (typeof process !== "undefined" ? { win32: "windows", darwin: "macos" }[process.platform] || process.platform : "web"),
  arch: () => (typeof process !== "undefined" ? process.arch : "web"), cpus: () => node("os").os.cpus().length, home: () => node("os").os.homedir(),
  memory: () => node("os").os.totalmem(), hostname: () => node("os").os.hostname(), uptime: () => node("os").os.uptime(),
  run(cmd, args = []) { const r = node("os.run").child_process.spawnSync(cmd, args, { encoding: "utf8", shell: !args.length }); return { code: r.status, out: (r.stdout || "").replace(/\n$/, ""), err: r.stderr || "" }; },
  exit: b.exit, args: () => R.argv,
};
const env = {
  get: (k, d = null) => (typeof process !== "undefined" && process.env && k in process.env ? process.env[k] : d),
  set: (k, v) => { process.env[k] = str(v); }, all: () => mapMerge(typeof process !== "undefined" ? process.env : {}),
  has: (k) => typeof process !== "undefined" && k in process.env,
};
const processMod = { ...os, pid: () => (typeof process !== "undefined" ? process.pid : 0), env };

// ---------------- http / url / net ----------------
const http = {
  async get(url, opts = {}) { const r = await fetch(url, opts); return wrapResp(r); },
  async post(url, body, opts = {}) { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...(opts.headers || {}) }, body: typeof body === "string" ? body : JSON.stringify(body) }); return wrapResp(r); },
  async request(method, url, body, headers = {}) { const r = await fetch(url, { method, headers, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) }); return wrapResp(r); },
  get_json: b.fetch_json, get_text: b.fetch_text,
  // http.serve(port, handler, max_body: bytes, host: "0.0.0.0" to listen on the network)
  serve(port, handler, ...rest) {
    const { http: H } = node("http.serve");
    const o0 = rest.length && rest[rest.length - 1] instanceof Named ? rest.pop().o : {};
    const maxBody = Number(o0.max_body ?? rest[0] ?? 10 * 1024 * 1024); // 10 MB unless set
    const srv = H.createServer(async (req, res) => {
      // the body is read as bytes and decoded once at the end, so letters like "ç" split between pieces stay whole
      const parts = [];
      let body = "", size = 0;
      try {
        for await (const c of req) {
          size += c.length;
          if (size > maxBody) {
            // stop reading: a huge body must not fill the memory
            res.writeHead(413, { "content-type": "text/plain; charset=utf-8", connection: "close" });
            res.end("Payload Too Large");
            req.destroy();
            return;
          }
          parts.push(c);
        }
        body = new TextDecoder().decode(parts.length === 1 ? parts[0] : new Uint8Array(Buffer.concat(parts)));
      } catch { return; }
      let out;
      try {
        out = await handler({ method: req.method, path: req.url.split("?")[0], query: mapFrom(new URL(req.url, "http://x").searchParams), headers: mapFrom(Object.entries(req.headers)), body, json: () => parseJson(body || "null") });
      } catch (e) {
        // an error in the handler answers 500 instead of leaving the request waiting
        R.err(`http.serve: ${e && e.message !== undefined ? e.message : str(e)}\n`);
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
        res.end("Internal Server Error");
        return;
      }
      const o = typeof out === "string" ? { body: out } : out && out.body !== undefined ? out : { json: out };
      try {
        // safe defaults that the handler can change with headers: {...}
        res.writeHead(o.status || 200, { "content-type": o.json !== undefined ? "application/json" : o.type || "text/html; charset=utf-8", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", "x-frame-options": "SAMEORIGIN", ...(o.headers || {}) });
        res.end(o.json !== undefined ? JSON.stringify(o.json) : str(o.body));
      } catch (e) {
        // a bad answer (for example a header with a line break or a letter like "€", often from text a visitor sent)
        // answers 500: it never stops the server
        R.err(`http.serve: ${e && e.message !== undefined ? e.message : str(e)}\n`);
        if (!res.headersSent) { res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }); res.end("Internal Server Error"); }
        else res.destroy();
      }
    });
    // only this computer by default; host: "0.0.0.0" opens it to the network
    srv.listen(port, o0.host || "127.0.0.1");
    return { stop: () => srv.close(), port };
  },
};
async function wrapResp(r) {
  const textBody = await r.text();
  let j = null; try { j = parseJson(textBody); } catch {}
  return { status: r.status, ok: r.ok, text: textBody, json: j, headers: mapFrom(r.headers) };
}
const url = {
  parse(u) { const x = new URL(u); return mapFrom([["scheme", x.protocol.replace(":", "")], ["host", x.host], ["path", x.pathname], ["query", mapFrom(x.searchParams)], ["hash", x.hash.slice(1)]]); },
  encode: encodeURIComponent, decode: decodeURIComponent, query: (o) => new URLSearchParams(o).toString(),
  join: (a, c) => new URL(c, a).href,
};

// ---------------- crypto / uuid / bits ----------------
function sha256Js(msg) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const bytes = [...new TextEncoder().encode(msg)];
  const l = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(l / 2 ** (8 * i)) & 255);
  let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < bytes.length; i += 64) {
    const w = new Array(64);
    for (let j = 0; j < 16; j++) w[j] = (bytes[i + 4 * j] << 24) | (bytes[i + 4 * j + 1] << 16) | (bytes[i + 4 * j + 2] << 8) | bytes[i + 4 * j + 3];
    for (let j = 16; j < 64; j++) { const s0 = rot(w[j - 15], 7) ^ rot(w[j - 15], 18) ^ (w[j - 15] >>> 3), s1 = rot(w[j - 2], 17) ^ rot(w[j - 2], 19) ^ (w[j - 2] >>> 10); w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0; }
    let [a, c, d, e, f, g, h, k] = H;
    for (let j = 0; j < 64; j++) {
      const S1 = rot(f, 6) ^ rot(f, 11) ^ rot(f, 25), ch = (f & g) ^ (~f & h), t1 = (k + S1 + ch + K[j] + w[j]) | 0;
      const S0 = rot(a, 2) ^ rot(a, 13) ^ rot(a, 22), mj = (a & c) ^ (a & d) ^ (c & d), t2 = (S0 + mj) | 0;
      k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    H = H.map((x, idx) => (x + [a, c, d, e, f, g, h, k][idx]) | 0);
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
const cryptoMod = {
  pq, // post-quantum: ML-KEM, ML-DSA, SLH-DSA, X-Wing (see pq.js)
  sha256: (s) => (R.node ? R.node.crypto.createHash("sha256").update(str(s)).digest("hex") : sha256Js(str(s))),
  sha1: (s) => node("crypto.sha1").crypto.createHash("sha1").update(str(s)).digest("hex"),
  md5: (s) => node("crypto.md5").crypto.createHash("md5").update(str(s)).digest("hex"), // legacy: not for passwords or signatures
  // passwords: scrypt with a random salt; the result holds everything verify_password needs
  hash_password(pw) {
    const { crypto: C } = node("crypto.hash_password");
    const salt = C.randomBytes(16);
    const key = C.scryptSync(str(pw), salt, 32, { N: 16384, r: 8, p: 1 });
    return `scrypt$16384$8$1$${salt.toString("base64")}$${key.toString("base64")}`;
  },
  verify_password(pw, stored) {
    const { crypto: C } = node("crypto.verify_password");
    const m = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([^$]+)\$([^$]+)$/.exec(str(stored));
    if (!m) return false;
    const want = Buffer.from(m[5], "base64");
    const got = C.scryptSync(str(pw), Buffer.from(m[4], "base64"), want.length, { N: +m[1], r: +m[2], p: +m[3] });
    return got.length === want.length && C.timingSafeEqual(got, want);
  },
  // AES-256-GCM. The key is a password (text) or 32 bytes (a list or crypto.random_bytes(32)).
  // A password goes through scrypt with a random salt, so a short one is slow to guess:
  //   text key  -> "s1.salt.iv.tag.data"        32-byte key -> "iv.tag.data"   (base64 parts)
  // works in the terminal, executables and web pages (Node's crypto there, @noble/ciphers in pages: see aes.js)
  encrypt(text, key) {
    let salt = null, k;
    if (typeof key === "string") { salt = rndBytes(16); k = passKey(key, salt); }
    else k = rawKey(key);
    const iv = rndBytes(12);
    const sealed = gcmEncrypt(k, iv, new TextEncoder().encode(str(text)));
    const out = [iv, sealed.subarray(sealed.length - 16), sealed.subarray(0, sealed.length - 16)].map(b64e);
    return (salt ? ["s1", b64e(salt), ...out] : out).join(".");
  },
  decrypt(box, key) {
    let p = str(box).split(".");
    let k;
    if (p[0] === "s1" && p.length === 5) {
      if (typeof key !== "string") throw new Error("crypto.decrypt: this box was made with a password: pass the same password");
      k = passKey(key, b64d(p[1])); p = p.slice(2);
    } else if (typeof key === "string") k = sha256n(new TextEncoder().encode(key)); // boxes made by VelloScript 1.4.2 and older
    else k = rawKey(key);
    if (p.length !== 3) throw new Error("crypto.decrypt: this is not a box made by crypto.encrypt");
    const [iv, tag, data] = p.map(b64d);
    const both = new Uint8Array(data.length + tag.length); both.set(data); both.set(tag, data.length);
    return new TextDecoder().decode(gcmDecrypt(k, iv, both)); // throws if the box was changed or the key is wrong
  },
  random_bytes: (n) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n))),
  token: (n = 16) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), (x) => x.toString(16).padStart(2, "0")).join(""),
  hmac: (key, s) => node("crypto.hmac").crypto.createHmac("sha256", key).update(str(s)).digest("hex"),
};
const rndBytes = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const b64e = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = (s) => { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const SCRYPT = { N: 16384, r: 8, p: 1, dkLen: 32 };
function passKey(pw, salt) {
  return scryptN(new TextEncoder().encode(pw), salt, SCRYPT);
}
function rawKey(key) {
  const k = Uint8Array.from(toList(key));
  if (k.length !== 32) throw new Error("crypto: a key must be a password (text) or exactly 32 bytes (crypto.random_bytes(32))");
  return k;
}
const uuid = { v4: () => globalThis.crypto.randomUUID(), short: () => globalThis.crypto.randomUUID().slice(0, 8), is_valid: (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s) };
const bits = {
  and: (a, c) => a & c, or: (a, c) => a | c, xor: (a, c) => a ^ c, not: (a) => ~a, shl: (a, n) => a << n, shr: (a, n) => a >> n, ushr: (a, n) => a >>> n,
  count: (n) => { let c = 0; n >>>= 0; while (n) { c += n & 1; n >>>= 1; } return c; }, get: (n, i) => (n >> i) & 1, set: (n, i) => n | (1 << i), clear: (n, i) => n & ~(1 << i),
  to_bin: (n, w = 0) => (n >>> 0).toString(2).padStart(w, "0"), from_bin: (s) => parseInt(s, 2),
};

// ---------------- color / term / log ----------------
const color = {
  rgb: (r, g, c) => ({ r, g, b: c }), hex: (r, g, c) => "#" + [r, g, c].map((x) => Math.round(x).toString(16).padStart(2, "0")).join(""),
  from_hex: (h) => { const m = h.replace("#", ""); const n = parseInt(m.length === 3 ? [...m].map((x) => x + x).join("") : m, 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }; },
  mix: (a, c, t = 0.5) => ({ r: Math.round(a.r + (c.r - a.r) * t), g: Math.round(a.g + (c.g - a.g) * t), b: Math.round(a.b + (c.b - a.b) * t) }),
  hsl_to_rgb(h, s, l) { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return { r: Math.round(255 * f(0)), g: Math.round(255 * f(8)), b: Math.round(255 * f(4)) }; },
  luminance: (c) => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255,
};
const useColor = () => !R.web && typeof process !== "undefined" && process.stdout && process.stdout.isTTY && !process.env.NO_COLOR;
const ansi = (code) => (s) => (useColor() ? `\x1b[${code}m${str(s)}\x1b[0m` : str(s));
const term = {
  red: ansi(31), green: ansi(32), yellow: ansi(33), blue: ansi(34), magenta: ansi(35), cyan: ansi(36), gray: ansi(90), bold: ansi(1), dim: ansi(2), underline: ansi(4),
  clear: () => R.out("\x1b[2J\x1b[H"), width: () => (typeof process !== "undefined" && process.stdout && process.stdout.columns) || 80,
  table(rows) {
    const a = toList(rows); if (!a.length) return "";
    const head = isPlainObject(a[0]) ? Object.keys(a[0]) : null;
    const data = head ? [head, ...a.map((r) => head.map((h) => str(r[h])))] : a.map((r) => toList(r).map((x) => str(x)));
    const w = data[0].map((_, i) => Math.max(...data.map((r) => (r[i] || "").length)));
    const line = (r) => "| " + r.map((c, i) => (c || "").padEnd(w[i])).join(" | ") + " |";
    const sep = "+-" + w.map((x) => "-".repeat(x)).join("-+-") + "-+";
    const out = [sep, line(data[0]), sep, ...data.slice(1).map(line), sep].join("\n");
    R.out(out + "\n");
    return out;
  },
  progress(done, total, width = 30) { const f = Math.round((done / total) * width); return "[" + "#".repeat(f) + ".".repeat(width - f) + `] ${Math.round((done / total) * 100)}%`; },
};
let logLevel = 1;
const levels = ["debug", "info", "warn", "error"];
const logOut = (lvl, col) => (...a) => { if (levels.indexOf(lvl) >= logLevel) R.err(col(`[${lvl.toUpperCase()}]`) + " " + a.map((x) => str(x)).join(" ") + "\n"); };
const log = { debug: logOut("debug", term.gray), info: logOut("info", term.cyan), warn: logOut("warn", term.yellow), error: logOut("error", term.red), level: (l) => { logLevel = Math.max(0, levels.indexOf(l)); } };

// ---------------- vector / matrix / geometry ----------------
class Vec {
  constructor(...c) { this.c = c.length === 1 && Array.isArray(c[0]) ? c[0].slice() : c; }
  get x() { return this.c[0]; } get y() { return this.c[1]; } get z() { return this.c[2]; }
  op_add(o) { return new Vec(this.c.map((v, i) => v + (typeof o === "number" ? o : o.c[i]))); }
  op_sub(o) { return new Vec(this.c.map((v, i) => v - (typeof o === "number" ? o : o.c[i]))); }
  op_mul(o) { return typeof o === "number" ? new Vec(this.c.map((v) => v * o)) : this.dot(o); }
  op_eq(o) { return o instanceof Vec && eq(this.c, o.c); }
  dot(o) { return this.c.reduce((s, v, i) => s + v * o.c[i], 0); }
  cross(o) { const [a, c, d] = this.c, [e, f, g] = o.c; return new Vec(c * g - d * f, d * e - a * g, a * f - c * e); }
  len() { return Math.hypot(...this.c); }
  normalized() { const l = this.len() || 1; return new Vec(this.c.map((v) => v / l)); }
  dist(o) { return this.op_sub(o).len(); }
  to_list() { return this.c.slice(); }
  to_str() { return `Vec(${this.c.map(str).join(", ")})`; }
}
const vector = { Vec: (...c) => new Vec(...c), of: (...c) => new Vec(...c), zero: (n = 2) => new Vec(new Array(n).fill(0)), dot: (a, c) => a.dot(c), cross: (a, c) => a.cross(c) };
const rowsOf = (o) => (o instanceof Mat ? o.rows : o);
// LU with row pivots. A pivot at the level of the rounding error of its column means there is no inverse.
function luOf(rows) {
  const n = rows.length, a = rows.map((r) => Float64Array.from(r)), p = Array.from({ length: n }, (_, i) => i); let sign = 1;
  if (!n || a.some((r) => r.length !== n)) throw new TypeError(rt("matSquare"));
  const most = Array.from({ length: n }, (_, j) => a.reduce((m, r) => Math.max(m, Math.abs(r[j])), 0));
  for (let i = 0; i < n; i++) {
    let q = i; for (let k = i + 1; k < n; k++) if (Math.abs(a[k][i]) > Math.abs(a[q][i])) q = k;
    if (Math.abs(a[q][i]) <= n * 2.220446049250313e-16 * most[i]) return null;
    if (q !== i) { [a[q], a[i]] = [a[i], a[q]]; [p[q], p[i]] = [p[i], p[q]]; sign = -sign; }
    const ri = a[i];
    for (let k = i + 1; k < n; k++) { const rk = a[k], f = rk[i] / ri[i]; rk[i] = f; if (f !== 0) for (let j = i + 1; j < n; j++) rk[j] -= f * ri[j]; }
  }
  return { a, p, sign, n };
}
function luSolve({ a, p, n }, v) {
  const x = Array.from(p, (i) => Number(v[i]));
  for (let i = 0; i < n; i++) { const r = a[i]; let s = x[i]; for (let k = 0; k < i; k++) s -= r[k] * x[k]; x[i] = s; }
  for (let i = n - 1; i >= 0; i--) { const r = a[i]; let s = x[i]; for (let k = i + 1; k < n; k++) s -= r[k] * x[k]; x[i] = s / r[i]; }
  return x;
}
class Mat {
  constructor(rows) { this.rows = rowsOf(rows).map((r) => r.slice()); }
  get n() { return this.rows.length; } get m() { return this.rows[0]?.length || 0; }
  same(o, op) { const b2 = rowsOf(o); if (b2.length !== this.n || (b2[0]?.length || 0) !== this.m) throw new TypeError(rt("matShape", `${this.n}x${this.m}`, op, `${b2.length}x${b2[0]?.length || 0}`)); return b2; }
  op_add(o) { const c = this.same(o, "+"); return new Mat(this.rows.map((r, i) => r.map((v, j) => v + c[i][j]))); }
  op_sub(o) { const c = this.same(o, "-"); return new Mat(this.rows.map((r, i) => r.map((v, j) => v - c[i][j]))); }
  op_mul(o) {
    if (typeof o === "number") return new Mat(this.rows.map((r) => r.map((v) => v * o)));
    const c = rowsOf(o), m = c[0]?.length || 0;
    if (c.length !== this.m) throw new TypeError(rt("matShape", `${this.n}x${this.m}`, "*", `${c.length}x${m}`));
    return new Mat(this.rows.map((r) => { const out = new Array(m).fill(0); for (let k = 0; k < r.length; k++) { const f = r[k], ck = c[k]; for (let j = 0; j < m; j++) out[j] += f * ck[j]; } return out; }));
  }
  op_eq(o) { return o instanceof Mat && eq(this.rows, o.rows); }
  op_index(i) { return this.rows[i]; }
  t() { return new Mat((this.rows[0] || []).map((_, j) => this.rows.map((r) => r[j]))); }
  det() { const f = luOf(this.rows); if (!f) return 0; let d = f.sign; for (let i = 0; i < f.n; i++) d *= f.a[i][i]; return d; }
  inverse() {
    const f = luOf(this.rows); if (!f) throw new Error(rt("matSingular"));
    const cols = Array.from({ length: f.n }, (_, j) => luSolve(f, Array.from({ length: f.n }, (_2, i) => (i === j ? 1 : 0))));
    return new Mat(cols.map((_, i) => cols.map((c) => c[i])));
  }
  solve(bv) {
    if (bv.length !== this.n) throw new TypeError(rt("matShape", `${this.n}x${this.m}`, "solve", `${bv.length}x1`));
    const f = luOf(this.rows); if (!f) throw new Error(rt("matSingular")); return luSolve(f, bv);
  }
  to_list() { return this.rows.map((r) => r.slice()); }
  to_str() { return "Mat[" + this.rows.map((r) => "[" + r.map((v) => str(v)).join(", ") + "]").join(", ") + "]"; }
}
const matOf = (m) => (m instanceof Mat ? m : new Mat(m));
const matrix = {
  of: (rows) => new Mat(rows), Mat: (rows) => new Mat(rows), zeros: (n, m = n) => new Mat(Array.from({ length: n }, () => new Array(m).fill(0))),
  identity: (n) => new Mat(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))),
  det: (m) => matOf(m).det(), inverse: (m) => matOf(m).inverse(), transpose: (m) => matOf(m).t(), solve: (m, bv) => matOf(m).solve(bv),
};
const geometry = {
  distance: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1), circle_area: (r) => Math.PI * r * r, circle_perimeter: (r) => 2 * Math.PI * r,
  rect_area: (w, h) => w * h, triangle_area: (bs, h) => (bs * h) / 2, heron: (a, c, d) => { const s = (a + c + d) / 2; return Math.sqrt(s * (s - a) * (s - c) * (s - d)); },
  sphere_volume: (r) => (4 / 3) * Math.PI * r ** 3, cylinder_volume: (r, h) => Math.PI * r * r * h, cone_volume: (r, h) => (Math.PI * r * r * h) / 3,
  polygon_area: (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2,
  point_in_rect: (px, py, x, y, w, h) => px >= x && px <= x + w && py >= y && py <= y + h,
  angle: (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1),
};

// ---------------- stats ----------------
// stats works on numbers: "2" or nil in the data is a mistake, not a value to join as text
function nums(xs, fn) {
  let a = toList(xs);
  for (const x of a) if (typeof x !== "number" && typeof x !== "boolean" && typeof x !== "bigint") throw new TypeError(rt("numArg", "stats." + fn, x === null || x === undefined ? "nil" : typeof x === "string" ? `text ${repr(x).slice(0, 30)}` : typeOf(x)));
  if (a.some((x) => typeof x === "bigint")) a = a.map(Number);
  return a;
}
// values in order; nil when one of them is nan: no middle or largest value can be told then
const ranked = (xs, fn) => { const a = nums(xs, fn).slice(); if (a.some((x) => x !== x)) return null; return a.sort((p, q) => p - q); };
const quantile = (a, p) => { const k = (a.length - 1) * (p / 100), f = Math.floor(k), c = Math.ceil(k); return f === c ? a[f] : a[f] + (a[c] - a[f]) * (k - f); };
const paired = (xs, ys, fn) => { const a = nums(xs, fn), c = nums(ys, fn); if (a.length !== c.length) throw new TypeError(rt("sameLength", "stats." + fn, a.length, c.length)); return [a, c]; };
const missing = (x) => x === null || x === undefined || x !== x;
const stats = {
  // the second pass takes back what the first one lost to rounding
  mean: (xs) => { const a = nums(xs, "mean"), m = a.reduce((s, x) => s + x, 0) / a.length; return Number.isFinite(m) ? m + a.reduce((s, x) => s + (x - m), 0) / a.length : m; },
  median: (xs) => { const a = ranked(xs, "median"); if (!a) return NaN; const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; },
  mode: (xs) => { const c = new Map(); let best = null, bn = 0; for (const x of iter(xs)) { const n = (c.get(x) || 0) + 1; c.set(x, n); if (n > bn) { bn = n; best = x; } } return best; },
  variance: (xs, sample = false) => { const a = nums(xs, "variance"), m = stats.mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - (sample ? 1 : 0)); },
  stdev: (xs, sample = false) => Math.sqrt(stats.variance(xs, sample)),
  percentile: (xs, p) => { if (!(p >= 0 && p <= 100)) throw new RangeError(rt("percentRange", p)); const a = ranked(xs, "percentile"); return a ? quantile(a, p) : NaN; },
  correlation: (xs, ys) => { const [a, c] = paired(xs, ys, "correlation"), ma = stats.mean(a), mc = stats.mean(c); let n = 0, da = 0, dc = 0; for (let i = 0; i < a.length; i++) { n += (a[i] - ma) * (c[i] - mc); da += (a[i] - ma) ** 2; dc += (c[i] - mc) ** 2; } return n / Math.sqrt(da * dc); },
  linear_regression: (xs, ys) => { const [a, c] = paired(xs, ys, "linear_regression"), ma = stats.mean(a), mc = stats.mean(c); let n = 0, d = 0; for (let i = 0; i < a.length; i++) { n += (a[i] - ma) * (c[i] - mc); d += (a[i] - ma) ** 2; } const slope = n / d; return { slope, intercept: mc - slope * ma }; },
  // the data that was measured, without nil and nan; with two lists, the pairs in which both were
  clean: (xs, ys) => {
    if (ys === undefined) return toList(xs).filter((x) => !missing(x));
    const a = toList(xs), c = toList(ys); if (a.length !== c.length) throw new TypeError(rt("sameLength", "stats.clean", a.length, c.length));
    const keep = a.map((x, i) => !missing(x) && !missing(c[i])); return [a.filter((_, i) => keep[i]), c.filter((_, i) => keep[i])];
  },
  summary: (xs) => { const all = toList(xs), a = ranked(all.filter((x) => !missing(x)), "summary"), n = a.length, q = (p) => (n ? quantile(a, p) : NaN); return { count: n, missing: all.length - n, mean: stats.mean(a), stdev: stats.stdev(a, true), min: q(0), q1: q(25), median: q(50), q3: q(75), max: q(100) }; },
  sum: b.sum, min: b.min, max: b.max, range: (xs) => b.max(xs) - b.min(xs),
  histogram: (xs, bins = 10) => {
    const a = nums(xs, "histogram"); let lo = Infinity, hi = -Infinity;
    for (const x of a) { if (!Number.isFinite(x)) throw new RangeError(rt("histFinite")); if (x < lo) lo = x; if (x > hi) hi = x; }
    const w = (hi - lo) / bins || 1, h = new Array(bins).fill(0);
    for (const x of a) h[Math.min(bins - 1, Math.floor((x - lo) / w))]++;
    return h;
  },
};

// ---------------- test ----------------
const results = { passed: 0, failed: 0, failures: [] };
const test = {
  run(name, f) {
    const pass = () => { results.passed++; R.out(term.green("  PASS ") + name + "\n"); };
    // a failed test makes the program end with exit code 1, so `velo test` and CI see it
    const failed = (e) => { results.failed++; if (typeof process !== "undefined" && process && "exitCode" in process) process.exitCode = 1; results.failures.push({ name, error: str(e && e.message || e) }); R.out(term.red("  FAIL ") + name + " - " + str(e && e.message || e) + "\n"); };
    try {
      const r = f();
      if (r instanceof Promise) return r.then(pass, failed);
      pass();
    } catch (e) { failed(e); }
  },
  equal(a, c, msg) { if (!eq(a, c)) throw new Error(msg || `expected ${repr(c)} but got ${repr(a)}`); },
  not_equal(a, c, msg) { if (eq(a, c)) throw new Error(msg || `did not expect ${repr(c)}`); },
  ok(x, msg) { if (!truthy(x)) throw new Error(msg || `expected a true value but got ${repr(x)}`); },
  throws(f, msg) { try { f(); } catch { return; } throw new Error(msg || "expected an error"); },
  close(a, c, tol = 1e-9) { if (Math.abs(a - c) > tol) throw new Error(`expected ${c} +- ${tol} but got ${a}`); },
  summary() { R.out(`\n${results.passed} passed, ${results.failed} failed\n`); return mapMerge(results); },
  results: () => mapMerge(results),
};

// ---------------- collections: queue / stack / heap / graph ----------------
class Queue { constructor(xs = []) { this.a = toList(xs).slice(); this.h = 0; } push(x) { this.a.push(x); return this; } pop() { if (this.h >= this.a.length) return null; const v = this.a[this.h++]; if (this.h > 64 && this.h * 2 > this.a.length) { this.a = this.a.slice(this.h); this.h = 0; } return v; } peek() { return this.a[this.h] ?? null; } len() { return this.a.length - this.h; } is_empty() { return this.len() === 0; } to_list() { return this.a.slice(this.h); } to_str() { return `Queue(${str(this.to_list())})`; } }
class Stack { constructor(xs = []) { this.a = toList(xs).slice(); } push(x) { this.a.push(x); return this; } pop() { return this.a.length ? this.a.pop() : null; } peek() { return this.a.at(-1) ?? null; } len() { return this.a.length; } is_empty() { return !this.a.length; } to_list() { return this.a.slice(); } to_str() { return `Stack(${str(this.a)})`; } }
class Heap {
  constructor(key = (x) => x, xs = []) { this.k = key; this.a = []; for (const x of xs) this.push(x); }
  less(i, j) { return cmp(this.k(this.a[i]), this.k(this.a[j])) < 0; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!this.less(i, p)) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } return this; }
  pop() { const a = this.a; if (!a.length) return null; const top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && this.less(l, m)) m = l; if (r < a.length && this.less(r, m)) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return top; }
  peek() { return this.a[0] ?? null; } len() { return this.a.length; } is_empty() { return !this.a.length; } to_str() { return `Heap(${this.a.length} items)`; }
}
class Graph {
  constructor(directed = false) { this.directed = directed; this.adj = new Map(); }
  add_node(n) { if (!this.adj.has(n)) this.adj.set(n, new Map()); return this; }
  add_edge(a, c, w = 1) { this.add_node(a).add_node(c); this.adj.get(a).set(c, w); if (!this.directed) this.adj.get(c).set(a, w); return this; }
  nodes() { return [...this.adj.keys()]; } neighbors(n) { return [...(this.adj.get(n) || new Map()).keys()]; }
  bfs(start) { const seen = new Set([start]), q = new Queue([start]), out = []; while (!q.is_empty()) { const n = q.pop(); out.push(n); for (const m of this.neighbors(n)) if (!seen.has(m)) { seen.add(m); q.push(m); } } return out; }
  dfs(start) { const seen = new Set(), out = []; const go = (n) => { seen.add(n); out.push(n); for (const m of this.neighbors(n)) if (!seen.has(m)) go(m); }; go(start); return out; }
  shortest_path(a, c) {
    const dist = new Map([[a, 0]]), prev = new Map(), h = new Heap((x) => x[0], [[0, a]]);
    while (!h.is_empty()) { const [d, n] = h.pop(); if (n === c) break; if (d > (dist.get(n) ?? Infinity)) continue; for (const [m, w] of this.adj.get(n) || []) { const nd = d + w; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); h.push([nd, m]); } } }
    if (!dist.has(c)) return null;
    const pathOut = [c]; while (pathOut[0] !== a) pathOut.unshift(prev.get(pathOut[0]));
    return { path: pathOut, cost: dist.get(c) };
  }
  to_str() { return `Graph(${this.adj.size} nodes)`; }
}
const queue = { new: (xs) => new Queue(xs), Queue: (xs) => new Queue(xs) };
const stack = { new: (xs) => new Stack(xs), Stack: (xs) => new Stack(xs) };
const heap = { new: (key, xs) => new Heap(key, xs), min: (xs = []) => new Heap((x) => x, xs), max: (xs = []) => new Heap((x) => -x, xs), Heap: (key, xs) => new Heap(key, xs) };
const graph = { new: (directed = false) => new Graph(directed), Graph: (directed = false) => new Graph(directed) };
class Counter { constructor(xs = []) { this.m = new Map(); for (const x of iter(xs)) this.add(x); } add(x, n = 1) { this.m.set(x, (this.m.get(x) || 0) + n); return this; } get(x) { return this.m.get(x) || 0; } most_common(n = Infinity) { return pairs([...this.m].sort((a, c) => c[1] - a[1]).slice(0, n)); } to_map() { return mapFrom(this.m); } to_str() { return `Counter(${str(this.to_map())})`; } }
const collections = { ...queue, ...stack, Queue: queue.new, Stack: stack.new, Heap: heap.new, Graph: graph.new, Counter: (xs) => new Counter(xs), queue: queue.new, stack: stack.new, heap: heap.new, counter: (xs) => new Counter(xs) };

// ---------------- iter / async / events ----------------
const iterMod = {
  count: function* (start = 0, step = 1) { for (let i = start; ; i += step) yield i; },
  cycle: function* (xs) { const a = toList(xs); if (!a.length) return; for (;;) yield* a; },
  repeat: function* (x, n = Infinity) { for (let i = 0; i < n; i++) yield x; },
  take: (it, n) => { const out = []; if (n <= 0) return out; for (const x of iter(it)) { out.push(x); if (out.length >= n) break; } return out; },
  chain: function* (...its) { for (const it of its) yield* iter(it); },
  map: function* (it, f) { for (const x of iter(it)) yield f(x); },
  filter: function* (it, f) { for (const x of iter(it)) if (truthy(f(x))) yield x; },
  pairwise: (xs) => { const a = toList(xs); return a.slice(1).map((x, i) => [a[i], x]); },
  product: (...ls) => ls.map(toList).reduce((acc, l) => acc.flatMap((p) => l.map((x) => [...p, x])), [[]]),
  permutations(xs) { const a = toList(xs); if (a.length <= 1) return [a]; return a.flatMap((x, i) => iterMod.permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])); },
  combinations(xs, k) { const a = toList(xs), out = []; const go = (s, cur) => { if (cur.length === k) { out.push(cur); return; } for (let i = s; i < a.length; i++) go(i + 1, [...cur, a[i]]); }; go(0, []); return out; },
  accumulate: (xs, f = (p, q) => p + q) => { const out = []; let acc; let first = true; for (const x of iter(xs)) { acc = first ? x : f(acc, x); first = false; out.push(acc); } return out; },
  to_list: (it) => Array.from(iter(it)),
};
const asyncMod = {
  sleep: b.sleep, all: (ps) => Promise.all(ps), race: (ps) => Promise.race(ps), any: (ps) => Promise.any(ps),
  timeout: (p, seconds) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), seconds * 1000))]),
  run: (f) => Promise.resolve().then(f),
  retry: async (f, times = 3, wait = 0.2) => { let last; for (let i = 0; i < times; i++) { try { return await f(); } catch (e) { last = e; await b.sleep(wait); } } throw last; },
};
class Emitter { constructor() { this.h = new Map(); } on(ev, f) { (this.h.get(ev) || this.h.set(ev, []).get(ev)).push(f); return () => this.off(ev, f); } once(ev, f) { const g = (...a) => { this.off(ev, g); f(...a); }; return this.on(ev, g); } off(ev, f) { const l = this.h.get(ev); if (l) this.h.set(ev, l.filter((x) => x !== f)); } emit(ev, ...a) { for (const f of this.h.get(ev) || []) f(...a); return this; } }
const events = { new: () => new Emitter(), Emitter: () => new Emitter() };

// ---------------- format / sort / units / money / storage ----------------
const formatMod = {
  number: (n, d = 0, locale = "en-US") => n.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d }),
  percent: (n, d = 0) => (n * 100).toFixed(d) + "%", bytes(n) { const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0; while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; } return `${i ? n.toFixed(1) : n} ${u[i]}`; },
  duration(ms) { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return h ? `${h}h ${m}m ${r}s` : m ? `${m}m ${r}s` : `${(ms / 1000).toFixed(ms < 1000 ? 2 : 1)}s`; },
  ordinal: (n) => n + (["th", "st", "nd", "rd"][(n % 100 >> 3) ^ 1 && n % 10] || "th"),
  roman(n) { const m = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; },
  value: fmt, pad: (s, n) => str(s).padStart(n), template: b.format,
};
const sort = {
  quick: (xs, key) => b.sorted(xs, key), by: (xs, key, reverse = false) => b.sorted(xs, named({ key, reverse })), reverse: (xs) => b.sorted(xs).reverse(),
  natural: (xs) => toList(xs).slice().sort((a, c) => String(a).localeCompare(String(c), undefined, { numeric: true })),
  is_sorted: (xs) => { const a = toList(xs); for (let i = 1; i < a.length; i++) if (cmp(a[i - 1], a[i]) > 0) return false; return true; },
  bubble(xs) { const a = toList(xs).slice(); for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - i - 1; j++) if (cmp(a[j], a[j + 1]) > 0) [a[j], a[j + 1]] = [a[j + 1], a[j]]; return a; },
  merge(xs) { const a = toList(xs); if (a.length < 2) return a.slice(); const m = a.length >> 1, l = sort.merge(a.slice(0, m)), r = sort.merge(a.slice(m)), out = []; while (l.length && r.length) out.push(cmp(l[0], r[0]) <= 0 ? l.shift() : r.shift()); return out.concat(l, r); },
};
const UNITS = { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254, yd: 0.9144, g: 1, kg: 1000, mg: 0.001, lb: 453.59237, oz: 28.349523125, s: 1, min: 60, h: 3600, day: 86400, l: 1, ml: 0.001, gal: 3.785411784, b: 1, kb: 1024, mb: 1048576, gb: 1073741824 };
const units = {
  convert(v, from, to) {
    const t = (u) => u.toLowerCase();
    const temps = { c: 1, f: 1, k: 1 };
    if (temps[t(from)] && temps[t(to)]) { const c = t(from) === "c" ? v : t(from) === "f" ? ((v - 32) * 5) / 9 : v - 273.15; return t(to) === "c" ? c : t(to) === "f" ? (c * 9) / 5 + 32 : c + 273.15; }
    if (!(t(from) in UNITS) || !(t(to) in UNITS)) throw new Error(`Unknown unit ${from} or ${to}`);
    return (v * UNITS[t(from)]) / UNITS[t(to)];
  },
  list: () => [...Object.keys(UNITS), "c", "f", "k"],
};
const money = {
  format: (v, currency = "USD", locale = "en-US") => new Intl.NumberFormat(locale, { style: "currency", currency }).format(v),
  round: (v) => Math.round((v + Number.EPSILON) * 100) / 100, cents: (v) => Math.round(v * 100), from_cents: (c) => c / 100,
  split: (total, n) => { const c = Math.round(total * 100), base = Math.floor(c / n), rest = c - base * n; return Array.from({ length: n }, (_, i) => (base + (i < rest ? 1 : 0)) / 100); },
  compound: (p, rate, years, n = 12) => p * (1 + rate / n) ** (n * years), percent_of: (p, v) => (v * p) / 100,
};
const memStore = new Map();
const storage = {
  get(k, d = null) { if (typeof localStorage !== "undefined") { const v = localStorage.getItem("velo:" + k); return v === null ? d : parseJson(v); } if (R.node) { const f = storeFile(); return k in f ? f[k] : d; } return memStore.has(k) ? memStore.get(k) : d; },
  set(k, v) { if (typeof localStorage !== "undefined") localStorage.setItem("velo:" + k, JSON.stringify(v)); else if (R.node) { const f = storeFile(); f[k] = v; saveStore(f); } else memStore.set(k, v); return v; },
  remove(k) { if (typeof localStorage !== "undefined") localStorage.removeItem("velo:" + k); else if (R.node) { const f = storeFile(); delete f[k]; saveStore(f); } else memStore.delete(k); },
};
function storePath() { return R.node.path.join(R.node.os.homedir(), ".velo", "storage.json"); }
function storeFile() { try { return parseJson(R.node.fs.readFileSync(storePath(), "utf8")); } catch { return {}; } }
function saveStore(o) { R.node.fs.mkdirSync(R.node.path.dirname(storePath()), { recursive: true }); R.node.fs.writeFileSync(storePath(), JSON.stringify(o, null, 2)); }

// ---------- mem: see and control memory ----------
const MB = 1024 * 1024;
const v8mod = () => (typeof process !== "undefined" && process.getBuiltinModule ? process.getBuiltinModule("node:v8") : null);
const vmmod = () => (typeof process !== "undefined" && process.getBuiltinModule ? process.getBuiltinModule("node:vm") : null);
let gcFn = null;
const mem = {
  // memory in use right now, in megabytes
  usage() {
    if (typeof process !== "undefined" && process.memoryUsage) {
      const m = process.memoryUsage();
      return { heap_used: m.heapUsed / MB, heap_total: m.heapTotal / MB, rss: m.rss / MB, external: (m.external + (m.arrayBuffers || 0)) / MB };
    }
    const pm = typeof performance !== "undefined" && performance.memory;
    if (pm) return { heap_used: pm.usedJSHeapSize / MB, heap_total: pm.totalJSHeapSize / MB, rss: null, external: null };
    return { heap_used: null, heap_total: null, rss: null, external: null };
  },
  used: () => mem.usage().heap_used,
  // ask the engine to free unused memory now; returns true when it could
  collect() {
    if (typeof Bun !== "undefined" && Bun.gc) { Bun.gc(true); return true; }
    if (typeof globalThis.gc === "function") { globalThis.gc(); return true; }
    if (!gcFn) {
      const v8 = v8mod(), vm = vmmod();
      if (!v8 || !vm) return false;
      v8.setFlagsFromString("--expose-gc");
      gcFn = vm.runInNewContext("gc");
    }
    gcFn();
    return true;
  },
  // fixed-size blocks of numbers, stored side by side like C arrays
  floats: (n, fill = 0) => new Float64Array(n).fill(fill),
  ints: (n, fill = 0) => new Int32Array(n).fill(fill),
  bytes: (n, fill = 0) => new Uint8Array(n).fill(fill),
  // keep objects to use again instead of making new ones
  pool(make, reset = null) {
    const free = [];
    let made = 0;
    return {
      take() { if (free.length) return free.pop(); made++; return make(); },
      give(x) { if (reset) reset(x); free.push(x); return null; },
      get free() { return free.length; },
      get made() { return made; },
      clear() { free.length = 0; },
    };
  },
  // a reference that does not keep the object alive
  weak(obj) {
    const r = new WeakRef(obj);
    return { get: () => r.deref() ?? null, alive: () => r.deref() !== undefined };
  },
  // a map whose keys (objects) do not stay in memory because of the map
  weak_map: () => new WeakMap(),
  // run a function when an object is freed
  on_free(obj, f, info = null) { if (!mem._reg) mem._reg = new FinalizationRegistry((x) => x.f(x.info)); mem._reg.register(obj, { f, info }); return obj; },
  // how many bytes a value takes when saved as JSON (a rough size)
  size_of(v) { try { return new TextEncoder().encode(JSON.stringify(v)).length; } catch { return null; } },
};

export const STD = {
  math, text, string: text, lists, maps, sets, json, time, date, random, regex, fs, path, os, env, process: processMod,
  http, url, crypto: cryptoMod, base64, uuid, csv, color, vector, matrix, stats, test, log, term,
  ai, ml: ai, ui, g3d, dom, queue, stack, heap, graph, collections, bits, iter: iterMod, async: asyncMod, events, format: formatMod, sort, geometry, units, money, storage, mem, memory: mem, parallel,
};
export { Vec, Mat, Queue, Stack, Heap, Graph, typeOf };
