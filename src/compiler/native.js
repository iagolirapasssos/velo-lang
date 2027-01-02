// @native fn: functions on numbers compiled to WebAssembly.
//
// The JavaScript version of the function is always made too, and it is the one that says what the function means. The
// WebAssembly version works on a copy of the lists, and stops (`unreachable`) as soon as something happens that it does
// not do exactly like JavaScript: an index outside the list, a whole number past 2^53, a division of whole numbers by
// zero, a throw. The runtime then drops the copy and runs the JavaScript version from the start, which gives the same
// result or the same error, with its line, as without @native (see src/runtime/native.js).
//
// int is an i64, always within +-(2^53 - 1); float is an f64; bool is an i32; a list is an address and a length. Items
// are stored as f64. Simple loops over floats use SIMD, two numbers at a time, when the lists they touch do not overlap.
import { VeloError } from "./lexer.js";
import { t } from "./i18n.js";

const MAX = 2 ** 53 - 1, SMALL = 2 ** 31;
const I64 = 0x7e, F64 = 0x7c, I32 = 0x7f, V128 = 0x7b;
const wasmType = { int: I64, float: F64, bool: I32 };

// ---------- bytes ----------
const leb = (n) => { const o = []; do { let b = n & 127; n >>>= 7; if (n) b |= 128; o.push(b); } while (n); return o; };
const sleb = (v) => { let n = BigInt(v); const o = []; for (;;) { const b = Number(n & 127n); n >>= 7n; if ((n === 0n && !(b & 64)) || (n === -1n && b & 64)) { o.push(b); return o; } o.push(b | 128); } };
const f64 = (x) => [0x44, ...new Uint8Array(new Float64Array([x]).buffer)];
const i64 = (x) => [0x42, ...sleb(x)];
const i32 = (x) => [0x41, ...sleb(x)];
const str = (s) => [...leb(s.length), ...[...s].map((c) => c.charCodeAt(0))];
const section = (id, items) => { const b = [...leb(items.length)]; for (const it of items) for (const x of it) b.push(x); return [id, ...leb(b.length), ...b]; };

// functions that WebAssembly does not have: the same JavaScript ones, called from inside
const MATH1 = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "asinh", "acosh", "atanh", "exp", "expm1", "log", "log1p", "log2", "log10", "cbrt", "round", "sign"];
const VELO_MATH1 = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "exp", "log", "log2", "log10", "cbrt", "round", "sign", "radians", "degrees"];
const OWN = { sqrt: 0x9f, abs: 0x99, floor: 0x9c, ceil: 0x9b, trunc: 0x9d };
const OWNV = { sqrt: [0xef, 1], abs: [0xec, 1], floor: [0x75], ceil: [0x74], trunc: [0x7a] };

export const isNum = (x) => x === "int" || x === "float";
// every part of a tree that can have other parts inside
const PARTS = ["a", "b", "c", "e", "rhs", "arr", "i", "x", "n", "args", "body"];
export const walk = (n, f) => {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) walk(n[i], f); return; }
  if (n.k) { f(n); if (n.k === "var" || n.k === "num") return; }
  for (let i = 0; i < PARTS.length; i++) { const x = n[PARTS[i]]; if (x !== null && typeof x === "object") walk(x, f); }
};

export class Native {
  constructor(program, decls, opts) {
    this.file = opts.file;
    this.libPath = opts.libPath;
    this.program = program;
    this.top = new Map(); // names of the file: what a native function may use of them
    for (const s of program.body) {
      if (s.type === "VarDecl" && s.target.type === "Name") this.top.set(s.target.name, s);
      else if (s.type === "Use") { const std = s.lang === "std"; for (const n of opts.useNames(s)) this.top.set(n, std && s.names ? { std: s.source, name: (s.names.find((x) => x.as === n) || {}).name } : std ? { std: s.source } : s); }
      else if (s.name) this.top.set(s.name, s);
    }
    this.fns = new Map();
    this.imports = [];
    decls.forEach((d, i) => this.fns.set(d.name, { decl: d, i, name: d.name, reorder: opts.reorder(d) }));
  }
  err(node, key, ...args) { throw new VeloError(t(key, ...args), node?.line ?? 0, node?.col ?? 0, this.file); }

