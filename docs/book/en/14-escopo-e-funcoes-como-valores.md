# Scope and functions as values

Where does a variable exist? And what happens when a function becomes a value itself? Both questions seem technical, but they open the door to a much more powerful way of programming.

## Scope: where a name is valid

A variable created inside a block only exists in there:

```velo fail
fn calculate() {
  let secret = 42
  return secret
}
print(calculate())
print(secret)
```

```out
error: 'secret' is not defined
  --> main.velo:6:7
   5 | print(calculate())
   6 | print(secret)
     |       ^
```

From outside you cannot see in, but from inside you can see what is around:

```velo
let RATE = 0.05

fn with_rate(amount) = amount * (1 + RATE)

print(with_rate(200))
```

```out
210
```

Think of mirrored windows: whoever is in the room sees the street, and whoever is in the street does not see the room. This is good. Two pieces of code can use the same name `i` or `total` without fighting, because each one lives in its own corner.

If you create inside the function a name that already exists outside, the inner one **hides** the outer one:

```velo
let color = "blue"
fn show() {
  let color = "green"
  print("inside:", color)
}
show()
print("outside:", color)
```

```out
inside: green
outside: blue
```

## The danger of changing what is outside

A function **can** change a `var` from outside:

```velo
var total = 0
fn add(amount) { total += amount }
add(10)
add(5)
print(total)
```

```out
15
```

It works, but use it with caution. If ten functions change `total`, and one day it turns up wrong, which one was it? Functions that depend only on their parameters and only return a result are called **pure functions**. They are the easiest to understand and to test: with the same input, they always give the same output.

## A function is a value

In VelloScript, a function can be stored in a variable and handed to another function:

```velo
fn double(n) = n * 2
fn square(n) = n * n

let operation = square         # no parentheses: the function itself
print(operation(5))

fn apply_twice(f, value) = f(f(value))
print(apply_twice(double, 3))
print(apply_twice(square, 3))
```

```out
25
12
81
```

`square` is the recipe. `square(5)` is the finished cake. The difference is the parentheses.

## Functions without a name

For small functions, used only once, there is the form `parameter => result`:

```velo
fn apply_twice(f, value) = f(f(value))

print(apply_twice(n => n + 10, 1))
print(apply_twice(t => t + "!", "Hi"))

let average = (a, b) => (a + b) / 2
print(average(7, 10))
```

```out
21
Hi!!
8.5
```

Read `n => n + 10` as "n becomes n plus 10".

What is it for? For telling a ready-made function **how** to do something. `sorted` puts a list in order. But in order of what? You say:

```velo
let words = ["pear", "fig", "pineapple", "grape"]
print(sorted(words))
print(sorted(words, key: w => w.len()))
print(sorted(words, key: w => w.len(), reverse: true))
print(max(words, key: w => w.len()))
```

```out
["fig", "grape", "pear", "pineapple"]
["fig", "pear", "grape", "pineapple"]
["pineapple", "grape", "pear", "fig"]
pineapple
```

## Closures: functions that remember

A function created inside another keeps seeing the variables of the place where it was born, even after the outer one has finished:

```velo
fn create_counter() {
  var n = 0
  return fn() {
    n += 1
    return n
  }
}

let door_a = create_counter()
let door_b = create_counter()
print(door_a(), door_a(), door_a())
print(door_b())
```

```out
1 2 3
1
```

Each counter carries its own `n`, like a backpack that nobody else can open. This combination of a function plus its backpack is called a **closure**.

With closures, functions make functions:

```velo
fn multiplier(times) = n => n * times

let double = multiplier(2)
let triple = multiplier(3)
print(double(10), triple(10))
```

```out
20 30
```

## Chaining functions

When the result of one function feeds the next, the reading goes backwards: `c(b(a(x)))`. The operator `|>` puts it in the natural order:

```velo
use text

fn no_double_spaces(s) = s.words().join(" ")
fn with_full_stop(s) = s.ends_with(".") ? s : s + "."

let sentence = "   i   like to    PROGRAM  "
let tidy = sentence |> text.lower |> no_double_spaces |> text.capitalize |> with_full_stop
print(tidy)
```

```out
I like to program.
```

Read `|>` as "and then goes through". The value passes through the functions like a part on an assembly line.

## A menu of operations

Functions as values can replace a long ladder of `if`. Here a map connects each symbol to its function:

```velo
let operations = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "x": (a, b) => a * b,
  "/": (a, b) => b == 0 ? nil : a / b,
}

fn calculate(a, symbol, b) {
  let f = operations[symbol]
  if f == nil { return "I do not know {symbol}" }
  return f(a, b) ?? "you cannot divide by zero"
}

print(calculate(6, "x", 7))
print(calculate(6, "/", 0))
print(calculate(6, "?", 7))
```

```out
42
you cannot divide by zero
I do not know ?
```

To add an operation, one line in the map is enough, without touching `calculate`. Maps are the subject of chapter 17.

## Exercises

**1.** Write `repeat(times, f)`, which calls `f(i)` with `i` from 0 to `times - 1`.

<details><summary>See the answer</summary>

```velo
fn repeat(times, f) {
  for i in 0..times { f(i) }
}
repeat(3, i => print("Turn", i))
```

```out
Turn 0
Turn 1
Turn 2
```

</details>

**2.** Write `safe(password, secret)`, which returns a function. That function receives an attempt and returns the secret only if the password is right. After three mistakes, it stops answering.

<details><summary>See the answer</summary>

```velo
fn safe(password, secret) {
  var mistakes = 0
  return fn(attempt) {
    if mistakes >= 3 { return "safe locked" }
    if attempt == password { return secret }
    mistakes += 1
    return "wrong password ({mistakes} of 3)"
  }
}
let open = safe("1234", "the treasure map")
print(open("0000"))
print(open("1234"))
print(open("1111"))
print(open("2222"))
print(open("1234"))
```

```out
wrong password (1 of 3)
the treasure map
wrong password (2 of 3)
wrong password (3 of 3)
safe locked
```

From outside, there is no way to read `secret` or to reset `mistakes`. The closure protects both.

</details>

**3.** Write `compose(f, g)`, which returns a function that applies `f` and then `g`.

<details><summary>See the answer</summary>

```velo
fn compose(f, g) = x => g(f(x))
let shout = compose(s => s.upper(), s => s + "!!!")
print(shout("goal"))
```

```out
GOAL!!!
```

</details>

## Summary

- A name is valid in the block where it was born and in the blocks inside it.
- Pure functions depend only on their parameters and are the most trustworthy.
- Functions are values: they can be stored, passed and returned.
- A closure remembers the variables of the place where it was born.
