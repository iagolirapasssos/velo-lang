<!-- translated from docs/cheatsheet.md, sha256 0fbbe229d83d3451 -->

# Resumo da linguagem

```velo
# variáveis
let fixed = 1
var changing = 2
changing += 1

# números
let big = bigint(2) ** bigint(100)   # números inteiros exatos de qualquer tamanho
print(int("5") - 2, 7 // 2, -7 % 3, 5.abs())   # "5" - 2 é erro: texto não é número

# textos
let s = "Hi {fixed + 1} {3.14159:.2f}"
print(s)

# coleções
let xs = [1, 2, 3]
let m = {a: 1, "b c": 2}
let {a as first_key, ...others} = m
let doubled = [x * 2 for x in xs if x > 1]
print(doubled, m["b c"])

# controle de fluxo
let x = 5
if x > 0 { print("positive") } else if x < 0 { print("negative") } else { print("zero") }
for i in 0..3 { print(i) }
for k, v in m { print(k, v) }
var count = 0
while count < 3 { count += 1 }
loop { break }

# funções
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

# enums e match
enum E { A, B }
let v = 4
print(match v { 0 => "zero", 1..10 => "small", str s => s, _ => "other" })
print(E.A)

# erros
try { throw Error("x") } catch e { print(e.message) }

# assíncrono
async fn twice(n) {
  await sleep(0.1)
  return n * 2
}
print(await twice(21))

# C++ dentro da VelloScript (no terminal, precisa de g++ ou clang++)
# extern cpp { cout << 42; }
```

Módulos (cada linha precisa do que ela cita: um arquivo ao lado do seu, um pacote npm, Python):

```text
use math                  # módulos da própria VelloScript
use "./mine" as mine      # o seu arquivo mine.velo
use js "lodash" as _      # um pacote npm (npm install lodash)
use py "math" as pm       # um módulo Python
```
