// VelloScript type checker: finds type errors before the program runs.
//
// It reports only what is sure to go wrong when that line runs: a value that can never fit a written type,
// math that can never work on its operands, a call to a known function with a wrong argument or the wrong
// number of arguments, a method that a class does not have. Anything it cannot know (values from other
// files, from JavaScript or Python, untyped parameters) has the type `any` and is never an error.
//
// Three passes: bind (scopes, declarations, assignments, returns), infer (types of untyped variables and
// function results, repeated until they stop changing), check (reports problems with the final types).
import { VeloError } from "./lexer.js";
import { t } from "./i18n.js";
import { isLocalUse, useName, findDecl, classChain, declId } from "./modules.js";

const ANY = { k: "any" }, NEVER = { k: "never" };
const P = (k) => ({ k });
const INT = P("int"), NUM = P("num"), FRAC = P("frac"), STR = P("str"), BOOL = P("bool"), NIL = P("nil");
const BIGINT = P("bigint"), RANGE = P("range"), FN = { k: "fn" };
const list = (of = ANY) => ({ k: "list", of });
const map = (of = ANY) => ({ k: "map", of });
const set = (of = ANY) => ({ k: "set", of });
const NUMERIC = new Set(["int", "num", "frac", "bool", "bigint"]);
const MAX_UNION = 6;

function key(ty) {
  switch (ty.k) {
    case "list": case "map": case "set": return `${ty.k}<${key(ty.of)}>`;
    case "inst": case "class": return `${ty.k}:${ty.cls.id}`;
    case "enumv": case "enum": return `${ty.k}:${ty.e.id}`;
    case "fn": return ty.decl ? `fn:${ty.decl.id}` : "fn";
    case "ext": case "extc": return `${ty.k}:${ty.id}`;
    case "union": return ty.of.map(key).sort().join("|");
    default: return ty.k;
  }
}
const same = (a, b) => key(a) === key(b);
function members(ty) { return ty.k === "union" ? ty.of : [ty]; }
function join(...tys) {
  const out = new Map();
  for (const ty of tys) for (const m of members(ty)) {
    if (m.k === "any") return ANY;
    if (m.k === "never") continue;
    out.set(key(m), m);
  }
  // int and num together are just num; frac with num is num
  if (out.has("num")) { out.delete("int"); out.delete("frac"); }
  if (out.has("int") && out.has("frac")) { out.delete("int"); out.delete("frac"); out.set("num", NUM); }
  const all = [...out.values()];
  if (!all.length) return NEVER;
  if (all.length === 1) return all[0];
  if (all.length > MAX_UNION) return ANY;
  return { k: "union", of: all };
}
const isAny = (ty) => ty.k === "any";
const isVoid = (ann) => ann && ann.kind === "name" && (ann.name === "void" || ann.name === "any") && !ann.optional;
const unknownish = (m) => m.k === "any" || m.k === "never" || m.k === "inst" || m.k === "ext" || m.k === "extc";

// how a type is written in a message
function show(ty) {
  switch (ty.k) {
    case "num": case "frac": return "float";
    case "list": return ty.of.k === "any" || ty.of.k === "never" ? "list" : `[${show(ty.of)}]`;
    case "map": return "map";
    case "set": return "set";
    case "inst": return ty.cls.name;
    case "ext": return ty.name;
    case "extc": return `${ty.kind} ${ty.name}`;
    case "class": return `class ${ty.cls.name}`;
    case "enumv": return ty.e.name;
    case "enum": return `enum ${ty.e.name}`;
    case "union": return [...new Set(ty.of.map(show))].join(" | ");
    case "fn": return "fn";
    default: return ty.k;
  }
}

class Scope {
  constructor(parent, kind) { this.parent = parent; this.kind = kind; this.vars = new Map(); }
  lookup(name) { for (let s = this; s; s = s.parent) if (s.vars.has(name)) return s.vars.get(name); return null; }
}

let ids = 0;
const BUILTIN_RET = {
  len: INT, str: STR, repr: STR, type: STR, input: STR, chr: STR, hex: STR, bin: STR, format: STR, join: STR,
  int: INT, ord: INT, hash: INT, floor: INT, ceil: INT, round: INT,
  bool: BOOL, same: BOOL, is_object: BOOL, all: BOOL, any: BOOL, isnil: BOOL, is_int: BOOL, is_float: BOOL, is_str: BOOL, is_list: BOOL, is_map: BOOL, is_fn: BOOL,
  float: NUM, num: NUM, sqrt: NUM, bigint: BIGINT, range: RANGE, keys: list(), values: list(), items: list(),
  split: list(STR), char_list: list(STR), list: list(), dict: map(), set: set(), enumerate: list(), zip: list(),
};
const BUILTIN_VALUE = { pi: NUM, inf: NUM, nan: NUM, argv: list(STR) };

export function typecheck(program, opts = {}) {
  return new Checker(opts).run(program);
}

// an expression that only works a value out: nothing in it can change anything. A line of these
// after a `return a` or a `let x = a` is the mistake this finds: a line that starts with an
// operator does not continue the line above.
function pureValue(e) {
  if (!e || typeof e !== "object") return false;
  switch (e.type) {
    case "Binary": return !!e.op && !["&&", "||", "and", "or", "??"].includes(e.op) && pureValue(e.left) && pureValue(e.right);
    case "Unary": return e.op !== "await" && pureValue(e.arg ?? e.expr ?? e.operand);
    case "Num": case "Str": case "Bool": case "Nil": case "Name": return true;
    default: return false;
  }
}

class Checker {
  constructor(opts) {
    this.opts = opts;
    this.problems = [];
    this.scopeOf = new Map(); // Name / Self node -> scope or class
    this.inferred = []; // bindings and functions whose types are worked out by the fixpoint
    this.fnStack = [];
    this.classStack = [];
    this.reported = new Set();
    this.setMembers = new Set(); // names written as obj.name = ... anywhere: objects can get new fields
  }
  run(program) {
    const top = new Scope(null, "top");
    this.bindBody(program.body, top);
    this.solve();
    this.checking = true;
    this.fnStack = []; this.classStack = [];
    this.checkStmts(program.body);
    return this.problems;
  }
  problem(node, msg) {
    const line = node?.line ?? 0, col = node?.col ?? 0;
    const k = `${line}:${col}:${msg}`;
    if (this.reported.has(k)) return;
    this.reported.add(k);
    this.problems.push(new VeloError(msg, line, col, this.opts.file));
  }

