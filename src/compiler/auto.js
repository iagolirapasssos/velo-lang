// Loops compiled to WebAssembly without being asked: `for` and `while` over numbers and lists of numbers, anywhere in a
// program. The program does not change: the loop in JavaScript is still there, and it is the one that runs when the work is
// small, when a value is not what was expected, or when something happens that the other version does not do (an index
// outside a list, a whole number past 2^53): see native.js.
//
// The variables from outside the loop are its parameters, and the ones it changes come back in a small block of numbers.
// Their types are guessed from how they are used; the runtime checks the real values before each run.
import { Native, isNum, walk } from "./native.js";

const NO = {}; // not a loop for WebAssembly: an ordinary answer, not an error
const no = () => { throw NO; };
const num = (x) => Number.isFinite(x) ? String(x) : "0";

class Auto extends Native {
  constructor(program, loop, host) {
    super({ body: [] }, [], { file: "", useNames: host.useNames });
    this.host = host;
    this.top = host.top; // names of the file, as in Native
    this.region = { decl: loop, i: 0, name: "loop", reorder: false, free: new Map(), returns: false };
    this.fns.set("$loop", this.region);
    this.work = 0;
  }
  err() { return no(); }

  // a name that the loop does not declare: a parameter of the loop
  look(name) {
    const v = super.look(name);
    if (v) return v;
    const f = this.f, scope = f === this.region ? this.host.scope : this.host.topScope, info = scope.lookup(name);
    if (!info) return null; // a builtin
    const topInfo = this.host.topScope.vars.get(name);
    if (info === topInfo) {
      const d = this.top.get(name);
      if (info.kind === "fn" || info.std || (d && d.std)) return null; // a function of the file, or a standard module
      // let N = 100 is written in the code
      if (d && d.type === "VarDecl" && d.kind === "let" && d.value && (d.value.type === "Num" || d.value.type === "Bool" || (d.value.type === "Unary" && d.value.op === "-" && d.value.arg.type === "Num"))) return null;
    }
    if (f !== this.region || !["var", "let"].includes(info.kind) || info.py) return no();
    if (f.free.has(name)) return f.free.get(name);
    const p = { name, ty: null, param: true, assigned: false, let: info.kind === "let" && !!info.hoisted, js: this.host.id(name), info };
    f.free.set(name, p); f.vars.push(p); f.params.push(p);
    return p;
  }
  expr(e, alone) {
    // self.x in a method: read once, before the loop
    if (e.type === "Member" && !e.optional && (e.obj.type === "Self" || (e.obj.type === "Name" && e.obj.name === "self")) && this.f === this.region && this.host.field(e.prop)) {
      const key = "self." + e.prop;
      if (!this.region.free.has(key)) {
        const p = { name: key, ty: null, param: true, assigned: false, let: true, js: this.host.field(e.prop), info: {} };
        this.region.free.set(key, p); this.region.vars.push(p); this.region.params.push(p);
      }
      return { k: "var", v: this.region.free.get(key), at: e };
    }
    return super.expr(e, alone);
  }
  call(e, alone) {
    const c = e.callee;
    if (c.type === "Name" && !this.fns.has(c.name) && !super.look(c.name)) {
      const d = this.top.get(c.name);
      if (d && d.type === "FnDecl" && (this.f !== this.region || this.host.scope.lookup(c.name) === this.host.topScope.vars.get(c.name))) {
        if (d.isAsync || d.gen || d.decorators || d.params.some((p) => p.rest || p.take || p.def) || this.fns.size > 8) no();
        this.fns.set(c.name, { decl: d, i: this.fns.size, name: c.name, reorder: false });
      }
    }
    return super.call(e, alone);
  }

