// VelloScript code generator: checks the AST and compiles it to fast, modern JavaScript.
import { VeloError } from "./lexer.js";
import { t } from "./i18n.js";
import { compileNative, Native } from "./native.js";
import { compileLoop } from "./auto.js";
import { BUILTINS, STD_MODULES, JS_GLOBALS, TYPE_NAMES, JS_RESERVED, VELO_LIBS } from "./names.js";

// JavaScript classes that can be a type: fn f(d: Date)
const JS_CLASSES = new Set(JS_GLOBALS.filter((n) => /^[A-Z]/.test(n) && !["JSON", "Math", "Infinity", "NaN", "Intl", "Reflect", "Proxy", "Boolean", "Symbol", "BigInt"].includes(n)));
const GLOBAL_SET = new Set([...BUILTINS, ...JS_GLOBALS]);
// JavaScript classes that must be created with `new`; VelloScript adds it for you.
const JS_CTORS = new Set(["Date", "Map", "Set", "WeakMap", "WeakSet", "URL", "URLSearchParams", "Promise", "Uint8Array", "Int32Array", "Float64Array", "Float32Array", "ArrayBuffer", "DataView", "TextEncoder", "TextDecoder", "Worker", "WebSocket", "Blob", "File", "FileReader", "Image", "Audio", "AbortController", "Response", "Request", "Headers", "RegExp", "Proxy", "Intl",
  "Event", "CustomEvent", "EventTarget", "KeyboardEvent", "MouseEvent", "PointerEvent", "DOMParser", "DOMException", "FormData", "ReadableStream", "WritableStream", "TransformStream",
  "CompressionStream", "DecompressionStream", "ResizeObserver", "IntersectionObserver", "MutationObserver", "OffscreenCanvas", "ImageData", "Path2D", "AudioContext", "MediaRecorder",
  "MediaStream", "RTCPeerConnection", "BroadcastChannel", "MessageChannel", "SharedWorker", "Notification", "Int8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Uint32Array",
  "BigInt64Array", "BigUint64Array", "SharedArrayBuffer", "WeakRef"]);

class Scope {
  constructor(parent, kind = "block") {
    this.parent = parent;
    this.kind = kind; // block | fn | class | top
    this.vars = new Map();
  }
  lookup(name) {
    for (let s = this; s; s = s.parent) if (s.vars.has(name)) return s.vars.get(name);
    return null;
  }
  names() {
    const out = [];
    for (let s = this; s; s = s.parent) out.push(...s.vars.keys());
    return out;
  }
}

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function literalType(e) {
  if (!e) return null;
  switch (e.type) {
    case "Num": return e.float || !Number.isInteger(e.value) ? "float" : "int";
    case "Str": case "Template": return "str";
    case "Bool": return "bool";
    case "List": case "Comprehension": return "list";
    case "Map": return "map";
    case "Lambda": return "fn";
    case "Nil": return "nil";
  }
  return null;
}
// a type made only of int, str, list, map, ... (no class, enum, alias or module type): a literal is checked now
function builtinAnn(ann) {
  if (!ann) return true;
  if (ann.kind === "union") return ann.of.every(builtinAnn);
  if (ann.kind === "list" || ann.kind === "map") return true;
  return TYPE_NAMES.includes(ann.name);
}
function typeAccepts(ann, lit) {
  if (!ann || !lit) return true;
  if (ann.kind === "union") return ann.of.some((a) => typeAccepts(a, lit));
  if (ann.optional && lit === "nil") return true;
  if (ann.kind === "list") return lit === "list";
  if (ann.kind === "map") return lit === "map";
  const n = ann.name;
  if (n === "any") return true;
  if (n === "num" || n === "float") return lit === "int" || lit === "float";
  if (n === "dict") return lit === "map";
  if (TYPE_NAMES.includes(n)) return n === lit;
  return true; // class names are checked at runtime
}
function typeName(ann) {
  if (!ann) return "any";
  if (ann.kind === "union") return ann.of.map(typeName).join(" | ");
  if (ann.kind === "list") return `[${typeName(ann.of)}]`;
  if (ann.kind === "map") return `{${typeName(ann.key)}: ${typeName(ann.of)}}`;
  return ann.name + (ann.optional ? "?" : "");
}


// ---------- static type inference (used only to pick faster code) ----------
const NUM_BUILTINS = new Set(["len", "int", "float", "num", "abs", "round", "floor", "ceil", "sqrt", "ord", "now", "rand", "sign", "hash", "clamp", "lerp"]);
const NUM_MATH = new Set(["sqrt", "cbrt", "pow", "exp", "log", "log2", "log10", "sin", "cos", "tan", "asin", "acos", "atan", "atan2", "sinh", "cosh", "tanh", "hypot", "floor", "ceil", "round", "trunc", "abs", "sign", "radians", "degrees", "gcd", "lcm", "factorial", "comb", "perm", "fib", "clamp", "lerp", "map_range"]);
const NUM_CONST = new Set(["pi", "e", "tau", "inf", "phi"]);
function annType(ann) {
  if (!ann || ann.optional || ann.kind !== "name") return null;
  if (["int", "float", "num"].includes(ann.name)) return "num";
  if (ann.name === "str") return "str";
  if (ann.name === "bool") return "bool";
  return null;
}
// nodes with nothing inside: a walk over the tree does not need to look at them
const LEAF = { __proto__: null, Name: true, Num: true, Str: true, Bool: true, Nil: true, Self: true, Break: true, Continue: true };
function collectAssigns(program) {
  const m = new Map();
  // m.decls: the values of `let` and `var` declarations of each plain name; m.bound: names that something else
  // also binds (loops, parameters, catch, match, comprehensions, functions, classes, use). Together they let a
  // variable rely on a `let` declared in a nested block, like `let xt = x * x - y * y` inside a while loop.
  m.decls = new Map();
  m.bound = new Set();
  const add = (name, rec) => { if (!m.has(name)) m.set(name, []); m.get(name).push(rec); };
  const bindNames = (x) => { if (!x) return; if (typeof x === "string") { m.bound.add(x); return; } if (Array.isArray(x)) { x.forEach(bindNames); return; } if (typeof x === "object") { if (x.type === "Name") m.bound.add(x.name); else if (x.name && typeof x.name === "string" && !x.type) m.bound.add(x.name); for (const k in x) if (k !== "line" && k !== "col" && typeof x[k] === "object") bindNames(x[k]); } };
  const walk = (n) => {
    if (!n || typeof n !== "object" || LEAF[n.type]) return;
    if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) walk(n[i]); return; }
    if (n.type === "VarDecl") {
      if (n.target.type === "Name") { if (!m.decls.has(n.target.name)) m.decls.set(n.target.name, []); m.decls.get(n.target.name).push(n); }
      else bindNames(n.target);
    }
    if (n.type === "For" || n.type === "Comprehension") bindNames(n.names);
    if (n.type === "Try" && n.param) bindNames(n.param);
    if (n.type === "Match") for (const a of n.arms) bindNames(a.patterns);
    if (n.type === "FnDecl" || n.type === "Lambda") { for (const p of n.params || []) m.bound.add(p.name); if (n.name) m.bound.add(n.name); }
    if (n.type === "ClassDecl" || n.type === "EnumDecl" || n.type === "TypeDecl") m.bound.add(n.name);
    if (n.type === "Use") bindNames(n.names || n.alias || n.name);
    if (n.type === "Assign") {
      if (n.target.type === "Name") add(n.target.name, { op: n.op, value: n.value });
      else if (n.target.type === "List") for (const it of n.target.items) if (it.type === "Name") add(it.name, { op: "=", value: null });
    }
    for (const k in n) if (k !== "line" && k !== "col" && typeof n[k] === "object") walk(n[k]);
  };
  walk(program);
  return m;
}

// Class fields with a type, like `x: float = 0.0`, let `obj.x` use fast arithmetic.
// A name is dropped if any class declares it without the same type, or a map literal uses it as a key
// with a value that is not plainly of that type.
function collectFieldTypes(program) {
  const types = new Map(), bad = new Set();
  const litT = (v) => (!v ? null : v.type === "Num" || (v.type === "Unary" && v.op === "-" && v.arg.type === "Num") ? "num" : v.type === "Str" || v.type === "Template" ? "str" : v.type === "Bool" ? "bool" : null);
  const walk = (n) => {
    if (!n || typeof n !== "object" || LEAF[n.type]) return;
    if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) walk(n[i]); return; }
    if (n.type === "ClassDecl") {
      for (const f of n.fields) {
        const t = annType(f.ann);
        if (!t || (f.value && litT(f.value) && litT(f.value) !== t)) { bad.add(f.name); continue; }
        if (types.has(f.name) && types.get(f.name) !== t) bad.add(f.name);
        types.set(f.name, t);
      }
    }
    if (n.type === "Map") for (const en of n.entries) if (en.key && en.key.type === "Str") { const k = en.key.value; if (!types.has(k) || litT(en.value) !== types.get(k)) bad.add(k + "\u0000map"); }
    for (const k in n) if (k !== "line" && k !== "col" && typeof n[k] === "object") walk(n[k]);
  };
  walk(program);
  const out = new Map();
  for (const [k, t] of types) if (!bad.has(k) && !bad.has(k + "\u0000map")) out.set(k, t);
  return out;
}

export class CodeGen {
  constructor(opts = {}) {
    this.opts = { target: "node", checks: true, file: "<input>", ...opts };
    this.lines = [];
    this.map = []; // js line -> velo line
    this.ind = 0;
    this.tmp = 0;
    this.curLine = 1;
    this.deps = [];
    this.uses = []; // the `use` lines that load a file before this one starts: {dep, line, col}
  }
  err(msg, node) { throw new VeloError(msg, node?.line ?? 0, node?.col ?? 0, this.opts.file); }
  emit(s) { this.lines.push("  ".repeat(this.ind) + s); this.map.push(this.curLine); }
  // names the generated code uses itself (__v, __C_Point, temporaries) or that JavaScript reserves get a $ in front
  // (only the names the generated code really uses: __v, __C_Point, __r, __e, __s, __a and temporaries like __i3),
  // so other names with __, like `pub let __x`, keep their name across files and in map patterns
  id(name) { return JS_RESERVED.has(name) || /^__(v|velo|r|e|s|a|C_\w*|[a-z]+\d+)$/.test(name) ? "$" + name : name; }
  fresh(p = "t") {
    const name = `__${p}${this.tmp++}`;
    // temporaries used inside expressions are declared at the top of their function
    if (p === "i" && this.ctx && this.ctx.temps) this.ctx.temps.push(name);
    return name;
  }

  declareTemps() {
    if (!this.ctx.temps.length) return;
    this.lines.splice(1, 0, `let ${this.ctx.temps.join(", ")};`);
    this.map.splice(1, 0, this.map[0] || 1);
  }
  compile(program) {
    this.assigns = collectAssigns(program);
    this.fieldTypes = collectFieldTypes(program);
    // ...xs copies items into a list or a call; anywhere else it has no meaning
    this.fieldSpecs = new Map();
    this.preWalk(program);
    const top = new Scope(null, "top");
    this.topScope = top;
    this.typeRefLines = []; // const __tyN = __v.typeRef(() => t.Box, "t.Box"), at the top of the file
    this.typeRefs = new Map();
    this.typeUses = []; // t.Box where t is another file: checked against that file's pub names
    this.fileAliases = new Map();
    this.ctx = { fn: null, loops: 0, scope: top, cls: null, isAsync: true, inMethod: false, temps: [] };
    // esm: a module for a bundler such as Vite, where every `use` is a plain import (see src/vite.js)
    if (this.opts.target === "esm") this.emit(`import { __v } from ${JSON.stringify(this.opts.runtime || "velo-lang/runtime")};`);
    else this.emit(`const __v = globalThis.__velo;`);
    const declared = [];
    if (this.opts.repl) {
      for (const s of program.body) {
        if (["FnDecl", "ClassDecl", "EnumDecl"].includes(s.type)) declared.push([s.name, s.type === "FnDecl" ? { kind: "fn", params: s.params } : { kind: s.type === "ClassDecl" ? "class" : "enum" }]);
        else if (s.type === "TypeDecl") declared.push([s.name, { kind: "type", hoisted: s }]);
        else if (s.type === "VarDecl") for (const n of this.patternNames(s.target)) declared.push([n, { kind: s.kind }]);
        else if (s.type === "Use") for (const n of this.useNames(s)) declared.push([n, { kind: "let" }]);
      }
    }
    // in the interactive editor a name can be declared again: the new one takes the place of the old one
    const again = new Set(declared.map(([n]) => n));
    if (this.opts.predeclared) for (const [n, info] of Object.entries(this.opts.predeclared)) if (!again.has(n)) top.vars.set(n, info);
    this.hoist(program.body, top);
    if (this.opts.repl) {
      const body = program.body.slice();
      const last = body[body.length - 1];
      let lastExpr = null;
      if (last && last.type === "ExprStmt" && !["Match", "Extern"].includes(last.expr.type)) { body.pop(); lastExpr = last; }
      this.stmts(body);
      const sync = declared.map(([n]) => `globalThis[${JSON.stringify(n)}] = ${this.id(n)};`).join(" ");
      if (lastExpr) { this.curLine = lastExpr.line; this.emit(`const __r = ${this.expr(lastExpr.expr)}; ${sync} return __r;`); }
      else this.emit(sync);
      this.declareTemps();
      this.lines.splice(1, 0, ...this.typeRefLines);
      this.map.splice(1, 0, ...this.typeRefLines.map(() => this.map[0] || 1));
      return { code: this.lines.join("\n") + "\n", map: this.map, deps: this.deps, uses: this.uses, declared: Object.fromEntries(declared) };
    }
    this.program = program;
    this.prepareNative(program);
    this.stmts(program.body);
    this.declareTemps();
    if (this.autoLines) { this.lines.splice(1, 0, ...this.autoLines.values()); this.map.splice(1, 0, ...[...this.autoLines].map(() => 1)); }
    if (this.nativeLines) { this.lines.splice(1, 0, ...this.nativeLines.map((x) => x[0])); this.map.splice(1, 0, ...this.nativeLines.map((x) => x[1])); }
    if (this.typeRefLines.length) { this.lines.splice(1, 0, ...this.typeRefLines); this.map.splice(1, 0, ...this.typeRefLines.map(() => this.map[0] || 1)); }
    // the names other files can use from this one (pub), so t.Nada can be an error when the program is compiled
    const exports = [];
    for (const s of program.body) if (s.isPub) {
      if (s.type === "VarDecl") exports.push(...this.patternNames(s.target));
      else if (s.name) exports.push(s.name);
    }
    return { code: this.lines.join("\n") + "\n", map: this.map, deps: this.deps, uses: this.uses, exports, typeUses: this.typeUses, native: this.native || [] };
  }

