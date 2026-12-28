// JavaScript to VelloScript: `velo convert app.js`.
// It keeps the meaning, the comments and the layout of the file, and lists the lines to look at by hand: the places
// where JavaScript and VelloScript differ and the source alone does not say which one the program needs.
import { parse as parseJs } from "acorn";
import { KEYWORDS } from "../compiler/lexer.js";
import { JS_GLOBALS } from "../compiler/names.js";

const PREC = {
  "??": 1, or: 2, and: 3, "==": 5, "!=": 5, "<": 6, ">": 6, "<=": 6, ">=": 6, is: 6, "is not": 6, in: 6, "not in": 6,
  "|": 7, "^": 8, "&": 9, "<<": 10, ">>": 10, ">>>": 10, "+": 12, "-": 12, "*": 13, "/": 13, "%": 13, "**": 15,
};
const LAMBDA = 0, COND = 0.5, UNARY = 14, POSTFIX = 18, ATOM = 20;
// words that VelloScript keeps for itself and JavaScript allows as names
const TAKEN = new Set([...KEYWORDS, "undefined", "null"]);
const BOOL_CALLS = new Set(["includes", "some", "every", "has", "test", "startsWith", "endsWith", "hasOwnProperty", "isArray", "isInteger", "isFinite", "isNaN", "isSafeInteger", "contains", "matches", "equals", "isView", "hasAttribute", "isPrototypeOf"]);
const NUM_CALLS = new Set(["indexOf", "lastIndexOf", "findIndex", "charCodeAt", "codePointAt", "getTime", "push", "unshift", "localeCompare", "now", "distanceTo", "lengthSq", "dot", "search", "random", "floor", "round", "ceil", "abs", "min", "max", "hypot", "sqrt", "sin", "cos", "tan", "atan2", "sign", "pow", "trunc"]);
const STR_CALLS = new Set(["trim", "trimEnd", "trimStart", "toUpperCase", "toLowerCase", "join", "toFixed", "repeat", "padStart", "padEnd", "charAt", "replaceAll", "replace", "substring", "substr", "toISOString", "toLocaleString", "toLocaleDateString", "toLocaleTimeString", "stringify", "normalize", "toDataURL", "toString"]);
const OBJ_CALLS = new Set(["map", "filter", "split", "querySelector", "getElementById", "createElement", "closest", "querySelectorAll", "getContext", "keys", "values", "entries", "from", "clone", "flatMap", "sort", "match", "exec", "bind"]);
const MUTATES = /^(push|pop|shift|unshift|splice|sort|reverse|fill|clear|delete|set|add)$/;

/**
 * @param {string} src JavaScript source code
 * @param {{file?: string, ext?: (path: string) => string}} opts ext: how a local import is written (default: without .js)
 * @returns {{code: string, notes: {line: number, kind: string, text: string}[]}}
 */
export function convertJs(src, opts = {}) {
  const comments = [];
  const ast = parseJs(src, { ecmaVersion: "latest", sourceType: "module", locations: true, allowReturnOutsideFunction: true, allowHashBang: true, onComment: comments });
  return new Printer(src, ast, comments, opts).run();
}

// ---------- names: who declares each one, and whether it changes ----------
function analyze(ast) {
  const bindings = new Map(); // Identifier node -> binding
  const scopeOf = new Map();
  const pending = [];
  const make = (parent, fn) => ({ parent, fn, vars: new Map() });
  const declare = (scope, id, kind, init) => {
    const b = scope.vars.get(id.name) || { name: id.name, kind, init, changed: false, scope, changedAt: [], id };
    scope.vars.set(id.name, b);
    bindings.set(id, b);
    return b;
  };
  const pattern = (p, scope, kind, init, use) => {
    if (!p) return;
    switch (p.type) {
      case "Identifier": declare(scope, p, kind, init); break;
      case "ObjectPattern": for (const q of p.properties) { if (q.computed) use(q.key, scope); pattern(q.type === "RestElement" ? q.argument : q.value, scope, kind, null, use); } break;
      case "ArrayPattern": for (const q of p.elements) pattern(q, scope, kind, null, use); break;
      case "AssignmentPattern": pattern(p.left, scope, kind, null, use); use(p.right, scope); break;
      case "RestElement": pattern(p.argument, scope, kind, null, use); break;
      default: use(p, scope);
    }
  };
  const hoist = (body, scope) => {
    for (let s of body) {
      if (!s) continue;
      if (/^Export/.test(s.type) && s.declaration) s = s.declaration;
      if (s.type === "FunctionDeclaration" && s.id) declare(scope, s.id, "fn", s);
      else if (s.type === "ClassDeclaration" && s.id) declare(scope, s.id, "class", s);
      else if (s.type === "VariableDeclaration") for (const d of s.declarations) pattern(d.id, scope, s.kind, d.init, () => {});
    }
  };
  const target = (t, scope, value) => {
    if (t.type === "Identifier") pending.push([t, scope, value]);
    else if (t.type === "ArrayPattern") t.elements.forEach((x) => x && target(x, scope));
    else if (t.type === "ObjectPattern") t.properties.forEach((x) => target(x.type === "RestElement" ? x.argument : x.value, scope));
    else if (t.type === "AssignmentPattern") { target(t.left, scope); visit(t.right, scope); } else if (t.type === "RestElement") target(t.argument, scope);
    else visit(t, scope);
  };
  const func = (n, scope) => {
    const s = make(scope, n);
    scopeOf.set(n, s);
    if (n.type === "FunctionExpression" && n.id) declare(s, n.id, "fn", n);
    for (const p of n.params) pattern(p, s, "param", null, visit);
    if (n.body.type === "BlockStatement") { hoist(n.body.body, s); n.body.body.forEach((x) => visit(x, s)); } else visit(n.body, s);
  };
  function visit(n, scope) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach((x) => visit(x, scope));
    switch (n.type) {
      case "Identifier": pending.push([n, scope]); return;
      case "FunctionDeclaration": case "FunctionExpression": case "ArrowFunctionExpression": return func(n, scope);
      case "BlockStatement": case "StaticBlock": { const s = make(scope, scope.fn); scopeOf.set(n, s); hoist(n.body, s); return n.body.forEach((x) => visit(x, s)); }
      case "SwitchStatement": { visit(n.discriminant, scope); const s = make(scope, scope.fn); scopeOf.set(n, s); n.cases.forEach((c) => hoist(c.consequent, s)); return n.cases.forEach((c) => { visit(c.test, s); visit(c.consequent, s); }); }
      case "ForStatement": case "ForOfStatement": case "ForInStatement": {
        const s = make(scope, scope.fn);
        scopeOf.set(n, s);
        const d = n.init || n.left;
        if (d && d.type === "VariableDeclaration") { hoist([d], s); visit(d, s); } else if (n.left) target(n.left, s); else visit(d, s);
        for (const k of ["test", "update", "right", "body"]) visit(n[k], s);
        return;
      }
      case "CatchClause": { const s = make(scope, scope.fn); scopeOf.set(n, s); if (n.param) pattern(n.param, s, "param", null, visit); return visit(n.body, s); }
      case "VariableDeclaration": for (const d of n.declarations) { pattern(d.id, scope, n.kind, d.init, visit); visit(d.init, scope); } return;
      case "ClassDeclaration": case "ClassExpression": visit(n.superClass, scope); return n.body.body.forEach((m) => { if (m.type === "StaticBlock") return visit(m, scope); if (m.computed) visit(m.key, scope); visit(m.value, scope); });
      case "AssignmentExpression": target(n.left, scope, n.right); return visit(n.right, scope);
      case "UpdateExpression": if (n.argument.type === "Identifier") pending.push([n.argument, scope, n]); else visit(n.argument, scope); return;
      case "MemberExpression": visit(n.object, scope); if (n.computed) visit(n.property, scope); return;
      case "Property": if (n.computed) visit(n.key, scope); return visit(n.value, scope);
      case "ImportDeclaration": for (const s of n.specifiers) declare(scope, s.local, "import", null); return;
      case "ExportNamedDeclaration": if (n.source) return; if (n.declaration) return visit(n.declaration, scope); return n.specifiers.forEach((s) => visit(s.local, scope));
      case "LabeledStatement": return visit(n.body, scope);
      case "BreakStatement": case "ContinueStatement": case "MetaProperty": case "ImportExpression": if (n.source) visit(n.source, scope); return;
    }
    for (const k in n) if (k !== "loc" && n[k] && typeof n[k] === "object") visit(n[k], scope);
  }
  const top = make(null, ast);
  scopeOf.set(ast, top);
  hoist(ast.body, top);
  ast.body.forEach((x) => visit(x, top));
  for (const [id, scope, value] of pending) {
    let s = scope;
    while (s && !s.vars.has(id.name)) s = s.parent;
    if (!s) continue;
    const b = s.vars.get(id.name);
    bindings.set(id, b);
    if (value !== undefined || value === undefined && isTarget(id)) { b.changed = true; b.changedAt.push(id); }
  }
  function isTarget(id) { return targets.has(id); }
  return { bindings, scopeOf, top };
}
let targets = new Set();
// every Identifier that some assignment writes to (also inside [a, b] = ...)
function markTargets(ast) {
  targets = new Set();
  const names = (t) => {
    if (!t) return;
    if (t.type === "Identifier") targets.add(t);
    else if (t.type === "ArrayPattern") t.elements.forEach(names);
    else if (t.type === "ObjectPattern") t.properties.forEach((p) => names(p.type === "RestElement" ? p.argument : p.value));
    else if (t.type === "AssignmentPattern") names(t.left);
    else if (t.type === "RestElement") names(t.argument);
  };
  walk(ast, (n) => {
    if (n.type === "AssignmentExpression") names(n.left);
    if (n.type === "UpdateExpression") names(n.argument);
    if ((n.type === "ForOfStatement" || n.type === "ForInStatement") && n.left.type !== "VariableDeclaration") names(n.left);
  });
}
function walk(n, f, skip) {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) { for (const x of n) walk(x, f, skip); return; }
  if (typeof n.type !== "string") return;
  if (skip && skip(n)) return;
  f(n);
  for (const k in n) if (k !== "loc" && n[k] && typeof n[k] === "object") walk(n[k], f, skip);
}
const isFn = (n) => /^(Function|ArrowFunction)/.test(n.type);
const has = (n, test, skip) => { let r = false; walk(n, (x) => { if (test(x)) r = true; }, skip); return r; };