  prepare() {
    const r = this.region;
    r.params = []; r.vars = r.params; r.vars = [];
    this.f = r;
    this.scope = { up: null, m: new Map() };
    this.scope.later = new Map();
    r.body = [this.statement(r.decl)];
    if (r.returns) no();
    for (const f of this.fns.values()) if (f !== r) {
      const d = f.decl;
      f.params = d.params.map((p) => ({ name: p.name, ty: p.ann ? this.annOf(p.ann, p, p.name) : null, ann: p.ann ? this.annOf(p.ann, p, p.name) : null, param: true, assigned: false }));
      f.ret = d.ret && !["void", "nil"].includes(d.ret.name) ? this.annOf(d.ret, d, "->") : null;
      f.annRet = !!d.ret;
      if (f.ret && typeof f.ret === "object") no();
      const own = f.params.slice();
      this.f = f; f.vars = own;
      this.scope = { up: null, m: new Map(f.params.map((p) => [p.name, p])) };
      f.body = this.block(d.body);
    }
    const fns = [...this.fns.values()];
    this.guess(fns);
    this.solve(fns);
    // the variables that the loop changes go back through this list
    this.outs = r.params.filter((p) => p.assigned);
    for (const p of this.outs) if (typeof p.ty !== "string") no();
    if (this.outs.length) {
      const out = { name: "$out", ty: { arr: "float" }, param: true, assigned: false, out: true };
      r.params.push(out); r.vars.push(out);
      r.body = [...r.body, ...this.outs.map((p, i) => ({ k: "store", arr: { k: "var", v: out, at: {} }, i: { k: "num", x: i, float: false, at: {} }, op: null, e: { k: "var", v: p, at: {} }, at: {} }))];
    } else if (!this.stores) no(); // a loop that changes nothing
    return fns;
  }

