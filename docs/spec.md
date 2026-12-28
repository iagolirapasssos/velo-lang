# Language specification

This page says what a VelloScript program means. When the compiler does something else, the compiler has a bug. When this page says nothing about a case, the behavior is not promised and may change in a minor version.

It describes VelloScript 1.7. The rules for versions are at the end.

## 1. Source text

A program is UTF-8 text in files that end in `.velo` or `.vello`.

**Lines.** A statement ends at the end of a line. A line continues when it ends inside `(`, `[` or `{`, after an operator, or with `\` as its last character.

**Comments** start with `#` and run to the end of the line.

**Names** start with a letter of any language or `_`, and go on with letters, digits and `_` (the Unicode `ID_Start` and `ID_Continue` classes): `total`, `ação`, `π`. Emoji and other symbols are not allowed in names. These words are reserved:

`and as async await break catch class continue defer else enum extends extern false finally fn for if in is let loop match new nil not or pub return self static super throw true try type use var while yield`

**Numbers.** `42`, `1_000_000`, `0xff`, `0b1010`, `3.14`, `2.5e-3`. A whole number written in the code past 9007199254740991 (2^53 - 1) is a compile error.

**Text** goes between `"` or `'`, or between `"""` for several lines. `{expr}` inside text is replaced by the value of `expr`, with an optional format after `:` (`{price:.2f}`, `{name:<10}`). Escapes: `\n \t \r \0 \\ \" \' \{ \}`. `r"..."` is raw text, with no escapes and no `{}`.

## 2. Values and types

| Type | Values |
|---|---|
| `int` | whole numbers from -(2^53 - 1) to 2^53 - 1 |
| `float` | 64-bit floating point numbers, including `inf` and `nan` |
| `bigint` | whole numbers of any size, made with `bigint(x)` |
| `str` | text, a sequence of Unicode characters |
| `bool` | `true`, `false` |
| `nil` | no value |
| `list` | ordered, changeable sequence: `[1, 2, 3]` |
| `map` | text keys to values, in the order they were added: `{name: "Ana"}` |
| `set` | values without repeats: `set([1, 2])` |
| `fn` | functions and lambdas |
| classes and enums | made with `class` and `enum` |

`int` and `float` are both numbers; `type(3)` is `"int"` and `type(3.5)` is `"float"`.

**Truth.** In `if`, `while`, `not`, `and` and `or`, these count as false: `false`, `nil`, `0`, `""`, and empty lists, maps and sets. Everything else counts as true. `a or b` gives `a` if it counts as true, otherwise `b`; `a and b` gives `a` if it counts as false, otherwise `b`. The right side is worked out only when needed.

## 3. Names and scope

`let x = v` makes a name that cannot be given another value. `var x = v` makes one that can. Both live until the end of the block (`{ ... }`) that holds them. Declaring the same name twice in one block, using a name that does not exist, or changing a `let` is a compile error.

A type after the name (`var count: int = 0`) is checked when the value is given and every time it changes, unless the program runs with `--release`.

`var {a, b} = m` takes the keys `a` and `b` from a map; `let [x, y] = xs` takes the items of a list. These forms need a value.

## 4. Expressions

### 4.1 Order of evaluation

An expression is worked out from left to right: in `x + f()`, `x` is read before `f()` runs, and the arguments of a call are worked out in the order they are written. In an assignment, the place on the left is worked out before the value: in `f()[1] = g()`, `f()` runs first. In `x += v`, `x` is read once, before `v` is worked out.

### 4.2 Operators

From the lowest priority to the highest:

| Priority | Operators |
|---|---|
| 1 | `\|>` (pipe: `x \|> f` is `f(x)`) |
| 2 | `a ? b : c` |
| 3 | `??` (the right side when the left is `nil`) |
| 4 | `or` `\|\|` |
| 5 | `and` `&&` |
| 6 | `==` `!=` |
| 7 | `<` `>` `<=` `>=` `is` `in` `not in` |
| 8 to 11 | `\|`, `^`, `&`, `<<` `>>` `>>>` |
| 12 | `..` `..=` (ranges) |
| 13 | `+` `-` |
| 14 | `*` `/` `//` `%` |
| 15 | `-x` `not x` `~x` |
| 16 | `**` (right to left: `2 ** 3 ** 2` is `2 ** 9`) |
| 17 | calls `f()`, `x.name`, `x?.name`, `x[i]`, `x[a:b]` |

