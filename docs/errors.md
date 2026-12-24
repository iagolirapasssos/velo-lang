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
