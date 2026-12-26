# Errors

## Compile errors

The compiler checks the whole program before running it and shows the file, the line, and a pointer:

```
error: 'totl' is not defined (did you mean 'total'?)
  --> shop.velo:3:7
   2 | let total = 10
   3 | print(totl)
     |       ^
```

Some other compile errors:

- **A type that does not exist:** `let x: Nada = 1` or `fn f(x: t.Nada)` (the file of `t` has no pub `Nada`).
- **`extern py` or `extern cpp` in a plain `fn`:** they wait for another program, so they need an `async fn` or the top level.
- **An expression too long or too deep:** more than 1 200 levels, like a sum of thousands of terms on one line. Split it: `var total = 0`, then `total += ...` on several lines.

## Type problems

Before a program runs, VelloScript also looks for type problems: places where a value can never fit, whatever the program does. It only reports what is sure to go wrong when that line runs, so a working program gets no warnings. It finds:

- a value that does not fit a written type: `var name: str = "Ana"` and later `name = 3`, or `let xs: [int] = ["a"]`
- a function or class called with the wrong kind of argument, too many arguments, or without one it needs
- a result that does not fit the function's return type
- math that cannot work: `"5" - 2`, `nil + 1`, `-{a: 1}`, `nil < 3`
- a call to something that is not a function, like a number
- a method that the class does not have (`p.lenght()` on a `Point`)

```
warning: Argument 'w' of area should be int, but this is str
  --> shop.velo:5:6
   4 | fn area(w: int, h: int) -> int = w * h
   5 | area("2", 3)
     |      ^
```

Where VelloScript cannot know a type (an untyped parameter, a value from JavaScript or Python, a `pub` class that other files can extend), it says nothing. Types you write make the checker see more.

- `velo check app.velo` lists every problem and exits with 1, so it fits in CI.
- `velo run` and `velo build` show the problems as warnings and still run, so programs that worked keep working.
- `velo run --strict app.velo` stops before running when there is a problem.

## Throwing and catching

```velo
fn parse_age(text) {
  let n = int(text)
  if n < 0 { throw Error("Age cannot be negative") }
  return n
}

try {
  parse_age("-5")
} catch e {
  print("Problem:", e.message)
} finally {
  print("always runs")
}
```

You can throw any value: `throw "simple message"` or `throw Error("message", {code: 42})` (the second argument is available as `e.data`).

`Error` is also a type and a class to extend. The message comes first, then the fields of the class:

```velo
class NotFound extends Error { path: str = "" }

try { throw NotFound("no such file", "a.txt") } catch e {
  if e is NotFound { print(e.path, e.message) }   # a.txt no such file
  print(e is Error, e)                            # true NotFound: no such file
}
```

## Runtime errors

Errors that happen while running show the VelloScript line:

```
Runtime error: IndexError: Index 5 is out of range (size 2)
  --> list.velo:3
   3 |   return xs[a + b]
```

### Common runtime errors

| Error | When it happens | What to do |
|---|---|---|
| `Index 5 is out of range (size 2)` | reading or changing a list item that does not exist | check the length with `len(xs)` |
| `Cannot do text "5" - int.` | math with text (`"5" - 2`, `"5" / 2`) | turn the text into a number first: `int("5") - 2` |
| `Cannot do nil + int.` | math with a value that is missing (`nil + 1`) | find where it should get its value, or use `x ?? 0` |
| `'s' should be an exact int, but ... is past 9007199254740991` | an `int` variable, parameter or result grew past 2^53 | use `bigint()` for exact big numbers, or `float` |
| `'x' should be float but got str "a"` | a typed field, variable or parameter received another type | pass the right type, or change the type you wrote |

| `Cannot compare text "5" < int.` | comparing text with a number, or anything with `nil` (`nil < 1`, `sorted([3, "10"])`) | compare numbers with numbers and text with text |
| `sqrt() needs a number, not nil.` | `sqrt`, `abs`, `round`, `floor`, `ceil` and `sign` got text or `nil` | pass a number |

`+` with text still joins: `"score: " + 10` is `score: 10`, and `"ab" * 3` repeats the text.

## assert and panic

```velo
let items = [3, 1, 2]
assert(len(items) > 0, "items must not be empty")

fn check_age(age) {
  if age < 0 { panic("age can never be negative") }   # stops the program
  return age
}
print(check_age(30))
```
