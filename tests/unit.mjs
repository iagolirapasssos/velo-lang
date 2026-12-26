// Unit tests for the compiler: errors, messages and the runtime surface.
import assert from "node:assert/strict";
import { compile, setLang, detectLang, VeloError, BUILTINS, STD_MODULES } from "../src/compiler/index.js";
import { createRuntime } from "../src/runtime/runtime.js";
import { ENUMS, enumOf } from "../src/runtime/core.js";

let n = 0;
const ok = (name, f) => { f(); n++; console.log("ok  ", name); };
const err = (src) => { try { compile(src); } catch (e) { assert.ok(e instanceof VeloError, String(e)); return e; } assert.fail("expected an error for: " + src); };

ok("undefined names are caught at compile time", () => {
  const e = err("let total = 1\nprint(totl)");
  assert.equal(e.line, 2);
  assert.match(e.message, /'totl' is not defined.*'total'/);
});
ok("let cannot be reassigned", () => assert.match(err("let x = 1\nx = 2").message, /declared with 'let'/));
ok("redeclaration is an error", () => assert.match(err("let a = 1\nlet a = 2").message, /already declared/));
ok("two functions with one name are an error", () => assert.match(err("fn a() { return 1 }\nfn a() { return 2 }").message, /already declared/));
ok("the same use twice is an error", () => assert.match(err("use math\nuse math").message, /already declared/));
ok("a parameter twice is an error", () => assert.match(err("fn f(x, x) { return x }").message, /appears twice/));
ok("a field named constructor is an error", () => assert.match(err("class K {\n  constructor = 1\n}").message, /cannot be the name/));
ok("a pattern without a value is an error", () => assert.match(err("var {}").message, /needs a value/));
ok("a field on a number is an error", () => assert.match(err("let x = 5.x").message, /has no field/));
ok("pub after a top-level defer is an error", () => assert.match(err('defer print("x")\npub fn g() { return 1 }').message, /before 'defer'/));
ok("the return type is checked", () => assert.match(err('fn f() -> int { return "abc" }').message, /returns int/));
ok("whole numbers past 2^53 are an error", () => assert.match(err("print(9007199254740993)").message, /too big/));
ok("break outside loops", () => assert.match(err("break").message, /inside a loop/));
ok("static type mismatch", () => assert.match(err('let n: int = "five"').message, /Type mismatch/));
ok("unknown modules suggest a fix", () => assert.match(err("use maht").message, /did you mean 'math'/));
ok("messages are translated", () => {
  setLang("pt");
  assert.match(err("print(zz)").message, /não foi definido/);
  setLang("es");
  assert.match(err("print(zz)").message, /no está definido/);
  setLang("en");
});
ok("English is the default, whatever the system language", () => {
  assert.equal(detectLang({ LANG: "pt_BR.UTF-8", LC_ALL: "pt_BR.UTF-8" }), "en");
  assert.equal(detectLang({ VELO_LANG: "pt" }), "pt");
});
ok("bad escapes and numbers are compile errors, not hangs", () => {
  for (const src of ['let s = "\\u{1234"', 'let s = "\\u{ZZ}"', 'let s = "\\u{}"', 'let s = "\\u{110000}"']) assert.match(err(src).message, /Invalid escape/);
  for (const src of ["let a = 0b123", "let a = 0o89", "let a = 0x", "let a = 1e+"]) assert.match(err(src).message, /Invalid number/);
});
ok("extern blocks allow braces in comments and C++ digit separators", () => {
  compile("extern js { // } brace\n console.log(1) }");
  compile("extern py { # } brace\nprint(1) }");
  compile("extern cpp { int x = 1'000; /* } */ cout << x; }");
});
ok("line continuation with Windows line endings", () => compile("let a = 1 + \\\r\n 2\r\nprint(a)\r\n"));
ok("let cannot change through destructuring", () => assert.match(err("let a = 1\n[a] = [2]").message, /declared with 'let'/));
ok("yield and super only where they belong", () => {
  assert.match(err("fn f() { yield 1 }").message, /generator/);
  assert.match(err("print(super)").message, /'super'/);
});
ok("return inside an if that gives a value is an error", () => assert.match(err("fn f(x) {\n  let y = if x > 0 { return 99 } else { 1 }\n  return y\n}").message, /if or match that gives a value/));
ok("runtime type checks", () => {
  createRuntime();
  const { code } = compile("fn f(x: int) = x\nf(\"a\")", { target: "web" });
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return new AsyncFunction(code)().then(() => assert.fail("no error"), (e) => assert.match(e.message, /should be int/));
});
ok("a typed var keeps plain arithmetic even when its uses come later", () => {
  const { code } = compile("fn f(a: list, n: int) -> float {\n  var s: float = 0.0\n  for i in 0..n {\n    let v: float = a[i]\n    s += v * v\n  }\n  return s\n}\nprint(f([1.0, 2.0], 2))", { checks: false });
  assert.match(code, /s \+= \(v \* v\)/);
});
ok("a typed var is checked when it gets a value of another type", () => {
  createRuntime();
  const { code } = compile("fn g() = \"text\"\nvar s: float = 0.0\ns = g()", { target: "web" });
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return new AsyncFunction(code)().then(() => assert.fail("no error"), (e) => assert.match(e.message, /should be float/));
});
ok("every builtin and module exists in the runtime", () => {
  const v = createRuntime();
  for (const b of BUILTINS) assert.ok(b in v.b, "missing builtin " + b);
  for (const m of STD_MODULES) assert.ok(m in v.STD, "missing module " + m);
});
// the type checker: what it must find, and what it must leave alone
const warns = (src) => compile(src).warnings.map((w) => w.message);
ok("type checker: finds sure type errors", () => {
  const cases = [
    ['var b: str = "x"\nb = 3', /'b' should be str, but this is int/],
    ['fn area(w: int, h: int) -> int = w * h\narea("2", 3)', /Argument 'w' of area should be int/],
    ['fn area(w: int, h: int) -> int = w * h\narea(1)', /area needs the argument\(s\) h/],
    ['fn two(a, b) = a\ntwo(1, 2, 3)', /two takes 2 argument\(s\), but gets 3/],
    ['let s = "abc"\nprint(s - 1)', /'-' does not work with str and int/],
    ['var n = 0\nn += 1\nprint(n < "z")', /cannot compare int with str/],
    ['let xs: [int] = ["a"]', /should be \[int\], but this is \[str\]/],
    ['class P { x: float = 0.0 }\nlet p = P("a")', /Argument 'x' of P should be float/],
    ['class P { x: float = 0.0 }\nlet p = P()\np.size()', /P has no method 'size'/],
    ['class P { x: float = 0.0 }\nlet p = P()\np.x = "a"', /'P.x' should be float/],
    ['let k = 5\nk()', /'k' is int, not a function/],
    ['print(nil + 1)', /'\+' does not work with nil and int/],
    ['let f = fn(x: str) => x\nf(1)', /Argument 'x' of f should be str/],
    ['fn g(n) -> str = n + 1\nfn h() -> str = 5 * 2', /'h' should return str, but this is int/],
  ];
  for (const [src, re] of cases) assert.ok(warns(src).some((m) => re.test(m)), `no warning ${re} for:\n${src}\ngot: ${warns(src).join(" / ")}`);
});
ok("type checker: leaves working programs alone", () => {
  const fine = [
    "var x: int = 10\nx = x / 2\nx = x // 3",
    "let y: float = 3\nlet z: int? = nil",
    "fn fact(n: int) -> int = n <= 1 ? 1 : n * fact(n - 1)\nprint(fact(5))",
    "fn fib(n) {\n  if n < 2 { return n }\n  return fib(n - 1) + fib(n - 2)\n}\nprint(fib(10) + 1)",
    "let big = bigint(2) ** 80\nprint(big + 1)",
    'var acc = ""\nfor i in range(3) { acc = acc + str(i) }\nfor c in "abc" { acc += c }',
    'class A { name: str = "?"\n  fn speak() -> str = self.name }\nclass D extends A { fn speak() -> str = "woof" }\nfn talk(a: A) -> str = a.speak()\nprint(talk(D("rex")))',
    'var maybe: str? = nil\nmaybe = "x"\nprint(maybe + "!")',
    'print([1] * 2, "ab" * 3, [1] + [2], set([1]) - set([2]))',
    "fn opt(a, b = 2) = a + b\nprint(opt(1), opt(b: 5, a: 1))",
    "fn many(...xs) = len(xs)\nprint(many(1, 2, 3))",
    "var t = nil\nt = 5\nprint(t + 1)",
    "class C { fn init() { self.go = () => 1 } }\nlet c = C()\nc.go()",
    "pub class E { }\nlet e = E()\ne.added_elsewhere()",
    "use math\nprint(math.sqrt(4) + 1)",
    "fn v() -> void { return 1 }",
    "var memo = [nil] * 6\nmemo[0] = 1\nfor i in 1..6 { memo[i] = memo[i - 1] * 2 }",
    'var xs = [1, 2]\nxs.append("a")\nprint(xs[2] - 1)',
    'var a = 0\nvar b = 0\n[a, b] = [1, "x"]\nprint(b - 1)',
    'var n = 5\nextern js { n = "t" }\nprint(n - 1)',
    'let ys = [1]\nfn put(l) { l[0] = "s" }\nput(ys)\nprint(ys[0] - 1)',
    'var grid = [[0] * 3] * 3\ngrid[0][0] = "x"\nprint(grid[0][0] - 1)',
  ];
  for (const src of fine) assert.deepEqual(warns(src), [], src);
});
ok("type checker: velo check reports, velo run warns", () => {
  const w = compile('let s = "a"\nprint(s - 1)').warnings[0];
  assert.ok(w instanceof VeloError);
  assert.equal(w.line, 2);
  assert.deepEqual(compile('let s = "a"\nprint(s - 1)', { typecheck: false }).warnings, []);
});
ok("an open brace in a text points at its own line", () => {
  const e = err('print(1)\nlet x = "{bad"');
  assert.equal(e.line, 2);
  assert.match(e.message, /needs its '}'/);
});
ok("... outside a list, a map or a call is a VelloScript error", () => {
  for (const src of ["let x = ...[1]", "let x = [1 + ...[2]]", "let x = 1 + (...[2])", "print({a: 1}[...[1]])"]) assert.match(err(src).message, /goes only inside/, src);
  for (const src of ["let x = [...[1], 2]", "print(...[1, 2])", "let m = {...{a: 1}}", "print(max(...[1, 2]))"]) assert.equal(compile(src).warnings.length, 0, src);
});
ok("deepcopy of a Buffer or a typed array never shares memory with the original", () => {
  const v = createRuntime().b;
  const b = Buffer.from("abc"), c = v.deepcopy(b);
  c[0] = 122;
  assert.equal(b.toString(), "abc");
  assert.ok(Buffer.isBuffer(c));
  const f = new Float64Array([1, 2]), g = v.deepcopy(f);
  g[0] = 9;
  assert.equal(f[0], 1);
  const d = new DataView(new ArrayBuffer(2)), e = v.deepcopy(d);
  e.setUint8(0, 7);
  assert.equal(d.getUint8(0), 0);
  const nums = [1, 2, null, "x"], copy = v.deepcopy(nums);
  assert.deepEqual(copy, nums); assert.notEqual(copy, nums);
});
ok("extern py and extern cpp need an async fn", () => {
  assert.match(err("fn f(x) {\n  return extern py(x) { result = x }\n}").message, /async fn/);
  assert.doesNotThrow(() => compile("async fn f(x) {\n  return extern py(x) { result = x }\n}"));
});
ok("a very long expression is a clear error, not a crash of the compiler", () => {
  const sum = (n) => "let x = " + Array.from({ length: n }, (_, i) => i).join(" + ");
  assert.doesNotThrow(() => compile(sum(1000)));
  assert.match(err(sum(3000)).message, /too long or too deeply nested/);
  assert.match(err("let x = " + "(".repeat(3000) + "1" + ")".repeat(3000)).message, /too long or too deeply nested/);
});
ok("an unknown type name is an error, and a literal given to a class type is checked", () => {
  assert.match(err("let x: Nada = 1").message, /'Nada' is not a type/);
  assert.match(err("fn f(x: Nada) = x").message, /'Nada' is not a type/);
  assert.doesNotThrow(() => compile("fn g(x: Later) = x\nclass Later {}"));
  assert.match(compile("class Box {}\nlet b: Box = 1").code, /check/);
});
ok("an enum declared in a function is not kept for ever", () => {
  const before = ENUMS.size;
  for (let i = 0; i < 1000; i++) enumOf("L", [["X", 0]], "f.velo:2:3");
  assert.equal(ENUMS.size, before + 1);
});
ok("type checker: classes, enums and types of another file", () => {
  const modules = { "./shapes": { Box: { kind: "class" }, Color: { kind: "enum" }, Size: { kind: "type", ann: { kind: "union", of: [{ kind: "name", name: "int" }, { kind: "name", name: "str" }] } } } };
  const w = (src) => compile(src, { modules }).warnings.map((x) => x.message);
  assert.equal(w('use "./shapes" as s\nfn f(b: s.Box) = b\nf(5)').length, 1);
  assert.equal(w('use "./shapes" as s\nfn g(c: s.Color) = c\ng("x")').length, 1);
  assert.equal(w('use "./shapes" { Size }\nfn h(x: Size) = x\nh([1])').length, 1);
  assert.equal(w('use "./shapes" as s\nlet a: s.Box = 1').length, 1);
  assert.deepEqual(w('use "./shapes" as s\nfn f(b: s.Box) = b\nclass Sub extends s.Box {}\nf(s.Box())\nf(Sub())\nfn h(x: s.Size) = x\nh(3)'), []);
  assert.deepEqual(compile('use "./shapes" as s\nfn f(b: s.Box) = b\nf(5)').warnings, []);
});
ok("there are dozens of standard modules", () => assert.ok(STD_MODULES.length >= 40));
console.log(`\n${n} unit tests passed`);