### 4.3 Math

Math works on numbers, bigints and booleans (`true` is 1). For anything else it is an error, with one exception for each operator below:

| Expression | Result |
|---|---|
| `a + b` with text on either side | the two joined as text: `"n = " + 3` is `"n = 3"` |
| `a + b` with two lists, two sets or two maps | joined (for maps, the right side wins on equal keys) |
| `a * n` with text or a list and a whole number | repeated: `"ab" * 2` is `"abab"` |
| `a - b` with two sets or two lists | the items of `a` that are not in `b` |
| objects with operator methods | `op_add`, `op_sub`, `op_mul`, `op_div`, `op_mod`, `op_pow`, `op_neg` |

So `"5" - 2`, `"5" / 2`, `nil + 1` and `-nil` are runtime errors with a hint.

- `/` gives the exact quotient: `7 / 2` is `3.5`, `bigint(7) / 2` is `3.5`. Division by zero gives `inf`, `-inf` or `nan`.
- `//` gives the whole part toward minus infinity: `-7 // 2` is `-4`.
- `%` has the sign of the right side: `-7 % 3` is `2`.
- `**` with a bigint and a negative power gives a float: `bigint(2) ** -1` is `0.5`.
- Bit operations (`& | ^ << >> >>> ~`) work on 32-bit whole numbers; `>>>` fills with zeros.
- A value that a type calls `int` (a typed variable, parameter, field or result) must stay a whole number within ±(2^53 - 1); past that it is an `OverflowError`.

### 4.4 Comparison

`==` and `!=` compare by content: lists item by item, maps key by key, `1 == 1.0` is true, `bigint(3) == 3` is true, and values of different kinds are simply not equal (no error).

`<`, `>`, `<=`, `>=` and sorting compare numbers with numbers (bigints too), text with text (by Unicode code points), lists item by item, dates by time, and objects with `op_cmp`. Anything else, such as `nil < 1` or `"5" < 6`, is an error.

`x in c` asks whether `x` is an item of a list or set, a key of a map, or a piece of a text.

`x is T` asks whether `x` is of type `T`: `int`, `float`, `num`, `str`, `bool`, `list`, `map`, `set`, `fn`, `nil`, a class or an enum.

### 4.5 Indexes

`xs[i]` with a whole number reads an item; a negative `i` counts from the end. An index outside the list is an `IndexError`. `m[key]` on a map gives `nil` for a missing key. `xs[a:b]` and `xs[a:b:step]` give a part. Writing `xs[i] = v` with `i` equal to the length adds an item; further out it is an `IndexError`.

## 5. Statements

- `if cond { } else if cond { } else { }`; `while cond { }`; `loop { }` (until `break`).
- `for x in iterable { }` goes through a list, text (characters), set, range, map (keys) or generator. `for i, x in xs` gives the index and the item. When the iterable is a list of pairs made by `zip`, `enumerate`, `items` or `to_pairs` (also after `sorted`, `filter`, `reversed`, `list`, `copy`, slices and `+`), `for a, b in` takes each pair apart instead. `for k, v in m` gives keys and values of a map.
- `break` and `continue` only inside a loop; `return` only inside a function. Elsewhere they are compile errors.
- A pattern after `let`, `var`, `for` or in a parameter takes a value apart: `[a, b = 1, ...rest]`, `{a, b as c, d = 1, ...rest}`, one inside another. A default replaces only a name that is not there. In a list pattern, `_` more than once skips places. `for [k, v] in m` goes through the keys of a map with their values.
- `x ??= v` works `v` out and gives it to `x` only when `x` is nil.
- `use "./file"` and `use js "pkg"` as an expression give a promise with the names of the file, which is loaded when the expression runs.
- `match x { pattern => result }` takes the first arm whose pattern fits: a literal (a whole number also fits the same bigint), a type (`int`, `Point(x, y)`), a list or map shape, `_`, or `a | b`, with an optional `if` guard. With no arm that fits, the result is `nil`.
- `try { } catch e { } finally { }` and `throw value`. `defer expr` runs `expr` when the function (or the program) ends, the last `defer` first.