  // ---------- the types of the parameters, from how they are used ----------
  guess(fns) {
    const all = new Map(); // variable -> { level: 0 a value, 1 a list, 2 a list of lists; whole; truth; bool }
    const of = (v) => { if (!all.has(v)) all.set(v, { level: 0, whole: false, math: false, truth: false, bool: false }); return all.get(v); };
    let changed = true;
    const up = (v, key, x) => { const o = of(v); if (typeof x === "number" ? o[key] < x : o[key] !== x) { o[key] = x; changed = true; } };
    const level = (n, l) => { if (l > 2) no(); if (n.k === "var") up(n.v, "level", l); else if (n.k === "idx") level(n.arr, l + 1); };
    const base = (n) => { while (n && n.k === "idx") n = n.arr; return n && n.k === "var" ? n.v : null; };
    // a whole number is needed here
    const whole = (n) => {
      if (!n) return;
      if (n.k === "var") up(n.v, "whole", true);
      else if (n.k === "idx") { const v = base(n); if (v) up(v, "whole", true); }
      else if (n.k === "bin" && n.op !== "/") { whole(n.a); whole(n.b); }
      else if (n.k === "neg" || n.k === "bnot") whole(n.a);
      else if (n.k === "cond" || n.k === "pick" || n.k === "mm") { whole(n.a); whole(n.b); }
    };
    const truth = (n) => { if (n.k === "and" || n.k === "or") { truth(n.a); truth(n.b); } else if (n.k === "not") truth(n.a); else if (n.k === "var" || n.k === "idx") { const v = base(n); if (v) up(v, "truth", true); } };
    const isBool = (n) => ["bool", "cmp", "not"].includes(n.k) || ((n.k === "var" || n.k === "idx") && base(n) && of(base(n)).bool) || ((n.k === "and" || n.k === "or") && isBool(n.a) && isBool(n.b)) || (n.k === "cond" && isBool(n.a) && isBool(n.b));
    const math = (n) => { if (n && (n.k === "var" || n.k === "idx")) { const v = base(n); if (v) up(v, "math", true); } };
    for (let round = 0; round < 40; round++) {
      if (!changed) {
        // only used as true or false, and never in math: it is a bool, and so is what it is copied to
        for (const [v, o] of all) if (o.truth && !o.math && !o.whole && !o.bool) up(v, "bool", true);
        if (!changed) break;
      }
      changed = false;
      for (const f of fns) walk(f.body, (n) => {
        switch (n.k) {
          case "idx": level(n.arr, 1 + (0)); whole(n.i); break;
          case "store":
            level(n.arr, 1); whole(n.i); this.stores = true;
            { const v = base(n.arr); if (v) { if (isBool(n.e)) up(v, "bool", true); if (of(v).whole) whole(n.e); if (n.op) up(v, "math", true); if (n.op && ["%", "//", "&", "|", "^", "<<", ">>", ">>>"].includes(n.op)) { up(v, "whole", true); whole(n.e); } } }
            break;
          case "len": level(n.arr, 1); break;
          case "each": level(n.arr, 1 + of(n.v).level); { const v = base(n.arr); if (v) for (const key of ["whole", "math", "truth"]) if (of(n.v)[key]) up(v, key, true); if (v && of(v).bool) up(n.v, "bool", true); } break;
          case "for": whole(n.a); whole(n.b); break;
          case "make": whole(n.a); whole(n.b); whole(n.n); break;
          case "decl": case "set": {
            const o = of(n.v);
            if (o.level > 0) level(n.e, o.level);
            if (n.e.k === "var" && of(n.e.v).level > o.level) up(n.v, "level", of(n.e.v).level);
            if (o.whole) whole(n.e);
            if (isBool(n.e)) up(n.v, "bool", true);
            break;
          }
          case "bin":
            math(n.a); math(n.b);
            if (["&", "|", "^", "<<", ">>", ">>>"].includes(n.op) || ((n.op === "%" || n.op === "//") && !(n.b.k === "num" && n.b.float) && !(n.a.k === "num" && n.a.float))) { whole(n.a); whole(n.b); }
            break;
          case "neg": math(n.a); break;
          case "if": case "while": case "cond": truth(n.c); break;
          case "not": case "and": case "or": truth(n); break;
          case "call": n.args.forEach((a, i) => {
            const p = n.fn.params[i], o = of(p);
            if (o.level > 0 || (p.ann && typeof p.ann === "object")) level(a, p.ann && p.ann.mat ? 2 : Math.max(1, o.level));
            if (o.whole || p.ann === "int") whole(a);
            if (isBool(a)) up(p, "bool", true);
          }); break;
        }
      });
    }
    for (const f of fns) for (const p of f.params) {
      if (p.ann) continue;
      const o = of(p), ann = p.info && (p.info.ann || (p.info.hoisted && p.info.hoisted.ann) || p.info.full);
      let one = o.whole ? "int" : o.bool || (o.truth && !o.math) ? "bool" : "float";
      if (o.bool && (o.math || o.whole)) no();
      // var k = 0, or var s = 0.0, where the variable begins
      const first = p.info && p.info.hoisted && p.info.hoisted.type === "VarDecl" && p.info.hoisted.value;
      if (o.level === 0 && one === "float" && p.assigned && first && first.type === "Num" && !first.float && Number.isInteger(first.value)) p.maybe = one = "int";
      if (ann) { const t = ann.kind === "name" && !ann.optional ? { int: "int", float: "float", num: "float", bool: "bool" }[ann.name] : null; if (t && o.level === 0) { one = t; if (!p.info.full) p.ann = t; } if (o.level === 1 && ann.kind === "list" && ann.of && ann.of.kind === "name") one = { int: "int", float: "float", num: "float", bool: "bool" }[ann.of.name] || one; }
      if (p.info && p.info.pann) { const t = { int: "int", float: "float", num: "float", bool: "bool" }[p.info.pann]; if (o.level === 0) { if (!t) no(); one = t; } }
      if (p.info && o.level === 0 && (p.info.t === "str" || p.info.t === "bool" && one !== "bool")) no();
      p.ty = o.level === 2 ? { mat: one } : o.level === 1 ? { arr: one } : one;
    }
  }
  // the other variables, and the results of the functions, until nothing changes
  solve(fns) {
    for (let again = true, n = 0; again; n++) {
      if (n > 12) no();
      again = false;
      for (const f of fns) if (!f.annRet) f.ret = null;
      if (fns.length > 1) for (let k = 0; k < 20; k++) {
        const before = JSON.stringify(fns.map((f) => f.ret));
        for (const f of fns) this.loose(f);
        for (const f of fns) if (f !== this.region && !f.annRet) {
          let ret = null;
          walk(f.body, (x) => { if (x.k === "ret") { const ty = x.e ? this.ty(x.e) : no(); if (!ty) return; if (typeof ty !== "string") no(); if (ret && ret !== ty && !(isNum(ret) && isNum(ty))) no(); ret = !ret || ret === ty ? ty : "float"; } });
          if (ret) f.ret = ret;
        }
        if (JSON.stringify(fns.map((f) => f.ret)) === before) break;
      }
      for (const f of fns) super.types(f);
      // var s = 0, and then s += x with a float: the variable is a float from the start
      for (const f of fns) walk(f.body, (x) => {
        if ((x.k === "set" || x.k === "decl") && x.v.param && x.v.ty === "int" && !x.v.ann && this.ty(x.e) === "float") { x.v.ty = "float"; again = true; }
        if (x.k === "set" && x.v.param && isNum(x.v.ty) !== isNum(this.ty(x.e))) no();
      });
    }
  }
  loose(f) { try { super.types(f); } catch (e) { if (e !== NO) throw e; } }
  ty(n) {
    if (n.k === "call" && !n.fn.ret && !n.alone) return null;
    if (n.k === "idx") { const a = this.ty(n.arr); return !a ? null : a.arr ? a.arr : a.mat ? { arr: a.mat } : no(); }
    return super.ty(n);
  }