  // ---------- 1. the tree of the function, with each name tied to its variable ----------
  annOf(ann, node, name) {
    const base = (a) => a && a.kind === "name" && !a.optional ? { int: "int", float: "float", num: "float", bool: "bool" }[a.name] : null;
    const b = base(ann);
    if (b) return b;
    if (ann && ann.kind === "list" && !ann.optional) {
      const e = base(ann.of);
      if (isNum(e)) return { arr: e };
      if (ann.of && ann.of.kind === "list" && !ann.of.optional && isNum(base(ann.of.of))) return { mat: base(ann.of.of) };
    }
    return this.err(node, "nativeType", name);
  }
  signature(f) {
    const d = f.decl;
    if (d.isAsync || d.gen) this.err(d, "nativeKind");
    f.params = d.params.map((p) => {
      if (p.rest || p.take) this.err(p, "nativeType", p.name);
      return { name: p.name, ty: this.annOf(p.ann, p, p.name), param: true, assigned: false };
    });
    f.ret = d.ret && !["void", "nil"].includes(d.ret.name) ? this.annOf(d.ret, d, "->") : null;
    if (f.ret && f.ret.mat) this.err(d, "nativeType", "->");
  }
  build(f) {
    this.f = f;
    f.vars = [...f.params];
    this.scope = { up: null, m: new Map(f.params.map((p) => [p.name, p])) };
    f.body = this.block(f.decl.body);
    if (f.ret === null) walk(f.body, (n) => { if (n.k === "ret" && n.e) this.err(n.at, "nativeRet", f.name); });
  }
  look(name) { for (let s = this.scope; s; s = s.up) { if (s.m.has(name)) return s.m.get(name); if (s.later && s.later.has(name)) this.err(s.later.get(name), "nativeName", name); } return null; }
  variable(name, extra) { const v = { name, ty: null, assigned: false, ...extra }; this.scope.m.set(name, v); this.f.vars.push(v); return v; }
  block(b, before) {
    this.scope = { up: this.scope, m: new Map() };
    const out = before ? before() : [];
    if (before) this.scope = { up: this.scope, m: new Map() }; // the loop variable has a scope of its own, as in JavaScript
    this.scope.later = new Map(b.body.filter((s) => s.type === "VarDecl" && s.target.type === "Name").map((s) => [s.target.name, s]));
    for (const s of b.body) {
      // a name used before its line, or declared further down and also outside, would mean something else here
      if (s.type === "VarDecl" && s.target.type === "Name" && this.scope.m.has(s.target.name)) this.err(s, "redeclared", s.target.name);
      out.push(this.statement(s));
    }
    this.scope = before ? this.scope.up.up : this.scope.up;
    return out;
  }
  statement(s) {
    const at = s;
    switch (s.type) {
      case "VarDecl": {
        if (s.target.type !== "Name" || !s.value) this.err(s, "nativeStmt");
        const e = this.expr(s.value);
        this.scope.later.delete(s.target.name);
        const v = this.variable(s.target.name, { let: s.kind === "let", ann: s.ann ? this.annOf(s.ann, s, s.target.name) : null });
        return { k: "decl", v, e, at };
      }
      case "Assign": {
        const op = s.op === "=" ? null : s.op.slice(0, -1);
        if (op && !["+", "-", "*", "/", "//", "%", "**", "&", "|", "^", "<<", ">>", ">>>"].includes(op)) this.err(s, "nativeStmt");
        if (s.target.type === "Name") {
          const v = this.look(s.target.name);
          if (!v) this.err(s, "nativeName", s.target.name);
          if (v.let) this.err(s.target, "assignToLet", v.name);
          v.assigned = true;
          const e = this.expr(s.value);
          return { k: "set", v, e: op ? this.bin(op, { k: "var", v, at }, e, at) : e, op, rhs: e, at };
        }
        if (s.target.type === "Index" && !s.target.optional) {
          const arr = this.expr(s.target.obj), i = this.expr(s.target.index);
          return { k: "store", arr, i, op, e: this.expr(s.value), at };
        }
        if (s.target.type === "List" && !op && s.value.type === "List" && s.value.items.length === s.target.items.length) {
          // [a, b] = [b, a]: the values are all worked out first
          const tmp = s.value.items.map((x) => ({ k: "decl", v: this.variable("$" + this.f.vars.length, { let: true }), e: this.expr(x), at }));
          return { k: "group", body: [...tmp, ...s.target.items.map((x, j) => {
            const e = { k: "var", v: tmp[j].v, at };
            if (x.type === "Name") { const v = this.look(x.name); if (!v) this.err(x, "nativeName", x.name); if (v.let) this.err(x, "assignToLet", v.name); v.assigned = true; return { k: "set", v, e, op: null, rhs: e, at }; }
            if (x.type === "Index" && !x.optional) return { k: "store", arr: this.expr(x.obj), i: this.expr(x.index), op: null, e, at };
            return this.err(x, "nativeStmt");
          })], at };
        }
        return this.err(s, "nativeStmt");
      }
      case "If": return { k: "if", c: this.expr(s.test), a: this.block(s.cons), b: s.alt ? (s.alt.type === "If" ? [this.statement(s.alt)] : this.block(s.alt)) : null, at };
      case "While": return { k: "while", c: this.expr(s.test), body: this.block(s.body), at };
      case "For": {
        if (s.apart) this.err(s, "nativeStmt");
        if (s.iter.type === "Range") {
          if (s.names.length !== 1) this.err(s, "nativeStmt");
          let step = 1;
          if (s.step) {
            const neg = s.step.type === "Unary" && s.step.op === "-", n = neg ? s.step.arg : s.step;
            if (n.type !== "Num" || n.value === 0 || (Number.isInteger(n.value) && n.value > 1e6)) this.err(s.step, "nativeStep");
            step = neg ? -n.value : n.value;
          }
          const a = this.expr(s.iter.start), b = this.expr(s.iter.end);
          let v;
          const body = this.block(s.body, () => { v = this.variable(s.names[0], { loop: true }); return []; });
          return { k: "for", v, a, b, inc: s.iter.inclusive, step, body, at };
        }
        if (s.step || s.names.length > 2) this.err(s, "nativeStmt");
        const arr = this.expr(s.iter);
        let v, ix;
        const body = this.block(s.body, () => { ix = s.names.length === 2 ? this.variable(s.names[0], { loop: true }) : null; v = this.variable(s.names[s.names.length - 1], { loop: true }); return []; });
        return { k: "each", v, ix, arr, body, at };
      }
      case "Return": this.f.returns = true; return { k: "ret", e: s.arg ? this.expr(s.arg) : null, at };
      case "Break": return { k: "brk", at };
      case "Continue": return { k: "cont", at };
      case "Throw": return { k: "bail", at }; // the JavaScript version makes the error
      case "ExprStmt": {
        const e = this.expr(s.expr, true);
        return { k: "expr", e, at };
      }
    }
    return this.err(s, "nativeStmt");
  }
  bin(op, a, b, at) { return { k: "bin", op, a, b, at }; }
  expr(e, alone = false) {
    const at = e;
    switch (e.type) {
      case "Num":
        if (!e.float && Number.isInteger(e.value) && !Number.isSafeInteger(e.value)) this.err(e, "bigInt", e.raw ?? String(e.value));
        return { k: "num", x: e.value, float: !!e.float || !Number.isInteger(e.value), at };
      case "Bool": return { k: "bool", x: e.value, at };
      case "Paren": return this.expr(e.expr);
      case "Name": {
        const v = this.look(e.name);
        if (v) return { k: "var", v, at };
        const d = this.top.get(e.name);
        if (!d) { const c = { pi: Math.PI, inf: Infinity, nan: NaN }[e.name]; if (c !== undefined) return { k: "num", x: c, float: true, at }; }
        if (d && d.type === "VarDecl" && d.kind === "let" && d.value) {
          // let N = 100 at the top of the file: a number that never changes
          const neg = d.value.type === "Unary" && d.value.op === "-", n = neg ? d.value.arg : d.value;
          if (n.type === "Bool" && !neg) return { k: "bool", x: n.value, at };
          if (n.type === "Num") return { k: "num", x: neg ? -n.value : n.value, float: !!n.float || !Number.isInteger(n.value) || (neg && n.value === 0), at };
        }
        return this.err(e, "nativeName", e.name);
      }
      case "Unary": {
        const a = this.expr(e.arg);
        if (e.op === "-") return a.k === "num" && a.x !== 0 ? { ...a, x: -a.x } : { k: "neg", a, at };
        if (e.op === "not") return { k: "not", a, at };
        if (e.op === "~") return { k: "bnot", a, at };
        break;
      }
      case "Binary": {
        const a = this.expr(e.left), b = this.expr(e.right);
        if (["and", "&&"].includes(e.op)) return { k: "and", a, b, at };
        if (["or", "||"].includes(e.op)) return { k: "or", a, b, at };
        if (["==", "!=", "<", ">", "<=", ">="].includes(e.op)) return { k: "cmp", op: e.op, a, b, at };
        if (["+", "-", "*", "/", "//", "%", "**", "&", "|", "^", "<<", ">>", ">>>"].includes(e.op)) return this.bin(e.op, a, b, at);
        break;
      }
      case "Cond": return { k: "cond", c: this.expr(e.test), a: this.expr(e.cons), b: this.expr(e.alt), at };
      case "IfExpr":
        if (e.cons.body.length === 1 && e.alt.body.length === 1 && e.cons.body[0].type === "ExprStmt" && e.alt.body[0].type === "ExprStmt") return { k: "cond", c: this.expr(e.test), a: this.expr(e.cons.body[0].expr), b: this.expr(e.alt.body[0].expr), at };
        break;
      case "Index": if (!e.optional) return { k: "idx", arr: this.expr(e.obj), i: this.expr(e.index), at }; break;
      case "Member": {
        if (e.optional) break;
        if (e.obj.type === "Name" && !this.look(e.obj.name)) {
          const d = this.top.get(e.obj.name);
          const c = !d && e.obj.name === "Math" ? { PI: Math.PI, E: Math.E, LN2: Math.LN2, LN10: Math.LN10, LOG2E: Math.LOG2E, LOG10E: Math.LOG10E, SQRT2: Math.SQRT2, SQRT1_2: Math.SQRT1_2 }[e.prop]
            : d && d.std === "math" && !d.name ? { pi: Math.PI, e: Math.E, tau: Math.PI * 2, inf: Infinity, nan: NaN, phi: (1 + Math.sqrt(5)) / 2 }[e.prop] : undefined;
          if (c !== undefined) return { k: "num", x: c, float: true, at };
        }
        if (e.prop === "length") return { k: "len", arr: this.expr(e.obj), at };
        break;
      }
      case "Call": return this.call(e, alone);
      case "New": if (e.callee.type === "Name") return this.call({ ...e, type: "Call" }, alone); break;
      case "Comprehension": {
        // [expr for i in a..b]: a list of numbers that lives in the function
        if (e.names.length !== 1 || e.iter.type !== "Range" || e.cond) break;
        const a = this.expr(e.iter.start), b = this.expr(e.iter.end);
        this.scope = { up: this.scope, m: new Map() };
        const v = this.variable(e.names[0], { loop: true }), x = this.expr(e.expr);
        this.scope = this.scope.up;
        this.f.alloc = true;
        return { k: "make", a, b, inc: e.iter.inclusive, v, x, list: true, at };
      }
    }
    return this.err(e, "nativeExpr");
  }
  call(e, alone) {
    const at = e, c = e.callee;
    if (e.optional || e.args.some((a) => a.type === "NamedArg" || a.type === "Spread")) this.err(e, "nativeCall");
    const args = e.args.map((a) => this.expr(a)), n = args.length;
    let name = null, from = null;
    if (c.type === "Name" && !this.look(c.name)) {
      const f = this.fns.get(c.name);
      if (f) {
        if (n !== f.decl.params.length) this.err(e, "nativeCall");
        this.f.calls = (this.f.calls || new Set()).add(f);
        if (f.ret && typeof f.ret === "object") this.f.alloc = true; // the list it gives lives until this function ends
        return { k: "call", fn: f, args, alone, at };
      }
      const d = this.top.get(c.name);
      if (d && d.std === "math" && d.name) { name = d.name; from = "math"; }
      else if (d && d.std === "random" && d.name === "float") { name = "rand"; from = "b"; }
      else if (!d) { name = c.name; from = "b"; }
    } else if (c.type === "Member" && !c.optional && c.obj.type === "Name" && !this.look(c.obj.name)) {
      const d = this.top.get(c.obj.name);
      if (!d && c.obj.name === "Math") { name = c.prop; from = "Math"; }
      else if (d && !d.name && d.std === "math") { name = c.prop; from = "math"; }
      else if (d && !d.name && d.std === "random" && c.prop === "float") { name = "rand"; from = "b"; }
    }
    if (name === null) this.err(e, "nativeCall");
    if (from === "b") {
      if (name === "len" && n === 1) return { k: "len", arr: args[0], at };
      if (name === "rand" && n === 0) { this.f.rand = true; return { k: "js", id: this.import("rand", 0), args, at }; }
      if (name === "int" && n === 1) return { k: "toint", a: args[0], at };
      if ((name === "float" || name === "num") && n === 1) return { k: "tofloat", a: args[0], at };
      if (name === "Float64Array" && n === 1) { this.f.alloc = true; return { k: "make", n: args[0], at }; }
      if ((name === "min" || name === "max") && n >= 2) return args.reduce((a, b) => ({ k: "pick", op: name, a, b, at }));
      if (name === "clamp" && n === 3) return { k: "mm", op: "min", a: args[2], b: { k: "mm", op: "max", a: args[1], b: args[0], at }, at };
      if (["sqrt", "abs", "floor", "ceil"].includes(name) && n === 1) return { k: "un", op: name, a: args[0], at };
      if ((name === "round" || name === "sign") && n === 1) return { k: "js", id: this.import(name === "round" ? "b.round" : "Math.sign", 1), args, at };
    } else {
      if ((name === "min" || name === "max") && n >= 2) return args.reduce((a, b) => ({ k: from === "Math" ? "mm" : "pick", op: name, a, b, at }));
      if (OWN[name] && n === 1) return { k: "un", op: name, a: args[0], at };
      if (name === "pow" && n === 2) return this.bin("**", args[0], args[1], at);
      if (name === "atan2" && n === 2) return { k: "js", id: this.import("Math.atan2", 2), args, at };
      if (name === "hypot" && n === 2) return { k: "js", id: this.import("Math.hypot", 2), args, at };
      if (from === "Math" && MATH1.includes(name) && n === 1) return { k: "js", id: this.import("Math." + name, 1), args, at };
      if (from === "math" && VELO_MATH1.includes(name) && n === 1) return { k: "js", id: this.import(["round", "radians", "degrees"].includes(name) ? "math." + name : "Math." + name, 1), args, at };
    }
    return this.err(e, "nativeCall");
  }
  import(name, arity) { let i = this.imports.findIndex((x) => x.name === name); if (i < 0) { i = this.imports.length; this.imports.push({ name, arity }); } return i; }