## 6. Functions

`fn name(a, b = 1, ...rest) { }` or `fn name(a) = expr`. A call may name its arguments: `f(b: 2, a: 1)`. A parameter twice, or two functions with one name in the same block, is a compile error. Lambdas: `fn(x) => x * 2` and `x => x * 2`. A function sees the names around it where it was written (closures).

A typed parameter or result (`fn f(n: int) -> int`) is checked when the function is called or returns, unless `--release`. A function with a result type that reaches its end without `return`, or has an empty `return`, returns `nil`, which is checked too: `-> int` there is an error, `-> int?` is not.

`fn*` and `yield` make generators; `async fn` and `await` work with promises.

## 7. Classes and enums

```velo
class Point {
  x: float = 0.0
  y: float = 0.0
  fn length() = (self.x ** 2 + self.y ** 2) ** 0.5
}
```

`Point(1.0, 2.0)` gives the fields in order (or by name: `Point(y: 2.0)`), unless the class has an `init` method, which then gets the arguments. Each object gets its own copy of the field values, worked out when the object is made. A field with a type is checked when the object is made and each time it gets a new value (`p.x = "a"` on a `float` field is an error), unless `--release`. `class B extends A` inherits fields and methods; `super.name()` calls the parent's method. `get name() { }` and `set name(v) { }` make a field that runs code when it is read or written. A field or method named `constructor`, `prototype` or `__proto__` is a compile error.

`enum Color { Red, Green }` makes `Color.Red`, with `name`, `value`, `Color.values()` and `Color.from(v)`.

## 8. Modules

`use name` loads a standard module or a VelloScript library (`use math`, `use learn`). `use "./file.velo" as f` loads one of your files; only its names marked `pub` can be used from outside. `use js "pkg"`, `use py "module"` and `use cpp "./file.cpp"` load code from other languages (see [interop](interop.html)).

## 9. Errors

Compile errors stop the program before it starts and show the file, the line and the reason. Runtime errors stop it where they happen, unless a `try` catches them, and show the VelloScript line. Messages are in English, Portuguese or Spanish (`--lang`).

## 10. `--release`

`--release` turns off the checks of types written in the code (typed variables, parameters, fields and results) and trusts them instead. A program that is correct with the checks gives the same results with `--release`. A program that breaks a written type may give wrong results with `--release`.

## 11. Type problems found before running

Besides the checks while the program runs, the compiler looks for type problems: an expression whose value can never fit the type written for it, math or a comparison that cannot work on any value its operands can have, a call to a known function or class with an argument that never fits, more arguments than it takes or without an argument it needs, a call to a value that is not a function, and a method that a class (not `pub`, with every parent known) does not have. Item types of lists (`[int]`) are checked here, not while the program runs. Because the items of a list can change, the compiler knows them only where a list written in the code meets a written type (`let xs: [int] = ["a"]`) or where a list comes from something typed.

A name whose type the compiler cannot know has the type `any`, which never causes a problem. `velo check` reports the problems as errors. `velo run` and `velo build` report them as warnings, or as errors with `--strict`. Which problems are found may grow in minor versions; a problem is reported only when the line would surely fail or break a written type when it runs.

## 12. Versions and stability

VelloScript uses three numbers, `major.minor.patch`:

- **patch** (1.5.0 to 1.5.1): fixes. A program that follows this page keeps giving the same results. The only programs that may change are ones that depend on a bug.
- **minor** (1.4 to 1.5): new features, and changes to cases that this page did not promise or that we decided to turn into errors (like `"5" - 2` in 1.5.0). Each one is listed at the top of the [changelog](https://github.com/iagolirapasssos/velo-lang/blob/main/CHANGELOG.md) under "A change that can stop old programs".
- **major** (1.x to 2.0): a change to a rule on this page.

Before a release, all the tests of the project run, including a comparison of thousands of random expressions with JavaScript, and the test suites of programs written in VelloScript (Cordel and VeloGPT) must pass with the new compiler. To stay on one version, install it by number: `npm install -g velo-lang@1.5.1`, or `VELO_VERSION=v1.5.1` with the install script.