  // ---------------- pass 1: bind ----------------
  newBinding(scope, name, b) {
    b.id = ++ids; b.name = name; b.assigns = b.assigns || [];
    scope.vars.set(name, b);
    return b;
  }
  hoist(body, scope) {
    for (const s of body) {
      if (!s) continue;
      if (s.type === "FnDecl") this.newBinding(scope, s.name, { kind: "fn", fn: this.fnInfo(s, scope) });
      else if (s.type === "ClassDecl") this.newBinding(scope, s.name, { kind: "class", cls: this.classInfo(s, scope) });
      else if (s.type === "EnumDecl") this.newBinding(scope, s.name, { kind: "enum", e: { id: ++ids, name: s.name, members: new Set(s.members.map((m) => m.name)) } });
      else if (s.type === "TypeDecl") this.newBinding(scope, s.name, { kind: "type", ann: s.ty, scope });
      else if (s.type === "VarDecl") {
        if (s.target && s.target.type === "Name") {
          const b = this.newBinding(scope, s.target.name, { kind: s.kind, ann: s.ann, decl: s, scope });
          s.__binding = b;
          if (!s.ann) { b.inferred = true; b.cur = NEVER; this.inferred.push(b); }
        } else for (const n of this.patternNames(s.target)) this.newBinding(scope, n, { kind: s.kind, fixed: ANY });
      } else if (s.type === "Use") {
        // another file of the program, when the velo command can read it: opts.modules(source) gives its record
        const mod = this.opts.modules && isLocalUse(s) ? this.opts.modules(s.source) : null;
        if (s.names) for (const n of s.names) this.newBinding(scope, n.as, { kind: "let", fixed: ANY, ext: mod ? findDecl(mod, n.name, true) : null });
        else {
          this.newBinding(scope, useName(s), { kind: "let", fixed: ANY, mod });
        }
      }
    }
  }
  listTargetNames(t) { return t.type === "Name" ? [t.name] : t.type === "List" ? t.items.flatMap((x) => this.listTargetNames(x)) : []; }
  patternNames(p) {
    if (!p) return [];
    if (p.type === "Name") return [p.name];
    if (p.type === "ListPattern" || p.type === "MapPattern") return (p.names || []).flatMap((n) => (typeof n === "string" ? [n] : n && n.name ? [n.name] : n && (n.list || n.map) ? this.patternNames({ type: "ListPattern", names: n.list || n.map }) : n && n.type ? this.patternNames(n) : []));
    if (Array.isArray(p)) return p.flatMap((x) => this.patternNames(x));
    return [];
  }
  // the default values inside a pattern: let {a = f()} = m
  patternDefaults(p, use) { for (const n of p.names || []) if (n && typeof n === "object") { if (n.def) use(n.def); if (n.list || n.map) this.patternDefaults({ names: n.list || n.map }, use); } }
  fnInfo(f, scope) {
    const info = { id: ++ids, node: f, scope, returns: [], params: f.params || [], ret: f.ret, decorated: !!(f.decorators && f.decorators.length), gen: !!f.gen, isAsync: !!f.isAsync };
    f.__info = info;
    if (!f.ret && !info.gen && !info.isAsync) { info.inferred = true; info.cur = NEVER; this.inferred.push(info); }
    return info;
  }
  classInfo(c, scope) {
    const info = { id: ++ids, name: c.name, node: c, scope, fields: new Map(), methods: new Map(), statics: new Map(), accessors: new Map(), parentNode: c.parent, decorated: !!(c.decorators && c.decorators.length) };
    for (const f of c.fields) (f.isStatic ? info.statics : info.fields).set(f.name, f);
    for (const m of c.methods) { (m.isStatic ? info.statics : info.methods).set(m.name, m); }
    // get and set are used like fields; the type is the one the getter gives, or the one the setter takes
    for (const m of c.accessors || []) {
      const all = m.isStatic ? info.statics : info.accessors, old = all.get(m.name), ann = m.accessor === "get" ? m.ret : m.params[0].ann;
      all.set(m.name, { name: m.name, ann: (m.accessor === "get" && ann) || (old && old.ann) || ann || null });
    }
    c.__info = info;
    return info;
  }
  parentOf(cls) {
    if (!cls.parentNode) return null;
    if (cls.parentNode.type !== "Name") return "unknown";
    const b = cls.scope.lookup(cls.parentNode.name);
    return b && b.kind === "class" ? b.cls : "unknown";
  }
  findField(cls, name) {
    for (let c = cls, n = 0; c && c !== "unknown" && n < 50; c = this.parentOf(c), n++) if (c.fields.has(name) || c.accessors.has(name)) return { cls: c, f: c.fields.get(name) || c.accessors.get(name) };
    return null;
  }
  findMethod(cls, name) {
    for (let c = cls, n = 0; c && c !== "unknown" && n < 50; c = this.parentOf(c), n++) if (c.methods.has(name)) return { cls: c, m: c.methods.get(name) };
    return null;
  }
  // true when every class in the chain is known, so a missing member is really missing
  closedClass(cls) {
    for (let c = cls, n = 0; n < 50; n++) {
      if (c === "unknown" || c.decorated || c.node.isPub) return false; // other files can add members to a pub class
      const p = this.parentOf(c);
      if (!p) return true;
      c = p;
    }
    return false;
  }

