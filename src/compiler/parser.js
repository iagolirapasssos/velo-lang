// VelloScript parser: turns tokens into an abstract syntax tree (AST).
import { tokenize, VeloError } from "./lexer.js";
import { t } from "./i18n.js";

const PREC = {
  "??": 1, "or": 2, "||": 2, "and": 3, "&&": 3,
  "==": 5, "!=": 5, "<": 6, ">": 6, "<=": 6, ">=": 6, "is": 6, "in": 6,
  "|": 7, "^": 8, "&": 9, "<<": 10, ">>": 10, ">>>": 10, "..": 11, "..=": 11,
  "+": 12, "-": 12, "*": 13, "/": 13, "//": 13, "%": 13, "**": 15,
};
const ASSIGN_OPS = new Set(["=", "+=", "-=", "*=", "/=", "%=", "**=", "//=", "&=", "|=", "^=", "<<=", ">>=", ">>>=", "??="]);

export function parse(src, file = "<input>") {
  const p = new Parser(tokenize(src, file), file);
  return p.program();
}

class Parser {
  constructor(tokens, file) {
    this.toks = tokens;
    this.pos = 0;
    this.file = file;
  }
  get tk() { return this.toks[this.pos]; }
  peek(n = 1) { return this.toks[Math.min(this.pos + n, this.toks.length - 1)]; }
  is(value, type) {
    const tk = this.tk;
    return tk.value === value && (type ? tk.type === type : tk.type === "op" || tk.type === "keyword");
  }
  isKw(v) { return this.tk.type === "keyword" && this.tk.value === v; }
  next() { return this.toks[this.pos++]; }
  error(msg, tk = this.tk) { throw new VeloError(msg, tk.line, tk.col, this.file); }
  describe(tk) {
    if (tk.type === "newline") return "end of line";
    if (tk.type === "eof") return "end of file";
    if (tk.type === "string") return "a string";
    return `'${tk.value}'`;
  }
  expect(value) {
    if (this.tk.value === value && this.tk.type !== "string" && this.tk.type !== "ident") return this.next();
    if (value === "\n" && this.tk.type === "newline") return this.next();
    this.error(t("expected", `'${value === "\n" ? "end of line" : value}'`, this.describe(this.tk)));
  }
  expectIdent() {
    if (this.tk.type === "ident") return this.next();
    // allow some keywords as identifiers in property position is handled elsewhere
    this.error(t("expected", "a name", this.describe(this.tk)));
  }
  skipNl() { while (this.tk.type === "newline" || this.is(";")) this.next(); }
  node(type, tk, props) { return { type, line: tk.line, col: tk.col, ...props }; }

  program() {
    const body = [];
    this.skipNl();
    while (this.tk.type !== "eof") {
      body.push(this.statement(true));
      this.endStatement();
    }
    return { type: "Program", body, file: this.file };
  }
  endStatement() {
    if (this.tk.type === "newline" || this.is(";")) { this.skipNl(); return; }
    if (this.tk.type === "eof" || this.is("}")) return;
    this.error(t("expected", "end of line", this.describe(this.tk)));
  }
  block() {
    const tk = this.expect("{");
    const body = [];
    this.skipNl();
    while (!this.is("}")) {
      if (this.tk.type === "eof") this.error(t("expected", "'}'", "end of file"));
      body.push(this.statement(false));
      this.endStatement();
    }
    this.expect("}");
    return this.node("Block", tk, { body });
  }