  // ---------- 2. types: the ones written, and for the other variables the ones of their values ----------
  types(f) {
    for (const v of f.vars) if (!v.param) v.ty = v.ann || null;
    let changed = true;
    const join = (v, ty, at) => {
      if (!ty || v.ann || v.param) return;
      if (v.ty === null) { v.ty = ty; changed = true; return; }
      if (JSON.stringify(v.ty) === JSON.stringify(ty)) return;
      if (isNum(v.ty) && isNum(ty)) { if (v.ty !== "float") { v.ty = "float"; changed = true; } return; }
      this.err(at, "nativeMix", v.name);
    };
    // only these say something about the type of a variable
    const tell = [];
    walk(f.body, (n) => { if (n.k === "decl" || n.k === "set" || n.k === "for" || n.k === "each" || (n.k === "make" && n.v)) tell.push(n); });
    const visit = () => tell.forEach((n) => {
      if (n.k === "decl" || n.k === "set") join(n.v, this.ty(n.e), n.at);
      else if (n.k === "for") { const ty = this.ty(n.a); join(n.v, ty === "int" && !Number.isInteger(n.step) ? "float" : ty, n.at); }
      else if (n.k === "make" && n.v) join(n.v, this.ty(n.a), n.at);
      else if (n.k === "each") { if (n.ix) join(n.ix, "int", n.at); const a = this.ty(n.arr); if (a) join(n.v, a.arr ? a.arr : a.mat ? { arr: a.mat } : this.err(n.at, "nativeList"), n.at); }
    });
    for (let round = 0; changed && round < 50; round++) { changed = false; visit(); }
    for (const v of f.vars) {
      if (!v.ty) this.err(f.decl, "nativeMix", v.name);
      if (typeof v.ty === "object" && v.assigned) this.err(f.decl, "nativeAlias", v.name);
    }
  }
  ty(n) {
    switch (n.k) {
      case "num": return n.float ? "float" : "int";
      case "bool": case "not": case "cmp": return "bool";
      case "var": return n.v.ty;
      case "and": case "or": { const a = this.ty(n.a), b = this.ty(n.b); return a && b ? (a === b ? a : isNum(a) && isNum(b) ? "float" : "bool") : a || b; }
      case "neg": { const a = this.ty(n.a); return a === "bool" ? "int" : a; }
      case "bnot": return "int";
      case "bin": {
        if (n.op === "/") return "float";
        if (["&", "|", "^", "<<", ">>", ">>>"].includes(n.op)) return "int";
        const a = this.ty(n.a), b = this.ty(n.b);
        if (!a || !b) return null; // not known in this round
        if (n.op === "**") return a === "int" && n.b.k === "num" && n.b.x === 2 && !n.b.float ? "int" : "float";
        return a === "float" || b === "float" ? "float" : "int";
      }
      case "cond": { const a = this.ty(n.a), b = this.ty(n.b); return a && b ? (JSON.stringify(a) === JSON.stringify(b) ? a : isNum(a) && isNum(b) ? "float" : this.err(n.at, "nativeMix", "? :")) : a || b; }
      case "idx": { const a = this.ty(n.arr); return !a ? null : a.arr ? a.arr : a.mat ? { arr: a.mat } : this.err(n.at, "nativeList"); }
      case "len": case "toint": return "int";
      case "tofloat": case "js": return "float";
      case "un": { const a = this.ty(n.a); return n.op === "sqrt" ? "float" : a === "bool" ? "int" : a; }
      case "pick": case "mm": { const a = this.ty(n.a), b = this.ty(n.b); return !a || !b ? null : a === "float" || b === "float" ? "float" : "int"; }
      case "call": return n.fn.ret || (n.alone ? "nothing" : this.err(n.at, "nativeCall"));
      case "make": { if (!n.list) return { arr: "float" }; const x = this.ty(n.x); return x ? (isNum(x) ? { arr: x, list: true } : this.err(n.at, "nativeList")) : null; }
    }
    return null;
  }

  // ---------- 3. code ----------
  gen(f) {
    this.f = f;
    this.code = []; this.locals = []; this.depth = 0; this.loops = []; this.rows = null;
    let at = 0;
    const slots = (ty) => (typeof ty === "string" ? [wasmType[ty]] : ty.mat ? [I32, I64, I64] : [I32, I64]);
    f.wparams = f.params.flatMap((p) => slots(p.ty));
    for (const p of f.params) { p.l = at; at += slots(p.ty).length; }
    this.base = at;
    for (const v of f.vars) if (!v.param) { const s = slots(v.ty); v.l = this.base + this.locals.length; this.locals.push(...s); }
    // a whole number used as a limit or in an index stays below 2^31, so most sums with it need no check
    const small = new Set();
    walk(f.body, (n) => { const mark = (x) => walk(x, (m) => { if (m.k === "var" && m.v.param && !m.v.assigned && m.v.ty === "int") small.add(m.v); }); if (n.k === "for") { mark(n.a); mark(n.b); } if (n.k === "idx" || n.k === "store") mark(n.i); });
    for (const v of f.vars) { v.rng = [-MAX, MAX]; v.sets = null; }
    for (const p of small) { p.rng = [-SMALL, SMALL - 1]; this.op(0x20, ...leb(p.l), ...i64(SMALL), 0x7c, ...i64(2 * SMALL - 1), 0x56); this.bailIf(); }
    // k += 1: adding up to 16 at a time from below 2^52 would take days to pass 2^53, so a variable that only does that, and
    // otherwise gets small values, needs no check
    const sets = new Map();
    walk(f.body, (n) => { if (n.k === "decl" || n.k === "set") { if (!sets.has(n.v)) sets.set(n.v, []); sets.get(n.v).push(n); } });
    const little = (e) => (e.k === "num" && Math.abs(e.x) < 2 ** 40) || e.k === "len" || (e.k === "var" && (small.has(e.v) || e.v.loop && !e.v.assigned && e.v.ty === "int" && e.v.ranged)) || (e.k === "bin" && ["&", "|", "^", "<<", ">>", ">>>"].includes(e.op));
    for (const [v, list] of sets) v.counter = v.ty === "int" && !v.param && !v.loop && v.assigned && list.every((n) => (n.k === "set" && n.op && ["+", "-"].includes(n.op) && n.rhs.k === "num" && !n.rhs.float && Math.abs(n.rhs.x) <= 16) || (!n.op && little(n.e)));
    if (f.alloc) { f.mark = this.local(I32); this.op(0x23, 0, 0x21, ...leb(f.mark)); }
    this.block_(f.body);
    if (f.ret) this.op(0x00); else this.leave();
    this.op(0x0b);
    // locals of the same type in a row are written once
    const runs = [];
    for (const l of this.locals) { const r = runs[runs.length - 1]; if (r && r[1] === l) r[0]++; else runs.push([1, l]); }
    const body = [...leb(runs.length), ...runs.flatMap(([n, l]) => [...leb(n), l]), ...this.code];
    return [...leb(body.length), ...body];
  }
  op(...b) { for (const x of b) this.code.push(x); }
  local(ty) { this.locals.push(ty); return this.base + this.locals.length - 1; }
  get(l) { this.op(0x20, ...leb(l)); }
  set(l) { this.op(0x21, ...leb(l)); }
  tee(l) { this.op(0x22, ...leb(l)); }
  open(kind, type = 0x40) { this.op(kind, type); return ++this.depth; }
  close() { this.op(0x0b); this.depth--; }
  br(label, cond = false) { this.op(cond ? 0x0d : 0x0c, ...leb(this.depth - label)); }
  bailIf() { this.op(0x04, 0x40, 0x00, 0x0b); }
  leave() { if (this.f.alloc) { this.get(this.f.mark); this.op(0x24, 0); } }

