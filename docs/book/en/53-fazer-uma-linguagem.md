# Creating your own language

In the first chapter, we said that a compiler translates what you write. It seemed like magic. Now you have everything you need to do that magic: texts, lists, recursion, trees, maps and classes. Let us create a language in a little over a hundred lines.

## The plan

Every language goes through three stages:

```
"2 + 3 * 4"  ->  [2, +, 3, *, 4]  ->     +      ->  14
   text              words            2    *
                                          3   4
                                        tree
```

1. The **lexer** cuts the text into pieces, the *tokens*.
2. The **parser** builds the tree, respecting the precedence.
3. The **interpreter** goes through the tree and calculates.

## Stage 1: cutting

```velo
use regex

fn cut(source) {
  let pieces = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|[-+*/()<>={},]|\S", source)
  return pieces.map(p => match p[0] {
    "0"..="9" => {kind: "number", value: float(p)}
    "a"..="z" | "A"..="Z" | "_" => {kind: "name", value: p}
    _ => {kind: "symbol", value: p}
  })
}
print(cut("area = 3.5 * (side + 2)").map(t => t.value))
print(cut("x1 >= 10").map(t => t.kind))
```

```out
["area", "=", 3.5, "*", "(", "side", "+", 2, ")"]
["name", "symbol", "number"]
```

The regular expression is a list of formats separated by `|`. The first one that matches wins.

## Stage 2: building the tree

The challenge is precedence. The solution is elegant: **one function for each level**. A sum is made of products, and a product is made of values. Each function calls the one below:

```velo
use regex
fn cut(source) = regex.find_all(r"\d+(?:\.\d+)?|[-+*/()]", source)

class Parser {
  ts = []
  i = 0
  fn peek() = self.i < len(self.ts) ? self.ts[self.i] : nil
  fn take() { let t = self.peek(); self.i += 1; return t }

  fn sum() {
    var left = self.product()
    while self.peek() in ["+", "-"] { left = [self.take(), left, self.product()] }
    return left
  }
  fn product() {
    var left = self.value()
    while self.peek() in ["*", "/"] { left = [self.take(), left, self.value()] }
    return left
  }
  fn value() {
    let t = self.take()
    if t == "(" {
      let inside = self.sum()           # the recursion that allows parentheses inside parentheses
      if self.take() != ")" { throw Error("a parenthesis was never closed") }
      return inside
    }
    if t == "-" { return ["-", 0, self.value()] }
    return float(t)
  }
}

print(Parser(cut("2 + 3 * 4")).sum())
print(Parser(cut("(2 + 3) * 4")).sum())
```

```out
["+", 2, ["*", 3, 4]]
["*", ["+", 2, 3], 4]
```

Look at the two trees. Precedence became **depth**: what is deeper is calculated first.

## Stage 3: calculating

Going through the tree is a recursive function of four lines:

```velo
fn calculate(node) {
  if node is not list { return node }
  let a = calculate(node[1])
  let b = calculate(node[2])
  return match node[0] { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b }
}
print(calculate(["+", 2, ["*", 3, 4]]), calculate(["*", ["+", 2, 3], 4]))
```

```out
14 20
```

You have just made a calculator that is better than the pocket ones. A language is not far away.

## The Tiny language

Variables, conditions, repetition and functions. With these, you can calculate anything a computer can calculate. Here is a program in **Tiny**, our language:

```
define factorial(n) {
  when n < 2 { give 1 }
  give n * factorial(n - 1)
}
i = 1
repeat i <= 5 {
  show factorial(i)
  i = i + 1
}
```

And here is the whole of Tiny:

```velo
use regex

# ---------- 1. cut
fn cut(source) = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|\S", source) + ["<end>"]

# ---------- 2. build the tree
class Parser {
  ts = []
  i = 0
  fn peek() = self.ts[self.i]
  fn take() { self.i += 1; return self.ts[self.i - 1] }
  fn expect(t) { let v = self.take(); if v != t { throw Error("I expected '{t}' and found '{v}'") } }

  fn program() {
    var commands = []
    while self.peek() != "<end>" { commands.append(self.command()) }
    return commands
  }
  fn block() {
    self.expect("\{")
    var commands = []
    while self.peek() != "}" { commands.append(self.command()) }
    self.expect("}")
    return commands
  }
  fn command() {
    let t = self.take()
    if t == "show" { return {op: "show", value: self.comparison()} }
    if t == "give" { return {op: "give", value: self.comparison()} }
    if t == "repeat" { return {op: "repeat", test: self.comparison(), body: self.block()} }
    if t == "when" {
      let test = self.comparison()
      let yes = self.block()
      var no = []
      if self.peek() == "otherwise" { self.take(); no = self.block() }
      return {op: "when", test, yes, no}
    }
    if t == "define" {
      let name = self.take()
      return {op: "define", name, parameters: self.items(fn() => self.take()), body: self.block()}
    }
    if self.peek() == "=" { self.take(); return {op: "store", name: t, value: self.comparison()} }
    throw Error("I did not understand '{t}'")
  }
  fn items(read) {
    var found = []
    self.expect("(")
    while self.peek() != ")" { found.append(read()); if self.peek() == "," { self.take() } }
    self.expect(")")
    return found
  }
  fn level(symbols, below) {
    var left = below()
    while self.peek() in symbols { left = {op: "calculation", sign: self.take(), left, right: below()} }
    return left
  }
  fn comparison() = self.level(["<", ">", "<=", ">=", "==", "!="], fn() => self.sum())
  fn sum() = self.level(["+", "-"], fn() => self.product())
  fn product() = self.level(["*", "/", "%"], fn() => self.value())
  fn value() {
    let t = self.take()
    if t == "(" { let v = self.comparison(); self.expect(")"); return v }
    if t[0] in "0"..="9" { return {op: "number", value: float(t)} }
    if self.peek() == "(" { return {op: "call", name: t, arguments: self.items(fn() => self.comparison())} }
    return {op: "name", name: t}
  }
}

# ---------- 3. run
class Given { value = nil }

fn apply(sign, a, b) = match sign {
  "+" => a + b, "-" => a - b, "*" => a * b, "/" => a / b, "%" => a % b,
  "<" => a < b, ">" => a > b, "<=" => a <= b, ">=" => a >= b, "==" => a == b, _ => a != b
}

fn calculate(node, vars, functions) = match node.op {
  "number" => node.value
  "name" => vars[node.name] ?? fail("'{node.name}' has no value yet")
  "calculation" => apply(node.sign, calculate(node.left, vars, functions), calculate(node.right, vars, functions))
  _ => call(node, vars, functions)
}
fn fail(message) { throw Error(message) }

fn call(node, vars, functions) {
  let f = functions[node.name] ?? fail("I do not know the function '{node.name}'")
  var locals = {}                                        # each call has its own variables
  for i, p in f.parameters { locals[p] = calculate(node.arguments[i], vars, functions) }
  let r = run(f.body, locals, functions)
  return r is Given ? r.value : 0
}

fn run(commands, vars, functions) {
  for c in commands {
    if c.op == "store" { vars[c.name] = calculate(c.value, vars, functions) }
    else if c.op == "show" { print(calculate(c.value, vars, functions)) }
    else if c.op == "give" { return Given(calculate(c.value, vars, functions)) }
    else if c.op == "define" { functions[c.name] = c }
    else if c.op == "when" {
      let r = run(calculate(c.test, vars, functions) ? c.yes : c.no, vars, functions)
      if r is Given { return r }
    } else if c.op == "repeat" {
      while calculate(c.test, vars, functions) {
        let r = run(c.body, vars, functions)
        if r is Given { return r }
      }
    }
  }
  return nil
}

fn tiny(source) {
  try { run(Parser(cut(source)).program(), {}, {}) } catch e { print("Error in Tiny:", e.message) }
}

tiny(r"""
define factorial(n) {
  when n < 2 { give 1 }
  give n * factorial(n - 1)
}
i = 1
repeat i <= 5 {
  show factorial(i)
  i = i + 1
}
""")
tiny("show 2 + x")
tiny("show (2 + 3")
```

```out
1
2
6
24
120
Error in Tiny: 'x' has no value yet
Error in Tiny: I expected ')' and found '<end>'
```

Change the program in Tiny and run it. You have written a language that has recursion.

## What is missing for a real one

- **Texts, lists and maps.** More types of value and more cases in `value` and `calculate`.
- **Messages with the line and the column.** It is enough to keep the position in each token. Good error messages take more work than everything else, and they are what makes someone like a language.
- **Checking before running.** One pass through the tree, looking for names that do not exist.
- **Speed.** Instead of going through the tree at each turn, translate it once into another language. An interpreter that **writes** code instead of calculating is a compiler:

```velo
fn translate(node) = node is list ? "({translate(node[1])} {node[0]} {translate(node[2])})" : str(node)
print(translate(["+", 2, ["*", 3, ["-", 10, 4]]]))
```

```out
(2 + (3 * (10 - 4)))
```

That is what VelloScript does: it turns the tree into JavaScript. The [compiler guide](../compiler.html) shows its stages, which are the same three as in this chapter, with many more cases.

## Exercises

**1.** Add the power to Tiny, with `^`, stronger than multiplication. And `2 ^ 3 ^ 2` should be 2^(3^2).

<details><summary>See the answer</summary>

Create a level between `product` and `value`. Since the power groups to the right, it calls **itself** on the right side:

```velo static
fn product() = self.level(["*", "/", "%"], fn() => self.power())
fn power() {
  let base = self.value()
  if self.peek() != "^" { return base }
  self.take()
  return {op: "calculation", sign: "^", left: base, right: self.power()}
}
```

And in `apply`, the case `"^" => a ** b`.

</details>

**2.** Write in Tiny a program that shows the prime numbers up to 30.

<details><summary>See the answer</summary>

```
define prime(n) {
  d = 2
  repeat d * d <= n {
    when n % d == 0 { give 0 }
    d = d + 1
  }
  give 1
}
n = 2
repeat n <= 30 {
  when prime(n) == 1 { show n }
  n = n + 1
}
```

</details>

**3.** Tiny uses English words. Replace them with words from your own way of speaking, or from another language. How many lines change?

## Summary

- Cut, build the tree, go through it: the three stages of any language.
- One function for each level of precedence.
- Interpreting is going through the tree. Compiling is translating it.
- There is no magic. There is text, a tree and recursion.