class Printer {
  constructor(src, ast, comments, opts) {
    this.src = src; this.ast = ast; this.opts = opts;
    this.comments = comments; this.ci = 0;
    this.notes = [];
    this.ind = 0;
    this.loops = [];   // the step of each JavaScript for loop written as a while
    this.pre = null;   // lines that must run before the statement being written
    this.renames = new Map();
    markTargets(ast);
    Object.assign(this, analyze(ast));
    this.pickNames();
  }
  note(n, kind, text) { this.notes.push({ line: n.loc.start.line, col: n.loc.start.column + 1, kind, text }); }
  // names that VelloScript cannot use as they are
  pickNames() {
    for (const b of new Set(this.bindings.values())) {
      let name = b.name.replace(/\$/g, "S");
      if (TAKEN.has(name)) name += "_";
      if (name !== b.name) { while (this.taken(b.scope, name)) name += "_"; b.out = name; }
    }
  }
  taken(scope, name) { for (let s = scope; s; s = s.parent) if (s.vars.has(name)) return true; return false; }
  name(id) { const b = this.bindings.get(id); return (b && b.out) || id.name; }

  run() {
    const first = this.comments[0];
    let out = "";
    if (this.src.startsWith("#!")) { out = ""; if (first && first.start === 0) this.ci++; }
    out += this.body(this.ast.body, 0, this.src.length);
    return { code: out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() + "\n", notes: this.notes.sort((a, b) => a.line - b.line) };
  }
  pad(n = this.ind) { return "  ".repeat(n); }
  lineOf(pos) { let l = 0; for (let i = this.src.indexOf("\n"); i >= 0 && i < pos; i = this.src.indexOf("\n", i + 1)) l++; return l; }
  newlineBetween(a, b) { return this.src.slice(a, b).includes("\n"); }