  // a whole number on the stack that may have passed 2^53 - 1; slack: how far a step on the way may be from it
  exact(lo, hi, slack = 0) {
    if (lo >= -MAX && hi <= MAX) return [lo, hi];
    const l = this.local(I64), m = MAX - slack;
    this.tee(l); this.op(...i64(m), 0x7c, ...i64(2 * m), 0x56); this.bailIf(); this.get(l);
    return [Math.max(lo, -MAX), Math.min(hi, MAX)];
  }
  // the value as an i64; gives the smallest and largest values it can have
  int(n) {
    const ty = this.ty(n);
    if (ty === "bool") { this.bool(n); this.op(0xad); return [0, 1]; }
    if (ty === "float") {
      // a float where a whole number is needed: it must be one
      this.float(n);
      const x = this.local(F64), l = this.local(I64);
      this.tee(x); this.op(0xfc, 0x06); this.tee(l); this.op(0xb9); this.get(x); this.op(0x62); this.bailIf();
      this.get(l);
      return this.exact(-Infinity, Infinity);
    }
    if (ty !== "int") this.err(n.at, "nativeList");
    switch (n.k) {
      case "num": this.op(...i64(n.x)); return [n.x, n.x];
      case "var": this.get(n.v.l); return n.v.rng;
      case "neg": { this.op(...i64(0)); const r = this.int(n.a); this.op(0x7d); return [0 - r[1], 0 - r[0]]; }
      case "bin": return this.intBin(n);
      case "bnot": { this.int(n.a); this.op(0xa7, ...i32(-1), 0x73, 0xac); return [-SMALL, SMALL - 1]; }
      case "cond": { this.cond(n.c); this.open(0x04, I64); const a = this.int(n.a); this.op(0x05); const b = this.int(n.b); this.close(); return [Math.min(a[0], b[0]), Math.max(a[1], b[1])]; }
      case "and": case "or": return this.choose(n, "int");
      case "idx": this.address(n.arr, n.i); this.op(0x2b, 3, 0, 0xb0); return [-MAX, MAX];
      case "len": this.list(n.arr, n.at); { const d = this.local(I64); this.set(d); this.op(0x1a); this.get(d); } return [0, 2 ** 28];
      case "toint": {
        if (this.ty(n.a) !== "float") return this.int(n.a);
        this.float(n.a); this.op(0x9d);
        const x = this.local(F64); this.tee(x); this.op(0x99, ...f64(MAX), 0x65, 0x45); this.bailIf(); this.get(x); this.op(0xb0); return [-MAX, MAX];
      }
      case "un": {
        const r = this.int(n.a);
        if (n.op !== "abs") return r;
        const l = this.local(I64); this.set(l); this.op(...i64(0)); this.get(l); this.op(0x7d); this.get(l); this.get(l); this.op(...i64(0), 0x53, 0x1b);
        return [0, Math.max(Math.abs(r[0]), Math.abs(r[1]))];
      }
      case "pick": case "mm": {
        const a = this.local(I64), b = this.local(I64), ra = this.int(n.a); this.set(a); const rb = this.int(n.b); this.set(b);
        this.get(a); this.get(b); this.get(a); this.get(b); this.op(n.op === "min" ? 0x57 : 0x59, 0x1b);
        const m = Math[n.op]; return [m(ra[0], rb[0]), m(ra[1], rb[1])];
      }
      case "call": this.callFn(n); return [-MAX, MAX];
    }
    return this.err(n.at, "nativeExpr");
  }
  // a plain value with a known, not very large size: a number, a loop variable, a length
  plain(n) {
    if (n.k === "num") return !n.float && Math.abs(n.x) <= 2 ** 40 ? [n.x, n.x] : null;
    if (n.k === "var" && n.v.ty === "int") return n.v.rng && Math.max(-n.v.rng[0], n.v.rng[1]) <= 2 ** 40 ? n.v.rng : null;
    return n.k === "len" && n.arr.k === "var" ? [0, 2 ** 28] : null;
  }
  // + - * of whole numbers, with one check at the end for the whole chain: i * n + j. When the result is inside the limits,
  // less the size of the plain values added on the way, so was every step. Gives [smallest, largest, that size]
  raw(n) {
    if (n.k === "bin" && this.ty(n) === "int") {
      const { op, a, b } = n;
      if (op === "+" || op === "-") {
        const pa = this.plain(a), pb = this.plain(b);
        let x, y, slack = 0;
        if (pb) { x = this.raw(a); this.int(b); y = pb; slack = (x[2] || 0) + Math.max(Math.abs(pb[0]), Math.abs(pb[1])); }
        else if (pa) { this.int(a); x = pa; y = this.raw(b); slack = (y[2] || 0) + Math.max(Math.abs(pa[0]), Math.abs(pa[1])); }
        else { x = this.int(a); y = this.int(b); }
        this.op(op === "+" ? 0x7c : 0x7d);
        return op === "+" ? [x[0] + y[0], x[1] + y[1], slack] : [x[0] - y[1], x[1] - y[0], slack];
      }
      if (op === "*") {
        const la = this.local(I64), lb = this.local(I64), x = this.int(a); this.tee(la); const y = this.int(b); this.tee(lb);
        const c = [x[0] * y[0], x[0] * y[1], x[1] * y[0], x[1] * y[1]], lo = Math.min(...c), hi = Math.max(...c);
        this.op(0x7e);
        if (Math.max(-lo, hi) < 2 ** 62) return [lo, hi, 0];
        // the product may not even fit 64 bits: look at its size as a float
        this.get(la); this.op(0xb9); this.get(lb); this.op(0xb9, 0xa2, 0x99, ...f64(MAX), 0x65, 0x45); this.bailIf();
        return [Math.max(lo, -MAX), Math.min(hi, MAX), 0];
      }
    }
    return [...this.int(n), 0];
  }
  intBin(n) {
    const { op, a, b } = n;
    if (op === "+" || op === "-" || op === "*") { const r = this.raw(n); return this.exact(r[0], r[1], r[2]); }
    if (op === "**") {
      const la = this.local(I64), lb = op === "**" ? la : this.local(I64);
      const x = this.int(a); this.set(la);
      let y = x; if (op === "*") { y = this.int(b); this.set(lb); }
      const c = [x[0] * y[0], x[0] * y[1], x[1] * y[0], x[1] * y[1]], lo = op === "**" ? 0 : Math.min(...c), hi = Math.max(...c);
      if (Math.max(-lo, hi) >= 2 ** 62) {
        // the product may not even fit 64 bits: look at its size as a float first
        this.get(la); this.op(0xb9); this.get(lb); this.op(0xb9, 0xa2, 0x99, ...f64(MAX), 0x65, 0x45); this.bailIf();
        this.get(la); this.get(lb); this.op(0x7e); return [Math.max(lo, -MAX), Math.min(hi, MAX)];
      }
      this.get(la); this.get(lb); this.op(0x7e);
      return this.exact(lo, hi);
    }
    if ((op === "//" || op === "%") && b.k === "num" && !b.float && b.x > 0 && b.x < SMALL) {
      // by a number written in the code: the whole part toward minus infinity, and what is left, never negative
      const d = b.x, bits = Math.log2(d), x = this.int(a), two = Number.isInteger(bits);
      const q = [Math.floor(x[0] / d), Math.floor(x[1] / d)], m = [0, x[0] >= 0 ? Math.min(x[1], d - 1) : d - 1];
      if (two) { if (op === "//") this.op(...i64(bits), 0x87); else this.op(...i64(d - 1), 0x83); return op === "//" ? q : m; }
      const narrow = x[0] >= -SMALL && x[1] < SMALL;
      if (x[0] >= 0) { if (narrow) this.op(0xa7, ...i32(d), op === "//" ? 0x6e : 0x70, 0xad); else this.op(...i64(d), op === "//" ? 0x80 : 0x82); return op === "//" ? q : m; }
      const l = this.local(I64), r = this.local(I64);
      this.set(l); this.get(l); this.op(...i64(d), 0x81); this.set(r);
      if (op === "//") { this.get(l); this.op(...i64(d), 0x7f); this.get(r); this.op(...i64(63), 0x87, 0x7c); return q; }
      this.get(r); this.get(r); this.op(...i64(63), 0x87, ...i64(d), 0x83, 0x7c); return m;
    }
    if (op === "//" || op === "%") {
      const la = this.local(I64), lb = this.local(I64), x = this.int(a); this.set(la); const y = this.int(b); this.set(lb);
      if (y[0] <= 0 && y[1] >= 0) { this.get(lb); this.op(0x50); this.bailIf(); }
      const fits = (r) => r[0] >= -SMALL && r[1] < SMALL;
      if (op === "//") {
        // the exact quotient fits the 53 bits of a float only for small numbers; for the others this is what JavaScript gives
        this.get(la); this.op(0xb9); this.get(lb); this.op(0xb9, 0xa3, 0x9c, 0xb0);
        const c = y[0] > 0 || y[1] < 0 ? [x[0] / y[0], x[0] / y[1], x[1] / y[0], x[1] / y[1]] : [-MAX, MAX];
        return [Math.floor(Math.min(...c)), Math.ceil(Math.max(...c))];
      }
      if (x[0] >= 0 && y[0] > 0) {
        if (fits(x) && fits(y)) { this.get(la); this.op(0xa7); this.get(lb); this.op(0xa7, 0x70, 0xad); } else { this.get(la); this.get(lb); this.op(0x82); }
        return [0, Math.min(x[1], y[1] - 1)];
      }
      // the sign of the right side; two numbers from 0 to 2^31 need neither the sign nor 64 bits
      const r = this.local(I64), easy = !(fits(x) && fits(y));
      if (easy) { this.get(la); this.get(lb); this.op(0x84, ...i64(SMALL - 1), 0x58); this.open(0x04, I64); this.get(la); this.op(0xa7); this.get(lb); this.op(0xa7, 0x70, 0xad, 0x05); }
      if (fits(x) && fits(y)) { this.get(la); this.op(0xa7); this.get(lb); this.op(0xa7, 0x6f, 0xac); } else { this.get(la); this.get(lb); this.op(0x81); }
      this.tee(r); this.get(lb); this.op(...i64(0)); this.get(r); this.op(...i64(0), 0x52);
      this.get(r); this.get(lb); this.op(0x85, ...i64(0), 0x53, 0x71, 0x1b, 0x7c);
      if (easy) this.close();
      const big = Math.max(Math.abs(y[0]), Math.abs(y[1])) - 1;
      return [y[0] > 0 ? 0 : -big, y[1] < 0 ? 0 : big];
    }
    // bits: whole numbers of 32 bits, as in JavaScript
    this.int(a); this.op(0xa7); this.int(b); this.op(0xa7);
    this.op({ "&": 0x71, "|": 0x72, "^": 0x73, "<<": 0x74, ">>": 0x75, ">>>": 0x76 }[op]);
    if (op === ">>>") { this.op(0xad); return [0, 2 * SMALL - 1]; }
    this.op(0xac);
    if (op === "&" && b.k === "num" && b.x >= 0 && b.x < SMALL) return [0, b.x];
    return [-SMALL, SMALL - 1];
  }
  float(n) {
    const ty = this.ty(n);
    if (ty === "bool") { this.bool(n); this.op(0xb8); return; }
    if (ty === "int") {
      // sums and products of whole numbers that end in a float are the float ones of JavaScript, -0 and rounding included
      if (n.k === "num") { this.op(...f64(n.x)); return; }
      if (n.k === "neg") { this.float(n.a); this.op(0x9a); return; }
      if (n.k === "bin" && ["+", "-", "*"].includes(n.op)) { this.float(n.a); this.float(n.b); this.op({ "+": 0xa0, "-": 0xa1, "*": 0xa2 }[n.op]); return; }
      if (n.k === "idx") { this.address(n.arr, n.i); this.op(0x2b, 3, 0); return; }
      this.int(n); this.op(0xb9); return;
    }
    if (ty !== "float") this.err(n.at, "nativeList");
    switch (n.k) {
      case "num": this.op(...f64(n.x)); return;
      case "var": this.get(n.v.l); return;
      case "neg": this.float(n.a); this.op(0x9a); return;
      case "bin": {
        const { op, a, b } = n;
        if (op === "**") {
          if (b.k === "num" && b.x === 2) { const l = this.local(F64); this.float(a); this.tee(l); this.get(l); this.op(0xa2); return; }
          this.float(a);
          if (this.f.zero && !(b.k === "num" && b.x >= 0)) {
            const x = this.local(F64), y = this.local(F64); this.set(x); this.float(b); this.tee(y);
            this.op(...f64(0), 0x63); this.get(x); this.op(...f64(0), 0x61, 0x71); this.bailIf(); this.get(x); this.get(y);
          } else this.float(b);
          this.js(this.import("Math.pow", 2)); return;
        }
        if (op === "%") { this.float(a); this.float(b); this.js(this.import("mod", 2)); return; }
        if ((op === "/" || op === "//") && (this.f.zero || this.ty(b) === "int") && !(b.k === "num" && b.x !== 0)) {
          this.float(a); const l = this.local(F64); this.float(b); this.tee(l); this.op(...f64(0), 0x61); this.bailIf(); this.get(l); this.op(0xa3);
        } else { this.float(a); this.float(b); this.op({ "+": 0xa0, "-": 0xa1, "*": 0xa2, "/": 0xa3, "//": 0xa3 }[op]); }
        if (op === "//") this.op(0x9c);
        return;
      }
      case "cond": this.cond(n.c); this.open(0x04, F64); this.float(n.a); this.op(0x05); this.float(n.b); this.close(); return;
      case "and": case "or": this.choose(n, "float"); return;
      case "idx": this.address(n.arr, n.i); this.op(0x2b, 3, 0); return; // items are stored as floats
      case "tofloat": this.float(n.a); return;
      case "un": this.float(n.a); this.op(OWN[n.op]); return;
      case "mm": this.float(n.a); this.float(n.b); this.op(n.op === "min" ? 0xa4 : 0xa5); return;
      case "pick": {
        // the same choice as min and max of VelloScript: the first nan, then the first of two equal values
        const a = this.local(F64), b = this.local(F64); this.float(n.a); this.set(a); this.float(n.b); this.set(b);
        this.get(b); this.get(a); this.get(b); this.get(a); this.op(n.op === "min" ? 0x63 : 0x64);
        this.get(b); this.get(b); this.op(0x62); this.get(a); this.get(a); this.op(0x61, 0x71, 0x72, 0x1b); return;
      }
      case "js":
        for (const a of n.args) this.float(a);
        if (this.f.zero && this.imports[n.id].name === "Math.atan2") { const y = this.local(F64), x = this.local(F64); this.set(x); this.tee(y); this.op(0x99); this.get(x); this.op(0x99, 0xa0, ...f64(0), 0x61); this.bailIf(); this.get(y); this.get(x); }
        this.js(n.id); return;
      case "call": this.callFn(n); return;
    }
    this.err(n.at, "nativeExpr");
  }
  js(id) { this.op(0x10, ...leb(id)); }
  choose(n, ty) {
    // a or b: a when it counts as true
    const l = this.local(wasmType[ty]), r = this[ty](n.a);
    this.tee(l); this.truth(ty); this.open(0x04, wasmType[ty]);
    if (n.k === "or") this.get(l); else this[ty](n.b);
    this.op(0x05);
    if (n.k === "or") this[ty](n.b); else this.get(l);
    this.close();
    return ty === "int" && r ? [-MAX, MAX] : undefined;
  }
  // as in JavaScript: 0 and nan count as false
  truth(ty) { if (ty === "int") this.op(0x50, 0x45); else if (ty === "float") { const l = this.local(F64); this.op(0x99); this.set(l); this.get(l); this.op(...f64(0), 0x64); } }
  bool(n) {
    const ty = this.ty(n);
    if (ty !== "bool") this.err(n.at, "nativeMix", "bool");
    switch (n.k) {
      case "bool": this.op(...i32(n.x ? 1 : 0)); return;
      case "var": this.get(n.v.l); return;
      case "idx": this.address(n.arr, n.i); this.op(0x2d, 0, 0); return; // a list of bool has one byte for each item
      case "not": this.cond(n.a); this.op(0x45); return;
      case "cmp": this.compare(n); return;
      case "and": case "or":
        if (this.ty(n.a) !== "bool" || this.ty(n.b) !== "bool") this.err(n.at, "nativeMix", n.k);
        this.cond(n); return;
      case "cond": this.cond(n.c); this.open(0x04, I32); this.bool(n.a); this.op(0x05); this.bool(n.b); this.close(); return;
      case "call": this.callFn(n); return;
    }
    this.err(n.at, "nativeExpr");
  }
  // only whether it counts as true
  cond(n) {
    if (n.k === "and") { this.cond(n.a); this.open(0x04, I32); this.cond(n.b); this.op(0x05, ...i32(0)); this.close(); return; }
    if (n.k === "or") { this.cond(n.a); this.open(0x04, I32); this.op(...i32(1), 0x05); this.cond(n.b); this.close(); return; }
    if (n.k === "not") { this.cond(n.a); this.op(0x45); return; }
    const ty = this.ty(n);
    if (!wasmType[ty]) this.err(n.at, "nativeList");
    this[ty](n); this.truth(ty);
  }
  // jumps that stop at the first part that decides: a and b, a or b
  unless(n, label) {
    if (n.k === "and") { this.unless(n.a, label); this.unless(n.b, label); return; }
    if (n.k === "not") { this.when(n.a, label); return; }
    if (n.k === "or") { const yes = this.open(0x02); this.when(n.a, yes); this.unless(n.b, label); this.close(); return; }
    this.cond(n); this.op(0x45); this.br(label, true);
  }
  when(n, label) {
    if (n.k === "or") { this.when(n.a, label); this.when(n.b, label); return; }
    if (n.k === "not") { this.unless(n.a, label); return; }
    if (n.k === "and") { const no = this.open(0x02); this.unless(n.a, no); this.when(n.b, label); this.close(); return; }
    this.cond(n); this.br(label, true);
  }
  compare(n) {
    const a = this.ty(n.a), b = this.ty(n.b), eq = n.op === "==" || n.op === "!=";
    if (a === "bool" && b === "bool" && eq) { this.bool(n.a); this.bool(n.b); this.op(n.op === "==" ? 0x46 : 0x47); return; }
    if (!isNum(a) || !isNum(b)) this.err(n.at, "nativeMix", n.op);
    if (a === "int" && b === "int") { this.int(n.a); this.int(n.b); this.op({ "==": 0x51, "!=": 0x52, "<": 0x53, ">": 0x55, "<=": 0x57, ">=": 0x59 }[n.op]); return; }
    this.float(n.a); this.float(n.b); this.op({ "==": 0x61, "!=": 0x62, "<": 0x63, ">": 0x64, "<=": 0x65, ">=": 0x66 }[n.op]);
  }
  callFn(n) {
    n.fn.params.forEach((p, i) => this.as(n.args[i], p.ty));
    this.op(0x10, ...leb(this.imports_ + n.fn.i));
  }
  // the value for a place of this type
  as(n, ty) {
    if (typeof ty === "string") { this[ty](n); return; }
    const have = this.ty(n);
    if (typeof have !== "object" || (have.arr || null) !== (ty.arr || null) || (have.mat || null) !== (ty.mat || null)) this.err(n.at, "nativeList");
    if (ty.mat) { if (n.k !== "var") this.err(n.at, "nativeList"); for (let k = 0; k < 3; k++) this.get(n.v.l + k); } else this.list(n, n.at);
  }
  // the address and the length of a list
  list(n, at) {
    const ty = this.ty(n);
    if (!ty || typeof ty !== "object") this.err(at, "nativeList");
    if (n.k === "var") { this.get(n.v.l); this.get(n.v.l + 1); return; } // of a matrix: its rows
    if (n.k === "idx") {
      // a row of a matrix
      if (n.arr.k !== "var") this.err(at, "nativeList");
      const m = n.arr.v.l, r = this.local(I64);
      this.int(n.i); this.set(r); this.inside(r, m + 1);
      this.get(m); this.get(r); this.get(m + 2); this.op(0x7e, 0xa7, ...this.shift(this.ty(n)), 0x6a); this.get(m + 2);
      return;
    }
    if (n.k === "make") { this.make(n); return; }
    if (n.k === "call") { this.callFn(n); return; }
    this.err(at, "nativeList");
  }
  // index in the local i, size in the local len: a negative one counts from the end, and one outside goes to JavaScript
  inside(i, len) {
    this.get(i); this.get(len); this.op(0x5a, 0x04, 0x40);
    this.get(i); this.get(len); this.op(0x7c); this.tee(i); this.get(len); this.op(0x5a, 0x04, 0x40, 0x00, 0x0b);
    this.op(0x0b);
  }
  // the address of an item
  address(arr, i) {
    const ty = this.ty(arr);
    if (!ty || !ty.arr) this.err(arr.at, "nativeList");
    let p, len;
    const row = arr.k === "idx" && this.rows && this.rows.get(this.key(arr));
    if (arr.k === "var") { p = arr.v.l; len = p + 1; } else if (row) { p = row.p; len = row.len; } else { p = this.local(I32); len = this.local(I64); this.list(arr, arr.at); this.set(len); this.set(p); }
    const l = this.local(I64);
    // no check of the size: an index inside the list is small, and so was every step that led to it
    this.raw(i); this.set(l); this.inside(l, len);
    this.get(p); this.get(l); this.op(0xa7, ...this.shift(ty), 0x6a);
  }
  key(n) { return JSON.stringify(n, (k, x) => (k === "at" ? undefined : k === "v" ? "v" + x.l : k === "fn" ? x.name : x)); }
  // the rows m[i] that are the same during a whole loop: where each one is, worked out once. A row that does not exist gets
  // the size 0, so the loop stops only if it really uses it. Gives what there was before, for the end of the loop
  keepRows(body, v) {
    const before = this.rows, changes = new Set(v ? [v] : []);
    if (body.some((x) => { let n = 0; walk(x, (m) => { if (["for", "while", "each"].includes(m.k)) n++; }); return n; })) return before;
    walk(body, (n) => { if (n.k === "set" || n.k === "decl") changes.add(n.v); if (n.k === "make" && n.v) changes.add(n.v); });
    const still = (n) => { let ok = this.ty(n) === "int"; walk(n, (m) => { if (!["num", "var", "bin", "neg"].includes(m.k) || (m.k === "bin" && !["+", "-", "*"].includes(m.op)) || (m.k === "var" && (changes.has(m.v) || m.v.ty !== "int"))) ok = false; }); return ok; };
    const rows = new Map(before || []);
    walk(body, (n) => {
      if (n.k !== "idx" && n.k !== "store") return;
      const a = n.arr;
      if (a.k !== "idx" || a.arr.k !== "var" || changes.has(a.arr.v) || !(this.ty(a.arr) || {}).mat || !still(a.i)) return;
      const k = this.key(a);
      if (rows.has(k)) return;
      const m = a.arr.v.l, p = this.local(I32), len = this.local(I64), i = this.local(I64);
      this.raw(a.i); this.tee(i); this.get(i); this.get(m + 1); this.op(0x7c, 0x20, ...leb(i), ...i64(0), 0x59, 0x1b); this.set(i);
      this.get(m); this.get(i); this.get(m + 2); this.op(0x7e, 0xa7, ...this.shift(this.ty(a)), 0x6a); this.set(p);
      this.get(m + 2); this.op(...i64(0)); this.get(i); this.get(m + 1); this.op(0x54, 0x1b); this.set(len);
      rows.set(k, { p, len });
    });
    this.rows = rows;
    return before;
  }
  // how far an item is from the start of its list: 8 bytes for each number, and 1 for each bool
  shift(ty) { return ty.arr === "bool" ? [] : [...i32(3), 0x74]; }
  make(n) {
    const count = this.local(I64), p = this.local(I32), end = this.local(I32);
    let a = null;
    if (n.list) {
      a = this.local(I64); const b = this.local(I64);
      if (this.ty(n.a) !== "int" || this.ty(n.b) !== "int") this.err(n.at, "nativeExpr");
      const ra = this.int(n.a); this.set(a); const rb = this.int(n.b); this.set(b);
      n.v.rng = [ra[0], rb[1] - (n.inc ? 0 : 1)];
      this.get(b); this.get(a); this.op(0x7d); if (n.inc) this.op(...i64(1), 0x7c); this.set(count);
      this.op(...i64(0)); this.get(count); this.get(count); this.op(...i64(0), 0x53, 0x1b); this.set(count);
    } else { this.int(n.n); this.set(count); }
    this.get(count); this.op(...i64(2 ** 28), 0x56); this.bailIf();
    // the next free bytes, asking for more memory when there are not enough
    this.op(0x23, 0); this.tee(p); this.get(count); this.op(0xa7, ...i32(3), 0x74, 0x6a); this.tee(end);
    this.op(0x3f, 0, ...i32(16), 0x74, 0x4b, 0x04, 0x40);
    this.get(end); this.op(0x3f, 0, ...i32(16), 0x74, 0x6b, ...i32(65535), 0x6a, ...i32(16), 0x76, 0x40, 0, ...i32(-1), 0x46); this.bailIf();
    this.op(0x0b);
    this.get(end); this.op(0x24, 0);
    if (n.list && !(n.x.k === "num" && Object.is(n.x.x, 0))) {
      const o = this.local(I32); this.get(p); this.set(o); this.get(a); this.set(n.v.l);
      const ty = n.v.ty; if (ty !== "int") this.err(n.at, "nativeExpr");
      this.get(o); this.get(end); this.op(0x49, 0x04, 0x40); this.depth++;
      const top = this.open(0x03);
      this.get(o); this.float(n.x); this.op(0x39, 3, 0);
      this.get(n.v.l); this.op(...i64(1), 0x7c); this.set(n.v.l);
      this.get(o); this.op(...i32(8), 0x6a); this.tee(o); this.get(end); this.op(0x49); this.br(top, true);
      this.close(); this.close();
    } else { this.get(p); this.op(...i32(0)); this.get(count); this.op(0xa7, ...i32(3), 0x74, 0xfc, 0x0b, 0); }
    this.get(p); this.get(count);
  }

