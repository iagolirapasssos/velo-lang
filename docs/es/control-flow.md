<!-- translated from docs/control-flow.md, sha256 5c87d5dc92f4f1ed -->

# Control de flujo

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

`if` también es una expresión:

```velo
let temp = 28
let label = if temp > 25 { "summer" } else { "winter" }
let short = temp > 25 ? "hot" : "cold"
print(label, short)
```

## while y loop

```velo
var n = 3
while n > 0 {
  print(n)
  n -= 1
}

var tries = 0
loop {              # se ejecuta hasta break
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
for i, fruit in ["apple", "pear"] { print(i, fruit) }   # índice y valor
for n, word in zip([1, 2], ["one", "two"]) { print(n, word) }   # zip, enumerate e items dan pares: un nombre para cada valor
let pairs = zip([1, 2], ["one", "two"])
for n, word in pairs { print(n, word) }   # también cuando los pares se guardaron en una variable
for key, value in sorted(items({b: 2, a: 1})) { print(key, value) }   # y después de sorted, filter, reversed y trozos
for key, value in {a: 1, b: 2} { print(key, value) }   # entradas del mapa
```

`break` sale del bucle y `continue` pasa a la siguiente vuelta. Usar uno de ellos fuera de un bucle es un error de compilación.

## match

`match` compara un valor con patrones. Mira [Coincidencia de patrones](pattern-matching.html).

```velo
let day = "sat"
match day {
  "sat" | "sun" => print("weekend")
  _ => print("work day")
}
```

## defer

`defer` ejecuta una instrucción cuando termina la función o el bloque actual, aunque ocurra un error. Es útil para dejar todo en orden al final.

```velo
fn save() {
  print("open file")
  defer print("close file")
  print("write data")
}
```
