# Cheat sheet

```velo
# variables
let fixed = 1
var changing = 2

# strings
let s = "Hi {fixed + 1} {3.14159:.2f}"

# collections
let xs = [1, 2, 3]
let m = {a: 1, "b c": 2}
let doubled = [x * 2 for x in xs if x > 1]

# control flow
if x > 0 { } else if x < 0 { } else { }
for i in 0..10 { }
for k, v in m { }
while ok { }
loop { break }

# functions
fn add(a, b = 0) = a + b
let inc = x => x + 1
add(b: 2, a: 1)
5 |> inc

# classes
class P { x = 0; y = 0 }
class Q extends P { fn init(x) { self.x = x } }

# enums and match
enum E { A, B }
match v { 0 => "zero", 1..10 => "small", str s => s, _ => "other" }

# errors
try { throw Error("x") } catch e { print(e.message) }

# async
async fn get() = await fetch_json("https://example.com/data.json")

# modules
use math
use "./mine" as mine
use js "lodash" as _
use py "math" as pm
extern cpp { cout << 42; }
```