  declare(scope, name, kind, node, extra = {}) {
    if (scope.vars.has(name) && scope.vars.get(name).hoisted !== node) {
      const prev = scope.vars.get(name);
      if (!(prev.hoisted && prev.hoisted === node)) this.err(t("redeclared", name), node);
    }
    scope.vars.set(name, { kind, ...extra });
  }
  hoist(body, scope) {
    // two functions, classes, enums, types or uses with the same name in one scope: an error now, not when it runs
    const seen = new Map();
    const dup = (name, s) => {
      const prev = seen.get(name) || (scope.vars.get(name) || {}).hoisted;
      if (prev && prev !== s) this.err(t("redeclared", name), s);
      seen.set(name, s);
    };
    for (const s of body) {
      if (["FnDecl", "ClassDecl", "EnumDecl", "TypeDecl"].includes(s.type)) dup(s.name, s);
      else if (s.type === "Use") for (const n of this.useNames(s)) dup(n, s);
    }
    for (const s of body) {
      if (s.type === "FnDecl") scope.vars.set(s.name, { kind: "fn", hoisted: s, params: s.params, ret: annType(s.ret) });
      else if (s.type === "ClassDecl") scope.vars.set(s.name, { kind: "class", hoisted: s });
      else if (s.type === "EnumDecl") scope.vars.set(s.name, { kind: "enum", hoisted: s });
      else if (s.type === "TypeDecl") scope.vars.set(s.name, { kind: "type", hoisted: s });
      else if (s.type === "VarDecl") {
        for (const n of this.patternNames(s.target)) {
          if (scope.vars.has(n)) this.err(t("redeclared", n), s);
          // `var c: [float]`: its items are numbers, like a [float] parameter (faster reads and writes)
          const elem = s.ann && s.ann.kind === "list" && s.target.type === "Name" ? annType(s.ann.of) : undefined;
          scope.vars.set(n, { kind: s.kind, hoisted: s, ann: s.ann, ...(elem ? { elem } : {}) });
        }
      } else if (s.type === "Use") {
        for (const n of this.useNames(s)) scope.vars.set(n, { kind: "let", hoisted: s });
      }
    }
    // Decide the types of variables with simple initial values together, so that
    // `var total = 0` and `var i = 0` can rely on each other.
    const cands = [];
    for (const s of body) {
      if (s.type !== "VarDecl" || s.target.type !== "Name") continue;
      const lit = s.value && (s.value.type === "Num" || (s.value.type === "Unary" && s.value.op === "-" && s.value.arg.type === "Num")) ? "num" : s.value && (s.value.type === "Str") ? "str" : null;
      const t0 = annType(s.ann) || lit;
      if (!t0) continue;
      const info = scope.vars.get(s.target.name);
      info.t = t0;
      if (s.kind === "var" && annType(s.ann)) info.ann = s.ann;
      cands.push([s.target.name, info, s.kind]);
    }
    const saved = this.ctx.scope;
    this.ctx.scope = scope;
    for (let changed = true; changed;) {
      changed = false;
      for (const [name, info, kind] of cands) {
        if (!info.t || kind === "let" || info.ann) continue;
        if (!this.settle(name, info.t)) { info.t = null; changed = true; }
      }
    }
    this.ctx.scope = saved;
    for (const [, info] of cands) info.decided = true;
  }
  patternNames(p) {
    if (p.type === "Name") return [p.name];
    // [_, year, _, day]: _ more than once only skips places
    const skips = p.type === "ListPattern" && p.names.filter((n) => n === "_").length > 1;
    if (skips) p.names = p.names.map((n) => (n === "_" ? { skip: true } : n));
    const flat = (xs) => xs.flatMap((x) => (typeof x === "string" ? [x] : x.skip ? [] : x.list || x.map ? flat(x.list || x.map) : [x.name]));
    return flat(p.names);
  }
  useNames(u) {
    if (u.names) return u.names.map((n) => n.as);
    if (u.alias) return [u.alias];
    const base = u.source.split(/[\/.:]/).filter(Boolean);
    let n = u.lang === "file" ? base[base.length - 2] === "velo" ? base[base.length - 3] : (base[base.length - 1] === "velo" ? base[base.length - 2] : base[base.length - 1]) : base[base.length - 1];
    if (u.lang === "std") n = u.source.split(".").pop();
    return [String(n).replace(/[^A-Za-z0-9_]/g, "_")];
  }
  withScope(kind, fn) {
    const prev = this.ctx.scope;
    this.ctx.scope = new Scope(prev, kind);
    try { return fn(this.ctx.scope); } finally { this.ctx.scope = prev; }
  }

  stmts(body) {
    for (let i = 0; i < body.length; i++) {
      const s = body[i];
      if (s.type === "Defer") {
        // everything after a defer runs inside try/finally, where `pub` (export) is not allowed
        const pub = body.slice(i + 1).find((x) => x.isPub);
        if (pub && this.ctx.scope.kind === "top") this.err(t("pubAfterDefer"), pub);
        this.emit("try {");
        this.ind++;
        this.stmts(body.slice(i + 1));
        this.ind--;
        this.emit("} finally {");
        this.ind++;
        this.withScope("block", (sc) => { this.hoist(s.body.body, sc); this.stmts(s.body.body); });
        this.ind--;
        this.emit("}");
        return;
      }
      this.stmt(s);
    }
  }
  blockBody(block, setup) {
    this.withScope("block", (sc) => {
      if (setup) setup(sc);
      this.hoist(block.body, sc);
      this.stmts(block.body);
    });
  }

  stmt(s) {
    this.curLine = s.line || this.curLine;
    switch (s.type) {
      case "VarDecl": return this.varDecl(s);
      case "FnDecl": return this.fnDecl(s);
      case "ClassDecl": return this.classDecl(s);
      case "EnumDecl": {
        const members = s.members.map((m, i) => `[${JSON.stringify(m.name)}, ${m.value ? this.expr(m.value) : i}]`).join(", ");
        this.emit(`${s.isPub && this.opts.target !== "web" ? "export " : ""}const ${this.id(s.name)} = __v.enumOf(${JSON.stringify(s.name)}, [${members}], ${JSON.stringify((this.opts.libPath ? "lib:" + this.opts.libPath : this.opts.file || "") + ":" + (s.line || 0) + ":" + (s.col || 0))});`);
        return;
      }
      case "TypeDecl": {
        // type Id = int | str: a value too, so other files that import Id can check it
        const exp = s.isPub && this.ctx.scope.kind === "top" && this.opts.target !== "web" ? "export " : "";
        const spec = this.typeSpec(s.ty) || `"any"`;
        this.emit(`${exp}const ${this.id(s.name)} = __v.typeRef(() => ${spec}, ${JSON.stringify(s.name)});`);
        return;
      }
      case "Use": return this.useStmt(s);
      case "ExprStmt": {
        const e = s.expr;
        if (e.type === "Match") return this.matchStmt(e);
        if (e.type === "Extern") return this.externStmt(e);
        this.emit(this.expr(e) + ";");
        return;
      }
      case "Assign": return this.assign(s);
      case "If": {
        this.emit(`if (${this.cond(s.test)}) {`);
        this.ind++; this.blockBody(s.cons); this.ind--;
        let alt = s.alt;
        while (alt && alt.type === "If") {
          this.curLine = alt.line;
          this.emit(`} else if (${this.cond(alt.test)}) {`);
          this.ind++; this.blockBody(alt.cons); this.ind--;
          alt = alt.alt;
        }
        if (alt) { this.emit("} else {"); this.ind++; this.blockBody(alt); this.ind--; }
        this.emit("}");
        return;
      }
      case "While": {
        this.autoLoop(s, () => {
          this.emit(`while (${this.cond(s.test)}) {`);
          this.ind++; this.ctx.loops++; this.blockBody(s.body); this.ctx.loops--; this.ind--;
          this.emit("}");
        });
        return;
      }
      case "For": return this.autoLoop(s, () => this.forStmt(s));
      case "Return":
        if (!this.ctx.fn) this.err(t("returnOutside"), s);
        // an if or match used as a value is compiled to its own small function, so return would leave only that
        if (this.ctx.exprBlock) this.err(t("returnInExpr"), s);
        {
          // fn f() -> int { return "abc" }: an error when the type is plain to see, a check when the program runs
          const ret = !this.ctx.gen && this.ctx.fn && this.ctx.fn.ret && !(this.ctx.fn.ret.name === "void" || this.ctx.fn.ret.name === "any") ? this.ctx.fn.ret : null;
          if (s.arg && ret) {
            const lt = literalType(s.arg);
            if (!typeAccepts(ret, lt)) this.err(t("returnType", typeName(ret), lt), s.arg);
            const code = this.expr(s.arg);
            // no check when the compiler already knows the value has the declared type (fib(n - 1) + fib(n - 2) -> int)
            // an int result still gets a quick check that it is exact (sums and products can pass 2^53)
            const retInt = ret.kind === "name" && ret.name === "int" && !ret.optional;
            const checkedName = retInt && s.arg.type === "Name" && (() => { const v = this.ctx.scope.lookup(s.arg.name); return v && v.pann === "int" && !(this.assigns.get(s.arg.name) || []).length; })();
            if (this.opts.checks && checkedName) this.emit(`return ${code};`);
            else if (this.opts.checks && ret.kind === "name" && ret.name === "int" && !ret.optional) {
              const tv = this.fresh("i");
              this.emit(`return (Number.isSafeInteger(${tv} = ${code}) ? ${tv} : __v.check(${tv}, "int", "return"));`);
            } else this.emit(`return ${this.opts.checks && !this.knownType(s.arg, ret) ? this.checkWrap(code, ret, "return") : code};`);
            return;
          }
        }
        if (!s.arg && !this.ctx.gen && this.ctx.fn.ret) this.checkNilResult(this.ctx.fn.ret);
        this.emit(s.arg ? `return ${this.expr(s.arg)};` : "return;");
        return;
      case "Break": case "Continue":
        if (!this.ctx.loops) this.err(t("breakOutside", s.type.toLowerCase()), s);
        this.emit(s.type === "Break" ? "break;" : "continue;");
        return;
      case "Throw": this.emit(`throw __v.toError(${this.expr(s.arg)});`); return;
      case "Try": {
        this.emit("try {");
        this.ind++; this.blockBody(s.body); this.ind--;
        if (s.handler) {
          const p = s.param ? this.id(s.param) : "__e";
          this.emit(`} catch (${p}) {`);
          this.ind++;
          this.blockBody(s.handler, (sc) => { if (s.param) sc.vars.set(s.param, { kind: "var" }); });
          this.ind--;
        }
        if (s.finalizer) { this.emit("} finally {"); this.ind++; this.blockBody(s.finalizer); this.ind--; }
        if (!s.handler && !s.finalizer) this.emit("} catch (__e) {");
        this.emit("}");
        return;
      }
      default:
        this.err(`Unsupported statement ${s.type}`, s);
    }
  }

  // conditions follow VelloScript truthiness: empty lists, maps, sets and text are false
  cond(e) {
    if (e.type === "Binary" && (e.op === "and" || e.op === "&&")) return `(${this.cond(e.left)} && ${this.cond(e.right)})`;
    if (e.type === "Binary" && (e.op === "or" || e.op === "||")) return `(${this.cond(e.left)} || ${this.cond(e.right)})`;
    if (e.type === "Unary" && (e.op === "not" || e.op === "!")) return `!${this.cond(e.arg)}`;
    if (e.type === "Paren") return this.cond(e.expr);
    const code = this.expr(e);
    if (e.type === "Bool" || this.infer(e) === "bool" || this.infer(e) === "num") return code;
    if (this.containsAwait(e)) return `__v.truthy(${code})`;
    // true and false are known right here; only other values ask the helper
    const x = e.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(code) ? code : this.fresh("i");
    return `(${x === code ? x : `(${x} = ${code})`} === true || (${x} !== false && __v.truthy(${x})))`;
  }

  // Type of an expression when it can be known at compile time: "num", "str", "bool" or null.
  infer(e, self) {
    if (!e) return null;
    switch (e.type) {
      case "Num": return "num";
      case "Str": case "Template": return "str";
      case "Bool": return "bool";
      case "Paren": return this.infer(e.expr, self);
      case "Unary": return e.op === "not" ? "bool" : this.infer(e.arg, self) === "num" ? "num" : null;
      case "Name": {
        if (self && self.name === e.name) return self.t;
        if (self && self.more && self.more.has(e.name)) return self.more.get(e.name);
        const v = this.ctx.scope.lookup(e.name);
        if (v) return v.t || (self && !v.decided && v.hoisted && v.hoisted.type === "VarDecl" && v.t === undefined ? this.declType(e.name, self) : null);
        if (self) return this.declType(e.name, self);
        if (e.name === "pi" || e.name === "inf") return "num";
        return null;
      }
      case "Cond": { const a = this.infer(e.cons, self); return a && a === this.infer(e.alt, self) ? a : null; }
      case "Binary": {
        const a = this.infer(e.left, self), b = this.infer(e.right, self);
        // numbers read from typed class fields stay "fnum": fast, with a run-time check
        if (this.numMode && (a === "fnum" || b === "fnum")) {
          const ok = (x) => x === "num" || x === "fnum";
          if (this.numMode === "fast" && ok(a) && ok(b)) return ["==", "!=", "<", ">", "<=", ">=", "in", "not in", "is"].includes(e.op) ? "bool" : e.op === "+" || ["-", "*", "/", "//", "%", "**", "&", "|", "^", "<<", ">>", ">>>"].includes(e.op) ? "num" : null;
          if (this.numMode === "slow") return ["==", "!=", "<", ">", "<=", ">=", "in", "not in", "is"].includes(e.op) ? "bool" : null;
        }
        if ((a === "fnum" || b === "fnum") && (a === "num" || a === "fnum") && (b === "num" || b === "fnum")) {
          return ["+", "-", "*", "/", "**"].includes(e.op) ? "fnum" : ["==", "!=", "<", ">", "<=", ">="].includes(e.op) ? "bool" : null;
        }
        switch (e.op) {
          case "+": if (a === "str" || b === "str") return "str"; return a === "num" && b === "num" ? "num" : null;
          case "-": case "*": case "/": case "//": case "%": case "**": case "&": case "|": case "^": case "<<": case ">>": case ">>>":
            return a === "num" && b === "num" ? "num" : null;
          case "==": case "!=": case "<": case ">": case "<=": case ">=": case "in": case "not in": case "is": return "bool";
        }
        return null;
      }
      case "Call": {
        const c = e.callee;
        if (c.type === "Name") {
          const v = this.ctx.scope.lookup(c.name);
          if (v && v.kind === "fn" && v.ret) return v.ret;
          if (!v && NUM_BUILTINS.has(c.name)) return "num";
          if (!v && (c.name === "str" || c.name === "repr" || c.name === "join" || c.name === "chr")) return "str";
        }
        if (c.type === "Member" && c.obj.type === "Name") {
          const v = this.ctx.scope.lookup(c.obj.name);
          if (v && v.std === "math" && NUM_MATH.has(c.prop)) return "num";
          if (c.obj.name === "Math") return "num";
        }
        if (c.type === "Member" && ["upper", "lower", "strip", "title", "capitalize", "reverse", "replace_all", "center"].includes(c.prop) && this.infer(c.obj, self) === "str") return "str";
        return null;
      }
      case "Index": {
        if (e.optional || e.obj.type !== "Name") return null;
        const v = this.ctx.scope.lookup(e.obj.name);
        // items of a [float]/[int] list: guarded fast math; with --release the annotation is trusted (plain math)
        return v && v.elem === "num" && this.infer(e.index) === "num" ? (this.opts.checks ? "fnum" : "num") : null;
      }
      case "Member":
        if (e.prop === "length") return "num";
        if (this.fieldTypes.has(e.prop) && !e.optional) {
          // a typed class field: sure for self.x, only a hint for other objects (json data may share the name)
          const ft = this.fieldTypes.get(e.prop);
          if (e.obj.type === "Self" || (e.obj.type === "Name" && e.obj.name === "self")) return ft;
          return ft === "num" ? "fnum" : null;
        }
        if (e.obj.type === "Name") { const v = this.ctx.scope.lookup(e.obj.name); if (v && v.std === "math" && NUM_CONST.has(e.prop)) return "num"; }
        return null;
    }
    return null;
  }
  // A mutable name keeps its type only if every assignment anywhere in the file keeps it.
  // while deciding a variable's type: the type of a name declared in a block not reached yet,
  // when every declaration and assignment of that name gives the same type
  declType(name, self) {
    const A = this.assigns;
    if (!A || !A.decls || A.bound.has(name)) return null;
    const ds = A.decls.get(name);
    if (!ds || !ds.length) return null;
    if (self.more && self.more.has(name)) return self.more.get(name);
    let t = null;
    for (const d of ds) {
      if (!d.value) return null;
      const at = annType(d.ann);
      if (d.ann && !at) return null;
      const more = new Map(self.more || []); more.set(name, "num");
      const vt = at || this.infer(d.value, { ...self, more });
      if (!vt || vt === "fnum" || (t && vt !== t)) return null;
      t = vt;
    }
    if (t !== "num" && t !== "str" && t !== "bool") return null;
    const more = new Map(self.more || []); more.set(name, t);
    for (const r of A.get(name) || []) {
      if (!r.value || r.op !== "=" && !(t === "num" && r.op !== "/=") && !(t === "str" && r.op === "+=")) return null;
      if (this.infer(r.value, { ...self, more }) !== t) return null;
    }
    return t;
  }
  settle(name, t) {
    if (!t) return null;
    const recs = this.assigns.get(name) || [];
    const self = { name, t };
    for (const r of recs) {
      if (!r.value) return null;
      const vt = this.infer(r.value, self);
      if (r.op === "=") { if (vt !== t) return null; continue; }
      if (t === "str" && r.op === "+=") continue;
      if (t === "num" && vt === "num" && r.op !== "/=" ) continue;
      if (t === "num" && vt === "num") continue;
      return null;
    }
    return t;
  }