  // ---------- comments ----------
  commentLines(c) {
    const lines = c.type === "Line" ? [c.value] : c.value.split("\n").map((l) => l.replace(/^\s*\*+ ?/, (m) => (/^\s*\*/.test(m) ? "" : m)));
    const text = lines.map((l) => l.replace(/^\*\s?/, "").trimEnd());
    while (text.length > 1 && !text[0].trim()) text.shift();
    while (text.length > 1 && !text[text.length - 1].trim()) text.pop();
    return text.map((l) => ("#" + (c.type === "Line" ? l.replace(/^(?=[^ \s])/, " ") : " " + l.trim())).replace(/^# \[/, "# [").trimEnd());
  }
  // the comments before a position, as lines of their own; keeps one empty line where the source has one
  commentsBefore(pos) {
    let out = "";
    while (this.ci < this.comments.length && this.comments[this.ci].start < pos) {
      const c = this.comments[this.ci++];
      for (const l of this.commentLines(c)) out += this.pad() + l + "\n";
      const after = this.src.slice(c.end, pos);
      if (/^[ \t]*\n[ \t]*\n/.test(after)) out += "\n";
    }
    return out;
  }
  commentsWithin(a, b) { for (let i = this.ci; i < this.comments.length; i++) { const c = this.comments[i]; if (c.start >= b) return false; if (c.start >= a) return true; } return false; }
  // a comment at the end of the same line
  trailing(end) {
    const c = this.comments[this.ci];
    if (!c || c.start < end || !/^[ \t;,)]*$/.test(this.src.slice(end, c.start))) return "";
    const nl = this.src.indexOf("\n", c.end);
    if (this.src.slice(c.end, nl < 0 ? undefined : nl).trim()) return "";
    const lines = this.commentLines(c);
    if (lines.length > 1) return "";
    this.ci++;
    return "  " + lines[0];
  }

  // ---------- statements ----------
  body(list, start, end) {
    let out = "", prevEnd = start;
    for (const s of list) {
      if (s.type === "EmptyStatement") continue;
      if (s.type === "ExpressionStatement" && s.directive) continue;
      const nextComment = this.comments[this.ci];
      const from = nextComment && nextComment.start < s.start ? nextComment.start : s.start;
      if (out && /\n[ \t]*\n/.test(this.src.slice(prevEnd, from))) out += "\n";
      out += this.commentsBefore(s.start);
      const lines = this.stmt(s);
      const tail = this.trailing(s.end);
      out += lines.map((l) => this.pad() + l).join("\n") + tail + "\n";
      prevEnd = s.end;
      if (tail) prevEnd = this.comments[this.ci - 1].end;
    }
    const last = this.comments[this.ci];
    if (last && last.start < end) {
      if (out && /\n[ \t]*\n/.test(this.src.slice(prevEnd, last.start))) out += "\n";
      out += this.commentsBefore(end);
    }
    return out;
  }
  // { ... } for a statement that may have no braces in JavaScript
  block(n, before = [], after = []) {
    const list = n.type === "BlockStatement" ? n.body : [n];
    const start = n.type === "BlockStatement" ? n.start + 1 : n.start, end = n.type === "BlockStatement" ? n.end - 1 : n.end;
    if (!list.length && !before.length && !after.length && !this.commentsWithin(start, end)) return "{}";
    // short blocks on one line stay on one line
    if (!this.newlineBetween(n.start, n.end) && !this.commentsWithin(start, end)) {
      const save = this.save();
      this.ind++;
      const parts = [...before, ...list.filter((s) => s.type !== "EmptyStatement").flatMap((s) => this.stmt(s)), ...after];
      this.ind--;
      const one = `{ ${parts.join("; ")} }`;
      if (!one.includes("\n") && one.length < 150 && !/(^|; )#/.test(one)) return parts.length ? one : "{}";
      this.restore(save);
    }
    this.ind++;
    const own = (ls) => ls.map((l) => this.pad() + l + "\n").join("");
    const inner = own(before) + this.body(list, start, end) + own(after);
    this.ind--;
    return `{\n${inner}${this.pad()}}`;
  }
  save() { return { ci: this.ci, notes: this.notes.length, pre: this.pre && this.pre.length }; }
  restore(s) { this.ci = s.ci; this.notes.length = s.notes; if (this.pre && s.pre !== null) this.pre.length = s.pre; }

  // gives the lines of a statement: what must run before it comes first
  stmt(s) {
    const saved = this.pre, savedPost = this.post, savedNow = this.now;
    this.pre = []; this.post = [];
    this.now = ["ExpressionStatement", "VariableDeclaration", "ReturnStatement"].includes(s.type) ? s : null;
    const main = this.stmt1(s);
    const lines = [...this.pre, ...(Array.isArray(main) ? main : [main]), ...this.post].filter((l) => l !== null);
    this.pre = saved; this.post = savedPost; this.now = savedNow;
    return lines;
  }
  stmt1(s) {
    switch (s.type) {
      case "VariableDeclaration": return this.varDecl(s, "");
      case "FunctionDeclaration": return this.fnDecl(s);
      case "ClassDeclaration": return this.classDecl(s);
      case "ReturnStatement": return s.argument ? `return ${this.expr(s.argument)}` : "return";
      case "ThrowStatement": return `throw ${this.expr(s.argument)}`;
      case "BreakStatement": if (s.label) this.note(s, "label", "break with a label"); return "break";
      case "ContinueStatement": {
        if (s.label) this.note(s, "label", "continue with a label");
        const step = this.loops[this.loops.length - 1];
        return step ? [...step(), "continue"] : "continue";
      }
      case "BlockStatement": { this.note(s, "block", "a block of its own: its names now belong to the block around it"); const o = []; for (const x of s.body) o.push(...this.stmt(x)); return o; }
      case "EmptyStatement": return null;
      case "DebuggerStatement": return null;
      case "LabeledStatement": this.note(s, "label", `the label ${s.label.name}`); return this.stmt(s.body);
      case "ExpressionStatement": return this.exprStmt(s.expression);
      case "IfStatement": return this.ifStmt(s);
      case "WhileStatement": {
        const { code, pre } = this.testWithPre(s.test);
        this.loops.push(null);
        let out;
        if (pre.length) {
          const b = this.block(s.body.type === "BlockStatement" ? s.body : s.body, [...pre, `if ${this.negate(s.test, code)} { break }`]);
          out = `loop ${b}`;
        } else out = (s.test.type === "Literal" && s.test.value === true ? "loop" : `while ${code}`) + ` ${this.block(s.body)}`;
        this.loops.pop();
        return out;
      }
      case "DoWhileStatement": {
        if (has(s.body, (x) => x.type === "ContinueStatement", (x) => isFn(x) || /^(For|While|DoWhile)/.test(x.type))) this.note(s, "do", "continue inside do ... while: the test must still run");
        this.loops.push(null);
        const { code, pre } = this.testWithPre(s.test);
        const out = `loop ${this.block(s.body, [], [...pre, `if ${this.negate(s.test, code)} { break }`])}`;
        this.loops.pop();
        return out;
      }
      case "ForStatement": return this.forStmt(s);
      case "ForOfStatement": case "ForInStatement": {
        if (s.await) this.note(s, "for await", "for await: read the stream with loop and await");
        const decl = s.left.type === "VariableDeclaration" ? s.left.declarations[0].id : s.left;
        if (s.left.type !== "VariableDeclaration") this.note(s, "for", "the loop variable was declared outside the loop");
        const iter = s.type === "ForInStatement" ? `Object.keys(${this.expr(s.right)})` : this.expr(s.right);
        this.loops.push(null);
        const out = `for ${this.pattern(decl)} in ${iter} ${this.block(s.body)}`;
        this.loops.pop();
        return out;
      }
      case "SwitchStatement": return this.switchStmt(s);
      case "TryStatement": {
        let out = `try ${this.block(s.block)}`;
        if (s.handler) {
          const p = s.handler.param;
          if (p && p.type !== "Identifier") this.note(s, "catch", "catch with a pattern");
          out += ` catch ${p ? this.name(p) + " " : ""}${this.block(s.handler.body)}`;
        }
        if (s.finalizer) out += ` finally ${this.block(s.finalizer)}`;
        return out;
      }
      case "ImportDeclaration": return this.importDecl(s);
      case "ExportNamedDeclaration": {
        const d = s.declaration;
        if (d) {
          if (d.type === "VariableDeclaration") return this.varDecl(d, "pub ");
          return "pub " + (d.type === "FunctionDeclaration" ? this.fnDecl(d) : this.classDecl(d));
        }
        if (s.source) {
          const names = s.specifiers.map((x) => [this.exportName(x.local), this.exportName(x.exported)]);
          this.note(s, "export", "names passed on from another file");
          return [`use ${this.source(s.source.value)} { ${names.map(([a, b]) => `${a} as ${b}__`).join(", ")} }`, ...names.map(([, b]) => `pub let ${b} = ${b}__`)];
        }
        // export { a, b as c }: a declaration with pub is shorter, but the names may be made further down
        this.note(s, "export", "export { ... }: say pub where each name is declared");
        return `# pub: ${s.specifiers.map((x) => (x.local.name === x.exported.name ? x.local.name : `${x.local.name} as ${x.exported.name}`)).join(", ")}`;
      }
      case "ExportDefaultDeclaration": {
        this.note(s, "export", "export default: VelloScript files give their names with pub, this one is called main");
        const d = s.declaration;
        if (d.type === "FunctionDeclaration") return "pub " + this.fnDecl(d, "main");
        if (d.type === "ClassDeclaration") return "pub " + this.classDecl(d, "main");
        return `pub let main = ${this.expr(d)}`;
      }
      case "ExportAllDeclaration": this.note(s, "export", "export *: name what the file passes on"); return `# export * from ${s.source.raw}`;
    }
    this.note(s, "unknown", s.type);
    return `# ${s.type}`;
  }
  exportName(x) { return x.type === "Literal" ? x.value : x.name; }
  source(path) {
    if (!path.startsWith(".")) return `js "${path}"`;
    if (/\.(m?js)$/.test(path)) return JSON.stringify(path.replace(/\.m?js$/, ""));
    return `js "${path}"`;
  }
  importDecl(s) {
    const from = this.source(s.source.value), isJs = from.startsWith("js ");
    if (!s.specifiers.length) return `use ${from}`;
    const out = [], names = [];
    for (const x of s.specifiers) {
      const local = this.name(x.local);
      if (x.type === "ImportNamespaceSpecifier") out.push(`use ${from} as ${local}`);
      else {
        const n = x.type === "ImportDefaultSpecifier" ? (isJs ? "default" : "main") : this.exportName(x.imported);
        names.push(n === local ? n : `${n} as ${local}`);
      }
    }
    if (names.length) {
      let one = `use ${from} { ${names.join(", ")} }`;
      if (one.length > 140) { one = `use ${from} {`; let line = "  "; for (const n of names) { if (line.length + n.length > 120) { one += "\n" + line.trimEnd(); line = "  "; } line += n + ", "; } one += "\n" + line.trimEnd() + "\n}"; }
      out.push(one);
    }
    return out;
  }
  varDecl(s, pub) {
    return s.declarations.map((d) => {
      const names = [];
      walk(d.id, (x) => { if (x.type === "Identifier") names.push(x); });
      const kw = s.kind !== "const" && names.some((x) => { const b = this.bindings.get(x); return b && b.changed; }) ? "var" : "let";
      if (!d.init) return `${pub}var ${this.pattern(d.id)} = nil`;
      const value = this.expr(d.init);
      return `${pub}${kw} ${this.pattern(d.id)} = ${value}`;
    });
  }
  // the test of an if or a while, with the lines that must run before it (while ((m = re.exec(s))))
  testWithPre(test) {
    const saved = this.pre;
    this.pre = [];
    const code = this.truth(test);
    const pre = this.pre;
    this.pre = saved;
    return { code, pre };
  }
  ifStmt(s) {
    let out = `if ${this.truth(s.test)} ${this.block(s.consequent)}`;
    if (s.alternate) {
      const between = this.commentsBefore(s.alternate.start);
      if (s.alternate.type === "IfStatement") {
        const { pre } = (() => { const sv = this.save(); const r = this.testWithPre(s.alternate.test); this.restore(sv); return r; })();
        if (pre.length || between) {
          this.ind++;
          const inner = between.replace(/^/gm, "  ").replace(/ +$/, "") + this.stmt(s.alternate).map((l) => this.pad() + l + "\n").join("");
          this.ind--;
          out += ` else {\n${inner}${this.pad()}}`;
        } else out += ` else ${this.ifStmt(s.alternate)}`;
      } else if (between) {
        this.ind++;
        const inner = between.replace(/^(?=.)/gm, "  ") + this.body(s.alternate.type === "BlockStatement" ? s.alternate.body : [s.alternate], s.alternate.start, s.alternate.end);
        this.ind--;
        out += ` else {\n${inner}${this.pad()}}`;
      } else out += ` else ${this.block(s.alternate)}`;
    }
    return out;
  }
  stableEnd(e, body) {
    if (e.type === "Literal") return true;
    if (e.type === "UnaryExpression") return this.stableEnd(e.argument, body);
    if (e.type === "BinaryExpression") return this.stableEnd(e.left, body) && this.stableEnd(e.right, body);
    if (e.type === "Identifier") { const b = this.bindings.get(e); return !b || !b.changedAt.some((x) => x.start >= body.start && x.end <= body.end); }
    if (e.type === "MemberExpression" && !e.computed) {
      const text = this.src.slice(e.object.start, e.object.end);
      const touched = has(body, (x) => (x.type === "CallExpression" && x.callee.type === "MemberExpression" && !x.callee.computed && MUTATES.test(x.callee.property.name) && this.src.slice(x.callee.object.start, x.callee.object.end) === text)
        || (x.type === "AssignmentExpression" && [text, `${text}.${e.property.name}`].includes(this.src.slice(x.left.start, x.left.end))));
      return !touched && this.stableEnd(e.object, body);
    }
    if (e.type === "ThisExpression") return true;
    if (e.type === "CallExpression" && e.callee.type === "MemberExpression" && this.src.slice(e.callee.object.start, e.callee.object.end) === "Math") return e.arguments.every((a) => this.stableEnd(a, body));
    return false;
  }
  forStmt(s) {
    const d = s.init && s.init.type === "VariableDeclaration" ? s.init.declarations : null;
    const v = d && d[0].id.type === "Identifier" ? d[0] : null, b = v && this.bindings.get(v.id);
    const up = s.update, t = s.test;
    const others = d ? d.slice(1) : [];
    const inBody = (x) => x.start >= s.body.start && x.end <= s.body.end;
    let step = null;
    if (v && up && up.type === "UpdateExpression" && up.argument.name === v.id.name) step = up.operator === "++" ? 1 : -1;
    if (v && up && up.type === "AssignmentExpression" && up.left.name === v.id.name && (up.operator === "+=" || up.operator === "-=") && (up.right.type === "Literal" || this.stableEnd(up.right, s.body))) step = [up.operator, up.right];
    const down = step === -1 || (Array.isArray(step) && step[0] === "-=");
    const cmp = t && t.type === "BinaryExpression" && t.left.type === "Identifier" && t.left.name === v?.id.name ? t.operator : null;
    if (v && v.init && step && cmp && (down ? [">", ">="] : ["<", "<="]).includes(cmp) && !b.changedAt.some(inBody) && this.stableEnd(t.right, s.body) && others.every((o) => !this.bindings.get(o.id)?.changed)) {
      const lines = others.map((o) => `let ${this.pattern(o.id)} = ${this.expr(o.init)}`);
      if (t.right.type === "MemberExpression" && t.right.object.type !== "Identifier" && has(s.body, (x) => x.type === "CallExpression")) this.note(s, "length", "the end of the range is read once, before the loop");
      const by = Array.isArray(step) ? ` step ${down ? "-" : ""}${this.wrap(step[1], UNARY)}` : down ? " step -1" : "";
      this.loops.push(null);
      const out = `for ${this.name(v.id)} in ${this.wrap(v.init, 12)}${cmp.endsWith("=") ? "..=" : ".."}${this.wrap(t.right, 12)}${by} ${this.block(s.body)}`;
      this.loops.pop();
      return [...lines, out];
    }
    // the general form: a while with the step at the end (and before every continue)
    const lines = [];
    if (d) {
      const parent = this.scopeOf.get(s).parent;
      parent.loopNames ??= new Set();
      for (const o of d) if (o.id.type === "Identifier") {
        const bind = this.bindings.get(o.id);
        if (parent.vars.has(o.id.name) || parent.loopNames.has(o.id.name)) { let k = 2; while (this.taken(parent, o.id.name + k) || parent.loopNames.has(o.id.name + k)) k++; bind.out = o.id.name + k; parent.loopNames.add(bind.out); } else parent.loopNames.add(o.id.name);
        if (bind.changed && has(s.body, (x) => isFn(x) && has(x, (y) => y.type === "Identifier" && this.bindings.get(y) === bind))) this.note(s, "closure", `a function inside the loop uses ${o.id.name}: each turn had its own in JavaScript`);
      }
      lines.push(...this.varDecl(s.init, ""));
    } else if (s.init) lines.push(...[this.exprStmt(s.init)].flat());
    const stepLines = () => (s.update ? [this.exprStmt(s.update)].flat() : []);
    this.loops.push(s.update ? stepLines : null);
    const { code, pre } = s.test ? this.testWithPre(s.test) : { code: "true", pre: [] };
    const jump = (x) => ["ReturnStatement", "BreakStatement", "ContinueStatement", "ThrowStatement"].includes(x?.type);
    const last = s.body.type === "BlockStatement" ? s.body.body[s.body.body.length - 1] : s.body;
    const after = jump(last) ? [] : stepLines();
    const out = pre.length ? `loop ${this.block(s.body, [...pre, `if ${this.negate(s.test, code)} { break }`], after)}` : `${s.test ? `while ${code}` : "loop"} ${this.block(s.body, [], after)}`;
    this.loops.pop();
    return [...lines, out];
  }
  switchStmt(s) {
    const ends = (list) => { const l = list[list.length - 1]; if (!l) return false; if (l.type === "BlockStatement") return ends(l.body); return ["BreakStatement", "ReturnStatement", "ThrowStatement", "ContinueStatement"].includes(l.type) || (l.type === "IfStatement" && l.alternate && ends([l.consequent]) && ends([l.alternate])); };
    const strip = (list) => { let l = list; if (l.length === 1 && l[0].type === "BlockStatement") l = l[0].body; if (l.length && l[l.length - 1].type === "BreakStatement" && !l[l.length - 1].label) l = l.slice(0, -1); return l; };
    const arms = [];
    let tests = [];
    s.cases.forEach((c, i) => {
      tests.push(c.test);
      const last = i === s.cases.length - 1;
      if (!c.consequent.length && !last) return;
      if (!ends(c.consequent) && !last) this.note(c, "switch", "this case goes on into the next one");
      const list = strip(c.consequent);
      if (has(list, (x) => x.type === "BreakStatement" && !x.label, (x) => isFn(x) || /^(For|While|DoWhile|Switch)/.test(x.type))) this.note(c, "switch", "break in the middle of a case");
      arms.push({ tests, list, node: c });
      tests = [];
    });
    const literal = (t) => t === null || this.isNil(t) || t.type === "Literal" || (t.type === "UnaryExpression" && t.argument.type === "Literal");
    const subject = this.expr(s.discriminant);
    const saveLoops = this.loops;
    const ofType = s.discriminant.type === "UnaryExpression" && s.discriminant.operator === "typeof";
    if (ofType || !arms.every((a) => a.tests.every(literal))) {
      // tests that are not plain values: a chain of ifs
      const test = (t) => (ofType && this.typeTest({ left: s.discriminant, right: t, operator: "===" })?.[0]) || `${sub} == ${this.wrap(t, 6)}`;
      const simple = (ofType && this.simple(s.discriminant.argument)) || s.discriminant.type === "Identifier" || (s.discriminant.type === "MemberExpression" && !s.discriminant.computed);
      const lines = [];
      let sub = subject;
      if (!simple) { sub = "value"; while (this.taken(this.scopeOf.get(s), sub)) sub += "_"; lines.push(`let ${sub} = ${subject}`); }
      let out = "", rest = "";
      for (const a of arms) {
        const body = this.stmts(a.list);
        if (a.tests.includes(null)) rest = body; else out += `${out ? " else " : ""}if ${a.tests.map(test).join(" or ")} ${body}`;
      }
      return [...lines, out + (rest ? ` else ${rest}` : "")];
    }
    this.ind++;
    let inner = "";
    const def = arms.find((a) => a.tests.includes(null));
    if (def && def !== arms[arms.length - 1]) this.note(s, "switch", "default was not the last case");
    for (const a of [...arms.filter((x) => x !== def), ...(def ? [def] : [])]) {
      inner += this.commentsBefore(a.node.start);
      const pat = a.tests.includes(null) ? "_" : [...new Set(a.tests.map((t) => this.expr(t)))].join(" | ");
      inner += `${this.pad()}${pat} => ${this.stmts(a.list)}\n`;
    }
    this.ind--;
    this.loops = saveLoops;
    return `match ${subject} {\n${inner}${this.pad()}}`;
  }
  // { ... } from a list of statements
  stmts(list) {
    if (!list.length) return "{}";
    return this.block({ type: "BlockStatement", body: list, start: list[0].start - 1, end: list[list.length - 1].end + 1 });
  }
  exprStmt(e) {
    switch (e.type) {
      case "AssignmentExpression": return this.assign(e);
      case "UpdateExpression": return `${this.target(e.argument)} ${e.operator === "++" ? "+=" : "-="} 1`;
      case "SequenceExpression": return e.expressions.flatMap((x) => this.exprStmt(x));
      case "LogicalExpression":
        // a && b() only to run b
        if (e.operator === "&&" || e.operator === "||") return `if ${e.operator === "&&" ? this.truth(e.left) : this.negate(e.left)} { ${[this.exprStmt(e.right)].flat().join("; ")} }`;
        break;
      case "ConditionalExpression":
        if ([e.consequent, e.alternate].some((x) => ["AssignmentExpression", "UpdateExpression"].includes(x.type))) return `if ${this.truth(e.test)} { ${[this.exprStmt(e.consequent)].flat().join("; ")} } else { ${[this.exprStmt(e.alternate)].flat().join("; ")} }`;
        break;
      case "UnaryExpression":
        if (e.operator === "void") return this.exprStmt(e.argument);
        break;
    }
    const code = this.expr(e);
    // a line that starts with { would be a block
    return code.startsWith("{") ? `(${code})` : code;
  }
  target(t) {
    switch (t.type) {
      case "Identifier": return this.name(t);
      case "MemberExpression": if (t.computed) { this.indexNote(t, true); return `${this.wrap(t.object, POSTFIX)}[${this.expr(t.property)}]`; } return `${this.wrap(t.object, POSTFIX)}.${this.prop(t.property)}`;
      case "ArrayPattern": return `[${t.elements.map((x) => (x ? this.target(x) : "_")).join(", ")}]`;
      case "AssignmentPattern": this.note(t, "pattern", "a default value in an assignment"); return this.target(t.left);
    }
    this.note(t, "pattern", "an assignment to a pattern");
    return this.src.slice(t.start, t.end);
  }
  assign(e) {
    // a = b = c
    if (e.right.type === "AssignmentExpression" && e.operator === "=" && e.right.operator === "=") {
      const inner = [this.assign(e.right)].flat();
      const simple = e.right.left;
      if (this.simple(e.right.right)) return [...inner, `${this.target(e.left)} = ${this.expr(e.right.right)}`];
      return [...inner, `${this.target(e.left)} = ${this.target(simple)}`];
    }
    if (e.left.type === "ObjectPattern") {
      let from;
      if (e.right.type === "Identifier" && !e.left.properties.some((p) => p.value?.name === e.right.name)) from = this.expr(e.right);
      else { from = "from_"; this.pre.push(`let from_ = ${this.expr(e.right)}`); }
      return e.left.properties.map((p) => {
        if (p.type === "RestElement") { this.note(p, "pattern", "...rest in an assignment"); return "# rest"; }
        const [t, def] = p.value.type === "AssignmentPattern" ? [p.value.left, p.value.right] : [p.value, null];
        const get = p.key.type === "Identifier" && !p.computed ? `${from}.${p.key.name}` : `${from}[${this.expr(p.key)}]`;
        return `${this.target(t)} = ${get}${def ? ` ?? ${this.wrap(def, 2)}` : ""}`;
      });
    }
    if (e.operator === "||=" || e.operator === "&&=") return `if ${e.operator === "||=" ? this.negate(e.left) : this.truth(e.left)} { ${this.target(e.left)} = ${this.expr(e.right)} }`;
    return `${this.target(e.left)} ${e.operator} ${this.expr(e.right)}`;
  }
  simple(n) { return n.type === "Literal" || n.type === "Identifier" || n.type === "ThisExpression" || (n.type === "UnaryExpression" && this.simple(n.argument)) || (n.type === "MemberExpression" && !n.computed && this.simple(n.object)); }

  // ---------- functions and classes ----------
  pattern(p) {
    switch (p.type) {
      case "Identifier": return this.name(p);
      case "RestElement": return `...${this.pattern(p.argument)}`;
      case "AssignmentPattern": return `${this.pattern(p.left)} = ${this.expr(p.right)}`;
      case "ArrayPattern": return `[${p.elements.map((x) => (x ? this.pattern(x) : "_")).join(", ")}]`;
      case "ObjectPattern": return this.many(p.properties, "{", "}", p, (q) => {
        if (q.type === "RestElement") return this.pattern(q);
        const [t, def] = q.value.type === "AssignmentPattern" ? [q.value.left, q.value.right] : [q.value, null];
        const key = q.key.type === "Identifier" ? q.key.name : JSON.stringify(q.key.value);
        const name = this.pattern(t);
        return (name === key && t.type === "Identifier" ? name : `${key} as ${name}`) + (def ? ` = ${this.expr(def)}` : "");
      });
    }
    this.note(p, "pattern", p.type);
    return this.src.slice(p.start, p.end);
  }
  params(f) { return this.many(f.params, "(", ")", { start: f.params.length ? f.params[0].start - 1 : f.start, end: f.params.length ? f.params[f.params.length - 1].end + 1 : f.start }, (p) => this.pattern(p)); }
  inFn(f) {
    const saved = [this.pre, this.post, this.loops, this.now];
    this.pre = null; this.post = null; this.loops = []; this.now = null;
    try { return f(); } finally { [this.pre, this.post, this.loops, this.now] = saved; }
  }
  fnBody(f) { return this.inFn(() => this.block(f.body)); }
  fnDecl(f, name) {
    this.argumentsNote(f);
    // fn double(x) = x * 2
    return `${f.async ? "async " : ""}fn${f.generator ? "*" : ""} ${f.id ? this.name(f.id) : name}${this.params(f)} ${this.fnBody(f)}`;
  }
  argumentsNote(f) {
    const keys = new Set();
    walk(f.body, (x) => { if (x.type === "Property" && !x.computed && !x.shorthand) keys.add(x.key); if (x.type === "MemberExpression" && !x.computed) keys.add(x.property); });
    if (has(f.body, (x) => x.type === "Identifier" && x.name === "arguments" && !keys.has(x), (x) => /^Function/.test(x.type))) this.note(f, "arguments", "arguments: take ...args");
  }
  classDecl(c, name) {
    this.ind++;
    let inner = "", prevEnd = c.body.start + 1;
    for (const m of c.body.body) {
      const nextComment = this.comments[this.ci];
      const from = nextComment && nextComment.start < m.start ? nextComment.start : m.start;
      if (inner && /\n[ \t]*\n/.test(this.src.slice(prevEnd, from))) inner += "\n";
      inner += this.commentsBefore(m.start);
      const st = m.static ? "static " : "";
      const key = m.key && (m.key.type === "PrivateIdentifier" ? "_" + m.key.name : m.key.name ?? m.key.value);
      if (key === "init" && m.type === "MethodDefinition" && m.kind === "method" && !m.static && c.body.body.some((x) => x.kind === "constructor")) this.note(m, "class", "init is the constructor in VelloScript: give this method another name");
      if (m.computed) this.note(m, "class", "a member with a computed name");
      if (m.type === "PropertyDefinition") inner += `${this.pad()}${st}${key}${m.value ? ` = ${this.inFn(() => { this.pre = []; return this.expr(m.value); })}` : ""}`;
      else if (m.type === "MethodDefinition") {
        const f = m.value;
        this.argumentsNote(f);
        if (m.kind === "get" || m.kind === "set") inner += `${this.pad()}${st}${m.kind} ${key}${this.params(f)} ${this.getter(f)}`;
        else inner += `${this.pad()}${st}${f.async ? "async " : ""}fn${f.generator ? "*" : ""} ${m.kind === "constructor" ? "init" : key}${this.params(f)} ${this.fnBody(f)}`;
      } else this.note(m, "class", m.type);
      inner += this.trailing(m.end) + "\n";
      prevEnd = m.end;
    }
    inner += this.commentsBefore(c.end);
    this.ind--;
    return `class ${c.id ? this.name(c.id) : name}${c.superClass ? ` extends ${this.expr(c.superClass)}` : ""} {\n${inner}${this.pad()}}`;
  }
  getter(f) {
    const b = f.body.body;
    if (b.length === 1 && b[0].type === "ReturnStatement" && b[0].argument && !this.commentsWithin(f.start, f.end)) return `= ${this.inFn(() => { this.pre = []; return this.expr(b[0].argument); })}`;
    return this.fnBody(f);
  }
  arrow(f) {
    const as = f.async ? "async " : "";
    const ps = f.params.length === 1 && f.params[0].type === "Identifier" && !as ? this.name(f.params[0]) : this.params(f);
    if (f.type === "FunctionExpression") {
      if (has(f.body, (x) => x.type === "ThisExpression", (x) => /^Function/.test(x.type))) this.note(f, "this", "this in a function made with `function` is the object it was called on; self is the object around it");
      this.argumentsNote(f);
      if (f.generator) this.note(f, "generator", "a generator without a name: give it one with fn*");
    }
    if (f.body.type === "BlockStatement") {
      const b = f.body.body;
      if (b.length === 1 && b[0].type === "ReturnStatement" && b[0].argument && !this.newlineBetween(f.body.start, f.body.end) && !this.commentsWithin(f.body.start, f.body.end)) return `${as}${ps} => ${this.result(b[0].argument)}`;
      return `${as}${ps} => ${this.fnBody(f)}`;
    }
    const e = f.body;
    // () => (last = next()) gives the value back; () => count++ is there for what it does
    if (e.type === "AssignmentExpression" && /\(\s*$/.test(this.src.slice(f.start, e.start))) return `${as}${ps} => ${this.inFn(() => `{ ${[...[this.assign(e)].flat(), `return ${this.target(e.left)}`].join("; ")} }`)}`;
    if (["AssignmentExpression", "UpdateExpression", "SequenceExpression"].includes(e.type) || (e.type === "UnaryExpression" && e.operator === "void")) return `${as}${ps} => ${this.inFn(() => this.block({ type: "ExpressionStatement", expression: e, start: e.start, end: e.end, loc: e.loc }))}`;
    return `${as}${ps} => ${this.result(e)}`;
  }
  // the value after =>; when part of it must run first, a block with return
  result(e) {
    return this.inFn(() => {
      this.pre = [];
      let code = this.expr(e);
      if (code.startsWith("{")) code = `(${code})`;
      return this.pre.length ? `{ ${[...this.pre, `return ${code}`].join("; ")} }` : code;
    });
  }

  // ---------- expressions ----------
  // [code, precedence]
  expr(n) { return this.ex(n)[0]; }
  wrap(n, min) { const [c, p] = this.ex(n); return p < min ? `(${c})` : c; }
  prop(id) { return id.type === "PrivateIdentifier" ? "_" + id.name : id.name; }
  // the parts of a list, a map or a call: they stay on their lines
  many(items, open, close, node, print) {
    if (!items.length) return open + close;
    const pad = open === "{" && close === "}" ? " " : "";
    const multi = (a, b) => this.newlineBetween(a, b);
    // only the items on lines of their own go one step to the right
    const base = this.ind;
    let out = open, prev = items[0] ? this.src.lastIndexOf(open, items[0].start) : node.start;
    if (prev < node.start) prev = node.start;
    let broke = false;
    items.forEach((x, i) => {
      if (!x) { out += i ? ", nil" : "nil"; return; }
      const nl = multi(prev, x.start), cm = this.commentsWithin(prev, x.start);
      if (i) out += ",";
      if (nl || cm) { broke = true; this.ind = base + 1; out += this.trailing(prev) + "\n" + this.commentsBefore(x.start) + this.pad(); } else out += i ? " " : pad;
      out += print(x);
      prev = x.end;
    });
    const end = node.end - 1;
    if (broke && multi(prev, end)) { out += this.trailing(prev) + "\n" + this.commentsBefore(end); this.ind = base; out += this.pad() + close; } else { this.ind = base; out += pad + close; }
    return out;
  }
  sep(a, b) { return this.newlineBetween(a.end, b.start) ? "\n" + this.pad(this.ind + 1) : " "; }

  ex(n) {
    switch (n.type) {
      case "Literal": return this.literal(n);
      case "Identifier": return this.ident(n);
      case "ThisExpression": return ["self", ATOM];
      case "Super": return ["super", ATOM];
      case "TemplateLiteral": return [this.template(n), ATOM];
      case "TaggedTemplateExpression": this.note(n, "template", "a tagged template"); return [`${this.expr(n.tag)}(${this.template(n.quasi)})`, POSTFIX];
      case "ArrayExpression": return [this.many(n.elements, "[", "]", n, (x) => this.expr(x)), ATOM];
      case "ObjectExpression": return [this.object(n), ATOM];
      case "ArrowFunctionExpression": case "FunctionExpression": return [this.arrow(n), LAMBDA];
      case "ClassExpression": this.note(n, "class", "a class inside an expression: declare it first"); return [n.id ? n.id.name : "nil", ATOM];
      case "SpreadElement": return [`...${this.wrap(n.argument, UNARY)}`, UNARY];
      case "ParenthesizedExpression": return this.ex(n.expression);
      case "ChainExpression": return this.ex(n.expression);
      case "MemberExpression": return this.member(n);
      case "CallExpression": return this.call(n);
      case "NewExpression": return this.newExpr(n);
      case "ImportExpression": {
        if (n.source.type !== "Literal") { this.note(n, "import", "import() with a path that is only known at run time"); return [`use js ${this.expr(n.source)}`, UNARY]; }
        return [`use ${this.source(n.source.value)}`, UNARY];
      }
      case "AwaitExpression": return [`await ${this.wrap(n.argument, UNARY)}`, UNARY];
      case "YieldExpression": if (n.delegate) this.note(n, "yield", "yield*: use a loop with yield"); return [`yield${n.argument ? " " + this.expr(n.argument) : ""}`, LAMBDA];
      case "UnaryExpression": return this.unary(n);
      case "BinaryExpression": return this.binary(n);
      case "LogicalExpression": return this.logical(n);
      case "ConditionalExpression": {
        const a = this.truth(n.test, 1);
        const s1 = this.sep(n.test, n.consequent), s2 = this.sep(n.consequent, n.alternate);
        const inner = this.branch(() => this.wrap(n.consequent, COND)), other = this.branch(() => this.wrap(n.alternate, COND));
        return [`${a} ?${s1}${inner} :${s2}${other}`, COND];
      }
      case "AssignmentExpression": return this.assignValue(n);
      case "UpdateExpression": return this.updateValue(n);
      case "SequenceExpression": {
        if (this.pre) { for (const x of n.expressions.slice(0, -1)) this.pre.push(...[this.exprStmt(x)].flat()); return this.ex(n.expressions[n.expressions.length - 1]); }
        this.note(n, "comma", "the comma operator");
        return [`(() => { ${n.expressions.map((x, i) => (i === n.expressions.length - 1 ? `return ${this.expr(x)}` : [this.exprStmt(x)].flat().join("; "))).join("; ")} })()`, POSTFIX];
      }
      case "MetaProperty": this.note(n, "import.meta", "import.meta has no VelloScript form: use extern js"); return ["extern js { import.meta }", ATOM];
    }
    this.note(n, "unknown", n.type);
    return [this.src.slice(n.start, n.end), ATOM];
  }
  // code that may not run: nothing in it can move in front of the statement
  branch(f) { const saved = this.pre; this.pre = null; try { return f(); } finally { this.pre = saved; } }
  literal(n) {
    if (n.regex) {
      const { pattern, flags } = n.regex;
      const q = !pattern.includes('"') ? '"' : !pattern.includes("'") ? "'" : '"""';
      return [`RegExp(r${q}${pattern}${q}${flags ? `, "${flags}"` : ""})`, POSTFIX];
    }
    if (n.bigint) return [`bigint("${n.bigint}")`, POSTFIX];
    if (n.value === null) return ["nil", ATOM];
    if (typeof n.value === "string") return [this.text([n.value], n.value.includes("\n") && n.raw.includes("\n")), ATOM];
    if (typeof n.value === "number") return [n.raw.replace(/^\./, "0.").replace(/\.$/, "").replace(/\.(?=e)/i, ""), ATOM];
    return [String(n.value), ATOM];
  }
  ident(n) {
    if (n.name === "undefined" && !this.bindings.get(n)) { return ["nil", ATOM]; }
    // a global of the browser that VelloScript has no name for
    if (!this.bindings.get(n) && !KNOWN.has(n.name)) return n.name === "self" ? ["globalThis", ATOM] : [`globalThis.${n.name}`, POSTFIX];
    return [this.name(n), ATOM];
  }
  // "text", 'text' or """text""", with {code} inside
  text(parts, multi) {
    const plain = parts.filter((p) => typeof p === "string").join("");
    const q = multi ? '"""' : plain.includes('"') && !plain.includes("'") ? "'" : '"';
    const esc = (s) => {
      let o = "";
      for (const ch of s) {
        const c = ch.codePointAt(0);
        if (ch === "\\") o += "\\\\";
        else if (ch === "{") o += "\\{";
        else if (ch === "\n") o += multi ? "\n" : "\\n";
        else if (ch === "\t") o += "\\t";
        else if (ch === "\r") o += "\\r";
        else if (c === 0) o += "\\0";
        else if (!multi && ch === q) o += "\\" + ch;
        else if (c < 32 || (c >= 0x7f && c <= 0xa0) || (c >= 0x200b && c <= 0x200f) || (c >= 0x2028 && c <= 0x202f) || c === 0xfeff || (c >= 0xfe00 && c <= 0xfe0f)) o += `\\u{${c.toString(16)}}`;
        else o += ch;
      }
      return multi ? o.replace(/"""/g, '""\\"') : o;
    };
    let body = parts.map((p) => (typeof p === "string" ? esc(p) : `{${p.code}}`)).join("");
    if (multi) {
      if (body.endsWith('"')) body = body.slice(0, -1) + '\\"';
      const only = parts.every((p) => typeof p === "string");
      if (only) {
        // """ takes away the indentation that all the lines share, and the first line break
        const lines = plain.split("\n").filter((l) => l.trim());
        const shared = lines.length ? Math.min(...lines.map((l) => l.match(/^[ \t]*/)[0].length)) : 0;
        if (shared > 0) return this.text(parts, false);
      }
      if (body.startsWith("\n")) body = "\n" + body;
    }
    return q + body + q;
  }
  template(n) {
    const parts = [];
    n.quasis.forEach((q, i) => {
      if (q.value.cooked) parts.push(q.value.cooked);
      if (n.expressions[i]) {
        const e = n.expressions[i];
        const saved = this.pre;
        const code = this.expr(e);
        this.pre = saved;
        parts.push({ code: code.startsWith("{") ? `(${code})` : code });
      }
    });
    if (!parts.length) return '""';
    return this.text(parts, parts.some((p) => typeof p === "string" && p.includes("\n")) && n.quasis.some((q) => q.value.raw.includes("\n")));
  }
  key(p) {
    if (p.computed) return `[${this.expr(p.key)}]`;
    if (p.key.type === "Identifier") return /\$/.test(p.key.name) ? JSON.stringify(p.key.name) : p.key.name;
    if (typeof p.key.value === "string" && /^[A-Za-z_]\w*$/.test(p.key.value)) return p.key.value;
    return typeof p.key.value === "string" ? this.text([p.key.value], false) : String(p.key.value);
  }
  object(n) {
    return this.many(n.properties, "{", "}", n, (p) => {
      if (p.type === "SpreadElement") return `...${this.wrap(p.argument, UNARY)}`;
      if (p.kind === "get" || p.kind === "set") { this.note(p, "getter", "get and set in an object: use a class, or a function"); return `${this.key(p)}: ${this.arrow(p.value)}`; }
      if (p.shorthand && p.value.type === "Identifier") { const name = this.ident(p.value)[0]; return name === p.key.name ? name : `${p.key.name}: ${name}`; }
      if (p.method) {
        if (p.value.generator) this.note(p, "generator", "a generator in an object");
        return `${this.key(p)}: ${this.arrow({ ...p.value, type: "FunctionExpression", start: p.value.start })}`;
      }
      if (p.value.type === "Identifier" && p.value.name === "undefined") this.note(p, "undefined", "undefined became nil: JSON.stringify writes nil as null, and left undefined out");
      return `${this.key(p)}: ${this.expr(p.value)}`;
    });
  }
  indexNote(n, write) {
    const k = this.kind(n.property);
    if (k !== "str" && !(n.property.type === "Literal" && n.property.value === 0 && write)) this.note(n, write ? "write" : "index", write ? "xs[i] = v past the end of a list is an error" : "xs[i] out of range is an error (use xs?.[i] when that can happen), and xs[-1] is the last item");
  }
  member(n, soft) {
    const o = n.optional ? this.maybe(n.object, POSTFIX) : this.wrap(n.object, POSTFIX);
    const nl = !n.computed && this.newlineBetween(n.object.end, n.property.start) ? "\n" + this.pad(this.ind + 1) : "";
    if (!n.computed) {
      if (/\$/.test(n.property.name)) return [`${o}${n.optional ? "?." : ""}["${n.property.name}"]`, POSTFIX];
      return [`${o}${nl}${n.optional ? "?." : "."}${this.prop(n.property)}`, POSTFIX];
    }
    if (!n.optional && !soft) this.indexNote(n, false);
    return [`${o}${n.optional || soft ? "?." : ""}[${this.expr(n.property)}]`, POSTFIX];
  }
  // a value that may not be there: (xs[i] || 0) and xs[i]?.name must not stop the program
  maybe(n, min) {
    if (n.type === "ChainExpression") return this.maybe(n.expression, min);
    if (n.type === "MemberExpression" && n.computed && !n.optional && this.kind(n.property) !== "str") return this.member(n, true)[0];
    return this.wrap(n, min);
  }
  callee(n) {
    if (n.type === "MemberExpression" && n.object.type === "MemberExpression") return this.ex(n)[0];
    return this.wrap(n, POSTFIX);
  }
  call(n) {
    const c = n.callee;
    if (c.type === "MemberExpression" && !c.computed && c.object.type === "Identifier" && !this.bindings.get(c.object)) {
      if (c.object.name === "console" && c.property.name === "log" && this.opts.print !== false) return [`print${this.args(n)}`, POSTFIX];
      if (c.object.name === "Array" && c.property.name === "isArray") return [`is_list${this.args(n)}`, POSTFIX];
    }
    if (c.type === "Identifier" && !this.bindings.get(c) && c.name === "Boolean" && n.arguments.length === 1) return [`bool${this.args(n)}`, POSTFIX];
    if (c.type === "MemberExpression" && c.property.name === "sort" && !n.arguments.length) this.note(n, "sort", "sort() puts numbers in the order of numbers, not of text");
    for (const a of n.arguments) if (a.type === "Identifier" && a.name === "undefined") this.note(a, "undefined", "undefined became nil: a parameter with a default value keeps nil");
    return [`${this.wrap(c, POSTFIX)}${n.optional ? "?." : ""}${this.args(n)}`, POSTFIX];
  }
  args(n) { return this.many(n.arguments, "(", ")", { start: n.callee.end, end: n.end }, (a) => this.expr(a)); }
  newExpr(n) {
    const c = n.callee, b = c.type === "Identifier" && this.bindings.get(c);
    const args = n.arguments.length || this.src[n.end - 1] === ")" ? this.args(n) : "()";
    // classes written in VelloScript and the classes of the browser are called with no new
    if (c.type === "Identifier" && ((b && (b.kind === "class" || (b.kind === "import" && this.localImport(c)))) || (!b && KNOWN.has(c.name) && !NEEDS_NEW.has(c.name)))) return [`${this.name(c)}${args}`, POSTFIX];
    return [`new ${this.wrap(c, POSTFIX)}${args}`, POSTFIX];
  }
  localImport(id) {
    for (const s of this.ast.body) if (s.type === "ImportDeclaration" && s.specifiers.some((x) => x.local.name === id.name)) return /^\./.test(s.source.value) && /\.m?js$/.test(s.source.value);
    return false;
  }
  unary(n) {
    const a = n.argument;
    switch (n.operator) {
      case "!":
        // !!x
        if (a.type === "UnaryExpression" && a.operator === "!") {
          if (this.kind(a.argument) === "obj") return [`${this.wrap(a.argument, 6)} != nil`, PREC["!="]];
          return this.kind(a.argument) === "bool" ? this.ex(a.argument) : [`bool(${this.maybe(a.argument, 0)})`, POSTFIX];
        }
        return this.notTruth(a);
      case "-": return [`-${this.wrap(a, UNARY)}`, UNARY];
      case "~": return [`~${this.wrap(a, UNARY)}`, UNARY];
      case "+": return [`Number(${this.expr(a)})`, POSTFIX];
      case "typeof": this.note(n, "typeof", "type(x) has the names of VelloScript: str, int, float, bool, list, map, fn, nil"); return [`type(${this.expr(a)})`, POSTFIX];
      case "void": this.note(n, "void", "void"); return ["nil", ATOM];
      case "delete": {
        const m = a.type === "ChainExpression" ? a.expression : a;
        return [`Reflect.deleteProperty(${this.expr(m.object)}, ${m.computed ? this.expr(m.property) : JSON.stringify(m.property.name)})`, POSTFIX];
      }
    }
    this.note(n, "unknown", n.operator);
    return [this.src.slice(n.start, n.end), 0];
  }
  isNil(n) { return (n.type === "Literal" && n.value === null && !n.regex) || (n.type === "Identifier" && n.name === "undefined") || (n.type === "UnaryExpression" && n.operator === "void"); }
  typeTest(n) {
    const [a, b] = n.left.type === "UnaryExpression" && n.left.operator === "typeof" ? [n.left.argument, n.right] : [null];
    if (!a || b.type !== "Literal") return null;
    const not = n.operator.startsWith("!");
    const fn = (name) => [`${not ? "not " : ""}${name}(${this.maybe(a, 0)})`, not ? UNARY : POSTFIX];
    const is = (ty) => [`${this.wrap(a, 7)} is ${not ? "not " : ""}${ty}`, PREC.is];
    switch (b.value) {
      case "string": return fn("is_str");
      case "function": return fn("is_fn");
      case "number": return is("num");
      case "boolean": return is("bool");
      case "bigint": return [`Object(${this.maybe(a, 0)}) is ${not ? "not " : ""}BigInt`, PREC.is];
      case "undefined": {
        // a global that may not exist: typeof window === "undefined"
        const v = a.type === "Identifier" && !this.bindings.get(a) ? `globalThis.${a.name}` : this.maybe(a, 6);
        return [`${v} ${not ? "!=" : "=="} nil`, PREC["=="]];
      }
      case "object": return fn("is_object");
    }
    return null;
  }
  binary(n) {
    const op = n.operator;
    if (/^[!=]==?$/.test(op)) {
      const tt = this.typeTest(n);
      if (tt) return tt;
      const out = op[0] === "!" ? "!=" : "==";
      for (const [a, b] of [[n.left, n.right], [n.right, n.left]]) if (this.isNil(b)) {
        if (op.length === 3 && !this.quiet && a.type === "MemberExpression") this.note(n, "nil", "null and undefined are both nil: \"x\" in m says whether the name is there");
        return [`${this.maybe(a, 6)} ${out} nil`, PREC["=="]];
      }
      const ka = this.kind(n.left), kb = this.kind(n.right), prim = (k) => k === "num" || k === "str" || k === "bool";
      if (!prim(ka) && !prim(kb)) {
        if (ka === "obj" || kb === "obj") return [`${op[0] === "!" ? "not " : ""}same(${this.maybe(n.left, 0)}, ${this.maybe(n.right, 0)})`, op[0] === "!" ? UNARY : POSTFIX];
        this.note(n, "equal", "== compares what is inside lists and maps; same(a, b) says whether they are the very same one");
      }
      return [`${this.maybe(n.left, 6)} ${out}${this.sep(n.left, n.right)}${this.maybe(n.right, 6)}`, PREC["=="]];
    }
    if (op === "instanceof") return [`${this.wrap(n.left, 7)} is ${this.wrap(n.right, 7)}`, PREC.is];
    if (op === "in") return [`${this.wrap(n.left, 7)} in ${this.wrap(n.right, 7)}`, PREC.in];
    if (op === "%" && !this.positive(n.left)) this.note(n, "mod", "% is never negative in VelloScript: -1 % 5 is 4");
    const p = PREC[op];
    // a power on the left of ** and a unary minus need brackets
    const l = op === "**" ? this.wrap(n.left, POSTFIX) : this.wrap(n.left, p);
    return [`${l} ${op}${this.sep(n.left, n.right)}${this.wrap(n.right, op === "**" ? UNARY : p + 1)}`, p];
  }
  positive(n) {
    if (n.type === "Literal") return n.value >= 0;
    if (n.type === "MemberExpression") return ["length", "size"].includes(n.property.name);
    if (n.type === "CallExpression" && n.callee.type === "MemberExpression") return ["now", "getMinutes", "getSeconds", "abs", "charCodeAt", "random", "hypot"].includes(n.callee.property.name) || (["floor", "round", "trunc", "ceil", "max"].includes(n.callee.property.name) && n.arguments.some((a) => this.positive(a)));
    if (n.type === "BinaryExpression") return ["+", "*", "/", "%", ">>>"].includes(n.operator) && this.positive(n.left) && this.positive(n.right);
    if (n.type === "Identifier") { const b = this.bindings.get(n); if (b && b.init && !b.changed) return this.positive(b.init); if (b && b.init && b.scope && b.init.type === "Literal" && b.init.value >= 0) return b.changedAt.every((x) => { const at = this.src.slice(x.end, x.end + 4).trim(); return at.startsWith("++") || at.startsWith("+="); }); }
    return false;
  }
  logical(n) {
    const op = n.operator;
    if (op === "??") return [`${this.maybe(n.left, 1)} ??${this.sep(n.left, n.right)}${this.branch(() => this.maybe(n.right, 2))}`, 1];
    const word = op === "&&" ? "and" : "or", p = PREC[word];
    const kl = this.kind(n.left);
    // x || [] : an empty list or map is false in VelloScript, so ?? keeps the very same list
    if (op === "||" && this.kind(n.right) === "obj" && kl !== "bool" && kl !== "num" && kl !== "str" && n.left.type !== "LogicalExpression") {
      return [`${this.maybe(n.left, 1)} ??${this.sep(n.left, n.right)}${this.branch(() => this.maybe(n.right, 2))}`, 1];
    }
    if (kl === "obj" || kl === null) this.valueNote(n.left, op);
    const right = this.branch(() => this.maybe(n.right, p + 1)), left = this.maybe(n.left, p);
    if (left === right && /(==|!=) nil$/.test(left)) return this.ex(n.left);
    return [`${left} ${word}${this.sep(n.left, n.right)}${right}`, p];
  }
  valueNote(n, op) { this.note(n, "truth", `an empty list or map is false in VelloScript (${op}): x != nil asks only whether there is a value`); }

  // a test: if, while, ?:, !x, and the two sides of && and || inside them
  truth(n, min = 0) {
    const [c, p] = this.truth1(n);
    return p < min ? `(${c})` : c;
  }
  truth1(n) {
    if (n.type === "LogicalExpression" && n.operator !== "??") {
      const word = n.operator === "&&" ? "and" : "or", p = PREC[word];
      const l = this.truth(n.left, p), r = this.branch(() => this.truth(n.right, p + 1));
      // x === null || x === undefined
      if (l === r && /(==|!=) nil$/.test(l)) return this.truth1(n.left);
      return [`${l} ${word}${this.sep(n.left, n.right)}${r}`, p];
    }
    if (n.type === "UnaryExpression" && n.operator === "!") return this.notTruth(n.argument);
    if (n.type === "ChainExpression") return this.truth1(n.expression);
    const k = this.kind(n);
    if (k === "obj") return [`${this.maybe(n, 6)} != nil`, PREC["!="]];
    if (k === null) { this.valueNote(n, "test"); return n.type === "MemberExpression" && n.computed ? this.member(n, true) : this.ex(n); }
    return this.ex(n);
  }
  notTruth(n) {
    if (n.type === "LogicalExpression" && n.operator !== "??") return [`not (${this.truth(n)})`, UNARY];
    if (n.type === "UnaryExpression" && n.operator === "!") return this.truth1(n.argument);
    if (this.kind(n) === "obj") return [`${this.maybe(n, 6)} == nil`, PREC["=="]];
    if (n.type === "BinaryExpression" && ["===", "==", "!==", "!="].includes(n.operator)) return this.binary({ ...n, operator: n.operator[0] === "!" ? "===" : "!==" });
    return [`not ${this.truth(n, UNARY)}`, UNARY];
  }
  negate(n, code) {
    if (code === undefined) return this.notTruth(n)[0];
    const sv = this.save();
    const s2 = this.pre; this.pre = [];
    const out = this.notTruth(n)[0];
    this.pre = s2; this.restore(sv);
    return out;
  }
  // (m = next()) as a value: the assignment goes in front of the statement when nothing else can run before it
  assignValue(n) {
    if (this.pre && n.operator === "=" && (n.left.type === "Identifier" || (n.left.type === "MemberExpression" && this.simple(n.left)))) {
      this.pre.push(...[this.assign(n)].flat());
      return [this.target(n.left), n.left.type === "Identifier" ? ATOM : POSTFIX];
    }
    if (this.pre && n.operator !== "=" && this.simple(n.left)) { this.pre.push(...[this.assign(n)].flat()); return [this.target(n.left), POSTFIX]; }
    this.note(n, "assign", "an assignment inside an expression");
    return [`(() => { ${[this.assign(n)].flat().join("; ")}; return ${this.target(n.left)} })()`, POSTFIX];
  }
  updateValue(n) {
    const t = this.target(n.argument), op = n.operator === "++" ? "+=" : "-=";
    if (this.pre && n.prefix) { this.pre.push(`${t} ${op} 1`); return [t, POSTFIX]; }
    if (this.pre && this.now && this.simple(n.argument)) {
      const text = this.src.slice(n.argument.start, n.argument.end);
      let reads = 0;
      walk(this.now, (x) => { if (x.type === n.argument.type && this.src.slice(x.start, x.end) === text) reads++; });
      // xs[i++] when nothing else in the statement reads i: the step goes after the line, or before it with i - 1
      if (reads === 1) {
        if (this.now.type === "ExpressionStatement") { this.post.push(`${t} ${op} 1`); return [t, POSTFIX]; }
        this.pre.push(`${t} ${op} 1`);
        return [`${t} ${op === "+=" ? "-" : "+"} 1`, PREC["+"]];
      }
    }
    this.note(n, "update", `${n.operator} inside an expression`);
    if (n.prefix) return [`(() => { ${t} ${op} 1; return ${t} })()`, POSTFIX];
    return [`(() => { ${t} ${op} 1; return ${t} ${op === "+=" ? "-" : "+"} 1 })()`, POSTFIX];
  }

  // what kind of value an expression surely gives: "bool", "num", "str", "obj" (never empty text or 0) or null
  kind(n, depth = 0) {
    if (!n || depth > 6) return null;
    switch (n.type) {
      case "Literal": return n.regex ? "obj" : n.value === null ? null : { string: "str", number: "num", boolean: "bool", bigint: "num" }[typeof n.value];
      case "TemplateLiteral": return "str";
      case "ArrayExpression": case "ObjectExpression": case "ArrowFunctionExpression": case "FunctionExpression": case "NewExpression": case "ThisExpression": case "ClassExpression": return "obj";
      case "UnaryExpression": return { "!": "bool", "-": "num", "+": "num", "~": "num", typeof: "str", delete: "bool" }[n.operator] || null;
      case "UpdateExpression": return "num";
      case "BinaryExpression":
        if (/^([!=]==?|[<>]=?|in|instanceof)$/.test(n.operator)) return "bool";
        if (n.operator !== "+") return "num";
        { const a = this.kind(n.left, depth + 1), b = this.kind(n.right, depth + 1); return a === "str" || b === "str" ? "str" : a === "num" && b === "num" ? "num" : null; }
      case "LogicalExpression": { const a = this.kind(n.left, depth + 1), b = this.kind(n.right, depth + 1); return a === b ? a : null; }
      case "ConditionalExpression": { const a = this.kind(n.consequent, depth + 1), b = this.kind(n.alternate, depth + 1); if (this.isNil(n.alternate)) return a === "obj" ? a : null; if (this.isNil(n.consequent)) return b === "obj" ? b : null; return a === b ? a : null; }
      case "AssignmentExpression": return n.operator === "=" ? this.kind(n.right, depth + 1) : null;
      case "ChainExpression": return this.kind(n.expression, depth + 1);
      case "AwaitExpression": return null;
      case "MemberExpression":
        if (!n.computed && ["length", "size", "byteLength"].includes(n.property.name)) return "num";
        if (n.object.type === "Identifier" && n.object.name === "Math") return "num";
        if (!n.computed && /^(is|has|can|should)[A-Z]/.test(n.property.name)) return "bool";
        if (!n.computed && ["parentNode", "parentElement", "firstChild", "nextSibling", "firstElementChild", "nextElementSibling", "contentWindow", "dataTransfer"].includes(n.property.name)) return "obj";
        return null;
      case "CallExpression": {
        const c = n.callee;
        if (c.type === "Identifier") return { Number: "num", parseInt: "num", parseFloat: "num", String: "str", Boolean: "bool", isNaN: "bool", isFinite: "bool" }[c.name] || (/^(is|has|can)[A-Z]/.test(c.name) ? "bool" : null);
        if (c.type === "MemberExpression" && !c.computed) {
          const p = c.property.name;
          if (BOOL_CALLS.has(p) || /^(is|has|can)[A-Z]/.test(p)) return "bool";
          if (NUM_CALLS.has(p)) return "num";
          if (STR_CALLS.has(p)) return "str";
          if (OBJ_CALLS.has(p) && !n.optional) return "obj";
        }
        return null;
      }
      case "Identifier": {
        const b = this.bindings.get(n);
        if (!b) return null;
        if (b.kind === "fn" || b.kind === "class") return "obj";
        if (!b.init || b.init.type === "FunctionDeclaration") return null;
        const k = this.kind(b.init, depth + 1);
        if (!b.changed) return k;
        return k === "num" || k === "bool" ? k : null;
      }
    }
    return null;
  }
}
// classes of JavaScript that a VelloScript program calls with new
const KNOWN = new Set([...JS_GLOBALS, "Error", "arguments"]);
const NEEDS_NEW = new Set(["Function"]);