  // ---------- statements ----------
  block_(list) { for (const s of list) this.stmt(s); }
  store(n, ty) { // float on the stack, from a value of the item type
    if (ty === "int") { this.int(n); this.op(0xb9); } else this.float(n);
  }
  stmt(s) {
    switch (s.k) {
      case "group": this.block_(s.body); return;
      case "decl": case "set": {
        const v = s.v;
        if (v.counter && s.k === "set" && s.op) { this.get(v.l); this.op(...i64(s.rhs.x), s.op === "+" ? 0x7c : 0x7d); this.set(v.l); return; }
        if (typeof v.ty === "object") { this.as(s.e, v.ty); for (let k = v.ty.mat ? 2 : 1; k >= 0; k--) this.set(v.l + k); return; }
        const r = this[v.ty](s.e);
        if (v.ty === "int" && !v.assigned) v.rng = r;
        this.set(v.l); return;
      }
      case "store": {
        const ty = this.ty(s.arr);
        if (!ty || !ty.arr) this.err(s.at, "nativeList");
        this.address(s.arr, s.i);
        if (ty.arr === "bool") { if (s.op) this.err(s.at, "nativeMix", s.op); this.bool(s.e); this.op(0x3a, 0, 0); return; }
        if (!s.op) { this.store(s.e, ty.arr); this.op(0x39, 3, 0); return; }
        // the item is read before the value is worked out
        const p = this.local(I32); this.tee(p); this.get(p); this.op(0x2b, 3, 0);
        const old = { name: "$old", ty: ty.arr, l: this.local(wasmType[ty.arr]), rng: [-MAX, MAX] };
        if (ty.arr === "int") this.op(0xb0); this.set(old.l);
        this.store(this.bin(s.op, { k: "var", v: old, at: s.at }, s.e, s.at), ty.arr); this.op(0x39, 3, 0); return;
      }
      case "if":
        if (["and", "or"].includes(s.c.k)) {
          const end = this.open(0x02), no = this.open(0x02);
          this.unless(s.c, no); this.block_(s.a); this.br(end); this.close(); if (s.b) this.block_(s.b); this.close(); return;
        }
        this.cond(s.c); this.open(0x04); this.block_(s.a); if (s.b) { this.op(0x05); this.block_(s.b); } this.close(); return;
      case "while": {
        // the test is written twice, before the loop and at its end: one jump less each time around
        const always = s.c.k === "bool" && s.c.x, brk = this.open(0x02);
        if (!always) this.unless(s.c, brk);
        const kept = this.keepRows([...s.body, s.c], null);
        const top = this.open(0x03), cont = this.open(0x02);
        this.loops.push({ brk, cont }); this.block_(s.body); this.loops.pop();
        this.close(); if (always) this.br(top); else this.when(s.c, top);
        this.rows = kept;
        this.close(); this.close(); return;
      }
      case "for": this.forLoop(s); return;
      case "each": {
        const p = this.local(I32), len = this.local(I64), i = this.local(I64), aty = this.ty(s.arr);
        let cols = null;
        this.list(s.arr, s.at); this.set(len); this.set(p);
        if (aty.mat) { if (s.arr.k !== "var") this.err(s.at, "nativeList"); cols = s.arr.v.l + 2; }
        this.op(...i64(0)); this.set(i);
        const brk = this.open(0x02); this.get(i); this.get(len); this.op(0x59); this.br(brk, true);
        const top = this.open(0x03), cont = this.open(0x02);
        if (s.ix) { s.ix.rng = [0, 2 ** 28]; if (s.ix.assigned) this.err(s.at, "nativeStmt"); this.get(i); this.set(s.ix.l); }
        if (cols !== null) { this.get(p); this.get(i); this.get(cols); this.op(0x7e, 0xa7, ...this.shift({ arr: aty.mat }), 0x6a); this.set(s.v.l); this.get(cols); this.set(s.v.l + 1); }
        else { this.get(p); this.get(i); this.op(0xa7, ...this.shift(aty), 0x6a, ...(aty.arr === "bool" ? [0x2d, 0, 0] : [0x2b, 3, 0])); if (aty.arr === "int" && s.v.ty === "int") this.op(0xb0); this.set(s.v.l); }
        this.loops.push({ brk, cont }); this.block_(s.body); this.loops.pop();
        this.close();
        this.get(i); this.op(...i64(1), 0x7c); this.tee(i); this.get(len); this.op(0x53); this.br(top, true);
        this.close(); this.close(); return;
      }
      case "ret": {
        if (!s.e) { if (this.f.ret) this.op(0x00); this.leave(); this.op(0x0f); return; }
        if (typeof this.f.ret === "object") {
          // only a list made here can be the result: a parameter would have to be the very same list
          const have = this.ty(s.e);
          if (s.e.k === "var" && s.e.v.param || s.e.k === "idx") this.err(s.at, "nativeRetList");
          if (s.e.k === "var" && s.e.v.loop) this.err(s.at, "nativeRetList");
          const list = !!have.list;
          if (this.f.retList !== undefined && this.f.retList !== list) this.err(s.at, "nativeRetList");
          this.f.retList = list;
          this.as(s.e, this.f.ret); this.op(0x0f); return;
        }
        this[this.f.ret](s.e); this.leave(); this.op(0x0f); return;
      }
      case "brk": this.br(this.loops[this.loops.length - 1].brk); return;
      case "cont": this.br(this.loops[this.loops.length - 1].cont); return;
      case "bail": this.op(0x00); return;
      case "expr": {
        const ty = this.ty(s.e);
        if (ty === "nothing") { this.callFn(s.e); return; }
        if (typeof ty === "object") { this.list(s.e, s.at); this.op(0x1a, 0x1a); return; }
        this[ty](s.e); this.op(0x1a); return;
      }
    }
  }
  forLoop(s) {
    const v = s.v, isInt = v.ty === "int", endInt = isInt && this.ty(s.b) === "int";
    if (!isNum(v.ty)) this.err(s.at, "nativeMix", v.name);
    const up = s.step > 0, end = this.local(endInt ? I64 : F64);
    const ra = isInt ? this.int(s.a) : (this.float(s.a), null); this.set(v.l);
    const rb = endInt ? this.int(s.b) : (this.float(s.b), null); this.set(end);
    if (isInt) v.rng = v.assigned || !endInt ? [-MAX, MAX] : up ? [ra[0], Math.max(ra[0], rb[1] - (s.inc ? 0 : 1))] : [Math.min(ra[1], rb[0] + (s.inc ? 0 : 1)), ra[1]];
    const go = () => {
      this.get(v.l);
      if (endInt) { this.get(end); this.op(up ? (s.inc ? 0x57 : 0x53) : s.inc ? 0x59 : 0x55); }
      else { if (isInt) this.op(0xb9); this.get(end); this.op(up ? (s.inc ? 0x65 : 0x63) : s.inc ? 0x66 : 0x64); }
    };
    const inner = !s.body.some((x) => ["for", "while", "each"].includes(x.k));
    const kept = this.keepRows(s.body, v);
    if (endInt && s.step === 1 && inner && !v.assigned) this.vector(s, end);
    const brk = this.open(0x02); go(); this.op(0x45); this.br(brk, true);
    const top = this.open(0x03), cont = this.open(0x02);
    this.loops.push({ brk, cont }); this.block_(s.body); this.loops.pop();
    this.close();
    this.get(v.l);
    if (isInt) { this.op(...i64(s.step), 0x7c); this.exact((v.assigned ? -MAX : v.rng[0]) + Math.min(0, s.step), (v.assigned ? MAX : v.rng[1]) + Math.max(0, s.step)); } else this.op(...f64(s.step), 0xa0);
    this.set(v.l); go(); this.br(top, true);
    this.close(); this.close();
    this.rows = kept;
  }