  // ---------- how much work there is: JavaScript that works it out before the loop ----------
  // About one unit for each operation. null: it cannot be known
  size(n, depth = 0) {
    if (!n || depth > 12) return null;
    const go = (x) => this.size(x, depth + 1);
    switch (n.k) {
      case "num": return num(n.x);
      case "var":
        if (n.v.param) return typeof n.v.ty === "string" && n.v.ty !== "bool" && !n.v.local ? `__v.num(${n.v.js})` : null;
        if (n.v.mid) return n.v.mid;
        return n.v.init && !n.v.assigned ? go(n.v.init) : null;
      case "len": {
        let a = n.arr, rows = 0;
        while (a.k === "idx") { a = a.arr; rows++; }
        if (a.k === "var" && !a.v.param && a.v.init) return go({ ...n, arr: a.v.init });
        if (a.k === "var" && !a.v.param && a.v.over) return go({ ...n, arr: { k: "idx", arr: a.v.over, i: null } });
        return a.k === "var" && a.v.param ? `__v.size(${a.v.js}, ${rows})` : null;
      }
      case "bin": { if (!["+", "-", "*", "/", "//"].includes(n.op)) return n.op === "%" ? (() => { const b = go(n.b); return b && `(${b} / 2)`; })() : null; const a = go(n.a), b = go(n.b); return a && b ? `(${a} ${n.op === "//" ? "/" : n.op} ${b})` : null; }
      case "neg": { const a = go(n.a); return a && `(-${a})`; }
      case "toint": case "tofloat": case "un": { const a = go(n.a); return a && (n.op === "sqrt" ? `Math.sqrt(${a})` : a); }
      case "pick": case "mm": { const a = go(n.a), b = go(n.b); return a && b ? `Math.${n.op}(${a}, ${b})` : a || b; }
    }
    return null;
  }
  cost(list, seen = []) {
    let flat = 0; const parts = [];
    const add = (c) => { if (typeof c === "number") flat += c; else { flat += c.flat; parts.push(...c.parts); } };
    const times = (trip, c) => { const inner = [num(c.flat + 1), ...c.parts].join(" + "); parts.push(`__v.many(${trip}) * (${inner})`); };
    const ex = (n) => { if (n) walk(n, (m) => {
      if (m.k === "idx") flat += 2; else if (m.k === "js") flat += 8; else if (["bin", "cmp", "un", "pick", "mm"].includes(m.k)) flat += 1;
      else if (m.k === "call" && !seen.includes(m.fn) && seen.length < 4) {
        m.fn.params.forEach((p) => { p.local = true; });
        add(this.cost(m.fn.body, [...seen, m.fn]));
      } else if (m.k === "make") { const t = m.n ? this.size(m.n) : this.size(this.minus(m.b, m.a)); if (t) parts.push(`__v.many(${t}) * 3`); }
    }); };
    for (const s of list || []) switch (s.k) {
      case "decl": s.v.init = s.e; ex(s.e); break;
      case "set": ex(s.e); flat += 1; break;
      case "store": ex(s.arr); ex(s.i); ex(s.e); flat += 2; break;
      case "if": ex(s.c); add(this.cost(s.a, seen)); if (s.b) add(this.cost(s.b, seen)); break;
      case "group": add(this.cost(s.body, seen)); break;
      case "expr": case "ret": ex(s.e); break;
      case "for": {
        const a = this.size(s.a), b = this.size(s.b);
        s.v.mid = a && b && !s.v.assigned ? `((${a} + ${b}) / 2)` : null;
        const c = this.cost(s.body, seen);
        times(a && b ? `(${b} - ${a}) / ${s.step}` : "10", c);
        this.deep = true;
        break;
      }
      case "each": { s.v.over = s.arr; const n = this.size({ k: "len", arr: s.arr }); times(n || "10", this.cost(s.body, seen)); break; }
      case "while": {
        // while i < n { ...; i += 1 }
        let trip = null;
        walk(s.c, (m) => {
          if (trip || m.k !== "cmp") return;
          // i < n, or i * i <= n
          const square = m.a.k === "bin" && m.a.op === "*" && m.a.a.k === "var" && m.a.b.k === "var" && m.a.a.v === m.a.b.v, at = square ? m.a.a : m.a;
          if (at.k !== "var") return;
          let step = null;
          walk(s.body, (x) => { if (x.k === "set" && x.v === at.v && (x.op === "+" || x.op === "-")) { const by = this.size(x.rhs); if (by) step = x.op === "+" ? by : `(-${by})`; } });
          const from = at.v.param ? this.size(at) : at.v.init ? this.size(at.v.init) : null, to = this.size(m.b);
          if (step && from && to) trip = `(${square ? `Math.sqrt(${to})` : to} - ${from}) / ${step}`;
        });
        const c = this.cost(s.body, seen); ex(s.c);
        times(trip || "10", c);
        if (!trip) this.unknown = true;
        break;
      }
    }
    return { flat, parts };
  }
  minus(a, b) { return { k: "bin", op: "-", a, b }; }
}

