<!-- translated from docs/cheatsheet.md, sha256 0fbbe229d83d3451 -->

# Resumen del lenguaje

```velo
# variables
let fixed = 1
var changing = 2
changing += 1

# números
let big = bigint(2) ** bigint(100)   # números enteros exactos de cualquier tamaño
print(int("5") - 2, 7 // 2, -7 % 3, 5.abs())   # "5" - 2 es un error: un texto no es un número

# textos
let s = "Hi {fixed + 1} {3.14159:.2f}"
print(s)

# colecciones
let xs = [1, 2, 3]
let m = {a: 1, "b c": 2}
let {a as first_key, ...others} = m
let doubled = [x * 2 for x in xs if x > 1]
print(doubled, m["b c"])

# control de flujo
let x = 5
if x > 0 { print("positive") } else if x < 0 { print("negative") } else { print("zero") }
for i in 0..3 { print(i) }
for k, v in m { print(k, v) }
var count = 0
while count < 3 { count += 1 }
loop { break }

# funciones
fn add(a, b = 0) = a + b
print(add is fn)
let inc = n => n + 1
print(add(b: 2, a: 1), 5 |> inc)

# clases
class P { x = 0; y = 0 }
class Q extends P { fn init(x) { self.x = x } }
print(Q(7).x)
class Square { side = 1; get area() = self.side ** 2 }
print(Square(3).area)

# enums y match
enum E { A, B }
let v = 4
print(match v { 0 => "zero", 1..10 => "small", str s => s, _ => "other" })
print(E.A)

# errores
try { throw Error("x") } catch e { print(e.message) }

# asíncrono
async fn twice(n) {
  await sleep(0.1)
  return n * 2
}
print(await twice(21))

# C++ dentro de VelloScript (en la terminal, necesita g++ o clang++)
# extern cpp { cout << 42; }
```

Módulos (cada línea necesita lo que nombra: un archivo junto al tuyo, un paquete npm, Python):

```text
use math                  # módulos de la propia VelloScript
use "./mine" as mine      # tu archivo mine.velo
use js "lodash" as _      # un paquete npm (npm install lodash)
use py "math" as pm       # un módulo de Python
```
