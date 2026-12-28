// Unit tests for the compiler: errors, messages and the runtime surface.
import assert from "node:assert/strict";
import { compile, setLang, detectLang, VeloError, BUILTINS, STD_MODULES, parse, moduleRecord } from "../src/compiler/index.js";
import { createRuntime } from "../src/runtime/runtime.js";
import { enumOf, toWire, fromWire } from "../src/runtime/core.js";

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
ok("getters, setters, patterns and use as a value have clear errors", () => {
  assert.match(err("class K { get x(a) = 1 }").message, /takes no parameters/);
  assert.match(err("class K { set x() { } }").message, /exactly one parameter/);
  assert.match(err("class K {\n  x = 1\n  get x() = 2\n}").message, /already declared/);
  assert.match(err("class K { get x() = 1; get x() = 2 }").message, /already declared/);
  assert.match(err("let {...a, b} = {}").message, /last/);
  assert.match(err("let {class} = {}").message, /a name/);
  assert.match(err("let m = use 5").message, /in quotes/);
  assert.match(err("let x = 1\nx ??= 2").message, /declared with 'let'/);
  assert.equal(err('let s = "{f("a")').line, 1);
});
ok("the type checker knows getters and setters", () => {
  const warns = (s) => compile(s).warnings.map((w) => w.message);
  const cls = "class P { x: int = 0; get run() = () => 5; get n() -> int = 3; set n(v) { self.x = v }; static get unit() -> str = 'cm' }\nlet p = P()\n";
  assert.deepEqual(warns(cls + "print(p.run(), p.n + 1, P.unit + 'x')\np.n = 9"), []);
  assert.equal(warns(cls + "p.n = 'a'").length, 1);
  assert.equal(warns(cls + "print(p.n < 'a', P.unit - 1)").length, 2);
});
ok("the esm target makes modules for bundlers", () => {
  const { code, deps } = compile('use js "three" as T\nuse js "x" { default as d, a }\nuse json\nuse "./b" as b\nuse "./c" { q }\nlet m = await use "./d"\nprint(T, d, a, b, q, m)', { target: "esm", namespaces: ["three"] });
  assert.match(code, /^import { __v } from "velo-lang\/runtime";/);
  for (const s of ['import * as T from "three";', 'import { default as d, a } from "x";', 'import * as b from "./b.velo";', 'import { q } from "./c.velo";', 'import("./d.velo")', '__v.std("json")']) assert.ok(code.includes(s), s + "\n" + code);
  assert.deepEqual(deps, ["./b.velo", "./c.velo", "./d.velo"]);
});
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
ok("a line that starts with an operator does not continue the line above", () => {
  const dead = (src) => warns(src).filter((m) => /throws it away|joga fora|lo tira/.test(m));
  // the mistake: the second line looks like part of the first, but is a line of its own
  assert.equal(dead("fn f(a: float, b: float) -> float {\n  return a\n  + b\n}").length, 1);
  assert.equal(dead("let x = 1\n  + 2\nprint(x)").length, 1);
  assert.equal(dead("fn g(a: int) -> int {\n  let x = a\n  - 1\n  return x\n}").length, 1);
  // and what is not the mistake: the value of a block, a call, an await, anything with an effect
  assert.deepEqual(dead('let kind = if 20 >= 18 { "adult" } else { "minor" }'), []);
  assert.deepEqual(dead("fn h(a: int) -> int {\n  a + 1\n}"), []);
  assert.deepEqual(dead("fn k(a: int) -> int = a + 1\nk(2)\nprint(1)"), []);
  assert.deepEqual(dead("let a = [1]\na.append(2)\nprint(a)"), []);
  assert.deepEqual(dead("let a = 1\nlet b = a and 2\nprint(b)"), []);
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
ok("enum values keep being the same through parallel, with the value they had", () => {
  const L = () => enumOf("L", [["X", 0]], "f.velo:2:3").X;
  const [a, b] = [L(), L()], trip = (x) => fromWire(structuredClone(toWire(x)));
  assert.deepEqual([trip([a, b])[0] === a, trip([a, b])[1] === b], [true, true]);
  // from a worker: enum W { A = i } has another value at each call
  const back = [1, 2, 1].map((i) => fromWire(structuredClone(toWire(enumOf("W", [["A", i]], "f.velo:3:3").A, true))));
  assert.deepEqual(back.map((x) => x.value), [1, 2, 1]);
  assert.equal(back[0], back[2]); assert.notEqual(back[0], back[1]);
});
{
  const shapes = `pub class Box { w: int = 1
  fn op_add(o) = self }
pub class Big extends Box {}
pub enum Color { Red }
pub type Size = int | str
pub type Same = Size
pub type Shape = Box | Color
pub fn area(b: Box) -> int = b.w
pub fn make() -> Box = Box()
class Hidden {}`;
  const rec = moduleRecord(parse(shapes), "/shapes.velo", () => null);
  const w = (src) => compile('use "./shapes" as s\nuse "./shapes" { Box, Color, Size, area }\n' + src, { modules: (from) => (from === "./shapes" ? rec : null) }).warnings.map((x) => x.message);
  ok("type checker: wrong values for the types of another file", () => {
    for (const src of ["fn f(b: s.Box) = b\nf(5)", 'fn g(c: s.Color) = c\ng("x")', "fn h(x: Size) = x\nh([1])", "let a: s.Box = 1", "fn r() -> s.Box = 2", "fn h(x: s.Same) = x\nh([1])", "fn h(x: s.Shape) = x\nh(1)",
      "fn g(c: s.Color) = c\ng(s.Box())", "fn f(b: s.Box) = b\nf(s.Color.Red)", "fn f(b: s.Big) = b\nf(Box())", "fn f(b: s.Box) = b\nf(s.Box)", "class Loc {}\nfn f(b: Box) = b\nf(Loc())", "class Loc {}\nfn f(b: Loc) = b\nf(Box())",
      "area(5)", "s.area(Color.Red)", "s.area()", 's.Box("x")', "fn g(c: Color) = c\nlet b = s.make()\ng(b)", "fn f(n: int) = n\nf(area(Box()))\nf(s.make())"]) assert.equal(w(src).length, 1, src + " -> " + w(src));
  });
  ok("type checker: right values for the types of another file give no problem", () => {
    for (const src of ["fn f(b: s.Box) = b\nclass Sub extends s.Box {}\nf(s.Box())\nf(Sub())\nf(s.Big())\nf(s.make())", "fn h(x: s.Size?) = x\nh(3)\nh(nil)", "fn h(x: s.Shape) = x\nh(Color.Red)\nh(s.Big())", "fn f(a: s.Box, b: Box) = a + b", "fn f(a: s.Color | s.Box) = a\nclass Sub extends s.Box {}\nf(Sub())",
      "fn f() { class Box { z: int = 1 }\n fn g(b: Box) = b\n return g(Box()) }", "s.Box(2)\ns.Big(w: 3)", "fn f(s: s.Box) = s\nf(Box())"]) assert.deepEqual(w(src), [], src);
    assert.deepEqual(compile('use "./shapes" as s\nfn f(b: s.Box) = b\nf(5)').warnings, []);
  });
}
ok("long chains of else if, blocks in blocks and method chains are not deep expressions", () => {
  assert.doesNotThrow(() => compile("let a = 1\nif a == 0 {}" + Array.from({ length: 1400 }, (_, i) => ` else if a == ${i} {}`).join("")));
  assert.doesNotThrow(() => compile("let a = 1\n" + "if a {\n".repeat(800) + "}\n".repeat(800)));
  assert.doesNotThrow(() => compile('let a = "x"' + ".trim()".repeat(900)));
});
ok("...rest must be the last parameter, with no default", () => {
  assert.match(err("fn f(...a, b) = b").message, /last parameter/);
  assert.match(err("fn f(...a = 1) = a").message, /default value/);
  assert.doesNotThrow(() => compile("fn f(a, ...b,) = b"));
});
ok("Error, Date and other JavaScript classes can be types", () => {
  assert.doesNotThrow(() => compile("fn f(e: Error, d: Date?, b: Buffer) = e"));
  assert.match(err("fn f(e: Eror) = e").message, /'Eror' is not a type/);
});
ok("there are dozens of standard modules", () => assert.ok(STD_MODULES.length >= 40));
console.log(`\n${n} unit tests passed`);