/**
 * host: { scope, topScope, top: names of the file, id(name), field(prop) -> JavaScript or null, useNames }
 * Gives null, or { bytes, imports, spec, args: [JavaScript], outs: [[JavaScript, type]], cost: JavaScript, simd }
 */
export function compileLoop(loop, host) {
  // quick look first: most loops have something that is not a number, or are only one pass over a list
  if (!maybe(loop)) return null;
  const a = new Auto(null, loop, host);
  try {
    const res = a.compile(), r = a.region;
    const c = a.cost(r.body.slice(0, 1));
    const lists = r.params.some((p) => typeof p.ty === "object" && !p.out);
    const nested = (() => { let n = 0; walk(r.body[0], (x) => { if (["for", "while", "each", "call", "make"].includes(x.k)) n++; }); return n > 1; })();
    // one pass over lists: copying them costs as much as the loop
    if (!nested && lists) return null;
    return {
      bytes: res.bytes, imports: res.imports, simd: res.fns[0].simd,
      spec: [res.fns[0].params, res.fns[0].rand, a.outs.length],
      args: r.params.filter((p) => !p.out).map((p) => p.js),
      outs: a.outs.map((p) => [p.js, p.ty]),
      cost: [num(c.flat), ...c.parts].join(" + "),
    };
  } catch (e) {
    if (e === NO) return null;
    throw e;
  }
}
const FINE = new Set(["For", "While", "Block", "If", "VarDecl", "Assign", "ExprStmt", "Break", "Continue", "Throw", "Num", "Bool", "Paren", "Name", "Unary", "Binary", "Cond", "IfExpr", "Index", "Member", "Self", "Call", "New", "Comprehension", "Range", "List"]);
function maybe(n, inThrow = false) {
  if (!n || typeof n !== "object") return true;
  if (Array.isArray(n)) return n.every((x) => maybe(x));
  if (typeof n.type === "string") {
    if (n.type === "Throw") return true;
    if (!FINE.has(n.type)) return false;
    if (n.type === "Call" && n.callee.type === "Name" && ["print", "str", "repr", "input", "map", "filter", "push"].includes(n.callee.name)) return false;
  }
  for (const k in n) if (k !== "line" && k !== "col" && k !== "ann" && typeof n[k] === "object" && !maybe(n[k])) return false;
  return true;
}
