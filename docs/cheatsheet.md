# Cheat sheet

```velo
# variables
let fixed = 1
var changing = 2
changing += 1

# numbers
let big = bigint(2) ** bigint(100)   # exact whole numbers of any size
print(int("5") - 2, 7 // 2, -7 % 3, 5.abs())   # "5" - 2 is an error: text is not a number

# strings
let s = "Hi {fixed + 1} {3.14159:.2f}"
print(s)

# collections
let xs = [1, 2, 3]
let m = {a: 1, "b c": 2}
let {a as first_key, ...others} = m
let doubled = [x * 2 for x in xs if x > 1]
print(doubled, m["b c"])

# control flow
let x = 5
if x > 0 { print("positive") } else if x < 0 { print("negative") } else { print("zero") }
for i in 0..3 { print(i) }
for k, v in m { print(k, v) }
var count = 0
while count < 3 { count += 1 }
loop { break }

# functions
fn add(a, b = 0) = a + b
print(add is fn)
let inc = n => n + 1
print(add(b: 2, a: 1), 5 |> inc)

# classes
class P { x = 0; y = 0 }
class Q extends P { fn init(x) { self.x = x } }
print(Q(7).x)
class Square { side = 1; get area() = self.side ** 2 }
print(Square(3).area)

# enums and match
enum E { A, B }
let v = 4
print(match v { 0 => "zero", 1..10 => "small", str s => s, _ => "other" })
print(E.A)

# errors
try { throw Error("x") } catch e { print(e.message) }

# async
async fn twice(n) {
  await sleep(0.1)
  return n * 2
}
print(await twice(21))

# C++ inside VelloScript (in the terminal, needs g++ or clang++)
# extern cpp { cout << 42; }
```

Modules (each line needs what it names: a file next to yours, an npm package, Python):

```text
use math                  # VelloScript's own modules
use "./mine" as mine      # your file mine.velo
use js "lodash" as _      # an npm package (npm install lodash)
use py "math" as pm       # a Python module
```