  statement(top) {
    let tk = this.tk;
    let isPub = false;
    if (this.isKw("pub")) { this.next(); isPub = true; tk = this.tk; }
    if (this.tk.type === "op" && this.tk.value === "@") {
      // decorators: @name(args) before fn/class
      const decorators = [];
      while (this.is("@")) {
        this.next();
        decorators.push(this.postfix(this.primary()));
        this.skipNl();
      }
      const st = this.statement(top);
      st.decorators = decorators;
      return st;
    }
    if (tk.type === "keyword") {
      switch (tk.value) {
        case "let": case "var": return this.varDecl(isPub);
        case "fn": if (this.peek().type === "ident" || (this.peek().value === "*" && this.peek(2).type === "ident")) return this.fnDecl(false, isPub); break;
        case "async": if (this.peek().value === "fn" && this.peek(2).type === "ident") { this.next(); return this.fnDecl(true, isPub); } break;
        case "class": return this.classDecl(isPub);
        case "enum": return this.enumDecl(isPub);
        case "type": if (this.peek().type === "ident") return this.typeDecl(isPub); break;
        case "if": return this.ifStmt();
        case "while": return this.whileStmt();
        case "loop": { this.next(); const body = this.block(); return this.node("While", tk, { test: { type: "Bool", value: true }, body }); }
        case "for": return this.forStmt();
        case "return": {
          this.next();
          const arg = this.atEnd() ? null : this.expression();
          return this.node("Return", tk, { arg });
        }
        case "yield": { this.next(); const arg = this.atEnd() ? null : this.expression(); return this.node("ExprStmt", tk, { expr: this.node("Yield", tk, { arg }) }); }
        case "break": this.next(); return this.node("Break", tk, {});
        case "continue": this.next(); return this.node("Continue", tk, {});
        case "throw": { this.next(); return this.node("Throw", tk, { arg: this.expression() }); }
        case "try": return this.tryStmt();
        case "use": return this.useStmt(top);
        case "defer": { this.next(); const body = this.is("{") ? this.block() : this.node("Block", tk, { body: [this.statement(false)] }); return this.node("Defer", tk, { body }); }
        case "match": return this.node("ExprStmt", tk, { expr: this.matchExpr(), stmtMatch: true });
      }
    }
    // expression / assignment
    const expr = this.expression();
    if (this.tk.type === "op" && ASSIGN_OPS.has(this.tk.value)) {
      const op = this.next().value;
      this.skipNl();
      const value = this.expression();
      this.checkTarget(expr);
      return this.node("Assign", tk, { target: expr, op, value });
    }
    return this.node("ExprStmt", tk, { expr });
  }
  atEnd() { return this.tk.type === "newline" || this.tk.type === "eof" || this.is("}") || this.is(";"); }
  checkTarget(e) {
    if (e.type === "Name" || e.type === "Member" || e.type === "Index") return;
    if (e.type === "List") { e.items.forEach((x) => this.checkTarget(x)); return; }
    throw new VeloError(t("invalidAssign"), e.line, e.col, this.file);
  }

  typeAnn() {
    // type annotations: int, str, [int], {str: int}, int?, fn, MyClass, list[int]
    const tk = this.tk;
    let ty;
    if (this.is("[")) { this.next(); const inner = this.typeAnn(); this.expect("]"); ty = { kind: "list", of: inner }; }
    else if (this.is("{")) { this.next(); const k = this.typeAnn(); this.expect(":"); const v = this.typeAnn(); this.expect("}"); ty = { kind: "map", key: k, of: v }; }
    else if (this.tk.type === "ident" || this.isKw("fn") || this.isKw("nil")) {
      let name = this.next().value;
      // t.Box: a type from a module imported with `use "./file" as t`
      while (this.is(".") && this.peek().type === "ident") { this.next(); name += "." + this.next().value; }
      ty = { kind: "name", name };
      if (this.is("[")) { this.next(); const args = [this.typeAnn()]; while (this.is(",")) { this.next(); args.push(this.typeAnn()); } this.expect("]"); ty.args = args; }
    } else this.error(t("expected", "a type", this.describe(tk)));
    if (this.is("?")) { this.next(); ty.optional = true; }
    if (this.is("|")) { this.next(); return { kind: "union", of: [ty, this.typeAnn()] }; }
    return ty;
  }

