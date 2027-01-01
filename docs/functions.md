# Functions

```velo
fn add(a, b) {
  return a + b
}

fn square(x) = x * x          # one-line function

fn greet(name: str, greeting: str = "Hello") -> str {
  return "{greeting}, {name}!"
}

print(greet("Ana"))
print(greet("Bo", greeting: "Hi"))    # named argument
```

## Default and named arguments

Parameters can have default values. When calling, you can name any argument: `area(width: 3, height: 4)`.

A parameter can take apart the list or the map it gets, with the same patterns as `let` (see [Destructuring](collections.html)):

```velo
fn move({x = 0, y = 0} = {}, by: int = 1) = [x + by, y + by]
print(move({x: 5}), move())
print([["a", 1], ["b", 2]].map(([letter, n]) => letter * n))
```

## Any number of arguments

```velo
fn total(...nums) = sum(nums)   # ...nums is always the last parameter
total(1, 2, 3)
total(...[4, 5])     # spread a list into arguments
```

## Lambdas (anonymous functions)

```velo
let double = x => x * 2
let add = (a, b) => a + b
let shout = fn(text) { return text.upper() + "!" }
[1, 2, 3].map(fn(x) => x * 10)
```

## Closures

Functions remember the variables around them:

```velo
fn counter() {
  var n = 0
  return fn() {
    n += 1
    return n
  }
}
let next = counter()
next()   # 1
next()   # 2
```

## Pipes

`x |> f` is `f(x)`, and `x |> f(a)` is `f(x, a)`:

```velo
use text
" VelloScript " |> text.strip |> text.upper |> print
```

## Generators

A function marked with `*` produces values one at a time with `yield`:

```velo
fn* countdown(n) {
  while n > 0 {
    yield n
    n -= 1
  }
}
for x in countdown(3) { print(x) }
```

## Decorators

A decorator wraps a function:

```velo
fn logged(f) = fn(...args) {
  print("calling with {args}")
  return f(...args)
}

@logged
fn add(a, b) = a + b
```

A decorator of the language, `@native`, compiles a function on numbers to WebAssembly: see [Native functions](native.html).

## Type checks

When a parameter has a type, VelloScript checks it when the function is called and shows a clear error:

```
Runtime error: TypeError: 'x' should be int but got str "a"
```

A type can be a basic type (`int`, `str`, `[float]`...), a class, an enum, `Error`, a JavaScript class such as `Date`, a name made with `type`, or a class or enum of a module imported with an alias:

```velo
enum Color { Red, Green }
type Id = int | str
fn paint(c: Color, id: Id) = "{id}: {c.name}"
print(paint(Color.Green, 7))   # 7: Green
```

With `use "./shapes" as s`, write `fn area(b: s.Box)`. A `pub type` can be used from other files too: `use "./shapes" { Size }` or `s.Size`. `velo check`, `velo run` and `velo build` read those files, so `area(5)`, `area(s.Color.Red)` and a wrong call to one of their functions are type problems before the program runs.

Use `velo build --release` to remove these checks in production builds.