  bindBody(body, scope) { this.hoist(body, scope); for (const s of body) this.bindStmt(s, scope); }
  bindBlock(block, scope, kind = "block") {
    const sc = new Scope(scope, kind);
    if (block && block.type === "Block") this.bindBody(block.body, sc);
    else if (block) this.bindExpr(block, sc);
    return sc;
  }
  bindStmt(s, scope) {
    if (!s) return;
    switch (s.type) {
      case "VarDecl": if (s.value) this.bindExpr(s.value, scope); if (s.target && s.target.type !== "Name") this.patternDefaults(s.target, (d) => this.bindExpr(d, scope)); break;
      case "FnDecl": this.bindFn(s, scope); break;
      case "ClassDecl": {
        const info = s.__info;
        if (s.parent) this.bindExpr(s.parent, scope);
        this.classStack.push(info);
        const cs = new Scope(scope, "class");
        for (const f of s.fields) if (f.value) this.bindExpr(f.value, cs);
        for (const m of [...s.methods, ...(s.accessors || [])]) this.bindFn(m, cs, info);
        this.classStack.pop();
        break;
      }
      case "EnumDecl": for (const m of s.members) if (m.value) this.bindExpr(m.value, scope); break;
      case "ExprStmt": this.bindExpr(s.expr, scope); break;
      case "Assign": {
        this.bindExpr(s.value, scope);
        this.bindExpr(s.target, scope);
        if (s.target.type === "Member") this.setMembers.add(s.target.prop);
        if (s.target.type === "List") for (const n of this.listTargetNames(s.target)) { const b = scope.lookup(n); if (b) b.fixed = ANY; }
        if (s.target.type === "Name") {
          const b = scope.lookup(s.target.name);
          if (b) b.assigns.push({ op: s.op, value: s.value, target: s.target });
        }
        break;
      }
      case "Return": {
        if (s.arg) this.bindExpr(s.arg, scope);
        const fn = this.fnStack[this.fnStack.length - 1];
        if (fn) fn.returns.push(s);
        break;
      }
      case "If": this.bindExpr(s.test, scope); this.bindBlock(s.cons, scope); if (s.alt) { if (s.alt.type === "If") this.bindStmt(s.alt, scope); else this.bindBlock(s.alt, scope); } break;
      case "While": this.bindExpr(s.test, scope); this.bindBlock(s.body, scope); break;
      case "For": {
        this.bindExpr(s.iter, scope);
        if (s.step) this.bindExpr(s.step, scope);
        const sc = new Scope(scope, "block");
        s.names.forEach((n, i) => this.newBinding(sc, n, { kind: "let", forOf: s, index: i, of: s.names.length }));
        this.hoist(s.body.body, sc);
        for (const x of s.body.body) this.bindStmt(x, sc);
        break;
      }
      case "Try": {
        this.bindBlock(s.body, scope);
        if (s.handler) { const sc = new Scope(scope, "block"); if (s.param) this.newBinding(sc, s.param, { kind: "let", fixed: ANY }); this.hoist(s.handler.body, sc); for (const x of s.handler.body) this.bindStmt(x, sc); }
        if (s.finalizer) this.bindBlock(s.finalizer, scope);
        break;
      }
      case "Throw": case "Defer": this.bindAny(s.arg ?? s.body, scope); break;
      case "Block": this.bindBlock(s, scope); break;
      default: this.bindAny(s, scope);
    }
  }
  bindAny(x, scope) {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) { for (const y of x) this.bindAny(y, scope); return; }
    if (x.type === "Block") return void this.bindBlock(x, scope);
    if (x.type && /^[A-Z]/.test(x.type)) {
      if (["VarDecl", "FnDecl", "ClassDecl", "Assign", "Return", "If", "While", "For", "Try", "ExprStmt"].includes(x.type)) return this.bindStmt(x, scope);
      return this.bindExpr(x, scope);
    }
    for (const v of Object.values(x)) this.bindAny(v, scope);
  }
  bindFn(f, scope, cls = null) {
    const info = f.__info || this.fnInfo(f, scope);
    info.cls = cls;
    const sc = new Scope(scope, "fn");
    for (const p of f.params || []) {
      if (p.def) this.bindExpr(p.def, scope);
      this.newBinding(sc, p.name, { kind: "param", ann: p.ann, rest: p.rest, scope });
    }
    this.fnStack.push(info);
    if (f.body && f.body.type === "Block") this.bindBody(f.body.body, new Scope(sc, "block"));
    else if (f.body) { this.bindExpr(f.body, sc); info.exprBody = f.body; info.exprScope = sc; }
    this.fnStack.pop();
  }
  bindExpr(e, scope) {
    if (!e || typeof e !== "object") return;
    if (e.type === "Extern") this.hasExtern = true; // JavaScript, Python or C++ code can change any variable
    switch (e.type) {
      case "Name": this.scopeOf.set(e, scope); return;
      case "Self": case "Super": this.scopeOf.set(e, this.classStack[this.classStack.length - 1] || null); return;
      case "Lambda": this.bindFn(e, scope, this.classStack[this.classStack.length - 1] || null); return;
      case "Comprehension": {
        this.bindExpr(e.iter, scope);
        const sc = new Scope(scope, "block");
        e.names.forEach((n, i) => this.newBinding(sc, typeof n === "string" ? n : n.name, { kind: "let", forOf: e, index: i, of: e.names.length }));
        this.bindExpr(e.expr, sc); if (e.cond) this.bindExpr(e.cond, sc);
        return;
      }
      case "Match": {
        this.bindExpr(e.subject, scope);
        for (const arm of e.arms) {
          const sc = new Scope(scope, "block");
          for (const p of arm.patterns) this.bindPattern(p, sc);
          if (arm.guard) this.bindExpr(arm.guard, sc);
          if (arm.body && arm.body.type === "Block") this.bindBody(arm.body.body, new Scope(sc, "block"));
          else this.bindExpr(arm.body, sc);
        }
        return;
      }
      case "Block": this.bindBlock(e, scope); return;
    }
    for (const [k, v] of Object.entries(e)) {
      if (k === "type" || k === "line" || k === "col" || k === "file") continue;
      if (Array.isArray(v)) for (const x of v) this.bindAny(x, scope);
      else if (v && typeof v === "object") this.bindAny(v, scope);
    }
  }
  bindPattern(p, sc) {
    if (!p) return;
    if (p.kind === "bind") this.newBinding(sc, p.name, { kind: "let", fixed: ANY });
    else if (p.kind === "type") { if (p.ref) this.bindExpr(p.ref, sc); if (p.bind) this.newBinding(sc, p.bind, { kind: "let", pat: p, scope: sc }); }
    else if (p.kind === "list") { for (const x of p.items) this.bindPattern(x, sc); if (p.rest) this.newBinding(sc, p.rest, { kind: "let", fixed: list() }); }
    else if (p.kind === "map") for (const k of p.keys) this.bindPattern(k.pat, sc);
    else if (p.kind === "value") this.bindExpr(p.value, sc);
    else if (p.kind === "range") { this.bindExpr(p.start, sc); this.bindExpr(p.end, sc); }
  }

  // ---------------- pass 2: infer ----------------
  solve() {
    for (let round = 0; round < 12; round++) {
      let changed = false;
      for (const x of this.inferred) {
        const next = x.fn === undefined && x.returns ? this.fnResult(x) : this.bindingResult(x);
        if (!same(next, x.cur)) { x.cur = next; changed = true; }
      }
      if (!changed) return;
    }
    for (const x of this.inferred) x.cur = ANY; // did not settle: say nothing about these
  }
  bindingResult(b) {
    const parts = [];
    if (b.decl && b.decl.value) parts.push(this.infer(b.decl.value));
    else if (b.decl) parts.push(NIL);
    for (const a of b.assigns) parts.push(this.assignedType(b, a));
    return join(...parts);
  }
  assignedType(b, a) {
    const v = this.infer(a.value);
    if (!a.op || a.op === "=") return v;
    if (a.op === "??=") return join(...members(this.bindingType(b)).filter((m) => m.k !== "nil"), v);
    return this.binResult(a.op.slice(0, -1), this.bindingType(b), v).ty;
  }
  fnResult(info) {
    if (info.exprBody) return this.infer(info.exprBody);
    const parts = info.returns.map((r) => (r.arg ? this.infer(r.arg) : NIL));
    const body = info.node.body && info.node.body.body;
    const last = body && body[body.length - 1];
    if (!last || !["Return", "Throw"].includes(last.type)) parts.push(NIL);
    return join(...parts);
  }
  bindingType(b) {
    if (!b) return ANY;
    if (b.fixed) return b.fixed;
    if (b.kind === "fn") return { k: "fn", decl: b.fn };
    if (b.kind === "class") return { k: "class", cls: b.cls };
    if (b.kind === "enum") return { k: "enum", e: b.e };
    if (b.kind === "type") return ANY;
    if (b.forOf) return this.elemOf(b.forOf, b.index, b.of);
    if (b.pat) return this.annType({ kind: "name", name: b.pat.name }, b.scope);
    if (b.ann) return b.rest ? list(this.annType(b.ann, b.scope)) : this.annType(b.ann, b.scope);
    if (b.kind === "param") return b.rest ? list() : ANY;
    if (this.hasExtern && b.kind === "var") return ANY;
    if (b.inferred) return b.cur;
    return ANY;
  }
  elemOf(forNode, index, count) {
    const it = this.infer(forNode.iter);
    const out = [];
    for (const m of members(it)) {
      if (count === 1) {
        if (m.k === "range") out.push(INT);
        else if (m.k === "list" || m.k === "set") out.push(m.of);
        else if (m.k === "str") out.push(STR);
        else if (m.k === "map") out.push(STR);
        else if (m.k === "never") continue;
        else return ANY;
      } else if (count === 2 && index === 0 && m.k === "list" && !forNode.pairsMaybe) {
        return ANY; // index, or the first item of a pair
      } else return ANY;
    }
    return join(...out);
  }
  // ---- names from other files. A declaration there is {rec, node}: the file's record and the node.
  // The type of an object of that class or a value of that enum is `ext`; the class or enum itself is `extc`.
  extType(d, label, depth = 0) {
    const n = d && d.node;
    if (!n) return ANY;
    if (n.type === "TypeDecl") return this.annType(n.ty, { rec: d.rec }, depth + 1);
    if (n.type === "EnumDecl") return { k: "ext", kind: "enum", name: label || n.name, id: declId(d), d };
    if (n.type === "ClassDecl" && !(n.decorators && n.decorators.length)) return { k: "ext", kind: "class", name: label || n.name, id: declId(d), d };
    return ANY;
  }
  // the declaration in another file that an expression names: Box (from use "./f" { Box }) or t.Box
  extDecl(e) {
    if (!e) return null;
    if (e.type === "Paren") return this.extDecl(e.expr);
    if (e.type === "Name") { const b = this.binding(e); return (b && b.ext) || null; }
    if (e.type === "Member" && !e.optional && e.obj.type === "Name") { const b = this.binding(e.obj); return b && b.mod ? findDecl(b.mod, e.prop, true) : null; }
    return null;
  }
  // the type of a value that comes from another file: t.Box(), t.Color.Red, t.make() (any when it is not sure)
  extInfer(e, depth = 0) {
    if (!e || depth > 10) return ANY;
    if (e.type === "Paren") return this.extInfer(e.expr, depth + 1);
    if ((e.type === "Call" && !e.optional) || e.type === "New") {
      const d = this.extDecl(e.callee), n = d && d.node;
      if (!n) return ANY;
      if (n.type === "ClassDecl") {
        // a class with an async init gives a promise
        const chain = classChain(d);
        return chain.some((c) => c === "unknown" || c.node.methods.some((m) => m.name === "init" && m.isAsync)) ? ANY : this.extType(d);
      }
      if (n.type === "FnDecl" && n.ret && !n.gen && !n.isAsync && !(n.decorators && n.decorators.length)) return this.annType(n.ret, { rec: d.rec });
      return ANY;
    }
    if (e.type === "Member" && !e.optional) {
      const d = this.extDecl(e.obj);
      if (d && d.node.type === "EnumDecl") return d.node.members.some((m) => m.name === e.prop) ? this.extType(d) : ANY;
    }
    const d = this.extDecl(e);
    if (d) {
      const ty = d.node.type === "ClassDecl" || d.node.type === "EnumDecl" ? this.extType(d) : ANY;
      return isAny(ty) ? ANY : { ...ty, k: "extc" };
    }
    if (e.type === "Name") { const b = this.binding(e); if (b && b.kind === "let" && b.decl && !b.ann) return this.extInfer(b.decl.value, depth + 1); }
    return ANY;
  }
  // is an object of the class src (chain of classes) one of the class with this id and name?
  extIsA(chain, id, name) {
    for (const c of chain) {
      if (c === "unknown") return true;
      if (id ? declId(c) === id : c.node.name === name) return true;
    }
    return false;
  }
  // can a value fit when one side comes from another file? Says false only when it is sure.
  extFits(src, dst) {
    if (src.k === "extc") {
      if (dst.k === "fn") return src.kind === "class";
      return dst.k === "map" ? src.kind === "enum" : dst.k === "any"; // an enum is an object with its values in it
    }
    if (src.k === "ext") {
      const cls = src.kind === "class";
      switch (dst.k) {
        case "ext": return cls && dst.kind === "class" ? this.extIsA(classChain(src.d), dst.id) : src.id === dst.id;
        // the other file can use this one too, so a class here with the same name may be the same class
        case "inst": return cls && this.extIsA(classChain(src.d), null, dst.cls.name);
        case "enumv": return !cls && src.name.split(".").pop() === dst.e.name;
        case "fn": return cls;
        case "map": return !cls;
        default: return false;
      }
    }
    // dst.k === "ext"
    if (src.k === "inst") {
      if (dst.kind === "enum") return false;
      for (let c = src.cls, n = 0; c && n < 50; n++) {
        if (c.name === dst.d.node.name) return true;
        const p = this.parentOf(c);
        if (p === "unknown") { const d = this.extDecl(c.parentNode); return d && d.node.type === "ClassDecl" ? this.extIsA(classChain(d), dst.id) : true; }
        c = p;
      }
      return false;
    }
    return src.k === "enumv" && dst.kind === "enum" && src.e.name === dst.d.node.name;
  }
  annType(ann, scope, depth = 0) {
    if (!ann || depth > 20) return ANY;
    let ty;
    if (ann.kind === "list") ty = list(this.annType(ann.of, scope, depth + 1));
    else if (ann.kind === "map") ty = map(this.annType(ann.of, scope, depth + 1));
    else if (ann.kind === "union") ty = join(...ann.of.map((a) => this.annType(a, scope, depth + 1)));
    else {
      const n = ann.name;
      const args = ann.args || [];
      switch (n) {
        case "int": ty = INT; break;
        case "float": case "num": ty = NUM; break;
        case "str": ty = STR; break;
        case "bool": ty = BOOL; break;
        case "nil": case "void": ty = NIL; break;
        case "fn": ty = FN; break;
        case "list": ty = list(args[0] ? this.annType(args[0], scope, depth + 1) : ANY); break;
        case "map": case "dict": ty = map(args[1] ? this.annType(args[1], scope, depth + 1) : ANY); break;
        case "set": ty = set(args[0] ? this.annType(args[0], scope, depth + 1) : ANY); break;
        case "any": ty = ANY; break;
        default: {
          if (scope && scope.rec) { ty = this.extType(findDecl(scope.rec, n), null, depth); break; } // written in another file
          const dot = n.indexOf(".");
          const b = scope && scope.lookup(dot > 0 ? n.slice(0, dot) : n);
          if (dot > 0) { ty = b && b.mod ? this.extType(findDecl(b.mod, n.slice(dot + 1), true), n, depth) : ANY; break; }
          if (b && b.ext) ty = this.extType(b.ext, n, depth);
          else if (b && b.kind === "class" && !b.cls.decorated) ty = { k: "inst", cls: b.cls };
          else if (b && b.kind === "enum") ty = { k: "enumv", e: b.e };
          else if (b && b.kind === "type") ty = this.annType(b.ann, b.scope, depth + 1);
          else ty = ANY;
        }
      }
    }
    if (ann.optional) ty = join(ty, NIL);
    return ty;
  }
  nameType(e) {
    const scope = this.scopeOf.get(e);
    const b = scope && scope.lookup(e.name);
    if (b) return this.bindingType(b);
    if (BUILTIN_VALUE[e.name]) return BUILTIN_VALUE[e.name];
    return ANY;
  }
  binding(e) {
    if (!e || e.type !== "Name") return null;
    const scope = this.scopeOf.get(e);
    return (scope && scope.lookup(e.name)) || null;
  }

  infer(e) {
    if (!e) return NIL;
    switch (e.type) {
      case "Num": return !e.float && Number.isInteger(e.value) ? INT : Number.isInteger(e.value) ? NUM : FRAC;
      case "Str": case "Template": return STR;
      case "Bool": return BOOL;
      case "Nil": return NIL;
      case "Paren": return this.infer(e.expr);
      case "Name": return this.nameType(e);
      case "Self": { const c = this.scopeOf.get(e); return c && !c.decorated ? { k: "inst", cls: c } : ANY; }
      case "List": {
        // the items of a list can change later (memo[i] = ..., xs.append(...)), so a list's item type is known
        // only where the list literal itself meets a written type: let xs: [int] = ["a"]
        if (!this.literal || e.items.some((x) => x && x.type === "Spread")) return list();
        this.literal = false;
        try { return list(e.items.length ? join(...e.items.map((x) => this.infer(x))) : NEVER); } finally { this.literal = true; }
      }
      case "Map": return map();
      case "Range": return RANGE;
      case "Comprehension": return this.literal ? list(this.infer(e.expr)) : list();
      case "Lambda": return { k: "fn", decl: e.__info };
      case "Cond": case "IfExpr": return join(this.infer(e.cons), this.infer(e.alt));
      case "Match": return e.arms.some((a) => a.body && a.body.type === "Block") ? ANY : join(...e.arms.map((a) => this.infer(a.body)), NIL);
      case "Unary": {
        if (e.op === "not") return BOOL;
        return this.unResult(e.op, this.infer(e.arg)).ty;
      }
      case "Binary": {
        if (["==", "!=", "is", "in", "<", ">", "<=", ">="].includes(e.op)) return BOOL;
        if (e.op === "and" || e.op === "&&" || e.op === "or" || e.op === "||") return join(this.infer(e.left), this.infer(e.right));
        if (e.op === "??") return join(...members(this.infer(e.left)).filter((m) => m.k !== "nil"), this.infer(e.right));
        return this.binResult(e.op, this.infer(e.left), this.infer(e.right)).ty;
      }
      case "Call": return this.callResult(e);
      case "New": { const c = this.calleeClass(e.callee); return c ? { k: "inst", cls: c } : ANY; }
      case "Pipe": {
        const f = this.infer(e.right);
        if (f.k === "fn" && f.decl) return this.fnRet(f.decl);
        return ANY;
      }
      case "Member": return this.memberType(e);
      case "Index": {
        const o = this.infer(e.obj);
        const out = [];
        for (const m of members(o)) {
          if (m.k === "list") out.push(m.of);
          else if (m.k === "str") out.push(STR);
          else if (m.k === "map") out.push(join(m.of, NIL));
          else if (m.k === "never") continue;
          else return ANY;
        }
        return e.optional ? join(...out, NIL) : join(...out);
      }
      case "Slice": {
        const o = this.infer(e.obj);
        return members(o).every((m) => m.k === "list" || m.k === "str") ? o : ANY;
      }
      default: return ANY;
    }
  }
  fnRet(info) {
    if (!info || info.decorated) return ANY;
    if (info.gen || info.isAsync) return ANY;
    if (info.ret) return this.annType(info.ret, info.scope);
    return info.inferred ? info.cur : ANY;
  }
  calleeClass(callee) {
    if (!callee || callee.type !== "Name") return null;
    const b = this.binding(callee);
    return b && b.kind === "class" && !b.cls.decorated ? b.cls : null;
  }
  callResult(e) {
    const c = e.callee;
    if (c.type === "Name") {
      const b = this.binding(c);
      if (!b) return BUILTIN_RET[c.name] && !this.scopeOf.get(c)?.lookup(c.name) ? BUILTIN_RET[c.name] : c.name === "sorted" || c.name === "reversed" || c.name === "filter" || c.name === "copy" ? this.sameList(e) : ANY;
      if (b.kind === "class") return b.cls.decorated ? ANY : { k: "inst", cls: b.cls };
      const ty = this.bindingType(b);
      if (ty.k === "fn" && ty.decl) return this.fnRet(ty.decl);
      return ANY;
    }
    if (c.type === "Member") {
      const o = this.infer(c.obj);
      if (o.k === "inst" && !e.optional) { const m = this.findMethod(o.cls, c.prop); if (m) return this.fnRet(m.m.__info); }
      if (o.k === "class") { const m = o.cls.statics.get(c.prop); if (m && m.type === "FnDecl") return this.fnRet(m.__info); }
      return ANY;
    }
    const f = this.infer(c);
    if (f.k === "fn" && f.decl) return this.fnRet(f.decl);
    return ANY;
  }
  sameList(e) {
    const a = e.args && e.args[0];
    if (!a || a.type === "Spread" || a.type === "NamedArg") return ANY;
    const ty = this.infer(a);
    return ty.k === "list" ? list(ty.of) : ANY;
  }
  memberType(e) {
    const o = this.infer(e.obj);
    if (o.k === "enum") return o.e.members.has(e.prop) ? { k: "enumv", e: o.e } : ANY;
    if (o.k === "inst") {
      const f = this.findField(o.cls, e.prop);
      if (f && f.f.ann) { const ty = this.annType(f.f.ann, f.cls.scope); return e.optional ? join(ty, NIL) : ty; }
      return ANY;
    }
    if (o.k === "class") {
      const f = o.cls.statics.get(e.prop);
      if (f && f.ann) return this.annType(f.ann, o.cls.scope);
      return ANY;
    }
    return ANY;
  }

  // result of math on two types; error is set when no pair of possible values can work
  binResult(op, a, b) {
    if (isAny(a) || isAny(b)) return { ty: ANY };
    const out = [];
    let ok = false, bad = null;
    for (const x of members(a)) for (const y of members(b)) {
      const r = this.bin1(op, x, y);
      if (r === null) { bad = bad || [x, y]; continue; }
      ok = true; out.push(r);
    }
    if (!ok && bad && !(a.k === "never" || b.k === "never")) return { ty: ANY, error: bad };
    return { ty: join(...out) };
  }
  bin1(op, x, y) {
    if (x.k === "never" || y.k === "never") return NEVER;
    if (unknownish(x) || unknownish(y)) return ANY; // objects can have op_add and the others
    const nx = NUMERIC.has(x.k), ny = NUMERIC.has(y.k);
    const big = x.k === "bigint" || y.k === "bigint";
    const whole = (k) => k === "int" || k === "bool";
    if (nx && ny) {
      if (big) return (x.k === "frac" || y.k === "frac" || ["/", "**"].includes(op)) ? ANY : BIGINT;
      switch (op) {
        case "+": case "-": case "*": return whole(x.k) && whole(y.k) ? INT : NUM;
        case "%": case "//": return whole(x.k) && whole(y.k) ? INT : NUM;
        case "/": case "**": return NUM;
        case "&": case "|": case "^": case "<<": case ">>": case ">>>": return INT;
      }
      return ANY;
    }
    switch (op) {
      case "+":
        if (x.k === "str" || y.k === "str") return STR;
        if (x.k === "list" && y.k === "list") return list(join(x.of, y.of));
        if (x.k === "set" && y.k === "set") return set(join(x.of, y.of));
        if (x.k === "map" && y.k === "map") return map(join(x.of, y.of));
        return null;
      case "-":
        if (x.k === "set" && y.k === "set") return x;
        if (x.k === "list" && y.k === "list") return x;
        return null;
      case "*":
        if (x.k === "str" && ny && y.k !== "bigint") return STR;
        if (y.k === "str" && nx && x.k !== "bigint") return STR;
        if (x.k === "list" && ny && y.k !== "bigint") return x;
        return null;
      case "%":
        if (x.k === "str") return ANY; // formatting
        return null;
      case "&": case "|": case "^": case "-=":
        if (x.k === "set" && y.k === "set") return x;
        return null;
      default: return null;
    }
  }
  unResult(op, a) {
    if (isAny(a)) return { ty: ANY };
    const out = []; let ok = false;
    for (const m of members(a)) {
      if (m.k === "never") { ok = true; continue; }
      if (unknownish(m)) return { ty: ANY };
      if (op === "-" && NUMERIC.has(m.k)) { ok = true; out.push(m.k === "bool" ? INT : m); }
      else if (op === "~" && NUMERIC.has(m.k) && m.k !== "frac") { ok = true; out.push(m.k === "bigint" ? BIGINT : INT); }
      else if (op === "+" && NUMERIC.has(m.k)) { ok = true; out.push(m); }
      else if (!["-", "~", "+"].includes(op)) return { ty: ANY };
    }
    if (!ok) return { ty: ANY, error: true };
    return { ty: join(...out) };
  }
  // can a value of type `src` be stored where `dst` is written? (only false when it never can)
  fits(src, dst) {
    if (isAny(src) || isAny(dst) || src.k === "never") return true;
    if (dst.k === "union") return dst.of.some((d) => this.fits(src, d));
    if (src.k === "union") return src.of.some((s) => this.fits(s, dst));
    if (src.k === "ext" || src.k === "extc" || dst.k === "ext") return this.extFits(src, dst);
    if (src.k === "inst" && dst.k !== "inst") return dst.k === "fn" ? true : false;
    switch (dst.k) {
      case "int": return ["int", "num", "bigint", "bool"].includes(src.k) && src.k !== "bool";
      case "num": return ["int", "num", "frac"].includes(src.k);
      case "str": case "bool": case "nil": case "range": return src.k === dst.k;
      case "fn": return src.k === "fn" || src.k === "class";
      case "list": return src.k === "list" && this.fits(src.of, dst.of);
      case "map": return src.k === "enumv" || src.k === "enum" || (src.k === "map" && this.fits(src.of, dst.of));
      case "set": return src.k === "set" && this.fits(src.of, dst.of);
      case "inst": return src.k === "inst" && this.isSubclass(src.cls, dst.cls);
      case "enumv": return src.k === "enumv" && src.e.id === dst.e.id;
      default: return true;
    }
  }
  isSubclass(a, b) {
    for (let c = a, n = 0; c && n < 50; c = this.parentOf(c), n++) {
      if (c === "unknown") return true;
      if (c === b) return true;
    }
    return false;
  }

  // ---------------- pass 3: check ----------------
  checkStmts(body) {
    let ended = false;   // after a return or a throw nothing else in this block runs
    for (let i = 0; i < body.length; i++) {
      const s = body[i];
      // the last statement of a block can be its value ({ "adult" }), the others cannot
      if (s && s.type === "ExprStmt" && (ended || i < body.length - 1) && pureValue(s.expr)) this.problem(s.expr, t("tcDead"));
      if (s && (s.type === "Return" || s.type === "Throw")) ended = true;
      this.checkStmt(s);
    }
  }
  checkStmt(s) {
    if (!s) return;
    switch (s.type) {
      case "VarDecl": {
        if (s.value) this.checkExpr(s.value);
        if (s.target && s.target.type !== "Name") this.patternDefaults(s.target, (d) => this.checkExpr(d));
        if (s.ann && s.value && s.target && s.target.type === "Name") {
          const b = s.__binding;
          const want = b ? this.bindingType(b) : ANY;
          this.expectFits(s.value, want, s.target.name);
        }
        break;
      }
      case "FnDecl": this.checkFn(s); break;
      case "ClassDecl": {
        const info = s.__info;
        this.classStack.push(info);
        for (const f of s.fields) if (f.value) {
          this.checkExpr(f.value);
          if (f.ann) this.expectFits(f.value, this.annType(f.ann, info.scope), `${s.name}.${f.name}`);
        }
        for (const m of [...s.methods, ...(s.accessors || [])]) this.checkFn(m);
        this.classStack.pop();
        break;
      }
      case "EnumDecl": for (const m of s.members) if (m.value) this.checkExpr(m.value); break;
      case "ExprStmt": this.checkExpr(s.expr); break;
      case "Assign": {
        this.checkExpr(s.value);
        this.checkExpr(s.target, true);
        const tg = s.target;
        let want = null, name = null;
        if (tg.type === "Name") { const b = this.binding(tg); if (b && (b.ann || b.kind === "param" && b.ann)) { want = this.bindingType(b); name = tg.name; } }
        else if (tg.type === "Member") {
          const o = this.infer(tg.obj);
          if (o.k === "inst") { const f = this.findField(o.cls, tg.prop); if (f && f.f.ann) { want = this.annType(f.f.ann, f.cls.scope); name = `${o.cls.name}.${tg.prop}`; } }
        }
        if (!s.op || s.op === "=" || s.op === "??=") { if (want) this.expectFits(s.value, want, name); }
        else {
          const cur = this.infer(tg), v = this.infer(s.value);
          const r = this.binResult(s.op.slice(0, -1), cur, v);
          if (r.error) this.mathProblem(s, s.op.slice(0, -1), r.error);
          else if (want && !this.fits(r.ty, want)) this.problem(s.value, t("tcType", name, show(want), show(r.ty)));
        }
        break;
      }
      case "Return": {
        if (s.arg) this.checkExpr(s.arg);
        const fn = this.fnStack[this.fnStack.length - 1];
        if (fn && fn.ret && !fn.gen && !fn.isAsync && !fn.decorated && !isVoid(fn.ret)) {
          const want = this.annType(fn.ret, fn.scope);
          const got = s.arg ? this.valueType(s.arg) : NIL;
          if (!this.fits(got, want)) this.problem(s.arg || s, t("tcReturn", fn.node.name || "fn", show(want), show(got)));
        }
        break;
      }
      case "If": this.checkExpr(s.test); this.checkBlock(s.cons); if (s.alt) { if (s.alt.type === "If") this.checkStmt(s.alt); else this.checkBlock(s.alt); } break;
      case "While": this.checkExpr(s.test); this.checkBlock(s.body); break;
      case "For": this.checkExpr(s.iter); if (s.step) this.checkExpr(s.step); this.checkBlock(s.body); break;
      case "Try": this.checkBlock(s.body); if (s.handler) this.checkBlock(s.handler); if (s.finalizer) this.checkBlock(s.finalizer); break;
      case "Throw": this.checkExpr(s.arg); break;
      case "Defer": this.checkAny(s.body); break;
      case "Block": this.checkBlock(s); break;
      default: this.checkAny(s);
    }
  }
  checkBlock(b) { if (b && b.type === "Block") this.checkStmts(b.body); else if (b) this.checkExpr(b); }
  checkAny(x) {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) { for (const y of x) this.checkAny(y); return; }
    if (x.type === "Block") return this.checkBlock(x);
    if (x.type && /^[A-Z]/.test(x.type)) {
      if (["VarDecl", "FnDecl", "ClassDecl", "Assign", "Return", "If", "While", "For", "Try", "ExprStmt", "Throw", "Defer"].includes(x.type)) return this.checkStmt(x);
      return this.checkExpr(x);
    }
    for (const v of Object.values(x)) this.checkAny(v);
  }
  checkFn(f) {
    const info = f.__info;
    this.fnStack.push(info);
    if (f.body && f.body.type === "Block") this.checkStmts(f.body.body);
    else if (f.body) {
      this.checkExpr(f.body);
      if (f.ret && !info.decorated && !isVoid(f.ret) && !info.gen && !info.isAsync) {
        const want = this.annType(f.ret, info.scope), got = this.valueType(f.body);
        if (!this.fits(got, want)) this.problem(f.body, t("tcReturn", f.name || "fn", show(want), show(got)));
      }
    }
    for (const p of f.params || []) if (p.def) { this.checkExpr(p.def); if (p.ann && !p.rest) this.expectFits(p.def, this.annType(p.ann, info.scope), p.name); }
    this.fnStack.pop();
  }
  inferLiteral(expr) {
    this.literal = true;
    try { return this.infer(expr); } finally { this.literal = false; }
  }
  // the type of a value where a written type waits for it
  valueType(expr) {
    const ty = this.inferLiteral(expr);
    return isAny(ty) ? this.extInfer(expr) : ty;
  }
  expectFits(expr, want, name) {
    const got = this.valueType(expr);
    if (!this.fits(got, want)) this.problem(expr, t("tcType", name, show(want), show(got)));
  }
  mathProblem(node, op, [x, y]) {
    this.problem(node, t("tcMath", op, show(x), show(y)));
  }
  checkExpr(e, isTarget = false) {
    if (!e || typeof e !== "object") return;
    switch (e.type) {
      case "Binary": {
        this.checkExpr(e.left); this.checkExpr(e.right);
        const l = this.infer(e.left), r = this.infer(e.right);
        if (["+", "-", "*", "/", "//", "%", "**", "&", "|", "^", "<<", ">>", ">>>"].includes(e.op)) {
          const res = this.binResult(e.op, l, r);
          if (res.error) this.mathProblem(e, e.op, res.error);
        } else if (["<", ">", "<=", ">="].includes(e.op)) {
          if (!this.canOrder(l, r)) this.problem(e, t("tcOrder", e.op, show(l), show(r)));
        }
        return;
      }
      case "Unary": {
        this.checkExpr(e.arg);
        if (e.op !== "not") { const a = this.infer(e.arg); if (this.unResult(e.op, a).error) this.problem(e, t("tcUnary", e.op, show(a))); }
        return;
      }
      case "Call": case "New": {
        this.checkExpr(e.callee);
        for (const a of e.args || []) this.checkExpr(a && a.type === "NamedArg" ? a.value : a);
        this.checkCall(e);
        return;
      }
      case "Lambda": this.checkFn(e); return;
      case "Match": {
        this.checkExpr(e.subject);
        for (const arm of e.arms) { if (arm.guard) this.checkExpr(arm.guard); this.checkBlock(arm.body); }
        return;
      }
      case "Comprehension": this.checkExpr(e.iter); this.checkExpr(e.expr); if (e.cond) this.checkExpr(e.cond); return;
      case "Block": this.checkBlock(e); return;
      case "Name": case "Self": case "Super": case "Num": case "Str": case "Bool": case "Nil": return;
    }
    for (const [k, v] of Object.entries(e)) {
      if (k === "type" || k === "line" || k === "col" || k === "file") continue;
      if (Array.isArray(v)) for (const x of v) this.checkAny(x);
      else if (v && typeof v === "object") this.checkAny(v);
    }
  }
  canOrder(l, r) {
    if (isAny(l) || isAny(r)) return true;
    const grp = (m) => (["int", "num", "frac", "bigint"].includes(m.k) ? "n" : ["str", "bool", "list", "nil", "map", "set", "range", "fn", "enumv", "class", "enum"].includes(m.k) ? m.k : "?");
    for (const x of members(l)) for (const y of members(r)) {
      if (unknownish(x) || unknownish(y)) return true;
      const a = grp(x), b = grp(y);
      if (a === "?" || b === "?") return true;
      if (a === b && ["n", "str", "bool", "list"].includes(a)) return true;
    }
    return false;
  }
  checkCall(e) {
    const c = e.callee;
    let target = null, label = null, skip = 0;
    const d = this.extDecl(c);
    if (d) {
      const n = d.node, name = c.type === "Member" ? `${c.obj.name}.${c.prop}` : n.name;
      if (n.type === "FnDecl" && !(n.decorators && n.decorators.length)) this.checkArgs(e, n.params || [], name, { rec: d.rec });
      else if (n.type === "ClassDecl") this.checkExtCtor(e, d, name);
      return;
    }
    if (c.type === "Name") {
      const b = this.binding(c);
      if (b && b.kind === "fn" && !b.fn.decorated) { target = b.fn; label = c.name; }
      else if (b && b.kind === "class") { this.checkCtor(e, b.cls); return; }
      else if (b && !b.kind.startsWith("fn")) {
        const ty = this.bindingType(b);
        if (ty.k === "fn" && ty.decl && b.kind === "let" && !ty.decl.decorated) { target = ty.decl; label = c.name; }
        else if (members(ty).every((m) => ["int", "num", "frac", "str", "bool", "nil", "list", "map", "set", "range", "bigint"].includes(m.k))) this.problem(c, t("tcNotFn", c.name, show(ty)));
      }
    } else if (c.type === "Member" && !c.optional) {
      const o = this.infer(c.obj);
      if (o.k === "inst" && !e.optional) {
        const m = this.findMethod(o.cls, c.prop);
        if (m) { target = m.m.__info; label = `${o.cls.name}.${c.prop}`; }
        // self can be another object when a method is lent out (JavaScript code does that), so only real objects count
        else if (c.obj.type !== "Self" && !this.findField(o.cls, c.prop) && !this.setMembers.has(c.prop) && this.closedClass(o.cls) && !o.cls.statics.has(c.prop) && !BASE_METHODS.has(c.prop)) {
          this.problem(c, t("tcNoMethod", o.cls.name, c.prop));
        }
      } else if (o.k === "class") {
        const m = o.cls.statics.get(c.prop);
        if (m && m.type === "FnDecl") { target = m.__info; label = `${o.cls.name}.${c.prop}`; }
      }
    }
    if (target && !target.decorated) this.checkArgs(e, target.params, label, target.scope, skip);
  }
  checkCtor(e, cls) {
    if (cls.decorated) return;
    const init = this.findMethod(cls, "init");
    if (init) { this.checkArgs(e, init.m.params || [], cls.name, init.m.__info.scope); return; }
    // fields in order: parent class first
    const chain = [];
    for (let c = cls, n = 0; c && n < 50; c = this.parentOf(c), n++) { if (c === "unknown") return; chain.unshift(c); }
    const params = [];
    for (const c of chain) for (const [name, f] of c.fields) params.push({ name, ann: f.ann, def: f.value || (f.ann ? null : { type: "Nil" }), scope: c.scope, field: true });
    this.checkArgs(e, params, cls.name, cls.scope, 0, true);
  }
  checkExtCtor(e, d, label) {
    if (d.node.decorators && d.node.decorators.length) return;
    const chain = classChain(d), params = [];
    for (const c of chain) {
      if (c === "unknown") return;
      const init = c.node.methods.find((m) => m.name === "init" && !m.isStatic);
      if (init) { this.checkArgs(e, init.params || [], label, { rec: c.rec }); return; }
    }
    for (const c of chain.reverse()) for (const f of c.node.fields) if (!f.isStatic) params.push({ name: f.name, ann: f.ann, def: f.value || (f.ann ? null : { type: "Nil" }), scope: { rec: c.rec } });
    this.checkArgs(e, params, label, null, 0, true);
  }
  checkArgs(e, params, label, scope, skip = 0, isCtor = false) {
    const args = e.args || [];
    if (args.some((a) => a && a.type === "Spread")) return;
    const positional = args.filter((a) => a && a.type !== "NamedArg");
    const named = args.filter((a) => a && a.type === "NamedArg");
    const rest = params.find((p) => p.rest);
    const fixed = params.filter((p) => !p.rest);
    const given = new Set();
    positional.forEach((a, i) => {
      const p = fixed[i];
      if (!p) return;
      given.add(p.name);
      if (p.ann) this.expectArg(a, this.annType(p.ann, p.scope || scope), label, p.name);
    });
    if (rest && rest.ann) positional.slice(fixed.length).forEach((a) => this.expectArg(a, this.annType(rest.ann, scope), label, rest.name));
    for (const a of named) {
      const p = params.find((q) => q.name === a.name);
      if (!p) { if (!rest) this.problem(a, t("tcNoParam", label, a.name)); continue; }
      given.add(p.name);
      if (p.ann) this.expectArg(a.value, this.annType(p.ann, p.scope || scope), label, p.name);
    }
    if (!rest && positional.length > fixed.length) this.problem(positional[fixed.length], t("tcTooMany", label, fixed.length, positional.length));
    const missing = fixed.filter((p) => !p.def && !given.has(p.name) && p.ann && !this.fits(NIL, this.annType(p.ann, p.scope || scope)));
    if (missing.length && !isCtor) this.problem(e, t("tcMissing", label, missing.map((p) => p.name).join(", ")));
  }
  expectArg(expr, want, label, pname) {
    const got = this.valueType(expr);
    if (!this.fits(got, want)) this.problem(expr, t("tcArg", pname, label, show(want), show(got)));
  }
}

// methods every VelloScript object has
const BASE_METHODS = new Set(["to_str", "to_map", "copy", "equals", "hash", "op_cmp", "op_eq", "toString", "constructor"]);
