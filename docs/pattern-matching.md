# Pattern matching

`match` checks a value against patterns from top to bottom and runs the first one that fits. It can be used as a statement or as an expression.

```velo
let n = 5
let size = match n {
  0 => "none"
  1 | 2 | 3 => "few"
  4..=9 => "several"
  _ => "many"
}
print(size)
```

## Patterns

| Pattern | Matches |
|---|---|
| `42`, `"text"`, `true`, `nil` | that exact value |
| `1 \| 2 \| 3` | any of them |
| `1..10`, `1..=10` | a number in the range |
| `_` | anything |
| `name` | anything, and gives it a name |
| `int`, `str`, `float`, `list`, `map`, `bool`, `fn` | a value of that type |
| `int n`, `str s` | a value of that type, with a name |
| `Point`, `Point p` | an object of a class |
| `[a, b]` | a list with exactly two items |
| `[first, ...rest]` | a list with at least one item |
| `{name: n}` | a map with the key `name` |
| `Color.Red` | an enum member |

## Guards

Add `if` after a pattern for an extra condition:

```velo
let age = 15
match age {
  n if n < 0 => print("invalid")
  n if n < 18 => print("minor")
  _ => print("adult")
}
```

## Blocks

Use braces when an arm needs several lines. In an expression, the last line is the value:

```velo
use log
let result = {ok: true, value: 42}
let message = match result {
  {ok: true, value: v} => "got {v}"
  {error: e} => {
    log.error(e)
    "failed"
  }
  _ => "unknown"
}
print(message)
```