  varDecl(s) {
    const kw = s.kind === "let" ? "const" : "let";
    if (s.ann) this.typeSpec(s.ann); // an unknown type name, or t.Nada, is an error even with no check at run time
    const exp = s.isPub && this.ctx.scope.kind === "top" && this.opts.target !== "web" ? "export " : "";
    if (s.ann && s.value) {
      const lt = literalType(s.value);
      if (!typeAccepts(s.ann, lt)) this.err(t("typeMismatch", s.target.name, typeName(s.ann), lt), s.value);
    }
    if (s.target.type === "Name") {
      const info = this.ctx.scope.vars.get(s.target.name);
      if (info && !info.decided) {
        const at = annType(s.ann);
        const t0 = at || (s.value ? this.infer(s.value) : null);
        if (s.kind === "var" && at) {
          // a `var` with a type keeps that type: changes are checked at run time (unless --release)
          info.t = at;
          info.ann = s.ann;
        } else {
          if (s.kind === "var" && s.ann && !this.anyAnn(s.ann)) info.ann = s.ann; // a class, a list, int? ...: checked too
          info.t = s.kind === "let" ? t0 : this.settle(s.target.name, t0);
        }
      }
      // let s = [...] is a list for its whole life: s[i] = v needs no test of what s is
      if (info && s.value && ["List", "Comprehension"].includes(s.value.type) && (s.kind === "let" || !(this.assigns.get(s.target.name) || []).length)) info.isList = true;
      let v = s.value ? this.expr(s.value) : (s.kind === "let" ? "null" : "null");
      // no check when the type is already known (let xt: float = x * x - y * y), except an int, which can pass 2^53
      if (s.ann && this.opts.checks && s.value && !(literalType(s.value) && builtinAnn(s.ann)) && !(this.knownType(s.value, s.ann) && !(s.ann.kind === "name" && s.ann.name === "int"))) v = this.checkWrap(v, s.ann, s.target.name);
      this.emit(`${exp}${kw} ${this.id(s.target.name)} = ${v};`);
    } else if (s.target.type === "ListPattern") {
      const pat = (xs) => this.listTarget(xs);
      this.emit(`${exp}${kw} ${pat(s.target.names)} = __v.toList(${this.expr(s.value)});`);
    } else {
      this.emit(`${exp}${kw} { ${s.target.names.map((n) => this.mapTarget(n)).join(", ")} } = ${this.expr(s.value)};`);
    }
  }
  // one name of `let {a, b as c, d = 1, ...rest} = m`, as JavaScript
  mapTarget(n) {
    if (typeof n === "string") { const id = this.id(n); return id === n ? n : `${JSON.stringify(n)}: ${id}`; }
    if (n.rest) return `...${this.id(n.name)}`;
    return `${JSON.stringify(n.key ?? n.name)}: ${this.innerTarget(n)}`;
  }
  listTarget(xs) { return `[${xs.map((n) => (typeof n === "string" ? this.id(n) : this.innerTarget(n))).join(", ")}]`; }
  innerTarget(n) {
    if (n.skip) return "";
    const what = n.list ? this.listTarget(n.list) : n.map ? `{ ${n.map.map((x) => this.mapTarget(x)).join(", ")} }` : `${n.rest ? "..." : ""}${this.id(n.name)}`;
    return n.def ? `${what} = ${this.expr(n.def)}` : what;
  }
  anyAnn(ann) { return ann.kind === "union" ? ann.of.some((a) => this.anyAnn(a)) : ann.kind === "name" && ["any", "void"].includes(ann.name); }
  // is e surely of the plain type ann (int, float, num, str, bool)?
  knownType(e, ann) {
    if (!ann || ann.kind !== "name" || ann.optional) return false;
    const want = ann.name;
    if (want === "int") return this.isIntExpr(e);
    const at = annType(ann);
    if (!at) return false;
    const t = this.infer(e);
    return t === at && (at !== "num" || want !== "int");
  }
  isIntExpr(e) {
    switch (e.type) {
      case "Num": return Number.isInteger(e.value);
      case "Paren": return this.isIntExpr(e.expr);
      case "Unary": return e.op === "-" && this.isIntExpr(e.arg || e.expr || e.operand);
      case "Binary": return ["+", "-", "*", "//", "%"].includes(e.op) && this.isIntExpr(e.left) && this.isIntExpr(e.right);
      case "Name": { const v = this.ctx.scope.lookup(e.name); return !!v && (v.pann === "int" || (v.ann && v.ann.kind === "name" && v.ann.name === "int" && !v.ann.optional)); }
      case "Call": {
        if (e.callee.type !== "Name") return false;
        const v = this.ctx.scope.lookup(e.callee.name);
        return !!v && v.kind === "fn" && !!v.hoisted && !!v.hoisted.ret && v.hoisted.ret.kind === "name" && v.hoisted.ret.name === "int" && !v.hoisted.ret.optional;
      }
    }
    return false;
  }
  // a parameter check that costs almost nothing when the value is right (fib(n: int) is called millions of times)
  quickCheck(v, spec, name) {
    const full = `__v.check(${v}, ${spec}, ${JSON.stringify(name)});`;
    const ok = { '"int"': `Number.isSafeInteger(${v})`, '"float"': `typeof ${v} === "number"`, '"num"': `typeof ${v} === "number"`, '"str"': `typeof ${v} === "string"`, '"bool"': `typeof ${v} === "boolean"`, '"list"': `Array.isArray(${v})` }[spec];
    return ok ? `if (!(${ok})) ${full}` : full;
  }
  // a function with a result type that gives nothing back gives nil: check it like any other result
  checkNilResult(ret) {
    if (!this.opts.checks || ret.optional) return;
    const nilOk = (a) => a.optional || (a.kind === "name" && ["void", "any", "nil"].includes(a.name)) || (a.kind === "union" && a.of.some(nilOk));
    const spec = nilOk(ret) ? null : this.typeSpec(ret);
    if (spec) this.emit(`__v.check(null, ${spec}, "return");`);
  }
  checkWrap(code, ann, name) {
    const spec = this.typeSpec(ann);
    if (!spec) return code;
    // the common types are tested right here; only a wrong value calls the full check (with its message)
    if (!/^"/.test(spec)) {
      const t = this.fresh("i"), sure = this.sureTest(ann, t);
      if (sure) return `(${t} = ${code}, ${sure} ? ${t} : __v.check(${t}, ${spec}, ${JSON.stringify(name)}))`;
    }
    const test = { '"int"': (t) => `Number.isSafeInteger(${t})`, '"float"': (t) => `typeof ${t} === "number"`, '"num"': (t) => `typeof ${t} === "number"`, '"str"': (t) => `typeof ${t} === "string"`, '"bool"': (t) => `typeof ${t} === "boolean"` }[spec];
    if (test) { const t = this.fresh("i"); return `(${test(`(${t} = ${code})`)} ? ${t} : __v.check(${t}, ${spec}, ${JSON.stringify(name)}))`; }
    return `__v.check(${code}, ${spec}, ${JSON.stringify(name)})`;
  }
  jsClass(n) {
    if (!this.typeRefs.has(n)) {
      const ref = this.fresh("ty");
      this.typeRefs.set(n, ref);
      this.typeRefLines.push(`const ${ref} = __v.typeRef(() => globalThis.${n}, ${JSON.stringify(n)});`);
    }
    return this.typeRefs.get(n);
  }
  // JavaScript that is true only when the value in the variable v surely has the type (so no check is needed), or null
  sureTest(ann, v) {
    if (ann.kind === "union") {
      if (ann.of.some((a) => a.kind === "name" && a.name === "int")) return null; // an int past 2^53 needs the full check
      const parts = ann.of.map((a) => this.sureTest(a, v)).filter(Boolean);
      return parts.length ? parts.join(" || ") : null;
    }
    let test = null;
    if (ann.kind === "list") test = `Array.isArray(${v})`;
    else if (ann.kind === "name") {
      test = { int: `Number.isSafeInteger(${v})`, float: `typeof ${v} === "number"`, num: `typeof ${v} === "number"`, str: `typeof ${v} === "string"`, bool: `typeof ${v} === "boolean"` }[ann.name] || null;
      const x = !test && !TYPE_NAMES.includes(ann.name) && !ann.name.includes(".") ? this.ctx.scope.lookup(ann.name) : null;
      if (x && x.kind === "class") test = `${v} instanceof __C_${ann.name}`; // the class itself: faster than through its constructor function
    }
    return ann.optional ? `${test ? `${test} || ` : ""}${v} === null` : test;
  }
  typeSpec(ann) {
    if (!ann) return null;
    if (ann.kind === "list") return `"list"`;
    if (ann.kind === "map") return `"map"`;
    if (ann.kind === "union") {
      const parts = ann.of.map((a) => this.typeSpec(a));
      if (parts.includes(null)) return null;
      return `[${parts.join(", ")}]`;
    }
    const n = ann.name;
    let base;
    if (TYPE_NAMES.includes(n)) { if (n === "any" || n === "void") return null; base = JSON.stringify(n); }
    else if (n.includes(".")) {
      // t.Box: a class, enum or type of a module imported with an alias. It is read through a name at the top
      // of the file, so a parameter called t (fn f(t: t.Box)) does not hide the module
      const [head, ...rest] = n.split(".");
      const v = this.topScope.vars.get(head);
      if (!v) return null;
      if (!this.typeRefs.has(n)) {
        const ref = this.fresh("ty");
        this.typeRefs.set(n, ref);
        this.typeRefLines.push(`const ${ref} = __v.typeRef(() => ${this.id(head)}${rest.map((r) => this.prop(r)).join("")}, ${JSON.stringify(n)});`);
        if (this.fileAliases.has(head)) this.typeUses.push({ dep: this.fileAliases.get(head), alias: head, name: rest[0], full: n, line: ann.line || this.curLine, col: ann.col || 1 });
      }
      base = this.typeRefs.get(n);
    } else {
      const v = this.ctx.scope.lookup(n);
      if (!v && !JS_CLASSES.has(n) && n !== "Error") this.err(t("unknownType", n), { line: ann.line || this.curLine, col: ann.col || 1 });
      if (!v) base = n === "Error" ? "__v.b.Error" : this.jsClass(n);
      else if (v.kind === "type") {
        // type Id = int | str: check the type it stands for
        const depth = (this.aliasDepth = (this.aliasDepth || 0) + 1);
        try { if (depth > 20 || !v.hoisted || !v.hoisted.ty) return null; base = this.typeSpec(v.hoisted.ty); } finally { this.aliasDepth--; }
        if (!base) return null;
      } else base = this.id(n);
    }
    return ann.optional ? `[${base}, "nil"]` : base;
  }