  varDecl(isPub) {
    const tk = this.next();
    const kind = tk.value;
    const target = this.is("[") || this.is("{") ? this.destructure() : { type: "Name", name: this.expectIdent().value };
    let ann = null;
    if (this.is(":")) { this.next(); ann = this.typeAnn(); }
    let value = null;
    if (this.is("=")) { this.next(); this.skipNl(); value = this.expression(); }
    // `var {a, b}` or `let [x, y]` takes its names from a value, so the value is needed
    if (!value && target.type !== "Name") this.error(t("patternNeedsValue", kind), tk);
    return this.node("VarDecl", tk, { kind, target, ann, value, isPub });
  }
  // [a, b], [first, ...rest], [a = 1, [b, c]], {a, b as c, d = 1, ...others}: names taken from a list or a map.
  // A name is a string; {name, key, def, rest} when it says more; {list: [...]} for a list inside a list.
  destructure() {
    const extra = (o) => { if (this.is("=")) { this.next(); this.skipNl(); o.def = this.expression(); } return o; };
    const plain = (o) => (o.name !== undefined && o.key === undefined && o.def === undefined && !o.rest ? o.name : o);
    const rest = (close) => {
      this.next();
      const o = { name: this.expectIdent().value, rest: true };
      this.skipNl();
      if (this.is(",")) { this.next(); this.skipNl(); }
      if (!this.is(close)) this.error(t("restLast", o.name));
      return o;
    };
    if (this.is("[")) {
      // destructuring: let [a, b] = ...
      // nested lists work too: let [a, [b, c]] = ...
      const list = () => {
        this.next();
        const names = [];
        this.skipNl();
        while (!this.is("]")) {
          if (this.is("...")) { names.push(rest("]")); break; }
          names.push(this.is("[") ? extra({ list: list() }) : this.is("{") ? extra({ map: this.destructure().names }) : plain(extra({ name: this.expectIdent().value })));
          if (this.is(",")) this.next();
          this.skipNl();
        }
        this.expect("]");
        return names;
      };
      return { type: "ListPattern", names: list() };
    }
    this.next();
    this.skipNl();
    const names = [];
    while (!this.is("}")) {
      if (this.is("...")) { names.push(rest("}")); break; }
      // a key can be any word or text when it gets another name: {class as cls, "my key" as k}
      const ktk = this.next();
      const key = ktk.type === "string" && ktk.value.every((p) => typeof p === "string") ? ktk.value.join("") : ktk.type === "ident" || ktk.type === "keyword" ? String(ktk.value) : this.error(t("expected", "a name", this.describe(ktk)), ktk);
      let o;
      if (this.isKw("as")) {
        this.next();
        // {pos as [x, y]} and {user as {name}}: the value is taken apart too
        if (this.is("[") || this.is("{")) { const inner = this.destructure(); o = { key, [inner.type === "ListPattern" ? "list" : "map"]: inner.names }; }
        else o = { name: this.expectIdent().value, key };
      }
      else if (ktk.type === "ident") o = { name: key };
      else this.error(t("expected", "a name", this.describe(ktk)), ktk);
      names.push(plain(extra(o)));
      if (this.is(",")) this.next();
      this.skipNl();
    }
    this.expect("}");
    return { type: "MapPattern", names };
  }
  // fn f({a, b}, [x, y]) and for [a, b] in xs: a hidden name takes the value and the body starts by taking it apart
  hiddenTarget(tk) {
    const target = this.destructure();
    const name = `__p${this.hidden = (this.hidden || 0) + 1}`;
    return { name, take: this.node("VarDecl", tk, { kind: "var", target, ann: null, value: this.node("Name", tk, { name }), isPub: false, fromParam: true }) };
  }