  // ---------- SIMD: a loop over floats, several items at a time ----------
  // It is only used when the result is the same as one item at a time: no sum that depends on the order (unless the
  // function says reorder: true), every index inside its list, and no list that overlaps another one it writes to.
  vector(s, end) {
    const v = s.v, temps = new Map(), sums = new Set(), plan = [];
    const inBody = new Set(s.body.filter((x) => x.k === "decl").map((x) => x.v));
    const depends = (n) => { let d = false; walk(n, (m) => { if (m.k === "var" && (m.v === v || inBody.has(m.v) || sums.has(m.v))) d = true; }); return d; };
    const pure = (n) => { let ok = true; walk(n, (m) => { if (["idx", "call", "make", "len"].includes(m.k) && !(m.k === "len" && m.arr.k === "var") || (m.k === "js" && this.imports[m.id].name === "rand")) ok = false; }); return ok; };
    const fixed = (n) => !depends(n) && pure(n);
    // i, i + k, k + i, i - k, with k that does not change
    const moves = (n) => this.ty(n) === "int" && ((n.k === "var" && n.v === v) || (n.k === "bin" && ((n.op === "+" && ((moves(n.a) && fixed(n.b)) || (fixed(n.a) && moves(n.b)))) || (n.op === "-" && moves(n.a) && fixed(n.b)))));
    const places = new Map(), still = new Map();
    const key = (n) => JSON.stringify(n, (k, x) => (k === "at" ? undefined : k === "v" ? "v" + x.l : k === "fn" ? x.name : x));
    const listOk = (a) => a.k === "var" || (a.k === "idx" && a.arr.k === "var" && fixed(a.i));
    const place = (n) => { const k = key([n.arr, n.i]); if (!places.has(k)) places.set(k, { arr: n.arr, i: n.i, write: false }); return places.get(k); };
    const can = (n) => {
      if (this.ty(n) === "bool") return false;
      if (n.k === "idx") {
        const a = this.ty(n.arr);
        if (!a || a.arr !== "float" || !listOk(n.arr)) return false;
        if (moves(n.i)) { place(n); return true; }
        if (fixed(n.i)) { const k = key([n.arr, n.i]); if (!still.has(k)) still.set(k, { n }); return true; }
        return false;
      }
      if (n.k === "var" && n.v === v) return true;
      if (n.k === "var" && inBody.has(n.v)) return temps.has(n.v);
      if (fixed(n)) return true;
      if (this.ty(n) === "int") return n.k === "bin" && ["+", "-", "*"].includes(n.op) && can(n.a) && can(n.b);
      switch (n.k) {
        case "bin": if (n.op === "**") return n.b.k === "num" && n.b.x === 2 && can(n.a);
          if (n.op === "/" && (this.f.zero || this.ty(n.b) === "int")) return n.b.k === "num" && n.b.x !== 0 && can(n.a);
          return ["+", "-", "*", "/"].includes(n.op) && can(n.a) && can(n.b);
        case "neg": case "un": case "tofloat": return can(n.a);
        case "mm": return can(n.a) && can(n.b);
        case "cond": return n.c.k === "cmp" && isNum(this.ty(n.c.a)) && isNum(this.ty(n.c.b)) && can(n.c.a) && can(n.c.b) && can(n.a) && can(n.b);
      }
      return false;
    };
    let writes = false;
    for (const x of s.body) {
      if (x.k === "decl") { if (x.v.ty !== "float" || x.v.assigned || !can(x.e)) return; temps.set(x.v, this.local(V128)); plan.push(x); }
      else if (x.k === "store") {
        const a = this.ty(x.arr);
        if (!a || a.arr !== "float" || !listOk(x.arr) || !moves(x.i) || (x.op && !["+", "-", "*", "/"].includes(x.op)) || (x.op === "/" && (this.f.zero || this.ty(x.e) === "int") && !(x.e.k === "num" && x.e.x !== 0)) || !can(x.e)) return;
        place(x).write = true; writes = true; plan.push(x);
      } else if (x.k === "set") {
        // a sum: adding in another order changes the last digits
        if (!this.f.reorder || x.v.ty !== "float" || !["+", "-"].includes(x.op) || sums.has(x.v)) return;
        let used = false; walk(x.rhs, (m) => { if (m.k === "var" && m.v === x.v) used = true; });
        if (used || !can(x.rhs)) return;
        sums.add(x.v); plan.push(x);
      } else return;
    }
    if (!plan.length || (!writes && !sums.size)) return;
    for (const x of s.body) walk(x.k === "set" ? x.rhs : x.k === "store" ? [x.arr, x.i, x.e] : x.e, (m) => { if (m.k === "var" && sums.has(m.v)) sums.bad = true; });
    if (sums.bad) return;
    const unroll = sums.size ? 4 : 2, wide = unroll * 2;
    const skip = this.open(0x02), count = this.local(I64), whole = this.local(I64), off = this.local(I32), stop = this.local(I32);
    this.get(end); this.get(v.l); this.op(0x7d); if (s.inc) this.op(...i64(1), 0x7c); this.tee(count); this.op(...i64(2 * wide), 0x53); this.br(skip, true);
    this.get(count); this.op(...i64(2 ** 27), 0x55); this.br(skip, true);
    this.get(count); this.op(...i64(-wide), 0x83); this.set(whole);
    // where each list starts, and whether the whole stretch is inside it
    for (const p of places.values()) {
      const q = this.local(I32), len = this.local(I64), i = this.local(I64);
      this.list(p.arr, p.arr.at); this.set(len); this.set(q);
      this.int(p.i); this.tee(i); this.op(...i64(0), 0x53); this.br(skip, true);
      this.get(i); this.get(count); this.op(0x7c); this.get(len); this.op(0x55); this.br(skip, true);
      this.get(q); this.get(i); this.op(0xa7, ...i32(3), 0x74, 0x6a); this.set(q); p.l = q;
    }
    const all = [...places.values()];
    all.forEach((w, a) => { if (w.write) all.forEach((r, b) => {
      if (a === b || (r.write && b < a)) return;
      // the same place, or at least one step of the loop apart
      this.get(w.l); this.get(r.l); this.op(0x47); this.get(w.l); this.get(r.l); this.op(0x6b, ...i32(16 * unroll - 1), 0x6a, ...i32(32 * unroll - 2), 0x4d, 0x71); this.br(skip, true);
    }); });
    for (const q of still.values()) {
      const p = this.local(I32); this.address(q.n.arr, q.n.i); this.set(p);
      for (const w of all) if (w.write) { this.get(p); this.get(w.l); this.op(0x6b); this.get(count); this.op(0xa7, ...i32(3), 0x74, 0x49); this.br(skip, true); }
      q.l = this.local(V128); this.get(p); this.op(0x2b, 3, 0, 0xfd, 0x14); this.set(q.l);
    }
    // values that do not change, ready in both halves
    const ready = new Map();
    const prepare = (n) => {
      if (n.k === "idx" || (n.k === "var" && (n.v === v || inBody.has(n.v)))) return;
      if (fixed(n)) { const k = key(n); if (!ready.has(k)) { const l = this.local(V128); this.float(n); this.op(0xfd, 0x14); this.set(l); ready.set(k, l); } return; }
      if (n.k === "cond") { prepare(n.c.a); prepare(n.c.b); } else if (n.c) prepare(n.c);
      if (n.a) prepare(n.a); if (n.b) prepare(n.b);
    };
    for (const x of plan) prepare(x.k === "set" ? x.rhs : x.e);
    const asNumber = (n) => !!n && n.k !== "idx" && ((n.k === "var" && n.v === v) || asNumber(n.a) || asNumber(n.b) || asNumber(n.c));
    let counter = null; // the loop variable as a pair of floats
    for (const x of plan) if (asNumber(x.k === "set" ? x.rhs : x.e)) counter = counter ?? this.local(V128);
    const acc = new Map([...sums].map((x) => [x, Array.from({ length: unroll }, () => this.local(V128))]));
    const pair = (a, b) => [0xfd, 0x0c, ...new Uint8Array(new Float64Array([a, b]).buffer)];
    if (counter !== null) { this.get(v.l); this.op(0xb9, 0xfd, 0x14, ...pair(0, 1), 0xfd, 0xf0, 1); this.set(counter); }
    for (const ls of acc.values()) for (const l of ls) { this.op(...pair(-0, -0)); this.set(l); }
    this.op(...i32(0)); this.set(off); this.get(whole); this.op(0xa7, ...i32(3), 0x74); this.set(stop);
    const top = this.open(0x03);
    const V = { "+": [0xf0, 1], "-": [0xf1, 1], "*": [0xf2, 1], "/": [0xf3, 1] };
    for (let u = 0; u < unroll; u++) {
      const at = 16 * u;
      const vec = (n) => {
        if (n.k === "idx") {
          const k = key([n.arr, n.i]);
          if (places.has(k)) { this.get(places.get(k).l); this.get(off); this.op(0x6a, 0xfd, 0x00, 3, ...leb(at)); } else this.get(still.get(k).l);
          return;
        }
        if (n.k === "var" && n.v === v) { this.get(counter); if (u) this.op(...pair(2 * u, 2 * u), 0xfd, 0xf0, 1); return; }
        if (n.k === "var" && inBody.has(n.v)) { this.get(temps.get(n.v)); return; }
        const k = key(n); if (ready.has(k)) { this.get(ready.get(k)); return; }
        switch (n.k) {
          case "bin":
            vec(n.a);
            if (n.op === "**") { const l = this.local(V128); this.tee(l); this.get(l); this.op(0xfd, ...V["*"]); return; }
            vec(n.b); this.op(0xfd, ...V[n.op]); return;
          case "neg": vec(n.a); this.op(0xfd, 0xed, 1); return;
          case "un": vec(n.a); this.op(0xfd, ...OWNV[n.op]); return;
          case "tofloat": vec(n.a); return;
          case "mm": vec(n.a); vec(n.b); this.op(0xfd, n.op === "min" ? 0xf4 : 0xf5, 1); return;
          case "cond": vec(n.a); vec(n.b); vec(n.c.a); vec(n.c.b); this.op(0xfd, { "==": 0x47, "!=": 0x48, "<": 0x49, ">": 0x4a, "<=": 0x4b, ">=": 0x4c }[n.c.op], 0xfd, 0x52); return;
        }
      };
      for (const x of plan) {
        if (x.k === "decl") { vec(x.e); this.set(temps.get(x.v)); continue; }
        if (x.k === "set") { const l = acc.get(x.v)[u]; this.get(l); vec(x.rhs); this.op(0xfd, ...V[x.op]); this.set(l); continue; }
        const p = places.get(key([x.arr, x.i]));
        this.get(p.l); this.get(off); this.op(0x6a);
        if (x.op) { this.get(p.l); this.get(off); this.op(0x6a, 0xfd, 0x00, 3, ...leb(at)); }
        vec(x.e); if (x.op) this.op(0xfd, ...V[x.op]);
        this.op(0xfd, 0x0b, 3, ...leb(at));
      }
    }
    if (counter !== null) { this.get(counter); this.op(...pair(wide, wide), 0xfd, 0xf0, 1); this.set(counter); }
    this.get(off); this.op(...i32(8 * wide), 0x6a); this.tee(off); this.get(stop); this.op(0x49); this.br(top, true);
    this.close();
    for (const [x, ls] of acc) {
      const add = [0xfd, 0xf0, 1];
      this.get(x.l); this.get(ls[0]); this.get(ls[1]); this.op(...add); this.get(ls[2]); this.get(ls[3]); this.op(...add, ...add);
      const l = this.local(V128); this.tee(l); this.op(0xfd, 0x21, 0); this.get(l); this.op(0xfd, 0x21, 1, 0xa0, 0xa0); this.set(x.l);
    }
    // the last items go one at a time, in the loop below
    this.get(v.l); this.get(whole); this.op(0x7c); this.set(v.l);
    this.close();
    this.f.simd = (this.f.simd || 0) + 1;
  }