  // ----- functions -----
  fnParts(f, isMethod = false) {
    // returns { head: "(a, b = 1)", prologue: [lines] }
    const params = f.params || [];
    const hasDefault = params.some((p) => p.def);
    const names = params.map((p) => p.name);
    for (let i = 0; i < names.length; i++) if (names.indexOf(names[i]) !== i) this.err(t("duplicateParam", names[i]), params[i].node || f);
    const prologue = [];
    let head;
    // methods are called through objects, so the compiler cannot reorder named arguments for them:
    // methods with two or more parameters read named arguments when they run
    const namedAtRunTime = hasDefault || (isMethod && params.length > 1);
    if (namedAtRunTime && !params.some((p) => p.rest)) {
      head = "(...__a)";
      const pats = params.map((p) => (p.def ? `${this.id(p.name)} = ${this.expr(p.def)}` : this.id(p.name)));
      prologue.push(`let [${pats.join(", ")}] = __v.args(__a, ${JSON.stringify(names)});`);
    } else {
      head = "(" + params.map((p) => (p.rest ? "..." : "") + this.id(p.name) + (p.def ? ` = ${this.expr(p.def)}` : "")).join(", ") + ")";
    }
    if (this.opts.checks) {
      for (const p of params) {
        if (!p.ann) continue;
        const spec = this.typeSpec(p.ann);
        if (spec) prologue.push(this.quickCheck(this.id(p.name), spec, p.name));
      }
    }
    return { head, prologue };
  }
  fnBodyLines(f, { isAsync, isMethod = false, gen = false }) {
    const saved = this.ctx;
    this.ctx = { ...saved, fn: f, loops: 0, isAsync, gen, inMethod: isMethod || saved.inMethod, exprBlock: false, temps: [] };
    const outerLines = this.lines, outerMap = this.map, outerInd = this.ind;
    // Names declared in a function can only be changed inside it, so the type of a local
    // variable only depends on the assignments in this function (and the functions inside it).
    const outerAssigns = this.assigns;
    this.assigns = collectAssigns(f.body);
    this.lines = []; this.map = []; this.ind = 1;
    let head;
    this.withScope("fn", (sc) => {
      for (const p of f.params || []) sc.vars.set(p.name, { kind: "var", pann: p.ann && p.ann.kind === "name" && !p.ann.optional ? p.ann.name : null, full: p.ann });
      for (const p of f.params || []) if (!p.rest) sc.vars.get(p.name).t = this.settle(p.name, annType(p.ann));
      // a parameter typed [int] or [float]: its items are numbers (checked when read, like typed fields)
      for (const p of f.params || []) {
        if (p.rest || !p.ann || p.ann.kind !== "list") continue;
        const v = sc.vars.get(p.name);
        if (annType(p.ann.of)) v.elem = annType(p.ann.of);
        // checked when the function is called (xs may also be a block of numbers, which works the same here)
        if (!p.ann.optional && this.opts.checks && !(this.assigns.get(p.name) || []).length) v.isList = true;
      }
      const parts = this.fnParts(f, isMethod);
      head = parts.head;
      for (const l of parts.prologue) this.emit(l);
      this.hoist(f.body.body, sc);
      this.stmts(f.body.body);
      // fn f() -> int that reaches its end without return gives nil: check it like any other result
      const ret = f.ret, last = f.body.body[f.body.body.length - 1];
      if (ret && !gen && !(last && ["Return", "Throw"].includes(last.type))) this.checkNilResult(ret);
    });
    const body = this.lines, bmap = this.map;
    if (this.ctx.temps.length) { body.unshift(`  let ${this.ctx.temps.join(", ")};`); bmap.unshift(bmap[0] || this.curLine); }
    this.lines = outerLines; this.map = outerMap; this.ind = outerInd;
    this.assigns = outerAssigns;
    this.ctx = saved;
    return { head, body, bmap };
  }
  pushBody(body, bmap) {
    for (let i = 0; i < body.length; i++) { this.lines.push("  ".repeat(this.ind) + body[i]); this.map.push(bmap[i]); }
  }
  // @native and @native(reorder: true), unless the program has something of its own called native
  nativeMark(d) {
    const name = d.type === "Call" ? d.callee : d;
    if (name.type !== "Name" || name.name !== "native" || this.ctx.scope.lookup("native")) return null;
    if (d.type !== "Call") return { reorder: false };
    const bad = d.args.find((a) => a.type !== "NamedArg" || a.name !== "reorder" || a.value.type !== "Bool");
    if (bad) this.err(t("nativeOption"), bad);
    return { reorder: d.args.some((a) => a.value.value) };
  }
  // the functions marked @native are compiled together, into one WebAssembly module for the file
  prepareNative(program) {
    const marked = new Map();
    for (const s of program.body) if (s.type === "FnDecl" && s.decorators) for (const d of s.decorators) {
      const m = this.nativeMark(d);
      if (!m) continue;
      if (s.decorators.length > 1) this.err(t("nativeAlone"), d);
      marked.set(s, m);
    }
    if (!marked.size) return;
    const res = compileNative(program, [...marked.keys()], { file: this.opts.file, reorder: (d) => marked.get(d).reorder, useNames: (u) => this.useNames(u) });
    let text = "";
    for (let i = 0; i < res.bytes.length; i += 4096) text += String.fromCharCode(...res.bytes.slice(i, i + 4096));
    this.nativeFns = new Map(res.fns.map((f, i) => [f.decl, { ...f, i }]));
    this.native = res.fns.map((f) => ({ name: f.name, params: f.params, ret: f.ret, simd: f.simd }));
    this.nativeLines = [[`const __nat0 = __v.native(${JSON.stringify(btoa(text))}, ${JSON.stringify(res.imports)}, ${JSON.stringify(res.fns.map((f) => [f.name, f.params, f.ret, f.rand]))});`, 1]];
  }
  nativeFn(s, f, { head, body, bmap }, exp) {
    // the JavaScript version, at the top of the file so that it is there for calls above the function
    const js = `__js${f.i}`, at = s.line || 1, name = this.id(s.name);
    this.nativeLines.push([`const ${js} = function ${name}${head} {`, at], ...body.map((l, i) => [l, bmap[i]]), ["};", at], [`__nat0.named(${name}, ${js});`, at]);
    const checks = this.opts.checks;
    this.opts.checks = false;
    const empty = this.fnBodyLines({ ...s, ret: null, body: { type: "Block", body: [] } }, { isAsync: false });
    this.opts.checks = checks;
    const args = s.params.map((p) => this.id(p.name)).join(", ");
    this.emit(`${exp}function ${name}${empty.head} {`);
    this.ind++;
    for (const l of empty.body) this.emit(l.trim());
    if (f.rand || !f.params.every((p) => "ifb".includes(p)) || "AL".includes(f.ret || "x")) this.emit(`return __nat0.call(${f.i}, ${js}, [${args}]);`);
    else {
      // only numbers: nothing to copy, so the call is made here
      const tests = f.params.map((p, i) => { const v = this.id(s.params[i].name); return p === "i" ? `Number.isSafeInteger(${v})` : `typeof ${v} === "${p === "f" ? "number" : "boolean"}"`; });
      this.emit(`const __r = __nat0.on(${f.i});`);
      this.emit(`if (${["__r !== null", ...tests].join(" && ")}) try { return __r(${args})${f.ret === "b" ? " !== 0" : ""}; } catch (__e) { return __nat0.stopped(${f.i}, __e, ${js}, [${args}]); }`);
      this.emit(`return ${js}(${args});`);
    }
    this.ind--;
    this.emit("}");
  }
  fnDecl(s) {
    if (s.decorators && s.decorators.some((d) => this.nativeMark(d))) {
      const d = s.decorators.find((x) => this.nativeMark(x));
      s.decorators = null; // the type checker sees an ordinary function
      const f = this.nativeFns && this.nativeFns.get(s);
      if (f) return this.nativeFn(s, f, this.fnBodyLines(s, { isAsync: false }), s.isPub && this.opts.target !== "web" ? "export " : "");
      if (!this.opts.repl) this.err(t("nativeTop"), d);
    }
    const { head, body, bmap } = this.fnBodyLines(s, { isAsync: s.isAsync, gen: s.gen });
    const exp = s.isPub && this.ctx.scope.kind === "top" && this.opts.target !== "web" ? "export " : "";
    const asyncKw = s.isAsync ? "async " : "";
    if (this.ctx.inMethod && !s.gen) {
      this.emit(`const ${this.id(s.name)} = ${asyncKw}${head} => {`);
    } else {
      this.emit(`${exp}${asyncKw}function${s.gen ? "*" : ""} ${this.id(s.name)}${head} {`);
    }
    this.pushBody(body, bmap);
    this.emit(this.ctx.inMethod && !s.gen ? "};" : "}");
    if (s.decorators) for (const d of s.decorators.slice().reverse()) {
      // decorators wrap the function: @memo fn f() {}  ->  f = memo(f)
      this.emit(`${this.id(s.name)} = ${this.expr(d)}(${this.id(s.name)});`);
    }
  }
  lambda(e) {
    const { head, body } = this.fnBodyLines(e, { isAsync: e.isAsync });
    // single return -> concise arrow
    const asyncKw = e.isAsync ? "async " : "";
    if (body.length === 1 && body[0].trim().startsWith("return ") && !body[0].includes("\n")) {
      const expr = body[0].trim().slice(7).replace(/;$/, "");
      return `(${asyncKw}${head} => (${expr}))`;
    }
    const pad = "  ".repeat(this.ind);
    return `(${asyncKw}${head} => {\n${body.map((l) => pad + l).join("\n")}\n${pad}})`;
  }
  // one walk before the code is written: misplaced ...xs, and the types of the fields of each class
  preWalk(x, allowed = false) {
    if (!x || typeof x !== "object" || LEAF[x.type]) return;
    if (Array.isArray(x)) { for (const y of x) this.preWalk(y, allowed); return; }
    if (x.type === "Spread" && !allowed) this.err(t("spreadPlace"), x);
    if (x.type === "ClassDecl") for (const f of x.fields) if (f.ann && !f.isStatic && f.ann.kind === "name" && !f.ann.optional) this.fieldSpecs.set(f.name, f.ann.name);
    for (const k in x) {
      if (k === "line" || k === "col" || typeof x[k] !== "object") continue;
      this.preWalk(x[k], (x.type === "List" && k === "items") || k === "args");
    }
  }
  classDecl(s) {
    const jsName = `__C_${s.name}`;
    const parent = s.parent ? ` extends ${this.expr(s.parent)}` : "";
    this.emit(`class ${jsName}${parent} {`);
    this.ind++;
    const savedCls = this.ctx.cls;
    this.ctx.cls = s;
    const taken = new Map();
    for (const m of [...s.fields, ...s.methods, ...(s.accessors || [])]) {
      // a getter and a setter can share a name; a field or a method cannot have the name of one of them
      const what = `${m.isStatic ? "static " : ""}${m.name}`, prev = taken.get(what);
      if (prev && (m.accessor || prev.accessor) && (!m.accessor || !prev.accessor || m.accessor === prev.accessor)) this.err(t("redeclared", m.name), m);
      taken.set(what, m);
    }
    for (const m of [...s.fields, ...s.methods, ...(s.accessors || [])]) if (m.name === "constructor" || m.name === "prototype" || m.name === "__proto__") this.err(t("reservedMember", m.name), m);
    this.withScope("class", () => {
      for (const f of s.fields) {
        this.curLine = f.line;
        // a field's value gets its own temporaries: making an object can make another one of the same class
        // while the first is still being worked out (class Q { v = a() + b2() } where b2() makes a Q)
        const v = f.value ? this.withMethodCtx(() => {
          const outer = this.ctx.temps;
          this.ctx.temps = [];
          try {
            const code = this.expr(f.value);
            return this.ctx.temps.length ? `(() => { let ${this.ctx.temps.join(", ")}; return ${code}; })()` : code;
          } finally { this.ctx.temps = outer; }
        }) : "null";
        this.emit(`${f.isStatic ? "static " : ""}${f.name} = ${v};`);
      }
      for (const m of s.methods) {
        this.curLine = m.line;
        const { head, body, bmap } = this.fnBodyLines(m, { isAsync: m.isAsync, isMethod: true, gen: m.gen });
        const name = m.name === "to_str" ? "to_str" : m.name;
        this.emit(`${m.isStatic ? "static " : ""}${m.isAsync ? "async " : ""}${m.gen ? "*" : ""}${name}${head} {`);
        this.pushBody(body, bmap);
        this.emit("}");
        if (m.name === "to_str") this.emit(`toString() { return __v.str(this.to_str()); }`);
        if (m.name === "iter") this.emit(`[Symbol.iterator]() { return __v.iter(this.iter())[Symbol.iterator](); }`);
      }
      for (const m of s.accessors || []) {
        this.curLine = m.line;
        const { head, body, bmap } = this.fnBodyLines(m, { isAsync: false, isMethod: true });
        this.emit(`${m.isStatic ? "static " : ""}${m.accessor} ${m.name}${head} {`);
        this.pushBody(body, bmap);
        this.emit("}");
      }
    });
    this.ctx.cls = savedCls;
    this.ind--;
    this.emit("}");
    const exp = s.isPub && this.ctx.scope.kind === "top" && this.opts.target !== "web" ? "export " : "";
    const fields = s.fields.filter((f) => !f.isStatic).map((f) => f.name);
    // field types, so the automatic constructor checks the values it receives
    const typed = this.opts.checks ? s.fields.filter((f) => !f.isStatic && f.ann).map((f) => [f.name, this.typeSpec(f.ann)]).filter(([, t]) => t) : [];
    // a type that is a class is looked up when it is first needed: class Node { next: Node? } names itself,
    // and a field can use a class written further down
    const spec = (t) => (/^"|^\[("[^"]*"(, )?)*\]$/.test(t) ? t : `__v.late(() => ${t})`);
    const types = typed.length ? `, { ${typed.map(([n, t]) => `${JSON.stringify(n)}: ${spec(t)}`).join(", ")} }` : "";
    this.emit(`${exp}const ${this.id(s.name)} = __v.makeClass(${jsName}, ${JSON.stringify(s.name)}, ${JSON.stringify(fields)}${types});`);
    if (s.decorators) for (const d of s.decorators) this.emit(`${this.expr(d)}(${this.id(s.name)});`);
  }
  // Node() or Node(a, b) for a simple class (no parent, no init, no decorators, no field checks):
  // build the object right here, without the general constructor helper
  directNew(e, info) {
    if (!info || info.kind !== "class" || !info.hoisted || e.optional) return null;
    const c = info.hoisted;
    if (c.parent || (c.decorators && c.decorators.length) || c.methods.some((m) => m.name === "init" && !m.isStatic)) return null;
    const fields = c.fields.filter((f) => !f.isStatic);
    if (e.args.length > fields.length || e.args.some((a) => a.type === "NamedArg" || a.type === "Spread")) return null;
    if (this.opts.checks && fields.slice(0, e.args.length).some((f) => f.ann)) return null;
    const C = `__C_${c.name}`;
    if (!e.args.length) return `new ${C}()`;
    const ts = e.args.map(() => this.fresh("i")), o = this.fresh("i");
    const vals = e.args.map((a, k) => `${ts[k]} = ${this.expr(a)}`);
    const sets = fields.slice(0, e.args.length).map((f, k) => `${o}.${f.name} = ${ts[k]}`);
    return `(${vals.join(", ")}, ${o} = new ${C}(), ${sets.join(", ")}, ${o})`;
  }
  withMethodCtx(fn) {
    const saved = this.ctx;
    this.ctx = { ...saved, inMethod: true, fn: saved.fn };
    try { return fn(); } finally { this.ctx = saved; }
  }

  useStmt(s) {
    if (this.opts.target === "esm" && (s.lang === "js" || s.lang === "file" || !STD_MODULES.includes(s.source.split(".")[0]) && Object.hasOwn(VELO_LIBS, s.source))) return this.useEsm(s);
    const exp = "";
    const [defName] = this.useNames(s);
    const bind = (src) => {
      if (s.names) {
        const parts = s.names.map((n) => (n.name === n.as ? this.id(n.name) : `${JSON.stringify(n.name)}: ${this.id(n.as)}`));
        this.emit(`${exp}const { ${parts.join(", ")} } = ${src};`);
      } else this.emit(`${exp}const ${this.id(defName)} = ${src};`);
    };
    if (s.lang === "std" && !STD_MODULES.includes(s.source.split(".")[0]) && Object.hasOwn(VELO_LIBS, s.source)) {
      // a library written in VelloScript that comes with VelloScript (libs/)
      const dep = "velo-lib:" + VELO_LIBS[s.source];
      this.deps.push(dep);
      this.uses.push({ dep, line: s.line, col: s.col });
      bind(`await __v.importVelo(${JSON.stringify(dep)}, null)`);
      if (!s.names) this.emit(`__v.useMod(${JSON.stringify(this.id(defName))}, ${JSON.stringify(dep)}, null);`);
    } else if (s.lang === "std") {
      const name = s.source.split(".")[0];
      if (!STD_MODULES.includes(name)) {
        const all = [...STD_MODULES, ...Object.keys(VELO_LIBS)];
        const best = all.map((m) => [m, levenshtein(m, name)]).sort((a, b) => a[1] - b[1])[0];
        this.err(t("unknownModule", name) + (best && best[1] <= 2 ? " (" + t("didYouMean", best[0]) + ")" : ""), s);
      }
      if (!s.names) { const v = this.ctx.scope.lookup(defName); if (v) v.std = name; }
      bind(`__v.std(${JSON.stringify(s.source)})`);
    } else if (s.lang === "js") {
      // use js "x" { default as y }: the default export by its own name, also when it is the only one
      bind(`await __v.importJs(${JSON.stringify(s.source)}${s.names && s.names.some((n) => n.name === "default") ? ", true" : ""})`);
    } else if (s.lang === "py") {
      if (!s.names) { const v = this.ctx.scope.lookup(defName); if (v) v.py = true; }
      bind(`__v.pyModule(${JSON.stringify(s.source)})`);
    } else if (s.lang === "cpp") {
      bind(`__v.cppModule(${JSON.stringify(s.source)}, ${this.opts.target === "web" ? "null" : this.opts.srcUrl ? JSON.stringify(this.opts.srcUrl) : "import.meta.url"})`);
    } else {
      // local .velo file
      let src = s.source;
      if (!/\.vell?o$/.test(src)) src += ".velo";
      if (this.opts.libPath) {
        // inside a bundled library: the path is relative to the library file
        const parts = this.opts.libPath.split("/").slice(0, -1);
        for (const seg of src.split("/")) { if (seg === "..") parts.pop(); else if (seg !== ".") parts.push(seg); }
        src = "velo-lib:" + parts.join("/");
        this.deps.push(src);
        this.uses.push({ dep: src, line: s.line, col: s.col });
        bind(`await __v.importVelo(${JSON.stringify(src)}, null)`);
        if (!s.names) this.emit(`__v.useMod(${JSON.stringify(this.id(defName))}, ${JSON.stringify(src)}, null);`);
        return;
      }
      this.deps.push(src);
      this.uses.push({ dep: src, line: s.line, col: s.col });
      if (s.alias) this.fileAliases.set(s.alias, src);
      bind(`await __v.importVelo(${JSON.stringify(src)}, ${this.opts.target === "web" ? "null" : "import.meta.url"})`);
      if (!s.names) this.emit(`__v.useMod(${JSON.stringify(this.id(defName))}, ${JSON.stringify(src)}, ${this.opts.target === "web" ? "null" : "import.meta.url"});`);
    }
  }

  // for a bundler: static imports, so it can join the files, split them and drop what is not used
  useEsm(s) {
    const [defName] = this.useNames(s);
    let src = s.source;
    if (s.lang === "std") src = "velo-lib:" + VELO_LIBS[src];
    else if (s.lang === "file") {
      if (!/\.vell?o$/.test(src)) src += ".velo";
      if (this.opts.libPath) {
        const parts = this.opts.libPath.split("/").slice(0, -1);
        for (const seg of src.split("/")) { if (seg === "..") parts.pop(); else if (seg !== ".") parts.push(seg); }
        src = "velo-lib:" + parts.join("/");
      }
    }
    if (s.lang !== "js") this.deps.push(src);
    if (s.alias && s.lang === "file") this.fileAliases.set(s.alias, src);
    const from = JSON.stringify(src);
    if (s.names) this.emit(`import { ${s.names.map((n) => (n.name === n.as && this.id(n.as) === n.as ? n.name : `${n.name} as ${this.id(n.as)}`)).join(", ")} } from ${from};`);
    // a package that only has a default export gives that value, as `use js` does everywhere;
    // the bundler can say which packages surely have none (opts.namespaces), and those stay light
    else if (s.lang === "js" && !(this.opts.namespaces || []).includes(src)) {
      const ns = this.fresh("ns");
      this.emit(`import * as ${ns} from ${from};`);
      this.emit(`const ${this.id(defName)} = __v.unwrapJs(${ns});`);
    } else this.emit(`import * as ${this.id(defName)} from ${from};`);
  }

  // a loop over numbers also gets a WebAssembly version, used when there is much to do (see auto.js)
  autoLoop(s, plain) {
    if (this.opts.repl || this.opts.auto === false || this.inAuto) return plain();
    if (!this.autoTop) this.autoTop = new Native(this.program, [], { file: this.opts.file, useNames: (u) => this.useNames(u) }).top;
    const cls = this.ctx.cls;
    const res = compileLoop(s, {
      scope: this.ctx.scope, topScope: this.topScope, top: this.autoTop, id: (n) => this.id(n), useNames: (u) => this.useNames(u),
      // a field of this class that is surely a plain one: no getter can run
      field: (prop) => (cls && cls.methods && !cls.parent && !cls.methods.some((m) => m.name === prop) && !(cls.accessors || []).some((m) => m.name === prop) ? this.expr({ type: "Member", obj: { type: "Self" }, prop, line: s.line, col: s.col }) : null),
    });
    if (!res) return plain();
    let text = "";
    for (let i = 0; i < res.bytes.length; i += 4096) text += String.fromCharCode(...res.bytes.slice(i, i + 4096));
    // the same loop has the same name in every file, and a function sent to another thread does not need the module there
    let h1 = 0x811c9dc5, h2 = 0x1234567;
    const all = text + JSON.stringify([res.imports, res.spec]);
    for (let i = 0; i < all.length; i++) { const c = all.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193); h2 = Math.imul(h2 ^ c, 0x5bd1e995) ^ (h2 >>> 13); }
    const key = JSON.stringify((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36));
    (this.autoLines ||= new Map()).set(key, `__v.loop(${key}, ${JSON.stringify(btoa(text))}, ${JSON.stringify(res.imports)}, ${JSON.stringify(res.spec)});`);
    const w = this.fresh("w"), o = this.fresh("o");
    this.emit(`{ let ${w} = ${res.cost}, ${o} = null;`);
    this.emit(`if (${w} > 20000 && (${o} = __v.auto(${key}, ${w}, [${res.args.join(", ")}])) !== null) {${res.outs.map(([v, ty], i) => ` ${v} = ${o}[${i}]${ty === "bool" ? " !== 0" : ""};`).join("")} } else {`);
    this.ind++; this.inAuto = true;
    try { plain(); } finally { this.ind--; this.inAuto = false; }
    this.emit("} }");
  }
  forStmt(s) {
    const it = s.iter;
    const names = s.names;
    let closing = "}";
    this.ctx.loops++;
    if (it.type === "Range" && names.length === 1) {
      const v = this.id(names[0]);
      const end = this.fresh("end");
      const literalStep = !s.step || s.step.type === "Num" || (s.step.type === "Unary" && s.step.op === "-" && s.step.arg.type === "Num");
      if (literalStep) {
        const stepCode = s.step ? this.expr(s.step) : "1";
        const negative = s.step && ((s.step.type === "Unary" && s.step.op === "-") || (s.step.type === "Num" && s.step.value < 0));
        const cmp = negative ? (it.inclusive ? ">=" : ">") : (it.inclusive ? "<=" : "<");
        this.emit(`for (let ${v} = ${this.expr(it.start)}, ${end} = ${this.expr(it.end)}; ${v} ${cmp} ${end}; ${v} += ${stepCode}) {`);
      } else {
        // the step is only known when the program runs: count up or down by its sign
        const st = this.fresh("step");
        const up = it.inclusive ? "<=" : "<", down = it.inclusive ? ">=" : ">";
        this.emit(`for (let ${v} = ${this.expr(it.start)}, ${end} = ${this.expr(it.end)}, ${st} = __v.stepOf(${this.expr(s.step)}); ${st} > 0 ? ${v} ${up} ${end} : ${v} ${down} ${end}; ${v} += ${st}) {`);
      }
    } else if (names.length === 1) {
      // for [k, v] in m: a map gives its keys with their values
      const src = s.apart === "list" && !s.step ? `__v.iterPairs(${this.expr(it)})` : s.step ? `__v.stepIter(${this.expr(it)}, ${this.expr(s.step)})` : `__v.iter(${this.expr(it)})`;
      this.emit(`for (let ${this.id(names[0])} of ${src}) {`);
    } else {
      // zip(...), enumerate(...) and items(...) give pairs: `for a, b in zip(xs, ys)` takes the two values of each pair
      const pairs = it.type === "Call" && ((it.callee.type === "Name" && ["zip", "enumerate", "items"].includes(it.callee.name) && !this.ctx.scope.lookup(it.callee.name)) ||
        (it.callee.type === "Member" && it.callee.obj.type === "Name" && ["lists", "maps"].includes(it.callee.obj.name) && ["zip", "enumerate", "items", "to_pairs"].includes(it.callee.prop)));
      if (!pairs && names.length === 2) {
        const e = this.fresh("e"), j = this.fresh("j"), p = this.fresh("p");
        this.emit(`const ${e} = __v.each(${this.expr(it)});`);
        this.emit(`try { for (let ${j} = 0; ${e}.it === null ? ${j} < ${e}.v.length : ${e}.next(); ${j}++) {`);
        this.emit(`  const ${p} = ${e}.it === null ? ${j} : 0; let ${this.id(names[0])} = ${e}.k === null ? ${p} : ${e}.k[${p}], ${this.id(names[1])} = ${e}.v[${p}];`);
        closing = `} } finally { ${e}.close(); }`;
      } else this.emit(`for (let [${names.map((n) => this.id(n)).join(", ")}] of ${pairs ? `__v.iter(${this.expr(it)})` : `__v.entries(${this.expr(it)})`}) {`);
    }
    this.ind++;
    const numeric = it.type === "Range" && names.length === 1 && this.infer(it.start) === "num" && (!s.step || this.infer(s.step) === "num");
    this.blockBody(s.body, (sc) => {
      for (const n of names) sc.vars.set(n, { kind: "var" });
      if (numeric) sc.vars.get(names[0]).t = this.settle(names[0], "num");
    });
    this.ind--;
    this.ctx.loops--;
    this.emit(closing);
  }

  assign(s) {
    const tg = s.target;
    if (s.op === "??=" && tg.type !== "List") return this.assignNil(s, tg);
    if (tg.type === "Name") {
      const v = this.resolve(tg.name, tg);
      if (v && (v.kind === "let" || v.kind === "fn" || v.kind === "class" || v.kind === "enum")) this.err(t("assignToLet", tg.name), tg);
      const intAnn = v && v.ann && v.ann.kind === "name" && v.ann.name === "int" && !v.ann.optional;
      if (v && v.ann && (annType(v.ann) ? this.infer(s.value) !== v.t || (intAnn && this.opts.checks) : this.opts.checks)) {
        // typed `var` that receives a value of unknown type: check it (or trust it with --release)
        const value = this.expr(s.value);
        const binop = s.op === "=" ? null : s.op.slice(0, -1);
        const lv = this.lvalue(tg);
        // s *= 3 on an `int`: plain math, then a quick check that the result is still exact
        const rhs = binop ? (["+", "-", "*", "/", "//", "%", "**"].includes(binop) ? this.binary({ type: "Binary", op: binop, left: tg, right: s.value, line: s.line, col: s.col }) : this.binop(binop, lv, value)) : value;
        this.emit(`${lv} = ${this.opts.checks ? this.checkWrap(rhs, v.ann, tg.name) : rhs};`);
        return;
      }
    }
    if (tg.type === "List") {
      // [a, b] = ... changes a and b, so they must be var
      const check = (x) => {
        if (x.type === "List") return x.items.forEach(check);
        if (x.type !== "Name") return;
        const v = this.resolve(x.name, x);
        if (v && (v.kind === "let" || v.kind === "fn" || v.kind === "class" || v.kind === "enum")) this.err(t("assignToLet", x.name), x);
      };
      tg.items.forEach(check);
      const typedName = (x) => { const v = x.type === "Name" && this.ctx.scope.lookup(x.name); return !!(v && v.ann); };
      if (tg.items.some((x) => x.type !== "Name" || typedName(x))) {
        // fields, indexes and typed variables take their value the same way as in p.s = v, xs[-1] = v, n = v
        const list = this.fresh("i");
        this.emit(`${list} = __v.toList(${this.expr(s.value)});`);
        tg.items.forEach((x, i) => this.assign({ type: "Assign", op: "=", target: x, value: { type: "Raw", code: `${list}[${i}]` }, line: s.line, col: s.col }));
        return;
      }
      this.emit(`[${tg.items.map((x) => this.lvalue(x)).join(", ")}] = __v.toList(${this.expr(s.value)});`);
      return;
    }
    if (tg.type === "Member" && !tg.optional && this.opts.checks && this.assignField(s, tg)) return;
    const value = this.expr(s.value);
    const binop = s.op === "=" ? null : s.op.slice(0, -1);
    if (tg.type === "Index" && !this.simpleIndex(tg.index)) {
      const o = this.expr(tg.obj), i = this.expr(tg.index);
      if (!binop && tg.obj.type === "Name" && (tg.index.type === "Name" || (tg.index.type === "Num" && tg.index.value >= 0)) && this.infer(tg.index) === "num") {
        // fast path for lists with a number index; maps and negative indexes use the full version
        const fast = binop ? this.binop(binop, `${o}[${i}]`, value) : value;
        const slow = binop ? this.binop(binop, `__v.idx(${o}, ${i})`, value) : value;
        const lv = this.ctx.scope.lookup(tg.obj.name), isList = lv && lv.isList ? "" : ` && (Array.isArray(${o}) || ArrayBuffer.isView(${o}))`;
        this.emit(`if ((${i} >>> 0) === ${i} && ${i} < ${o}.length${isList}) ${o}[${i}] = ${fast}; else __v.setIdx(${o}, ${i}, ${slow});`);
        return;
      }
      const plain = (x) => ["Name", "Num", "Str", "Self", "This"].includes(x.type);
      if (binop && tg.obj.type === "Name" && this.infer(tg.index) === "num") {
        // c[i * n + j] += x or ci[j] += x with a number index: work the index out once, then plain math when both are numbers
        const it = this.fresh("k"), xt = this.fresh("x"), yt = this.fresh("y");
        const quick = ["+", "-", "*", "/"].includes(binop) ? `typeof ${xt} === "number" && typeof ${yt} === "number" ? ${xt} ${binop} ${yt} : ${this.binop(binop, xt, yt)}` : this.binop(binop, xt, yt);
        const ov = this.ctx.scope.lookup(tg.obj.name);
        if (!this.opts.checks && ov && ov.elem === "num" && ["+", "-", "*", "/"].includes(binop) && ["num", "fnum"].includes(this.infer(s.value))) {
          // --release and a [float]/[int] list: the annotation is trusted, so this is plain JavaScript
          this.emit(`{ const ${it} = ${i}; if ((${it} >>> 0) === ${it} && ${it} < ${o}.length) ${o}[${it}] ${binop}= ${value}; else __v.setIdx(${o}, ${it}, ${this.binop(binop, `__v.idx(${o}, ${it})`, value)}); }`);
          return;
        }
        // the item is read before the value is worked out, as in xs[i] = xs[i] + f()
        this.emit(`{ const ${it} = ${i}; if ((${it} >>> 0) === ${it} && ${ov && ov.isList ? "" : `(Array.isArray(${o}) || ArrayBuffer.isView(${o})) && `}${it} < ${o}.length) { const ${xt} = ${o}[${it}], ${yt} = ${value}; ${o}[${it}] = ${quick}; } else { const ${xt} = __v.idx(${o}, ${it}), ${yt} = ${value}; __v.setIdx(${o}, ${it}, ${this.binop(binop, xt, yt)}); } }`);
        return;
      }
      if (binop && !(plain(tg.obj) && plain(tg.index))) {
        // xs[f()] += 1: the list and the index are worked out once, so f() runs only once
        const ot = this.fresh("o"), it = this.fresh("k");
        if (["+", "-", "*", "/"].includes(binop)) {
          const xt = this.fresh("x"), yt = this.fresh("y");
          this.emit(`{ const ${ot} = ${o}, ${it} = ${i}; if ((${it} >>> 0) === ${it} && Array.isArray(${ot}) && ${it} < ${ot}.length) { const ${xt} = ${ot}[${it}], ${yt} = ${value}; ${ot}[${it}] = typeof ${xt} === "number" && typeof ${yt} === "number" ? ${xt} ${binop} ${yt} : ${this.binop(binop, xt, yt)}; } else { const ${xt} = __v.idx(${ot}, ${it}), ${yt} = ${value}; __v.setIdx(${ot}, ${it}, ${this.binop(binop, xt, yt)}); } }`);
          return;
        }
        this.emit(`{ const ${ot} = ${o}, ${it} = ${i}; __v.setIdx(${ot}, ${it}, ${this.binop(binop, `__v.idx(${ot}, ${it})`, value)}); }`);
        return;
      }
      if (!binop && this.infer(tg.index) !== "str" && tg.index.type !== "Str") {
        // w[i][j] = v: a list is changed right here; maps, negative indexes and new items use the full version
        const ot = this.fresh("o"), it = this.fresh("k"), vt = this.fresh("x");
        this.emit(`{ const ${ot} = ${o}, ${it} = ${i}, ${vt} = ${value}; if ((${it} >>> 0) === ${it} && Array.isArray(${ot}) && ${it} < ${ot}.length) ${ot}[${it}] = ${vt}; else __v.setIdx(${ot}, ${it}, ${vt}); }`);
        return;
      }
      const rhs = binop ? this.binop(binop, `__v.idx(${o}, ${i})`, value) : value;
      this.emit(`__v.setIdx(${o}, ${i}, ${rhs});`);
      return;
    }
    const purePath = (x) => ["Name", "Self", "This"].includes(x.type) || (x.type === "Member" && !x.optional && purePath(x.obj));
    if (binop && tg.type === "Member" && !tg.optional && !purePath(tg.obj)) {
      // g().n += 1: the object is worked out once, so g() runs only once
      const ot = this.fresh("o");
      this.emit(`{ const ${ot} = ${this.expr(tg.obj)}; ${ot}${this.prop(tg.prop)} = ${this.binop(binop, `${ot}${this.prop(tg.prop)}`, value)}; }`);
      return;
    }
    const lv = this.lvalue(tg);
    // compound assignment to a typed field: reuse the guarded math of binary()
    if (binop && tg.type === "Member" && this.fieldTypes.has(tg.prop) && ["+", "-", "*", "/"].includes(binop)) {
      const rhs = this.binary({ type: "Binary", op: binop, left: tg, right: s.value, line: s.line, col: s.col });
      this.emit(`${lv} = ${rhs};`);
      return;
    }
    if (!binop) { this.emit(`${lv} = ${value};`); return; }
    const tt = this.infer(tg), vt = this.infer(s.value);
    if (tt === "num" && vt === "num") {
      if (binop === "//") { this.emit(`${lv} = Math.floor(${lv} / ${value});`); return; }
      if (binop === "%") { this.emit(`${lv} = __v.mod(${lv}, ${value});`); return; }
      this.emit(`${lv} ${binop}= ${value};`);
      return;
    }
    if (binop === "+" && (tt === "str" || vt === "num" || vt === "str") && (tt === "str" || tt === "num")) {
      this.emit(vt === "str" || (tt === "num" && vt === "num") ? `${lv} += ${value};` : `${lv} += __v.str(${value});`);
      return;
    }
    if (["+", "-", "*"].includes(binop) && tg.type === "Name" && (tt === null || tt === "num") && (vt === null || vt === "num" || vt === "fnum") && !["Str", "Template", "List", "Map"].includes(s.value.type)) {
      // t += m[k] with types not known: plain math when both are numbers at run time
      const y = this.fresh("y");
      const helper = binop === "+" ? "add" : binop === "-" ? "sub" : "mul";
      const tests = [tt === "num" ? null : `typeof ${lv} === "number"`, vt === "num" ? null : `typeof ${y} === "number"`].filter(Boolean).join(" && ");
      // read the variable before working out the value (t += f() where f changes t)
      const xv = this.fresh("x");
      const tests2 = [tt === "num" ? null : `typeof ${xv} === "number"`, vt === "num" ? null : `typeof ${y} === "number"`].filter(Boolean).join(" && ");
      this.emit(`{ const ${xv} = ${lv}, ${y} = ${value}; ${lv} = ${tests2} ? ${xv} ${binop} ${y} : __v.${helper}(${xv}, ${y}); }`);
      return;
    }
    if (binop === "+") { this.emit(`${lv} = __v.add(${lv}, ${value});`); return; }
    if (binop === "%") { this.emit(`${lv} = __v.mod(${lv}, ${value});`); return; }
    // -=, *=, /=, //= and **= go through the helpers: text, lists and objects with op_sub/op_mul, and a clear error for nil
    if (["-", "*", "/", "//", "**"].includes(binop)) { this.emit(`${lv} = ${this.binop(binop, lv, value)};`); return; }
    this.emit(`${lv} ${binop}= ${value};`);
  }
  // x ??= v: x gets the value only when it is nil, and v is worked out only then
  assignNil(s, tg) {
    let target = tg;
    const pure = (x) => ["Name", "Self", "This", "Num", "Str", "Raw"].includes(x.type) || (x.type === "Member" && !x.optional && pure(x.obj));
    const once = (x) => { if (pure(x)) return x; const o = this.fresh("i"); this.emit(`${o} = ${this.expr(x)};`); return { type: "Raw", code: o }; };
    if (tg.type === "Member") target = { ...tg, obj: once(tg.obj) };
    if (tg.type === "Index") target = { ...tg, obj: once(tg.obj), index: once(tg.index) };
    this.emit(`if ((${this.expr(target)}) == null) {`);
    this.ind++;
    this.assign({ ...s, op: "=", target });
    this.ind--;
    this.emit("}");
  }
  // p.s = v with checks: the value must fit the type that the class of p gives to the field s.
  // Gives false when there is nothing to check, and the assignment is written the plain way.
  assignField(s, tg) {
    const isSelf = tg.obj.type === "Self" || (tg.obj.type === "Name" && tg.obj.name === "self");
    const cls = isSelf ? this.ctx.cls : null;
    const field = cls && cls.fields.find((f) => f.name === tg.prop && !f.isStatic);
    if (cls && !cls.parent && !(field && field.ann && this.typeSpec(field.ann))) return false; // a field with no type
    const pure = (x) => ["Name", "Self", "This"].includes(x.type) || (x.type === "Member" && !x.optional && pure(x.obj));
    const binop = s.op === "=" ? null : s.op.slice(0, -1);
    let target = tg;
    if (!pure(tg.obj)) {
      // g().n += 1: the object is worked out once, and before the value
      const o = this.fresh("i");
      this.emit(`${o} = ${this.expr(tg.obj)};`);
      target = { ...tg, obj: { type: "Raw", code: o } };
    }
    const obj = this.expr(target.obj), lv = `${obj}${this.prop(tg.prop)}`;
    const value = binop ? { type: "Binary", op: binop, left: target, right: s.value, line: s.line, col: s.col } : s.value;
    const rhs = binop && !["+", "-", "*", "/", "//", "%", "**"].includes(binop) ? this.binop(binop, lv, this.expr(s.value)) : binop ? this.binary(value) : this.expr(value);
    if (field && field.ann) {
      // self.x = v in the class that declares x: the type is known here
      const known = this.knownType(value, field.ann) && !(field.ann.kind === "name" && field.ann.name === "int");
      this.emit(`${lv} = ${known ? rhs : this.checkWrap(rhs, field.ann, `${cls.name}.${tg.prop}`)};`);
      return true;
    }
    // any other object: its class (from this file or another one) keeps the field types in __ft
    const ft = this.fresh("i"), v = this.fresh("i");
    // the type that classes in this file give to a field with this name is tested right here, without a call
    const near = this.fieldSpecs.get(tg.prop);
    const test = near && { int: `Number.isSafeInteger(${v})`, float: `typeof ${v} === "number"`, num: `typeof ${v} === "number"`, str: `typeof ${v} === "string"`, bool: `typeof ${v} === "boolean"` }[near];
    const quick = test ? ` || (${ft}${this.prop(tg.prop)} === "${near}" && ${test})` : "";
    this.emit(`${lv} = (${ft} = ${isSelf ? obj : `(${obj} ?? __v.nilSet(${JSON.stringify(tg.prop)}))`}.__ft, ${v} = ${rhs}, ${ft} === undefined${quick} ? ${v} : __v.checkField(${ft}${this.prop(tg.prop)}, ${v}, ${obj}, ${JSON.stringify(tg.prop)}));`);
    return true;
  }
  binop(op, a, b) {
    if (op === "+") return `__v.add(${a}, ${b})`;
    if (op === "-") return `__v.sub(${a}, ${b})`;
    if (op === "*") return `__v.mul(${a}, ${b})`;
    if (op === "//") return `__v.idiv(${a}, ${b})`;
    if (op === "%") return `__v.mod(${a}, ${b})`;
    if (op === "/") return `__v.div(${a}, ${b})`;
    if (op === "**") return `__v.pow(${a}, ${b})`;
    return `__v.bits(${JSON.stringify(op)}, ${a}, ${b})`;
  }
  lvalue(e) {
    if (e.type === "Name") { this.resolve(e.name, e); return this.id(e.name); }
    if (e.type === "Member") return `${this.expr(e.obj)}${this.prop(e.prop)}`;
    if (e.type === "Index") return `${this.expr(e.obj)}[${this.expr(e.index)}]`;
    this.err(t("invalidAssign"), e);
  }
  prop(p) { return /^\d+$/.test(p) ? `[${p}]` : `.${p}`; }
  // every index goes through __v.idx/__v.setIdx (or the inline list fast path), so maps and op_index work
  simpleIndex(e) { return false; }

  resolve(name, node) {
    const v = this.ctx.scope.lookup(name);
    if (v) return v;
    if (GLOBAL_SET.has(name)) return { kind: "global" };
    const cands = [...new Set([...this.ctx.scope.names(), ...BUILTINS])];
    let best = null, bd = 3;
    for (const c of cands) { const d = levenshtein(c, name); if (d < bd) { bd = d; best = c; } }
    this.err(t("undefinedName", name) + (best ? ` (${t("didYouMean", best)})` : ""), node);
  }

  // ----- match -----
  patCond(p, subj, binds) {
    switch (p.kind) {
      case "wild": return "true";
      case "bind": binds.push([p.name, subj]); return "true";
      case "value": {
        const v = p.value;
        // a whole number also matches the same bigint (match bigint(3) { 3 => ... })
        if (v.type === "Num" && Number.isInteger(v.value)) return `(${subj} === ${this.expr(v)} || (typeof ${subj} === "bigint" && ${subj} == ${this.expr(v)}))`;
        if (v.type === "Num" || v.type === "Str" || v.type === "Bool") return `${subj} === ${this.expr(v)}`;
        if (v.type === "Nil") return `${subj} == null`;
        return `__v.eq(${subj}, ${this.expr(v)})`;
      }
      case "range": return `(${subj} >= ${this.expr(p.start)} && ${subj} ${p.inclusive ? "<=" : "<"} ${this.expr(p.end)})`;
      case "type": {
        if (p.bind) binds.push([p.bind, subj]);
        if (p.ref) return `__v.isType(${subj}, ${this.expr(p.ref)})`;
        return `__v.isType(${subj}, ${JSON.stringify(p.name)})`;
      }
      case "list": {
        const parts = [`Array.isArray(${subj})`, `${subj}.length ${p.rest ? ">=" : "==="} ${p.items.length}`];
        p.items.forEach((it, i) => parts.push(this.patCond(it, `${subj}[${i}]`, binds)));
        if (p.rest) binds.push([p.rest, `${subj}.slice(${p.items.length})`]);
        return parts.filter((x) => x !== "true").join(" && ");
      }
      case "map": {
        const parts = [`__v.isType(${subj}, "map")`];
        for (const k of p.keys) {
          parts.push(`(${JSON.stringify(k.key)} in ${subj})`);
          parts.push(this.patCond(k.pat, `${subj}[${JSON.stringify(k.key)}]`, binds));
        }
        return parts.filter((x) => x !== "true").join(" && ");
      }
    }
    return "false";
  }
  matchArms(e, subj, onBody) {
    for (const arm of e.arms) {
      const conds = [], allBinds = [];
      for (const p of arm.patterns) {
        const binds = [];
        conds.push(this.patCond(p, subj, binds));
        allBinds.push(binds);
      }
      // with "a | b" patterns, each name takes its value from the pattern that matched
      let armBinds = allBinds[0];
      if (allBinds.length > 1) {
        const names = [...new Set(allBinds.flat().map(([n]) => n))];
        armBinds = names.map((n) => {
          let code = "null";
          for (let k = allBinds.length - 1; k >= 0; k--) {
            const b = allBinds[k].find(([x]) => x === n);
            code = `(${conds[k]}) ? ${b ? b[1] : "null"} : ${code}`;
          }
          return [n, code];
        });
      }
      this.emit(`if (${conds.map((c) => `(${c})`).join(" || ")}) {`);
      this.ind++;
      this.withScope("block", (sc) => {
        for (const [n, v] of armBinds) { sc.vars.set(n, { kind: "let" }); this.emit(`const ${this.id(n)} = ${v};`); }
        if (arm.guard) { this.emit(`if (${this.cond(arm.guard)}) {`); this.ind++; }
        onBody(arm.body);
        if (arm.guard) { this.ind--; this.emit("}"); }
      });
      this.ind--;
      this.emit("}");
    }
  }
  matchStmt(e) {
    const label = this.fresh("m");
    const subj = this.fresh("s");
    this.emit(`${label}: {`);
    this.ind++;
    this.emit(`const ${subj} = ${this.expr(e.subject)};`);
    this.matchArms(e, subj, (body) => {
      if (body.type === "Block") { this.hoist(body.body, this.ctx.scope); this.stmts(body.body); }
      else if (body.type === "Extern") this.externStmt(body);
      else this.emit(this.expr(body) + ";");
      this.emit(`break ${label};`);
    });
    this.ind--;
    this.emit("}");
  }
  containsAwait(node) {
    let found = false;
    const walk = (n) => {
      if (!n || found || typeof n !== "object") return;
      if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) walk(n[i]); return; }
      if (n.type === "Await" || n.type === "Extern" || (n.type === "Use")) { found = true; return; }
      if (n.type === "Lambda" || n.type === "FnDecl") return;
      for (const k in n) if (k !== "line" && k !== "col") walk(n[k]);
    };
    walk(node);
    return found;
  }
  iife(node, build) {
    const isAsync = this.containsAwait(node);
    const outerLines = this.lines, outerMap = this.map, outerInd = this.ind;
    this.lines = []; this.map = []; this.ind = 1;
    const saved = this.ctx;
    this.ctx = { ...saved, loops: 0, fn: saved.fn || { iife: true }, exprBlock: true };
    try { build(); } finally { this.ctx = saved; }
    const body = this.lines;
    this.lines = outerLines; this.map = outerMap; this.ind = outerInd;
    const pad = "  ".repeat(this.ind);
    const code = `(${isAsync ? "async " : ""}() => {\n${body.map((l) => pad + l).join("\n")}\n${pad}})()`;
    return isAsync ? `(await ${code})` : code;
  }
  valueBlock(block) {
    // compile block where the last expression is the value
    this.withScope("block", (sc) => {
      this.hoist(block.body, sc);
      const body = block.body;
      const last = body[body.length - 1];
      if (last && last.type === "ExprStmt" && last.expr.type !== "Match" && last.expr.type !== "Extern") {
        this.stmts(body.slice(0, -1));
        this.curLine = last.line;
        this.emit(`return ${this.expr(last.expr)};`);
      } else if (last && last.type === "ExprStmt") {
        this.stmts(body.slice(0, -1));
        this.emit(`return ${this.expr(last.expr)};`);
      } else this.stmts(body);
    });
  }
  matchExpr(e) {
    return this.iife(e, () => {
      const subj = "__s";
      this.emit(`const ${subj} = ${this.expr(e.subject)};`);
      this.matchArms(e, subj, (body) => {
        // in a match that gives a value, "=> {}" is an empty map
        if (body.type === "Block" && body.body.length === 0) this.emit("return {};");
        else if (body.type === "Block") { this.valueBlock(body); this.emit("return null;"); }
        else this.emit(`return ${this.expr(body)};`);
      });
      this.emit("return null;");
    });
  }

  // ----- extern -----
  externArgs(e) {
    for (const a of e.args) this.resolve(a, e);
    return `{ ${e.args.map((a) => `${JSON.stringify(a)}: ${this.id(a)}`).join(", ")} }`;
  }
  // extern py and extern cpp wait for another program, so (like await) only an async fn or the top level can use them
  needAsync(e) {
    if (!this.ctx.isAsync && this.ctx.fn && !this.ctx.fn.iife) this.err(t("externAsync", e.lang), e);
  }
  externStmt(e) {
    if (e.lang === "js") {
      // in a method, `self` in the JavaScript means the object (not the browser's window.self)
      const selfBlock = this.ctx.inMethod && /\bself\b/.test(e.code);
      if (selfBlock) this.emit("{ const self = this;");
      for (const l of e.code.replace(/^\n/, "").replace(/\s+$/, "").split("\n")) this.emit(l);
      if (selfBlock) this.emit("}");
      return;
    }
    const fn = e.lang === "py" ? "py" : "cpp";
    this.needAsync(e);
    this.emit(`await __v.${fn}(${JSON.stringify(e.code)}, ${this.externArgs(e)}, true);`);
  }
  externExpr(e) {
    if (e.lang === "js") {
      const code = e.code.trim();
      const selfFix = this.ctx.inMethod && /\bself\b/.test(code);
      // the JavaScript value comes back as it is (the same object, getters and frozen lists included)
      if (!/[;\n]/.test(code) && !/^return\b/.test(code)) return selfFix ? `((self) => (${code}))(this)` : `(${code})`;
      return `(() => { ${selfFix ? "const self = this; " : ""}${code} })()`;
    }
    const fn = e.lang === "py" ? "py" : "cpp";
    this.needAsync(e);
    return `(await __v.${fn}(${JSON.stringify(e.code)}, ${this.externArgs(e)}, false))`;
  }

  // ----- expressions -----
  callArgs(args, calleeInfo) {
    const named = args.filter((a) => a.type === "NamedArg");
    const pos = args.filter((a) => a.type !== "NamedArg").map((a) => this.expr(a));
    if (!named.length) return pos.join(", ");
    if (calleeInfo && calleeInfo.params) {
      const ps = calleeInfo.params;
      const out = pos.slice();
      for (const n of named) {
        const i = ps.findIndex((p) => p.name === n.name);
        if (i < 0) this.err(t("undefinedName", n.name), n);
        while (out.length < i) out.push("undefined");
        out[i] = this.expr(n.value);
      }
      return out.join(", ");
    }
    pos.push(`__v.named({ ${named.map((n) => `${JSON.stringify(n.name)}: ${this.expr(n.value)}`).join(", ")} })`);
    return pos.join(", ");
  }
  // obj[name](x) is a call of a method of obj, like obj.name(x): the method knows its object. null for other callees.
  callAt(c, args) {
    if (c.type !== "Index" || c.optional || this.infer(c.index) === "num") return null;
    const a = typeof args === "function" ? args() : args;
    return `__v.callAt(${this.expr(c.obj)}, ${this.expr(c.index)}${a ? ", " + a : ""})`;
  }
  isLit(e) { return e.type === "Num" || e.type === "Str" || e.type === "Bool" || e.type === "Nil"; }

  expr(e) {
    switch (e.type) {
      case "Num":
        // whole numbers past 2^53 cannot be stored exactly: say so instead of losing digits
        if (!e.float && Number.isInteger(e.value) && !Number.isSafeInteger(e.value)) this.err(t("bigInt", e.raw ?? String(e.value)), e);
        return e.value < 0 ? `(${e.value})` : String(e.value);
      case "Str": return JSON.stringify(e.value);
      case "Bool": return String(e.value);
      case "Nil": return "null";
      case "Template": {
        let s = "`";
        for (const p of e.parts) {
          if (typeof p === "string") s += p.replace(/[`\\]/g, (c) => "\\" + c).replace(/\$\{/g, "\\${");
          else s += p.spec ? `\${__v.fmt(${this.expr(p.expr)}, ${JSON.stringify(p.spec)})}` : `\${__v.str(${this.expr(p.expr)})}`;
        }
        return s + "`";
      }
      case "Name": {
        const v = this.resolve(e.name, e);
        if (e.name === "pi" && v.kind === "global") return "Math.PI";
        if (e.name === "inf" && v.kind === "global") return "Infinity";
        if (e.name === "nan" && v.kind === "global") return "NaN";

        if (v.kind === "global" && BUILTINS.includes(e.name)) return `__v.b.${e.name}`;
        return this.id(e.name);
      }
      case "Self":
        if (!this.ctx.cls && !this.ctx.inMethod) this.err(t("selfOutside"), e);
        return "this";
      case "Super":
        if (!this.ctx.cls || !this.ctx.inMethod) this.err(t("superOutside"), e);
        return "super";
      case "Paren": return `(${this.expr(e.expr)})`;
      case "List": return `[${e.items.map((x) => this.expr(x)).join(", ")}]`;
      case "Map": {
        const parts = e.entries.map((en) => {
          if (en.spread) return `...${this.expr(en.spread)}`;
          // "__proto__" as a written key must be a key, not the prototype: [..] makes it one
          const k = en.key.type === "Str" ? (en.key.value === "__proto__" ? `["__proto__"]` : JSON.stringify(en.key.value)) : en.key.type === "Computed" ? `[${this.expr(en.key.expr)}]` : `[${this.expr(en.key)}]`;
          return `${k}: ${this.expr(en.value)}`;
        });
        // maps have no prototype: "constructor" is an ordinary key and JSON cannot pollute other maps
        return `({ __proto__: __v.MAP_PROTO${parts.length ? ", " + parts.join(", ") : ""} })`;
      }
      case "Raw": return e.code; // JavaScript that the compiler already wrote
      case "Spread": return `...${this.expr(e.arg)}`;
      case "Range": return `__v.range(${this.expr(e.start)}, ${this.expr(e.end)}, ${e.inclusive})`;
      case "Comprehension": {
        const saved = this.ctx.scope;
        this.ctx.scope = new Scope(saved, "block");
        for (const n of e.names) this.ctx.scope.vars.set(n, { kind: "let" });
        if (e.names.length === 1 && e.iter.type === "Range" && this.infer(e.iter.start) === "num") this.ctx.scope.vars.get(e.names[0]).t = "num";
        const params = e.names.length === 1 ? this.id(e.names[0]) : `[${e.names.map((n) => this.id(n)).join(", ")}]`;
        const iter = this.expr(e.iter);
        const src = e.names.length === 1 ? `__v.iter(${iter})` : `__v.entries(${iter})`;
        const body = this.expr(e.expr);
        const cond = e.cond ? this.cond(e.cond) : null; // VelloScript truthiness: an empty list or text counts as false
        this.ctx.scope = saved;
        // await inside: build the list in an async loop, one item after the other
        if (this.containsAwait(e)) return `(await (async () => { const __r = []; for (const ${params} of ${src}) ${cond ? `if (${cond}) ` : ""}__r.push(${body}); return __r; })())`;
        // a single loop that builds the list: faster than filter + map
        if (e.names.length === 1 && e.iter.type === "Range" && this.infer(e.iter.start) === "num") {
          const v = this.id(e.names[0]);
          if (!cond && ["Num", "Bool", "Nil"].includes(e.expr.type)) {
            // [false for _ in 0..n]: one fill instead of a push per item
            const count = e.iter.inclusive ? `Math.floor(__e - __s) + 1` : `Math.ceil(__e - __s)`;
            return `((__s, __e) => new Array(Math.max(0, ${count})).fill(${body}))(${this.expr(e.iter.start)}, ${this.expr(e.iter.end)})`;
          }
          return `(() => { const __r = []; for (let ${v} = ${this.expr(e.iter.start)}, __e = ${this.expr(e.iter.end)}; ${v} ${e.iter.inclusive ? "<=" : "<"} __e; ${v}++) ${cond ? `if (${cond}) ` : ""}__r.push(${body}); return __r; })()`;
        }
        return `(() => { const __r = []; for (const ${params} of ${src}) ${cond ? `if (${cond}) ` : ""}__r.push(${body}); return __r; })()`;
      }
      case "Unary": {
        const a = this.expr(e.arg);
        if (e.op === "not") return this.infer(e.arg) === "bool" ? `!(${a})` : `!__v.truthy(${a})`;
        // -x of a value that may not be a number: the helper explains instead of giving NaN or -0
        if (e.op === "-" && !["num", "fnum"].includes(this.infer(e.arg)) && e.arg.type !== "Num") return `__v.neg(${a})`;
        if (e.op === "~" && !["num", "fnum"].includes(this.infer(e.arg)) && e.arg.type !== "Num") return `__v.bnot(${a})`;
        return `(${e.op}${a})`;
      }
      case "Await":
        if (!this.ctx.isAsync && this.ctx.fn && !this.ctx.fn.iife) this.err(t("awaitOutside"), e);
        return `(await ${this.expr(e.arg)})`;
      case "UseExpr": {
        // a module loaded on demand: a promise with its pub names
        const spec = JSON.stringify(e.source);
        if (e.lang === "js") return this.opts.target === "esm" ? `import(${spec}).then(__v.unwrapJs)` : `__v.importJs(${spec})`;
        let src = e.source;
        if (!/\.vell?o$/.test(src)) src += ".velo";
        if (this.opts.libPath) this.err(t("useValue"), e);
        this.deps.push(src);
        if (this.opts.target === "esm") return `import(${JSON.stringify(src)})`;
        return `__v.importVelo(${JSON.stringify(src)}, ${this.opts.target === "web" ? "null" : "import.meta.url"})`;
      }
      case "Yield":
        if (!this.ctx.gen || this.ctx.exprBlock) this.err(t("yieldOutside"), e);
        return `(yield ${e.arg ? this.expr(e.arg) : ""})`;
      case "Binary": return this.binary(e);
      case "Cond": return `(${this.cond(e.test)} ? ${this.expr(e.cons)} : ${this.expr(e.alt)})`;
      case "Pipe": {
        const r = e.right;
        const l = this.expr(e.left);
        if (r.type === "Call") {
          const rest = this.callArgs(r.args);
          const at = this.callAt(r.callee, `${l}${rest ? ", " + rest : ""}`);
          if (at) return at;
          const callee = this.expr(r.callee);
          return `${callee}(${l}${rest ? ", " + rest : ""})`;
        }
        return this.callAt(r, l) || `${this.expr(r)}(${l})`;
      }
      case "Call": {
        let info = null;
        if (e.callee.type === "Name") info = this.ctx.scope.lookup(e.callee.name);
        // xs.sort() orders a list like sorted(xs), and xs.sort(x => x.v) by a key; xs.sort((a, b) => ...) compares
        if (e.callee.type === "Member" && e.callee.prop === "sort" && !e.callee.optional && !e.optional && e.args.length < 2 && !e.args.some((a) => a.type === "NamedArg" || a.type === "Spread")) return `__v.sortIn(${[e.callee.obj, ...e.args].map((a) => this.expr(a)).join(", ")})`;
        const at = e.optional ? null : this.callAt(e.callee, () => this.callArgs(e.args));
        if (at) return at;
        const callee = this.expr(e.callee);
        if (e.callee.type === "Name" && info === null && ["sleep", "fetch_json", "fetch_text"].includes(e.callee.name) && (this.ctx.isAsync || !this.ctx.fn)) {
          return `(await ${callee}(${this.callArgs(e.args)}))`;
        }
        if (e.callee.type === "Name" && (!info || info.kind === "global") && JS_CTORS.has(e.callee.name)) return `new ${callee}(${this.callArgs(e.args)})`;
        // calls into Python modules can be async (in the browser); wait for them automatically
        let root = e.callee;
        while (root.type === "Member") root = root.obj;
        if (root.type === "Name" && (this.ctx.isAsync || !this.ctx.fn)) {
          const rv = this.ctx.scope.lookup(root.name);
          if (rv && rv.py) return `(await ${callee}(${this.callArgs(e.args)}))`;
        }
        if (e.callee.type === "Super") return `super.init(${this.callArgs(e.args)})`;
        const direct = this.directNew(e, info);
        if (direct) return direct;
        // len(xs) of a list is its length
        if (e.callee.type === "Name" && e.callee.name === "len" && (!info || info.kind === "global") && e.args.length === 1 && e.args[0].type === "Name" && !e.optional) {
          const a = this.expr(e.args[0]);
          if (/^[A-Za-z_$][\w$]*$/.test(a)) return `(Array.isArray(${a}) ? ${a}.length : ${callee}(${a}))`;
        }
        // sqrt(x), abs(x)... of a number the compiler knows: plain Math; otherwise the builtin, which explains sqrt(nil)
        if (e.callee.type === "Name" && (!info || info.kind === "global") && ["sqrt", "floor", "ceil", "abs", "sign"].includes(e.callee.name) && e.args.length === 1 && ["num", "fnum"].includes(this.infer(e.args[0])) && e.args[0].type !== "Spread" && e.args[0].type !== "NamedArg") {
          return `Math.${e.callee.name}(${this.expr(e.args[0])})`;
        }
        if (e.callee.type === "Name" && e.callee.name === "str" && (!info || info.kind === "global") && e.args.length === 1 && e.args[0].type !== "NamedArg" && e.args[0].type !== "Spread" && this.infer(e.args[0]) === "num") {
          // str(i) of a whole number is plain JavaScript; other numbers keep VelloScript's formatting (inf, nan, 0.1 + 0.2)
          const t = this.fresh("i");
          return `(Number.isInteger(${t} = ${this.expr(e.args[0])}) ? "" + ${t} : ${callee}(${t}))`;
        }
        return `${callee}${e.optional ? "?." : ""}(${this.callArgs(e.args, info && info.kind === "fn" ? info : null)})`;
      }
      case "Member":
        // 5.abs() works; 5.x is a mistake (a number has no fields), and plain 5.x would not even be valid JavaScript
        if (e.obj.type === "Num") {
          if (!["times", "to_str", "abs", "round", "is_even", "is_odd"].includes(e.prop)) this.err(t("numberField", e.prop), e);
          return `(${this.expr(e.obj)})${this.prop(e.prop)}`;
        }
        return `${this.expr(e.obj)}${e.optional ? "?" : ""}${e.optional ? (/^\d+$/.test(e.prop) ? `.[${e.prop}]` : `.${e.prop}`) : this.prop(e.prop)}`;
      case "Index": {
        const o = this.expr(e.obj);
        if (e.optional) return `${o}?.[${this.expr(e.index)}]`;
        if (this.simpleIndex(e.index)) return `${o}[${this.expr(e.index)}]`;
        const ix = this.expr(e.index);
        if (e.obj.type === "Name" && (e.index.type === "Name" || (e.index.type === "Num" && e.index.value >= 0)) && this.infer(e.index) === "num") {
          // inline bounds check, falls back to the full version for maps and negative indexes
          return `((${ix} >>> 0) === ${ix} && ${ix} < ${o}.length ? ${o}[${ix}] : __v.idx(${o}, ${ix}))`;
        }
        if (e.obj.type === "Name" && this.pureNum(e.index)) {
          // a small sum like s[row + x]: compute it once into the index check
          const t = this.fresh("i");
          return `((${t} = ${ix}) >>> 0 === ${t} && ${t} < ${o}.length ? ${o}[${t}] : __v.idx(${o}, ${t}))`;
        }
        const it = this.infer(e.index);
        if (it !== "str" && e.index.type !== "Str" && !this.containsAwait(e)) {
          // u[i][j]: the list is read first and then the index, once each
          const simple = (x, code) => (x.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(code));
          const ot = simple(e.obj, o) && this.calm(e.index) ? o : this.fresh("i"), kt = e.index.type === "Num" || (ot === o || this.calm(e.obj)) && simple(e.index, ix) ? ix : this.fresh("i");
          const pre = [ot === o ? "" : `${ot} = ${o}`, kt === ix ? "" : `${kt} = ${ix}`].filter(Boolean).join(", ");
          return `(${pre ? pre + ", " : ""}(${kt} >>> 0) === ${kt} && Array.isArray(${ot}) && ${kt} < ${ot}.length ? ${ot}[${kt}] : __v.idx(${ot}, ${kt}))`;
        }
        return `__v.idx(${o}, ${ix})`;
      }
      case "Slice": return `__v.slice(${this.expr(e.obj)}, ${e.start ? this.expr(e.start) : "null"}, ${e.end ? this.expr(e.end) : "null"}, ${e.step ? this.expr(e.step) : "null"})`;
      case "Lambda": return this.lambda(e);
      case "IfExpr": {
        if (!this.containsAwait(e) && e.cons.body.length === 1 && e.alt.body.length === 1 && e.cons.body[0].type === "ExprStmt" && e.alt.body[0].type === "ExprStmt") {
          return `(${this.cond(e.test)} ? ${this.expr(e.cons.body[0].expr)} : ${this.expr(e.alt.body[0].expr)})`;
        }
        return this.iife(e, () => {
          this.emit(`if (${this.cond(e.test)}) {`);
          this.ind++; this.valueBlock(e.cons); this.ind--;
          this.emit("} else {");
          this.ind++; this.valueBlock(e.alt); this.ind--;
          this.emit("}");
          this.emit("return null;");
        });
      }
      case "New": return `new ${this.expr(e.callee)}(${this.callArgs(e.args)})`;
      case "Match": return this.matchExpr(e);
      case "Extern": return this.externExpr(e);
      case "NamedArg": this.err(t("expectedExpr", e.name), e);
    }
    this.err(`Unsupported expression ${e.type}`, e);
  }
  // reading it changes nothing, so it does not matter when it is read
  calm(e) {
    if (["Num", "Name", "Str", "Bool", "Nil", "Self"].includes(e.type)) return true;
    if (e.type === "Paren") return this.calm(e.expr);
    return e.type === "Binary" && ["+", "-", "*"].includes(e.op) && this.pureNum(e);
  }
  // an expression that is safe and cheap to read twice
  // arithmetic on names and numbers only: no calls, so it can be computed twice
  pureNum(e) {
    if (e.type === "Num") return true;
    if (e.type === "Name") return this.infer(e) === "num";
    if (e.type === "Paren") return this.pureNum(e.expr);
    if (e.type === "Binary" && ["+", "-", "*"].includes(e.op)) return this.pureNum(e.left) && this.pureNum(e.right);
    return false;
  }
  simpleOperand(e) {
    if (e.type === "Num" || e.type === "Name" || e.type === "Self") return true;
    if (e.type === "Index" && !e.optional && e.obj.type === "Name" && this.pureNum(e.index)) return true;
    if (e.type === "Member" && !e.optional) return this.simpleOperand(e.obj);
    if (e.type === "Paren") return this.simpleOperand(e.expr);
    return false;
  }
  // the field reads (and names holding them) that decide whether fast math is safe; false if one cannot be read twice
  fnumLeaves(e, out) {
    if (e.type === "Paren") return this.fnumLeaves(e.expr, out);
    if (e.type === "Unary" && e.op === "-") return this.fnumLeaves(e.arg, out);
    if (e.type === "Binary" && ["+", "-", "*", "/", "//", "%", "**", "==", "!=", "<", ">", "<=", ">="].includes(e.op)) return this.fnumLeaves(e.left, out) && this.fnumLeaves(e.right, out);
    if (this.infer(e) === "fnum") {
      if (!this.simpleOperand(e)) return false;
      const saved = this.numMode; this.numMode = "slow";
      try { out.push(this.expr(e)); } finally { this.numMode = saved; }
    }
    return true;
  }
  binary(e) {
    const { op } = e;
    const L = e.left, R = e.right;
    // `x is map`: a type name on the right is not a variable, so it is not compiled as one
    const typeRight = op === "is" && R.type === "Name" && TYPE_NAMES.includes(R.name);
    const a = this.expr(L), b = typeRight ? null : this.expr(R);
    let ta = this.infer(L), tb = this.infer(R);
    if (this.numMode === "fast") { if (ta === "fnum") ta = "num"; if (tb === "fnum") tb = "num"; }
    if (!this.numMode && (ta === "fnum" || tb === "fnum") && (ta === "num" || ta === "fnum") && (tb === "num" || tb === "fnum")) {
      // math on typed class fields: plain and fast when every field read really holds a number,
      // otherwise the general helpers (the object may not be of that class, for example json data)
      const leaves = [];
      // look at both sides (the operator itself may be one fnumLeaves does not walk, like //), and only guard when there is something to check
      if (this.fnumLeaves(L, leaves) && this.fnumLeaves(R, leaves) && leaves.length) {
        const guard = [...new Set(leaves)].map((x) => `typeof ${x} === "number"`).join(" && ");
        const run = (mode) => { const saved = this.numMode; this.numMode = mode; try { return this.binary(e); } finally { this.numMode = saved; } };
        return `(${guard} ? ${run("fast")} : ${run("slow")})`;
      }
    }
    if (ta === "fnum") ta = null;
    if (tb === "fnum") tb = null;
    if (ta === "num" && tb === "num") {
      // both sides are numbers: plain, fast JavaScript arithmetic
      switch (op) {
        case "+": case "-": case "*": case "/": case "**": case "<": case ">": case "<=": case ">=":
        case "&": case "|": case "^": case "<<": case ">>": case ">>>": return `(${a} ${op} ${b})`;
        case "//": return `Math.floor(${a} / ${b})`;
        case "%": {
          if (!(R.type === "Num" && R.value > 0)) {
            if (!this.calm(R)) return `__v.mod(${a}, ${b})`;
            const t = this.fresh("i");
            return `(${b} > 0 ? (${t} = ${a} % ${b}) < 0 ? ${t} + ${b} : ${t} : __v.mod(${a}, ${b}))`;
          }
          // result is never negative (like Python): one division, and a fix only when a % b < 0
          if (L.type === "Name" || L.type === "Num") return `(${a} % ${b} < 0 ? ${a} % ${b} + ${b} : ${a} % ${b})`;
          const t = this.fresh("i");
          return `((${t} = ${a} % ${b}) < 0 ? ${t} + ${b} : ${t})`;
        }
        case "==": return `(${a} === ${b})`;
        case "!=": return `(${a} !== ${b})`;
      }
    }
    if (ta && ta === tb && (op === "==" || op === "!=")) return `(${a} ${op}= ${b})`;
    if (op === "+" && ta === "str" && tb === "str") return `(${a} + ${b})`;
    if (op === "+" && ta === "str") return `(${a} + __v.str(${b}))`;
    if (op === "+" && tb === "str") return `(__v.str(${a}) + ${b})`;
    if (["+", "-", "*", "/", "**", "//"].includes(op) && (ta === null || ta === "num") && (tb === null || tb === "num") && L.type !== "Str" && R.type !== "Str" && L.type !== "Template" && R.type !== "Template" && L.type !== "List" && R.type !== "List") {
      // types not known: plain math when both values are numbers at run time, the general helper otherwise
      const simple = (x, code) => x.type === "Num" || (x.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(code));
      const pre = [];
      // keep the order of evaluation: when one side needs a temporary (it may call a function that changes
      // the other side), the left side is read into a temporary first, like JavaScript and Python do
      const both = !simple(L, a) || !simple(R, b);
      const use = (x, code) => { if (x.type === "Num" || (!both && simple(x, code))) return code; const t = this.fresh("i"); pre.push(`${t} = ${code}`); return t; };
      const x = use(L, a), y = use(R, b);
      const tests = [ta === "num" ? null : `typeof ${x} === "number"`, tb === "num" ? null : `typeof ${y} === "number"`].filter(Boolean).join(" && ");
      const helper = { "+": "add", "-": "sub", "*": "mul", "/": "div", "**": "pow", "//": "idiv" }[op];
      const plainOp = op === "//" ? `Math.floor(${x} / ${y})` : `${x} ${op} ${y}`;
      return `(${pre.length ? pre.join(", ") + ", " : ""}${tests} ? ${plainOp} : __v.${helper}(${x}, ${y}))`;
    }
    switch (op) {
      case "+":
        if ((L.type === "Num" && tb === "num") || (R.type === "Num" && ta === "num")) return `(${a} + ${b})`;
        if (L.type === "Str" || L.type === "Template") return `(${a} + __v.str(${b}))`;
        if (R.type === "Str" || R.type === "Template") return `(__v.str(${a}) + ${b})`;
        return `__v.add(${a}, ${b})`;
      case "-": case "*": case "/": case "<": case ">": case "<=": case ">=": case "**":
      case "&": case "|": case "^": case "<<": case ">>": case ">>>":
        // * repeats text and lists, and - and * call op_mul/op_sub on objects, so they need the helper
        if (op === "*") return `__v.mul(${a}, ${b})`;
        if (op === "-") return `__v.sub(${a}, ${b})`;
        // text and nil are not numbers: the helpers give a clear error instead of JavaScript's guess
        if (op === "/") return `__v.div(${a}, ${b})`;
        if (op === "**") return `__v.pow(${a}, ${b})`;
        {
          // comparisons and bit operations on values of unknown type: plain when both are numbers, otherwise
          // the helpers (they compare text with text, and explain nil < 1 or "5" < 6)
          const simple = (x, code) => x.type === "Num" || (x.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(code));
          const cmpName = { "<": "lt", ">": "gt", "<=": "le", ">=": "ge" }[op];
          const call = cmpName ? (x, y) => `__v.${cmpName}(${x}, ${y})` : (x, y) => `__v.bits(${JSON.stringify(op)}, ${x}, ${y})`;
          if (simple(L, a) && simple(R, b)) {
            const tests = [ta === "num" ? null : `typeof ${a} === "number"`, tb === "num" ? null : `typeof ${b} === "number"`].filter(Boolean).join(" && ");
            return `(${tests} ? ${a} ${op} ${b} : ${call(a, b)})`;
          }
          if (ta === "str" && tb === "str" && cmpName) return `(${a} ${op} ${b})`;
          if (cmpName && ta !== "str" && tb !== "str" && !this.containsAwait(e)) {
            const x = L.type === "Num" ? a : this.fresh("i"), y = R.type === "Num" ? b : this.fresh("i");
            const pre = [x === a ? "" : `${x} = ${a}`, y === b ? "" : `${y} = ${b}`].filter(Boolean).join(", ");
            const tests = [ta === "num" ? null : `typeof ${x} === "number"`, tb === "num" ? null : `typeof ${y} === "number"`].filter(Boolean).join(" && ");
            return `(${pre}, ${tests} ? ${x} ${op} ${y} : ${call(x, y)})`;
          }
          return call(a, b);
        }
      case "//": return `__v.idiv(${a}, ${b})`;
      case "%": {
        if (!(R.type === "Num" && R.value > 0) || L.type === "Str" || L.type === "Template") return `__v.mod(${a}, ${b})`;
        const x = L.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(a) ? a : this.fresh("i"), t = this.fresh("i");
        return `(${x === a ? "" : `${x} = ${a}, `}typeof ${x} === "number" ? (${t} = ${x} % ${b}) < 0 ? ${t} + ${b} : ${t} : __v.mod(${x}, ${b}))`;
      }
      case "==": case "!=": {
        const neg = op === "!=";
        if (R.type === "Nil" || L.type === "Nil") return `(${a} ${neg ? "!=" : "=="} ${b})`;
        // strict comparison is right only when neither side can be an object with op_eq
        const prim = (t) => t === "num" || t === "str" || t === "bool";
        if ((this.isLit(L) && prim(tb)) || (this.isLit(R) && prim(ta)) || (this.isLit(L) && this.isLit(R))) return `(${a} ${neg ? "!==" : "==="} ${b})`;
        // the same value, or two different ones of a simple type: known right here. Lists, maps and objects are compared by eq
        const plain = (x, code) => x.type === "Num" || x.type === "Str" && /^"/.test(code) || x.type === "Bool" || (x.type === "Name" && /^[A-Za-z_$][\w$]*$/.test(code));
        if (this.containsAwait(e)) return `${neg ? "!" : ""}__v.eq(${a}, ${b})`;
        const both = plain(L, a) && plain(R, b), x = both || this.isLit(L) ? a : this.fresh("i"), y = both || this.isLit(R) ? b : this.fresh("i");
        const pre = [x === a ? "" : `${x} = ${a}`, y === b ? "" : `${y} = ${b}`].filter(Boolean).map((z) => z + ", ").join("");
        return `${neg ? "!" : ""}(${pre}${x} === ${y} || ((typeof ${x} !== typeof ${y} || typeof ${x} === "object") && __v.eq(${x}, ${y})))`;
      }
      // and/or give one of their values, chosen by VelloScript truthiness (empty lists and maps are false)
      case "and": case "&&": case "or": case "||": {
        const js = op === "and" || op === "&&" ? "&&" : "||", fn = js === "&&" ? "and" : "or";
        if (ta === "bool" || ta === "num") return `(${a} ${js} ${b})`;
        return this.containsAwait(R) ? `(await __v.${fn}(${a}, async () => ${b}))` : `__v.${fn}(${a}, () => ${b})`;
      }
      case "??": return `(${a} ?? ${b})`;
      case "in": return `__v.has(${b}, ${a})`;
      case "not in": return `!__v.has(${b}, ${a})`;
      case "is": {
        let tspec;
        if (R.type === "Name" && TYPE_NAMES.includes(R.name)) tspec = JSON.stringify(R.name);
        else if (R.type === "Nil") tspec = `"nil"`;
        else tspec = b;
        return `${e.isNot ? "!" : ""}__v.isType(${a}, ${tspec})`;
      }
    }
    this.err(`Unknown operator ${op}`, e);
  }
}
