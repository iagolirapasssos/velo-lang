# Functions that transform functions

You have already passed functions as arguments and returned functions. Now let us use that to bend the language to your taste: keeping answers, measuring time, repeating, chaining, all without touching the original code.

## A function that wraps another

```velo
fn with_notice(f) = fn(...args) {
  print("calling with", args)
  let r = f(...args)
  print("returned", r)
  return r
}

fn add(a, b) = a + b
let add_with_notice = with_notice(add)
add_with_notice(2, 3)
```

```out
calling with [2, 3]
returned 5
```

`...args` gathers all the arguments into a list, and then `f(...args)` spreads them out again. That way, the wrapper works for functions with any number of parameters.

## Decorators

Wrapping is so useful that it was given a notation of its own. The `@name` above the function says "pass this function through that one":

```velo
fn memoize(f) {
  var answers = {}
  return fn(...args) {
    let key = str(args)
    if key not in answers { answers[key] = f(...args) }
    return answers[key]
  }
}

@memoize
fn fib(n) = n < 2 ? n : fib(n - 1) + fib(n - 2)

print(fib(70))
```

```out
190392490709135
```

`fib` still has the naive form of chapter 32, and it became instant. The idea of memoizing was separated from the idea of Fibonacci, and works for any pure function.

A decorator with options is a function that **returns** a decorator:

```velo
fn retry(times) = fn(f) = fn(...args) {
  for i in 1..=times {
    try { return f(...args) } catch e {
      print("try {i} failed: {e.message}")
      if i == times { throw e }
    }
  }
}

var n = 0
@retry(3)
fn stubborn() {
  n += 1
  if n < 3 { throw Error("not yet") }
  return "I made it"
}
print(stubborn())
```

```out
try 1 failed: not yet
try 2 failed: not yet
I made it
```

Use them in moderation. A decorator hides behavior, and whoever reads the function may be surprised.

## Chaining with |>

Read this from the inside out: `capitals(no_spaces(read()))`. The first thing that happens is the last one written. The operator `|>` puts things in the order in which they happen:

```velo
use text
fn no_accents(s) = text.remove_accents(s)
fn only_letters(s) = [c for c in s if c in "a"..="z" or c == " "].join("")
fn dashes(s) = s.words().join("-")

let address = "Crème Brûlée: the Recipe!" |> (s => s.lower()) |> no_accents |> only_letters |> dashes
print(address)
```

```out
creme-brulee-the-recipe
```

### Composing

You can also join functions **before** you have the data:

```velo
fn compose(...fs) = x => fs.reduce(fn(v, f) => f(v), x)

let prepare = compose(s => s.strip(), s => s.lower(), s => s.replace_all(" ", "_"))
print(["  Hello World ", "GOOD MORNING"].map(prepare))
```

```out
["hello_world", "good_morning"]
```

## Partial application

Fix some arguments now and give the others later:

```velo
fn with_rate(rate) = amount => (amount * (1 + rate)).round(2)
let with_tax = with_rate(0.18)
let with_tip = with_rate(0.10)
print([100, 59.9].map(with_tax), with_tip(80))
```

```out
[118, 70.68] 88
```

## Generators talking in a line

In chapter 25 we saw chained generators. They shine with large data, because each item goes through the whole line before the next one is read:

```velo
fn* read() { for l in ["10;ok", "xx;ok", "25;ok", "7;error", "40;ok"] { print("  reading", l); yield l } }
fn* separate(it) { for l in it { yield l.split(";") } }
fn* valid(it) { for [v, s] in it { if s == "ok" and v.is_digit() { yield int(v) } } }

for v in read() |> separate |> valid {
  print("using", v)
  if v > 20 { break }
}
```

```out
  reading 10;ok
using 10
  reading xx;ok
  reading 25;ok
using 25
```

The value 40 was never read. With lists, everything would have been read and separated before starting.

## A small validation language

Functions that return functions let you create a vocabulary of your own. Notice how the last part reads almost like a form:

```velo
fn required(v) = (v ?? "") == "" ? "is required" : nil
fn at_least(n) = v => len(str(v)) < n ? "needs at least {n} characters" : nil
fn between(a, b) = v => v is int and v >= a and v <= b ? nil : "has to be between {a} and {b}"

fn checker(rules) = fn(data) {
  var errors = {}
  for field, tests in rules {
    for t in tests {
      let problem = t(data[field])
      if problem != nil { errors[field] = problem; break }
    }
  }
  return errors
}

let check_form = checker({
  name: [required, at_least(3)],
  age: [required, between(0, 130)],
})
print(check_form({name: "Jo", age: 200}))
print(check_form({name: "Joana", age: 34}))
```

```out
{name: "needs at least 3 characters", age: "has to be between 0 and 130"}
{}
```

## Exercises

**1.** Write the decorator `count`, which keeps in a map how many times each function was called.

<details><summary>See the answer</summary>

```velo
var calls = {}
fn count(name) = fn(f) = fn(...args) {
  calls[name] = (calls[name] ?? 0) + 1
  return f(...args)
}
@count("double")
fn double(x) = x * 2
@count("hello")
fn hello() = "hello"
double(1); double(2); hello()
print(calls)
```

```out
{double: 2, hello: 1}
```

</details>

**2.** Write `once(f)`, which runs `f` only on the first call and after that always returns the same answer.

<details><summary>See the answer</summary>

```velo
fn once(f) {
  var done = false
  var answer = nil
  return fn(...args) {
    if not done { done = true; answer = f(...args) }
    return answer
  }
}
let prepare = once(fn() { print("preparing..."); return 42 })
print(prepare(), prepare())
```

```out
preparing...
42 42
```

</details>

**3.** Write a generator `windows(xs, n)`, which delivers each group of `n` neighboring items, and use it for the 3-day moving average.

<details><summary>See the answer</summary>

```velo
fn* windows(xs, n) { for i in 0..=len(xs) - n { yield xs[i:i + n] } }
let rain = [0, 12, 30, 6, 0, 0, 18]
print([w.avg().round(1) for w in windows(rain, 3)])
```

```out
[14, 16, 12, 2, 6]
```

</details>

## Summary

- A wrapper receives a function and returns another. `@` is a short notation for that.
- `|>` puts the steps in the order in which they happen.
- Chained generators process one item at a time.
- Functions that return functions create vocabularies.