  // ---------- the module ----------
  prepare() {
    const fns = [...this.fns.values()];
    for (const f of fns) this.signature(f);
    for (const f of fns) this.build(f);
    for (const f of fns) this.types(f);
    return fns;
  }
  compile() {
    const fns = this.prepare();
    // the parameters each function changes, itself or through the ones it calls
    for (const f of fns) f.writes = new Set();
    for (let changed = true; changed;) {
      changed = false;
      for (const f of fns) {
        // let r = m[i]: a change to r is a change to m
        const origin = (n) => { for (let k = 0; n && k < 100; k++) { if (n.k === "idx") n = n.arr; else if (n.k === "var") { if (n.v.param) return n.v; if (n.v.loop) { n = n.v.over; continue; } n = n.v.init; } else return null; } return null; };
        walk(f.body, (n) => { if (n.k === "decl") n.v.init = n.e; if (n.k === "each") n.v.over = n.arr; });
        const mark = (n) => { const p = origin(n); if (p && !f.writes.has(p)) { f.writes.add(p); changed = true; } };
        walk(f.body, (n) => { if (n.k === "store") mark(n.arr); if (n.k === "call") n.fn.params.forEach((p, i) => { if (n.fn.writes.has(p)) mark(n.args[i]); }); });
        for (const g of f.calls || []) if (g.rand && !f.rand) { f.rand = true; changed = true; }
      }
    }
    // JavaScript has a -0 that an i64 does not. It changes a result only through a division by zero and its relatives, so in a
    // function where a variable could hold one, those go to JavaScript
    const risky = (n) => { let r = false; walk(n, (m) => { if (this.ty(m) === "int" && (["neg", "toint", "call", "pick", "mm", "un"].includes(m.k) || (m.k === "bin" && ["*", "%", "//", "**"].includes(m.op)))) r = true; }); return r || this.ty(n) === "float"; };
    for (const f of fns) f.zero = fns.some((g) => { let r = false; walk(g.body, (n) => {
      if ((n.k === "decl" || n.k === "set") && n.v.ty === "int" && risky(n.e)) r = true;
      if (n.k === "ret" && n.e && g.ret === "int" && risky(n.e)) r = true;
      if (n.k === "call" && n.fn.params.some((p, i) => p.ty === "int" && risky(n.args[i]))) r = true;
      if (n.k === "store" && (this.ty(n.arr) || {}).arr === "int" && (n.op || risky(n.e))) r = true;
      if (n.k === "make" && n.list && this.ty(n.x) === "int" && risky(n.x)) r = true;
    }); return r; });
    // the imports used while writing the code (pow, %) have to be known before the functions get their numbers
    for (const f of fns) walk(f.body, (n) => { if (n.k === "bin" || (n.k === "store" && n.op)) { const op = n.op; if (op === "**") this.import("Math.pow", 2); if (op === "%") this.import("mod", 2); } });
    this.imports_ = this.imports.length;
    const bodies = fns.map((f) => this.gen(f));
    if (this.imports.length !== this.imports_) throw new Error("native: imports");
    const out = (ty) => (!ty ? [] : typeof ty === "string" ? [wasmType[ty]] : [I32, I64]);
    const types = [], typeOf = (ps, rs) => { const b = [0x60, ...leb(ps.length), ...ps, ...leb(rs.length), ...rs], k = b.join(); let i = types.findIndex((x) => x.join() === k); if (i < 0) { i = types.length; types.push(b); } return i; };
    const importTypes = this.imports.map((x) => typeOf(new Array(x.arity).fill(F64), [F64]));
    const own = fns.map((f) => typeOf(f.wparams, out(f.ret)));
    // what JavaScript calls: whole numbers come and go as floats; a list as a result is left in the bytes 0 to 16
    const thunks = fns.map((f) => {
      const ps = f.params.flatMap((p) => (typeof p.ty === "string" ? [p.ty === "bool" ? I32 : F64] : p.ty.mat ? [I32, F64, F64] : [I32, F64]));
      const code = []; let k = 0;
      for (const p of f.params) { const s = typeof p.ty === "string" ? [p.ty === "int"] : p.ty.mat ? [false, true, true] : [false, true]; for (const conv of s) { code.push(0x20, ...leb(k++)); if (conv) code.push(0xb0); } }
      const list = f.ret && typeof f.ret === "object";
      code.push(0x10, ...leb(this.imports_ + f.i));
      if (f.ret === "int") code.push(0xb9);
      if (list) code.push(0x21, ...leb(k + 1), 0x21, ...leb(k), 0x41, 0, 0x20, ...leb(k), 0xb8, 0x39, 3, 0, 0x41, 8, 0x20, ...leb(k + 1), 0xb9, 0x39, 3, 0);
      code.push(0x0b);
      const body = [...(list ? [2, 1, I32, 1, I64] : [0]), ...code];
      return { type: typeOf(ps, !f.ret || list ? [] : [f.ret === "bool" ? I32 : F64]), body: [...leb(body.length), ...body] };
    });
    const bytes = [0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
      ...section(1, types),
      ...section(2, this.imports.map((x, i) => [...str("m"), ...str(x.name), 0, ...leb(importTypes[i])])),
      ...section(3, [...own, ...thunks.map((x) => x.type)].map((x) => leb(x))),
      ...section(5, [[0, 1]]),
      ...section(6, [[I32, 1, 0x41, 16, 0x0b]]),
      ...section(7, [[...str("memory"), 2, 0], [...str("top"), 3, 0], ...fns.map((f, i) => [...str("f" + i), 0, ...leb(this.imports_ + fns.length + i)])]),
      ...section(10, [...bodies, ...thunks.map((x) => x.body)])];
    return {
      bytes, imports: this.imports.map((x) => x.name),
      fns: fns.map((f) => ({
        name: f.name, decl: f.decl, simd: f.simd || 0,
        // i, f, b: int, float, bool; F, I: a list; M, J: a list of lists; in capitals with ! when the function changes it
        params: f.params.map((p) => (typeof p.ty === "string" ? p.ty[0] : (p.ty.arr ? ({ int: "I", float: "F", bool: "B" }[p.ty.arr]) : { int: "J", float: "M", bool: "N" }[p.ty.mat]) + (f.writes.has(p) ? "!" : ""))),
        ret: !f.ret ? "" : typeof f.ret === "string" ? f.ret[0] : f.retList ? (f.ret.arr === "int" ? "L" : "L") : "A", rand: !!f.rand,
      })),
    };
  }
}
export function compileNative(program, decls, opts) { return new Native(program, decls, opts).compile(); }
