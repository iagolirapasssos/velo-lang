// Unit tests for the compiler: errors, messages and the runtime surface.
import assert from "node:assert/strict";
import { compile, setLang, detectLang, VeloError, BUILTINS, STD_MODULES } from "../src/compiler/index.js";
import { createRuntime } from "../src/runtime/runtime.js";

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
ok("there are dozens of standard modules", () => assert.ok(STD_MODULES.length >= 40));
console.log(`\n${n} unit tests passed`);
