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

## Runtime errors

Errors that happen while running show the Velo line:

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
