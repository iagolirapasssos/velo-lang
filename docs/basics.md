# Basics

## Comments

```velo
# A comment runs to the end of the line
#[ A block comment
   can span many lines ]#
```

## Variables

Use `let` for values that never change and `var` for values that change.

```velo
let name = "Ana"       # constant
var score = 0          # variable
score += 10
```

Changing a `let` is a compile error, so mistakes are caught before the program runs:

```
error: Cannot change 'name' because it was declared with 'let'. Use 'var' for values that change.
```

Type annotations are optional. When present, the compiler checks literals and the program checks values at run time:

```velo
let age: int = 30
var price: float = 9.99
let tags: [str] = ["new", "sale"]
let maybe: int? = nil
```

## Types

| Type | Examples |
|---|---|
| `int` | `42`, `-7`, `1_000_000`, `0xff`, `0b1010` |
| `float` | `3.14`, `2.5e-3` |
| `str` | `"hello"`, `'single'`, `"""multi line"""`, `r"raw\n"` |
| `bool` | `true`, `false` |
| `nil` | `nil` (no value) |
| `list` | `[1, 2, 3]` |
| `map` | `{name: "Ana", age: 30}` |
| `set` | `set([1, 2, 3])` |
| `fn` | `fn(x) => x * 2` |

Use `type(x)` to get the type name and `x is int` to test it.

## Strings

Put any expression inside `{}` to insert it into a string. Add a format after `:`.

```velo
let item = "coffee"
let price = 4.5
print("One {item} costs ${price:.2f}")      # One coffee costs $4.50
print("[{42:>6}] [{7:03d}] [{0.25:%}]")     # [    42] [007] [25%]
print("Use \{ and \} for literal braces")
```

Formats: `.2f` decimals, `d` integer, `x`/`X` hex, `b` binary, `o` octal, `e` scientific, `%` percent, `>10` / `<10` / `^10` alignment, `010` zero padding.

The code inside `{...}` can have texts of its own, with their own `{...}`: `"<ul>{names.map(n => "<li>{n}</li>").join("")}</ul>"`.

Useful string methods: `upper()`, `lower()`, `strip()`, `title()`, `capitalize()`, `split(",")`, `words()`, `lines()`, `chars()`, `contains(x)`, `starts_with(x)`, `ends_with(x)`, `replace_all(a, b)`, `find(x)`, `count(x)`, `reverse()`, `is_digit()`, `center(n)`.

Strings can be indexed and sliced: `s[0]`, `s[-1]`, `s[1:4]`, `s[::-1]`.

## Numbers and operators

| Operator | Meaning | Example |
|---|---|---|
| `+ - *` | add, subtract, multiply | `2 + 3 * 4` is `14` |
| `/` | division (always exact) | `7 / 2` is `3.5` |
| `//` | whole division | `7 // 2` is `3` |
| `%` | remainder (always positive for positive divisor) | `-7 % 3` is `2` |
| `**` | power | `2 ** 10` is `1024` |
| `== !=` | equal, not equal (compares lists and maps by content) | `[1, 2] == [1, 2]` |
| `< > <= >=` | comparison | |
| `and or not` | logic (also `&&`, `\|\|`, `!`) | |
| `??` | default when nil | `name ?? "anonymous"` |
| `?.` | safe access | `user?.address?.city` |
| `in`, `not in` | membership | `"a" in "cat"` |
| `is` | type test | `x is str`, `f is fn`, `m is map` |
| `\|>` | pipe a value into a function | `x \|> double \|> print` |
| `..` `..=` | ranges | `1..5` (1 to 4), `1..=5` (1 to 5) |
| `& \| ^ ~ << >> >>>` | bit operations (`>>>` fills with zeros) | `-1 >>> 28` is `15` |
| `= += -= *= /= //= %= **=` | give a value, or change the one that is there | `n += 1` |
| `&= \|= ^= <<= >>= >>>=` | the same with bit operations | `flags \|= 4` |
| `??=` | give a value only when there is none (nil) | `cache[k] ??= work(k)` |
| `a ? b : c` | ternary | |

`==` looks inside lists and maps. `same(a, b)` says whether they are the very same one: `[1] == [1]` is true and `same([1], [1])` is false.

`+` joins strings and lists, `*` repeats them: `"ab" * 3`, `[0] * 5`.

Math needs numbers. Text and `nil` are not numbers, so `"5" - 2` and `nil + 1` stop the program with a clear message instead of guessing an answer. Turn text into a number with `int("5")` or `float("2.5")`, and give a missing value a default with `x ?? 0`. (Before VelloScript 1.5, `"5" - 2` gave 3 and `nil + 1` gave 1.)

The same holds for comparisons: numbers compare with numbers and text with text, so `nil < 1`, `"5" < 6` and `sorted([3, "10", 2])` are errors too. `/` always gives the exact quotient, also for bigints (`bigint(7) / 2` is `3.5`); `//` gives the whole part.

Numbers have a few methods: `5.abs()`, `3.7.round()`, `4.is_even()`, `3.times(f)`, `n.to_str()`.

### Order of evaluation

VelloScript works an expression out from left to right, like JavaScript and Python: in `x + f()`, `x` is read before `f()` runs. In an assignment, the place on the left comes first: in `f()[1] = g()`, `f()` runs before `g()`, as in JavaScript (Python runs `g()` first).

### Very big whole numbers

Ordinary numbers are exact up to 9007199254740991 (2^53 - 1). Past that they lose digits. A value that a function or a variable declares as `int` is checked: when it passes the limit, the program stops with a clear message instead of going on with a wrong number. For exact numbers of any size, use `bigint`:

```velo
let big = bigint(2) ** bigint(100)
print(big + bigint(1))                       # 1267650600228229401496703205377
print(bigint("123456789012345678901234567890") * bigint(3))
```

### True and false

In `if`, `while`, `not`, `and` and `or`, these values count as false: `false`, `nil`, `0`, empty text `""`, and empty lists, maps and sets. Everything else counts as true. `bool(x)` gives the same answer.

`a or b` gives `a` when it counts as true and `b` otherwise, so it is handy for defaults; `a and b` gives `a` when it counts as false and `b` otherwise:

```velo
let items = []
print(items or ["nothing yet"])   # ["nothing yet"]
print("" or "anonymous")          # anonymous
```

## Printing and input

```velo
print("a", "b", sep: "-")   # a-b
print("no newline", end: "")
let answer = input("Your answer: ")
let n = int(input("A number: "))
```

## Converting values

`int("42")`, `float("2.5")`, `str(10)`, `bool([])` (false), `list("abc")`, `set([1, 1, 2])`, `round(3.14159, 2)`.
