// @native functions made at random: the WebAssembly version and the JavaScript one have to give the same results, the same
// changed lists and the same errors.   node tests/native.mjs [seed] [programs]
import { compile } from "../src/compiler/index.js";
import { createRuntime } from "../src/runtime/runtime.js";
const v = createRuntime({});
const seed0 = +process.argv[2] || 1, N = +process.argv[3] || 400;
let st; const R = () => { st = (st + 0x6d2b79f5) | 0; let x = Math.imul(st ^ (st >>> 15), 1 | st); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const I = (n) => Math.floor(R() * n), P = (xs) => xs[I(xs.length)];
let env, depthLoop, id, fnDefs;
const names = (ty) => env.filter((x) => x.ty === ty).map((x) => x.n);
const ilit = () => P(["0", "1", "2", "3", "7", "-1", "-5", "100", "65537", "4294967296", "9007199254740991", "1000003"].concat(["1", "2", "3", "4", "5"]));
const flit = () => P(["0.0", "1.0", "0.5", "-2.5", "3.25", "1e300", "1e-300", "-0.0", "0.1", "2.0", "nan", "inf"].concat(["1.5", "0.25", "3.0", "0.7"]));
function ie(d) {
  const vs = names("int"); if (d <= 0) return vs.length && R() < .75 ? P(vs) : ilit();
  switch (I(17)) { case 0: case 1: case 2: return `(${ie(d - 1)} + ${ie(d - 1)})`; case 3: return `(${ie(d - 1)} - ${ie(d - 1)})`; case 4: return `(${ie(d - 1)} * ${ie(d - 1)})`; case 5: return `(${ie(d - 1)} // ${ie(d - 1)})`; case 6: return `(${ie(d - 1)} % ${ie(d - 1)})`;
    case 7: return `(${ie(d - 1)} ${P(["&", "|", "^", "<<", ">>", ">>>"])} ${ie(d - 1)})`; case 8: return `(${be(d - 1)} ? ${ie(d - 1)} : ${ie(d - 1)})`; case 9: return `${P(["min", "max", "Math.min", "math.max"])}(${ie(d - 1)}, ${ie(d - 1)})`; case 10: return `abs(${ie(d - 1)})`; case 11: return `len(${P(["xs", "ys", "ks", "m", "m[0]"])})`;
    case 12: return `ks[${ix()}]`; case 13: return `int(${fe(d - 1)})`; case 14: return `(-${ie(d - 1)})`; case 15: return P([`(~${ie(d - 1)})`, `(${ie(d - 1)} ** 2)`]); default: return depthLoop < 2 && fnDefs.some((f) => f.ret === "int") ? callOf("int", d) : ie(0); } }
function callOf(ret, d) { const f = P(fnDefs.filter((x) => x.ret === ret)); return `${f.n}(${f.ps.map((p) => p === "int" ? ie(d - 1) : p === "float" ? fe(d - 1) : p).join(", ")})`; }
const loopVars = () => env.filter((x) => x.loop).map((x) => x.n);
function ix() { const l = loopVars(); return l.length && R() < .85 ? P([P(l), P(l), `${P(l)} + 1`, `${P(l)} - 1`, `${P(l)} + 2`, `2 + ${P(l)}`, `${P(l)} + k`]) : P(["0", "1", "-1", "2", "3", "k"]); }
function fe(d) {
  const vs = names("float"); if (d <= 0) return vs.length && R() < .7 ? P(vs) : R() < .4 ? `${P(["xs", "ys"])}[${ix()}]` : flit();
  switch (I(18)) { case 0: case 1: case 2: return `(${fe(d - 1)} + ${fe(d - 1)})`; case 3: case 4: return `(${fe(d - 1)} - ${fe(d - 1)})`; case 5: case 6: return `(${fe(d - 1)} * ${fe(d - 1)})`; case 7: return `(${fe(d - 1)} / ${fe(d - 1)})`; case 8: return `(${fe(d - 1)} ${P(["%", "//", "**"])} ${fe(d - 1)})`;
    case 9: return `(${be(d - 1)} ? ${fe(d - 1)} : ${fe(d - 1)})`; case 10: return `${P(["min", "max", "Math.min", "Math.max", "math.min"])}(${fe(d - 1)}, ${fe(d - 1)})`; case 11: return `${P(["abs", "sqrt", "floor", "ceil", "Math.trunc", "round", "Math.round", "Math.sign", "math.sin", "Math.exp", "math.radians"])}(${fe(d - 1)})`;
    case 12: return `${P(["xs", "ys"])}[${ix()}]`; case 13: return `m[${ix()}][${ix()}]`; case 14: return `(${ie(d - 1)} ${P(["/", "+", "*", "-"])} ${fe(d - 1)})`; case 15: return `(-${fe(d - 1)})`; case 16: return `(${ie(d - 1)} / ${ie(d - 1)})`; default: return depthLoop < 2 && fnDefs.some((f) => f.ret === "float") ? callOf("float", d) : fe(0); } }
function be(d) { const op = P(["<", ">", "<=", ">=", "==", "!="]); if (d <= 0) return `${ie(0)} ${op} ${ie(0)}`;
  switch (I(7)) { case 0: return `(${be(d - 1)} and ${be(d - 1)})`; case 1: return `(${be(d - 1)} or ${be(d - 1)})`; case 2: return `not (${be(d - 1)})`; case 3: return `(${ie(d - 1)} ${op} ${fe(d - 1)})`; case 4: return `(${fe(d - 1)} ${op} ${fe(d - 1)})`; default: return `(${ie(d - 1)} ${op} ${ie(d - 1)})`; } }
// simple expressions, for the loops that use SIMD
function ve(d, i) { const a = () => `${P(["xs", "ys", "zs"])}[${P([i, i, i, i + " + 1", i + " - 1", "k + " + i, i + " + 16", i + " - 17", "2"])}]`;
  if (d <= 0) return R() < .6 ? a() : P([flit(), i, "q", ...names("vt")]);
  return P([() => `(${ve(d - 1, i)} ${P(["+", "-", "*", "/"])} ${ve(d - 1, i)})`, () => `(${ve(d - 1, i)} ${P(["+", "-", "*"])} ${ve(d - 1, i)})`, () => `${P(["abs", "sqrt", "floor", "ceil", "Math.trunc"])}(${ve(d - 1, i)})`, () => `(-${ve(d - 1, i)})`, () => `${P(["Math.min", "Math.max"])}(${ve(d - 1, i)}, ${ve(d - 1, i)})`, () => `(${ve(d - 1, i)} ${P(["<", ">=", "==", "!="])} ${ve(d - 1, i)} ? ${ve(d - 1, i)} : ${ve(d - 1, i)})`, () => `(${ve(d - 1, i)}) ** 2`, () => `(${i} * 2 + ${ve(d - 1, i)})`])(); }
function stmts(n, d, ind) { const mark = env.length, out = []; for (let j = 0; j < n; j++) out.push(stmt(d, ind)); env.length = mark; return out.join("\n"); }
function stmt(d, s) {
  const nm = "v" + id++;
  const q9 = I(d > 0 ? 15 : 9);
  switch (depthLoop >= 2 && q9 > 9 ? 9 : q9) {
    case 0: { const e = ie(2); env.push({ n: nm, ty: "int", w: 1 }); return `${s}var ${nm}${P(["", ": int"])} = ${e}`; }
    case 1: { const e = fe(2); env.push({ n: nm, ty: "float", w: 1 }); return `${s}var ${nm}${P(["", ": float"])} = ${P(["", "1.5 * "])}${e}`; }
    case 2: { const e = ie(1); env.push({ n: nm, ty: "int" }); return `${s}let ${nm} = ${e}`; }
    case 3: case 4: { const w = env.filter((x) => x.w); if (!w.length) return `${s}xs[0] = ${fe(1)}`; const x = P(w); return x.ty === "int" ? `${s}${x.n} ${P(["=", "+=", "-=", "*="])} ${ie(2)}` : `${s}${x.n} ${P(["=", "+=", "-=", "*=", "/="])} ${fe(2)}`; }
    case 5: case 6: return `${s}${P(["xs", "ys"])}[${ix()}] ${P(["=", "+=", "-=", "*="])} ${fe(2)}`;
    case 7: return P([() => `${s}ks[${ix()}] ${P(["=", "+="])} ${ie(2)}`, () => `${s}m[${ix()}][${ix()}] ${P(["=", "+="])} ${fe(2)}`])();
    case 8: return depthLoop && R() < .3 ? `${s}if ${be(1)} { ${P(["break", "continue"])} }` : R() < .1 ? `${s}if ${be(1)} { return ${ret()} }` : `${s}[xs[0], xs[1]] = [xs[1], xs[0]]`;
    case 9: return `${s}if ${be(2)} {\n${stmts(1 + I(2), d - 1, s + "  ")}\n${s}}${R() < .5 ? ` else {\n${stmts(1 + I(2), d - 1, s + "  ")}\n${s}}` : ""}`;
    case 10: case 11: { const i = "i" + id++, hi = P(["len(xs)", "len(ys)", "n", "5", "k"]), lo = P(["0", "0", "1", "k"]); const head = P([`for ${i} in ${lo}..${hi}`, `for ${i} in ${lo}..=${hi}`, `for ${i} in ${hi}..${lo} step -1`, `for ${i} in ${lo}..${hi} step 2`]); env.push({ n: i, ty: "int", loop: 1 }); depthLoop++; const b = stmts(1 + I(3), d - 1, s + "  "); depthLoop--; env.pop(); return `${s}${head} {\n${b}\n${s}}`; }
    case 12: { const i = "w" + id++; depthLoop++; const b = stmts(1 + I(2), d - 1, s + "  "); depthLoop--; return `${s}var ${i} = 0\n${s}while ${i} < ${P(["n", "7"])} {\n${s}  ${i} += 1\n${b}\n${s}}`; }
    case 13: { const i = "x" + id++; env.push({ n: i, ty: "float" }); depthLoop++; const b = stmts(1 + I(2), d - 1, s + "  "); depthLoop--; env.pop(); return `${s}for ${i} in ${P(["xs", "ys", "m[0]"])} {\n${b}\n${s}}`; }
    default: { // a loop that may use SIMD
      const i = "i" + id++, L = [], mark = env.length; env.push({ n: "q", ty: "vt" });
      const q = `${s}let q${id} = ${fe(1)}`; const qn = "q" + id++; const cnt = 1 + I(2);
      for (let j = 0; j < cnt; j++) { if (R() < .35) { const tn = "t" + id++; L.push(`${s}  let ${tn}: float = ${ve(1, i)}`); env.push({ n: tn, ty: "vt" }); } L.push(`${s}  ${P(["xs", "ys", "zs"])}[${P([i, i, i, i + " + 1", i + " + k", i + " - 1", i + " + 16"])}] ${P(["=", "=", "+=", "-=", "*="])} ${ve(2, i)}`); }
      env.length = mark;
      return `${q}\n${s}for ${i} in ${P(["0", "1", "17", "k"])}..${P(["len(xs)", "n", "len(zs) - 17", "len(zs) - k", "n - 1"])} {\n${L.join("\n").replace(/\bq\b/g, qn)}\n${s}}`; }
  } }
let curRet; const ret = () => curRet === "int" ? ie(1) : fe(1);
function program() {
  id = 0; fnDefs = []; let src = "use math\n";
  const PS = "xs: [float], ys: [float], zs: [float], ks: [int], m: [[float]], n: int, k: int, a: float";
  if (R() < .5) { env = [{ n: "p", ty: "int" }, { n: "b", ty: "float" }]; depthLoop = 0; curRet = P(["int", "float"]); src += `@native\nfn h(p: int, b: float, xs: [float], ys: [float], zs: [float], ks: [int], m: [[float]], k: int, n: int) -> ${curRet} {\n${stmts(1 + I(2), 1, "  ")}\n  return ${ret()}\n}\n`; fnDefs.push({ n: "h", ret: curRet, ps: ["int", "float", "xs", "ys", "zs", "ks", "m", "k", "n"] }); }
  env = [{ n: "n", ty: "int" }, { n: "k", ty: "int" }, { n: "a", ty: "float" }]; depthLoop = 0; curRet = P(["int", "float"]);
  src += `@native\nfn f(${PS}) -> ${curRet} {\n${stmts(2 + I(4), 3, "  ")}\n  return ${ret()}\n}\nglobalThis.__f = f\n`;
  return src;
}
const big = (n, s) => Array.from({ length: n }, (_, i) => Math.fround(Math.sin(i * s) * 8) + (i % 5 === 0 ? 0.1 : 0));
const inputs = (k) => { const n = [20, 48, 3, 64, 41][k % 5]; const t = k % 3 === 0; const mk = (a) => t ? Float64Array.from(a) : a; const xs = mk(big(n, 1.1)), ys = k % 4 === 1 ? xs : mk(big(n, 0.7)), zs = k % 7 === 3 ? ys : mk(big(n + 30, 0.3)); if (k % 5 === 2) { xs[1] = -0; ys[2] = NaN; } return [xs, ys, zs, Array.from({ length: n }, (_, i) => (i * 7) % 11 - 3), Array.from({ length: 21 }, (_, i) => big(23, i + 1)), [n, 20, 2, 33][k % 4], [1, 2, 0, 5][(k >> 1) % 4], [0.5, -3, 1e10][k % 3]]; };
const same = (a, b) => { if (typeof a === "number") return typeof b === "number" && (a === b || (a !== a && b !== b)); if (Array.isArray(a) || ArrayBuffer.isView(a)) return a.constructor === b.constructor && a.length === b.length && a.every((x, i) => same(x, b[i])); return a === b; };
const { NativeModule } = await import("../src/runtime/native.js");
let ran = 0, stopped = 0, jsOnly = 0, simd = 0, cmp = 0, errs = 0, refused = 0, bad = 0;
const os = NativeModule.prototype.stopped; NativeModule.prototype.stopped = function (...a) { stopped++; this.fns[a[0]].stops = 0; return os.apply(this, a); };
for (let c = 0; c < N; c++) {
  st = (seed0 * 100003 + c) | 0; const src = program();
  let res; try { res = compile(src, { file: "f.velo", typecheck: false }); } catch (e) { refused++; if (refused <= 3 && process.env.V) console.log(e.message, e.line, "\n" + src); if (/native: |undefined|not a function/.test(e.message)) { console.log("INTERNAL ERROR", e.stack, src); bad++; } continue; }
  simd += res.native.some((x) => x.simd) ? 1 : 0;
  const load = (code) => { code = code.replace(/^export /gm, ""); new Function(`return (() => {${code}})()`)(); return globalThis.__f; };
  let nat, js; try { nat = load(res.code); js = load(res.code.replace(/__v\.native\("[^"]*"/, '__v.native("AA=="')); } catch (e) { console.log("DOES NOT LOAD", e.message, src); bad++; continue; }
  for (let k = 0; k < 6; k++) {
    const A = inputs(k + c), B = structuredClone(A); for (const L of [A, B]) for (const q of [...L, ...L[4]]) if (Array.isArray(q)) Object.preventExtensions(q); let ra, rb, ea, eb; const s0 = stopped;
    try { ra = nat(...A); } catch (e) { ea = e; } try { rb = js(...B); } catch (e) { eb = e; }
    cmp++; if (stopped === s0) ran++; if (ea) errs++;
    if ((ea && ea.message) !== (eb && eb.message) || !same(ra, rb) || !same(A, B)) { bad++; if (bad < 4) { console.log("DIFFERENT: program", c, "input", k, ra, rb, ea?.message, eb?.message); for (let q = 0; q < 5; q++) if (!same(A[q], B[q])) { const z = [...A[q]].findIndex((x, i) => !same(x, B[q][i])); console.log("list", q, "item", z, A[q][z], B[q][z]); } console.log(src); } break; }
  }
}
// In a browser the first calls run in JavaScript. The @native functions that they call have to stay there too: one trip to
// WebAssembly for each of those calls would copy the whole list every time (reading a page of text never ended)
{
  const res = compile("@native\nfn one(a: [float], i: int) -> float { return a[i] * 2 }\n@native\nfn all(a: [float]) -> float {\n  var s = 0.0\n  for i in 0..len(a) { s += one(a, i) }\n  return s\n}\n@native\nfn heavy(a: [float]) -> float {\n  var s = 0.0\n  for k in 0..3000 { for i in 0..len(a) { s += a[i] / (k + 1) } }\n  return s\n}\nglobalThis.nested = [all, heavy]\n");
  const P = NativeModule.prototype, load0 = P.load, measure0 = P.measure; let trips = 0;
  P.load = function () { load0.call(this); this.best = false; };
  P.measure = function (...a) { trips++; return measure0.apply(this, a); };
  new Function(`return (() => {${res.code.replace(/^export /gm, "")}})()`)();
  const [all, heavy] = globalThis.nested, xs = new Float64Array(20000).fill(1.5);
  const first = all(xs), early = trips;
  heavy(xs); heavy(xs); heavy(xs);
  const ok = first === 60000 && early === 0 && trips > 0;
  P.load = load0; P.measure = measure0;
  if (!ok) { bad++; console.log("FAIL nested @native functions in a browser", first, early, trips); } else console.log("ok   nested @native functions in a browser, and heavy ones go to WebAssembly sooner");
}
// enough of them have to run to the end in WebAssembly and use SIMD, or this would test nothing
if (ran < cmp * 0.3 || simd < N * 0.1 || refused) { console.log(`only ${ran} of ${cmp} calls in WebAssembly, ${simd} programs with SIMD, ${refused} refused`); bad++; }
console.log(`${bad ? "FAIL" : "ok  "} ${N} random @native programs, ${cmp} calls (${ran} in WebAssembly to the end), ${bad} different`);
process.exit(bad ? 1 : 0);