  params() {
    this.expect("(");
    const params = [];
    this.skipNl();
    while (!this.is(")")) {
      const ptk = this.tk;
      let rest = false;
      if (this.is("...")) { this.next(); rest = true; }
      let take = null;
      if (!rest && (this.is("[") || this.is("{"))) take = this.hiddenTarget(ptk);
      const name = take ? take.name : this.tk.type === "keyword" && this.tk.value === "self" ? this.next().value : this.expectIdent().value;
      let ann = null, def = null;
      if (this.is(":")) { this.next(); ann = this.typeAnn(); }
      if (this.is("=")) { if (rest) this.error(t("restDefault", name), ptk); this.next(); def = this.expression(); }
      if (params.length && params[params.length - 1].rest) this.error(t("restLast", params[params.length - 1].name), ptk);
      params.push({ name, ann, def, rest, line: ptk.line, col: ptk.col, ...(take ? { take: take.take } : {}) });
      this.skipNl();
      if (this.is(",")) { this.next(); this.skipNl(); }
    }
    this.expect(")");
    return params;
  }
  // the lines that take apart the parameters written as {a, b} or [a, b] go first in the body
  takeParams(params, body) {
    const takes = params.filter((p) => p.take).map((p) => p.take);
    if (takes.length) body.body.unshift(...takes);
    return body;
  }
  fnBody() {
    // fn f(x) = expr   |   fn f(x) => expr   |   fn f(x) { ... }
    if (this.is("=") || this.is("=>")) {
      const tk = this.next();
      this.skipNl();
      const e = this.expression();
      return this.node("Block", tk, { body: [this.node("Return", tk, { arg: e })] });
    }
    return this.block();
  }
  fnDecl(isAsync, isPub, isStatic = false) {
    const tk = this.expect("fn");
    let gen = false;
    if (this.is("*")) { this.next(); gen = true; }
    const nameTk = this.tk.type === "keyword" ? this.next() : this.expectIdent();
    const params = this.params();
    let ret = null;
    if (this.is("->")) { this.next(); ret = this.typeAnn(); }
    const body = this.takeParams(params, this.fnBody());
    return this.node("FnDecl", tk, { name: nameTk.value, params, ret, body, isAsync, isPub, isStatic, gen });
  }
  classDecl(isPub) {
    const tk = this.next();
    const name = this.expectIdent().value;
    let parent = null;
    if (this.isKw("extends") || this.is(":")) { this.next(); parent = this.postfix(this.primary()); }
    this.expect("{");
    this.skipNl();
    const fields = [], methods = [], accessors = [];
    while (!this.is("}")) {
      let isStatic = false, isAsync = false;
      if (this.isKw("pub")) this.next();
      if (this.isKw("static")) { this.next(); isStatic = true; }
      if (this.isKw("async")) { this.next(); isAsync = true; }
      if (this.isKw("fn")) {
        methods.push(this.fnDecl(isAsync, false, isStatic));
      } else if (this.tk.type === "ident" && (this.tk.value === "get" || this.tk.value === "set") && ["ident", "keyword"].includes(this.peek().type) && this.peek(2).value === "(" && this.peek(2).type === "op") {
        // get area() = self.w * self.h  and  set area(v) { ... }: used like a field, p.area and p.area = 3
        const atk = this.next();
        const nameTk = this.next();
        const params = this.params();
        if (params.length !== (atk.value === "get" ? 0 : 1) || params.some((p) => p.rest)) this.error(t(atk.value === "get" ? "getParams" : "setParams", nameTk.value), nameTk);
        let ret = null;
        if (this.is("->")) { this.next(); ret = this.typeAnn(); }
        const body = this.takeParams(params, this.fnBody());
        accessors.push(this.node("FnDecl", atk, { name: nameTk.value, params, ret, body, isAsync: false, isPub: false, isStatic, gen: false, accessor: atk.value }));
      } else if (this.isKw("let") || this.isKw("var")) {
        const d = this.varDecl(false);
        fields.push({ name: d.target.name, ann: d.ann, value: d.value, isStatic, line: d.line, col: d.col });
      } else {
        const ftk = this.expectIdent();
        let ann = null, value = null;
        if (this.is(":")) { this.next(); ann = this.typeAnn(); }
        if (this.is("=")) { this.next(); value = this.expression(); }
        fields.push({ name: ftk.value, ann, value, isStatic, line: ftk.line, col: ftk.col });
      }
      this.endStatement();
    }
    this.expect("}");
    return this.node("ClassDecl", tk, { name, parent, fields, methods, accessors, isPub });
  }
  enumDecl(isPub) {
    const tk = this.next();
    const name = this.expectIdent().value;
    this.expect("{");
    this.skipNl();
    const members = [];
    while (!this.is("}")) {
      const m = this.expectIdent().value;
      let value = null;
      if (this.is("=")) { this.next(); value = this.expression(); }
      members.push({ name: m, value });
      this.skipNl();
      if (this.is(",")) this.next();
      this.skipNl();
    }
    this.expect("}");
    return this.node("EnumDecl", tk, { name, members, isPub });
  }
  typeDecl(isPub) {
    const tk = this.next();
    const name = this.expectIdent().value;
    this.expect("=");
    const ty = this.typeAnn();
    return this.node("TypeDecl", tk, { name, ty, isPub });
  }
  ifStmt() {
    const tk = this.next();
    const test = this.expression();
    const cons = this.block();
    let alt = null;
    const save = this.pos;
    this.skipNl();
    if (this.isKw("else")) {
      this.next();
      if (this.isKw("if")) alt = this.ifStmt();
      else alt = this.block();
    } else this.pos = save;
    return this.node("If", tk, { test, cons, alt });
  }
  whileStmt() {
    const tk = this.next();
    const test = this.expression();
    const body = this.block();
    return this.node("While", tk, { test, body });
  }
  forStmt() {
    const tk = this.next();
    const names = [];
    let take = null;
    if (this.is("(")) this.next();
    // for [name, age] in rows: each item is taken apart, also in a list made by hand
    if (this.is("[") || this.is("{")) { const h = this.hiddenTarget(tk); names.push(h.name); take = h.take; }
    else names.push(this.expectIdent().value);
    while (!take && this.is(",")) { this.next(); names.push(this.expectIdent().value); }
    if (this.is(")")) this.next();
    if (!this.isKw("in")) this.error(t("expected", "'in'", this.describe(this.tk)));
    this.next();
    const iter = this.expression();
    let step = null;
    if (this.tk.type === "ident" && this.tk.value === "step") { this.next(); step = this.expression(); }
    const body = this.block();
    if (take) body.body.unshift(take);
    return this.node("For", tk, { names, iter, step, body, ...(take ? { apart: take.target.type === "ListPattern" ? "list" : "map" } : {}) });
  }
  tryStmt() {
    const tk = this.next();
    const body = this.block();
    let param = null, handler = null, finalizer = null;
    this.skipNl();
    if (this.isKw("catch")) {
      this.next();
      if (this.tk.type === "ident") param = this.next().value;
      else if (this.is("(")) { this.next(); param = this.expectIdent().value; this.expect(")"); }
      handler = this.block();
      const save = this.pos;
      this.skipNl();
      if (!this.isKw("finally")) this.pos = save;
    }
    if (this.isKw("finally")) { this.next(); finalizer = this.block(); }
    return this.node("Try", tk, { body, param, handler, finalizer });
  }
  useStmt(top) {
    const tk = this.next();
    if (!top) this.error(t("useTopLevel"), tk);
    // use math | use math.vector? | use js "lodash" as _ | use "./file.velo" as f | use math { sqrt, pi }
    let lang = null, source, alias = null, names = null;
    if (this.tk.type === "ident" && ["js", "py", "cpp"].includes(this.tk.value) && this.peek().type === "string") {
      lang = this.next().value;
    }
    if (this.tk.type === "string") {
      source = this.next().value.join("");
      if (!lang) lang = "file";
    } else {
      source = this.tk.type === "keyword" ? this.next().value : this.expectIdent().value;
      while (this.is(".")) { this.next(); source += "." + this.expectIdent().value; }
      lang = lang || "std";
    }
    if (this.is("{")) {
      this.next();
      names = [];
      this.skipNl();
      while (!this.is("}")) {
        const n = this.tk.type === "keyword" ? this.next().value : this.expectIdent().value;
        let as = n;
        if (this.isKw("as")) { this.next(); as = this.expectIdent().value; }
        names.push({ name: n, as });
        this.skipNl();
        if (this.is(",")) this.next();
        this.skipNl();
      }
      this.expect("}");
    }
    if (this.isKw("as")) { this.next(); alias = this.expectIdent().value; }
    return this.node("Use", tk, { lang, source, alias, names });
  }

