# Control flow

## if / else

```velo
let temp = 31
if temp > 30 {
  print("hot")
} else if temp > 20 {
  print("nice")
} else {
  print("cold")
}
```

`if` is also an expression:

```velo
let temp = 28
let label = if temp > 25 { "summer" } else { "winter" }
let short = temp > 25 ? "hot" : "cold"
print(label, short)
```

## while and loop

```velo
var n = 3
while n > 0 {
  print(n)
  n -= 1
}

var tries = 0
loop {              # runs until break
  tries += 1
  if tries == 5 { break }
}
```

## for

```velo
for i in 0..5 { print(i) }            # 0 1 2 3 4
for i in 1..=5 { print(i) }           # 1 2 3 4 5
for i in 10..0 step -2 { print(i) }   # 10 8 6 4 2
for fruit in ["apple", "pear"] { print(fruit) }
for ch in "hey" { print(ch) }
for i, fruit in ["apple", "pear"] { print(i, fruit) }   # index and value
for n, word in zip([1, 2], ["one", "two"]) { print(n, word) }   # zip, enumerate and items give pairs: one name for each value
let pairs = zip([1, 2], ["one", "two"])
for n, word in pairs { print(n, word) }   # also when the pairs were kept in a variable
for key, value in sorted(items({b: 2, a: 1})) { print(key, value) }   # and after sorted, filter, reversed, slices
for key, value in {a: 1, b: 2} { print(key, value) }   # map entries
```

`break` leaves the loop and `continue` skips to the next round. Using them outside a loop is a compile error.

## match

`match` compares a value against patterns. See [Pattern matching](pattern-matching.html).

```velo
let day = "sat"
match day {
  "sat" | "sun" => print("weekend")
  _ => print("work day")
}
```

## defer

`defer` runs a statement when the current function or block ends, even if an error happens. It is useful for cleanup.

```velo
fn save() {
  print("open file")
  defer print("close file")
  print("write data")
}
```