  // ---------------- expressions ----------------
  expression() { return this.pipe(); }
  pipe() {
    let left = this.ternary();
    while (this.is("|>")) {
      const tk = this.next();
      this.skipNl();
      const right = this.ternary();
      left = this.node("Pipe", tk, { left, right });
    }
    return left;
  }
  ternary() {
    const cond = this.binary(0);
    if (this.is("?") ) {
      const tk = this.next();
      this.skipNl();
      const a = this.ternary();
      this.skipNl();
      this.expect(":");
      this.skipNl();
      const b = this.ternary();
      return this.node("Cond", tk, { test: cond, cons: a, alt: b });
    }
    return cond;
  }
  opAt() {
    const tk = this.tk;
    if (tk.type === "op" && PREC[tk.value] !== undefined) return tk.value;
    if (tk.type === "keyword" && (tk.value === "and" || tk.value === "or" || tk.value === "is" || tk.value === "in")) return tk.value;
    if (tk.type === "keyword" && tk.value === "not" && this.peek().value === "in") return "not in";
    return null;
  }
  binary(minPrec) {
    let left = this.unary();
    for (;;) {
      let op = this.opAt();
      if (!op) break;
      const prec = op === "not in" ? PREC.in : PREC[op];
      if (prec < minPrec || prec === undefined) break;
      const tk = this.next();
      if (op === "not in") this.next();
      let isNot = false;
      if (op === "is" && this.isKw("not")) { this.next(); isNot = true; }
      this.skipNl();
      // ranges are non-associative; ** is right-associative
      // `f is fn`: fn is a keyword, but after `is` (and not followed by `(`) it names the type of functions
      const fnType = op === "is" && this.isKw("fn") && !(this.peek && this.peek().value === "(");
      const right = fnType ? this.node("Name", this.next(), { name: "fn" }) : op === "**" ? this.binary(prec) : this.binary(prec + 1);
      if (op === ".." || op === "..=") left = this.node("Range", tk, { start: left, end: right, inclusive: op === "..=" });
      else left = this.node("Binary", tk, { op, left, right, isNot });
    }
    return left;
  }
  unary() {
    const tk = this.tk;
    if ((tk.type === "op" && (tk.value === "-" || tk.value === "!" || tk.value === "~" || tk.value === "+")) || (tk.type === "keyword" && tk.value === "not")) {
      this.next();
      const arg = this.unary();
      return this.node("Unary", tk, { op: tk.value === "!" ? "not" : tk.value, arg });
    }
    if (tk.type === "keyword" && tk.value === "await") {
      this.next();
      return this.node("Await", tk, { arg: this.unary() });
    }
    if (tk.type === "op" && tk.value === "...") {
      this.next();
      return this.node("Spread", tk, { arg: this.unary() });
    }
    const base = this.postfix(this.primary());
    if (this.is("**")) {
      const t2 = this.next();
      const right = this.unary();
      return this.node("Binary", t2, { op: "**", left: base, right });
    }
    return base;
  }
  args(close = ")") {
    const args = [];
    this.skipNl();
    while (!this.is(close)) {
      // named argument: name: value
      const namedOk = this.tk.type === "ident" || (this.tk.type === "keyword" && !["true", "false", "nil", "self", "not"].includes(this.tk.value));
      if (namedOk && this.peek().value === ":" && this.peek().type === "op" && close === ")") {
        const ntk = this.next(); this.next();
        args.push(this.node("NamedArg", ntk, { name: ntk.value, value: this.expression() }));
      } else args.push(this.expression());
      this.skipNl();
      if (this.is(",")) { this.next(); this.skipNl(); } else break;
    }
    this.skipNl();
    this.expect(close);
    return args;
  }
  postfix(e) {
    for (;;) {
      const tk = this.tk;
      if (this.is("(")) { this.next(); e = this.node("Call", tk, { callee: e, args: this.args(")") }); continue; }
      if (this.is(".") || this.is("?.")) {
        const opt = this.next().value === "?.";
        if (opt && this.is("(")) { this.next(); e = this.node("Call", tk, { callee: e, args: this.args(")"), optional: true }); continue; }
        if (opt && this.is("[")) { this.next(); const idx = this.expression(); this.expect("]"); e = this.node("Index", tk, { obj: e, index: idx, optional: true }); continue; }
        const nameTk = this.next();
        if (nameTk.type !== "ident" && nameTk.type !== "keyword" && nameTk.type !== "number") this.error(t("expected", "a name", this.describe(nameTk)), nameTk);
        e = this.node("Member", tk, { obj: e, prop: String(nameTk.value), optional: opt });
        continue;
      }
      if (this.is("[")) {
        this.next();
        this.skipNl();
        // slice a[1:3], a[:2], a[::2]
        let start = null, end = null, sstep = null, isSlice = false;
        if (!this.is(":")) start = this.expression();
        if (this.is(":")) {
          isSlice = true; this.next();
          if (!this.is("]") && !this.is(":")) end = this.expression();
          if (this.is(":")) { this.next(); if (!this.is("]")) sstep = this.expression(); }
        }
        this.skipNl();
        this.expect("]");
        e = isSlice ? this.node("Slice", tk, { obj: e, start, end, step: sstep }) : this.node("Index", tk, { obj: e, index: start });
        continue;
      }
      if (this.is("?") && this.peek().type !== "newline" && false) break;
      break;
    }
    return e;
  }
  isArrowAhead() {
    // ( a, b ) =>   or   ident =>   (never inside a match pattern or guard, where => ends the arm)
    if (this.noArrow) return false;
    if (this.tk.type === "ident" && this.peek().value === "=>") return true;
    if (!this.is("(")) return false;
    let d = 0, k = this.pos;
    for (; k < this.toks.length; k++) {
      const v = this.toks[k];
      if (v.type === "op" && v.value === "(") d++;
      if (v.type === "op" && v.value === ")") { d--; if (d === 0) break; }
      if (v.type === "eof") return false;
    }
    const after = this.toks[k + 1];
    return after && after.type === "op" && (after.value === "=>" || after.value === "->");
  }
  lambda(isAsync) {
    const tk = this.tk;
    let params;
    if (this.tk.type === "ident") params = [{ name: this.next().value }];
    else params = this.params();
    let ret = null;
    if (this.is("->")) { this.next(); ret = this.typeAnn(); }
    this.expect("=>");
    this.skipNl();
    const body = this.takeParams(params, this.is("{") ? this.block() : this.node("Block", tk, { body: [this.node("Return", tk, { arg: this.expression() })] }));
    return this.node("Lambda", tk, { params, body, isAsync, ret });
  }
  primary() {
    const tk = this.tk;
    if (tk.type === "number") { this.next(); return this.node("Num", tk, { value: tk.value, float: tk.float, raw: tk.raw }); }
    if (tk.type === "string") { this.next(); return this.stringNode(tk); }
    if (tk.type === "keyword") {
      switch (tk.value) {
        case "true": case "false": this.next(); return this.node("Bool", tk, { value: tk.value === "true" });
        case "nil": this.next(); return this.node("Nil", tk, {});
        case "self": this.next(); return this.node("Self", tk, {});
        case "super": this.next(); return this.node("Super", tk, {});
        case "fn": {
          this.next();
          const params = this.params();
          let ret = null;
          if (this.is("->")) { this.next(); ret = this.typeAnn(); }
          const body = this.takeParams(params, this.is("=>") || this.is("=") ? this.fnBody() : this.block());
          return this.node("Lambda", tk, { params, body, isAsync: false, ret });
        }
        case "async": {
          if (this.peek().value === ".") { this.next(); return this.node("Name", tk, { name: "async" }); }
          this.next();
          if (this.isKw("fn")) {
            this.next();
            const params = this.params();
            const body = this.takeParams(params, this.is("=>") || this.is("=") ? this.fnBody() : this.block());
            return this.node("Lambda", tk, { params, body, isAsync: true });
          }
          return this.lambda(true);
        }
        case "if": {
          // if-expression
          this.next();
          const test = this.expression();
          const cons = this.block();
          this.skipNl();
          if (!this.isKw("else")) this.error(t("expected", "'else'", this.describe(this.tk)));
          this.next();
          const alt = this.isKw("if") ? this.node("Block", this.tk, { body: [this.node("ExprStmt", this.tk, { expr: this.primary() })] }) : this.block();
          return this.node("IfExpr", tk, { test, cons, alt });
        }
        case "match": return this.matchExpr();
        case "extern": return this.externExpr();
        case "use": {
          // await use "./editor": a file (or a JavaScript package) loaded only when this line runs
          this.next();
          let lang = "file";
          if (this.tk.type === "ident" && this.tk.value === "js" && this.peek().type === "string") { this.next(); lang = "js"; }
          const stk = this.next();
          if (stk.type !== "string" || !stk.value.every((p) => typeof p === "string")) this.error(t("useValue"), stk);
          return this.node("UseExpr", tk, { lang, source: stk.value.join("") });
        }
        case "type": this.next(); return this.node("Name", tk, { name: "type" });
        case "new": {
          this.next();
          let callee = this.primary();
          while (this.is(".")) { this.next(); callee = this.node("Member", tk, { obj: callee, prop: String(this.next().value) }); }
          const args = this.is("(") ? (this.next(), this.args(")")) : [];
          return this.node("New", tk, { callee, args });
        }
        case "not": break;
      }
    }
    if (this.isArrowAhead()) return this.lambda(false);
    if (tk.type === "ident") { this.next(); return this.node("Name", tk, { name: tk.value }); }
    if (this.is("(")) {
      this.next();
      this.skipNl();
      if (this.is(")")) { this.next(); return this.node("List", tk, { items: [], tuple: true }); }
      const e = this.expression();
      this.skipNl();
      if (this.is(",")) {
        // tuple -> list
        const items = [e];
        while (this.is(",")) { this.next(); this.skipNl(); if (this.is(")")) break; items.push(this.expression()); this.skipNl(); }
        this.expect(")");
        return this.node("List", tk, { items, tuple: true });
      }
      this.expect(")");
      return this.node("Paren", tk, { expr: e });
    }
    if (this.is("[")) {
      this.next();
      this.skipNl();
      if (this.is("]")) { this.next(); return this.node("List", tk, { items: [] }); }
      const first = this.expression();
      this.skipNl();
      if (this.isKw("for")) {
        // list comprehension: [x * 2 for x in items if x > 1]
        this.next();
        const names = [this.expectIdent().value];
        while (this.is(",")) { this.next(); names.push(this.expectIdent().value); }
        if (!this.isKw("in")) this.error(t("expected", "'in'", this.describe(this.tk)));
        this.next();
        const iter = this.binary(0);
        let cond = null;
        if (this.isKw("if")) { this.next(); cond = this.expression(); }
        this.skipNl();
        this.expect("]");
        return this.node("Comprehension", tk, { expr: first, names, iter, cond });
      }
      const items = [first];
      while (this.is(",")) { this.next(); this.skipNl(); if (this.is("]")) break; items.push(this.expression()); this.skipNl(); }
      this.expect("]");
      return this.node("List", tk, { items });
    }
    if (this.is("{")) {
      this.next();
      this.skipNl();
      const entries = [];
      while (!this.is("}")) {
        if (this.is("...")) { this.next(); entries.push({ spread: this.expression() }); }
        else {
          let key;
          const ktk = this.tk;
          if (ktk.type === "ident" || ktk.type === "keyword") { this.next(); key = { type: "Str", value: String(ktk.value), line: ktk.line, col: ktk.col }; }
          else if (ktk.type === "string") { this.next(); key = this.stringNode(ktk); }
          else if (ktk.type === "number") { this.next(); key = { type: "Str", value: String(ktk.value) }; }
          else if (this.is("[")) { this.next(); key = this.expression(); this.expect("]"); key = { type: "Computed", expr: key }; }
          else this.error(t("expected", "a key", this.describe(ktk)));
          if (this.is(":")) {
            this.next(); this.skipNl();
            // {b: ...m} has no meaning: ...m goes on its own, as in {a: 1, ...m}
            if (this.is("...")) this.error(t("spreadValue"));
            entries.push({ key, value: this.expression() });
          }
          else if (key.type === "Str" && (ktk.type === "ident")) entries.push({ key, value: this.node("Name", ktk, { name: ktk.value }) });
          else this.error(t("expected", "':'", this.describe(this.tk)));
        }
        this.skipNl();
        if (this.is(",")) this.next();
        this.skipNl();
      }
      this.expect("}");
      return this.node("Map", tk, { entries });
    }
    this.error(t("expectedExpr", this.describe(tk)));
  }
  stringNode(tk) {
    const parts = tk.value.map((p) => {
      if (typeof p === "string") return p;
      const sub = new Parser(p.tokens, this.file);
      const e = sub.expression();
      return { expr: e, spec: p.spec };
    });
    if (parts.every((p) => typeof p === "string")) return this.node("Str", tk, { value: parts.join("") });
    return this.node("Template", tk, { parts });
  }
  externExpr() {
    const tk = this.next();
    const langTk = this.expectIdent();
    const lang = langTk.value;
    if (!["js", "py", "python", "cpp", "c++", "c"].includes(lang)) this.error(t("unknownExtern", lang), langTk);
    let args = [];
    if (this.is("(")) {
      this.next();
      while (!this.is(")")) { args.push(this.expectIdent().value); if (this.is(",")) this.next(); }
      this.expect(")");
    }
    if (this.tk.type !== "rawblock") this.error(t("expected", "'{'", this.describe(this.tk)));
    const code = this.next().value;
    const norm = lang === "python" ? "py" : lang === "c++" || lang === "c" ? "cpp" : lang;
    return this.node("Extern", tk, { lang: norm, args, code });
  }
  matchExpr() {
    const tk = this.next();
    const subject = this.expression();
    this.expect("{");
    this.skipNl();
    const arms = [];
    while (!this.is("}")) {
      this.noArrow = true;
      const patterns = [this.pattern()];
      while (this.is("|") || this.isKw("or")) { this.next(); patterns.push(this.pattern()); }
      this.noArrow = false;
      let guard = null;
      if (this.isKw("if")) { this.next(); this.noArrow = true; try { guard = this.expression(); } finally { this.noArrow = false; } }
      this.expect("=>");
      this.skipNl();
      // `{key: value}` after => is a map; any other `{` starts a block
      const mapAhead = this.is("{") && ((["ident", "string", "keyword", "number"].includes(this.peek().type) && this.peek(2).value === ":" && this.peek(2).type === "op") || this.peek().value === "...");
      const body = this.is("{") && !mapAhead ? this.block() : this.expression();
      arms.push({ patterns, guard, body });
      this.skipNl();
      if (this.is(",")) this.next();
      this.skipNl();
    }
    this.expect("}");
    return this.node("Match", tk, { subject, arms });
  }
  pattern() {
    const tk = this.tk;
    if (tk.type === "ident" && tk.value === "_") { this.next(); return { kind: "wild" }; }
    if (this.is("[")) {
      this.next();
      const items = [];
      let rest = null;
      while (!this.is("]")) {
        if (this.is("...")) { this.next(); rest = this.expectIdent().value; }
        else items.push(this.pattern());
        if (this.is(",")) this.next();
      }
      this.expect("]");
      return { kind: "list", items, rest };
    }
    if (this.is("{")) {
      this.next();
      const keys = [];
      while (!this.is("}")) {
        const k = this.expectIdent().value;
        let sub = { kind: "bind", name: k };
        if (this.is(":")) { this.next(); sub = this.pattern(); }
        keys.push({ key: k, pat: sub });
        if (this.is(",")) this.next();
        this.skipNl();
      }
      this.expect("}");
      return { kind: "map", keys };
    }
    // type pattern: int, str, Point(x, y) style -> "is"
    if (tk.type === "ident" && /^[a-z_][a-z0-9_]*$/.test(tk.value) && !["int", "float", "str", "bool", "list", "map", "fn", "num"].includes(tk.value)) {
      this.next();
      return { kind: "bind", name: tk.value };
    }
    if (tk.type === "ident" && ["int", "float", "str", "bool", "list", "map", "fn", "num"].includes(tk.value)) {
      this.next();
      let bind = null;
      if (this.tk.type === "ident" && this.tk.value !== "_") bind = this.next().value;
      return { kind: "type", name: tk.value, bind };
    }
    const value = this.binary(PREC[".."]);
    if (value.type === "Range") return { kind: "range", start: value.start, end: value.end, inclusive: value.inclusive };
    if (this.is("..") || this.is("..=")) {
      const inc = this.next().value === "..=";
      const end = this.binary(PREC[".."] + 1);
      return { kind: "range", start: value, end, inclusive: inc };
    }
    if (value.type === "Name" && /^[A-Z]/.test(value.name)) return { kind: "type", name: value.name, ref: value, bind: this.tk.type === "ident" ? this.next().value : null };
    return { kind: "value", value };
  }
}
