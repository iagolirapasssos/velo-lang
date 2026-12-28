<!-- translated from docs/control-flow.md, sha256 5c87d5dc92f4f1ed -->

# Controle de fluxo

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

`if` também é uma expressão:

```velo
let temp = 28
let label = if temp > 25 { "summer" } else { "winter" }
let short = temp > 25 ? "hot" : "cold"
print(label, short)
```

## while e loop

```velo
var n = 3
while n > 0 {
  print(n)
  n -= 1
}

var tries = 0
loop {              # roda até break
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
for i, fruit in ["apple", "pear"] { print(i, fruit) }   # índice e valor
for n, word in zip([1, 2], ["one", "two"]) { print(n, word) }   # zip, enumerate e items dão pares: um nome para cada valor
let pairs = zip([1, 2], ["one", "two"])
for n, word in pairs { print(n, word) }   # também quando os pares foram guardados em uma variável
for key, value in sorted(items({b: 2, a: 1})) { print(key, value) }   # e depois de sorted, filter, reversed e fatias
for key, value in {a: 1, b: 2} { print(key, value) }   # entradas do mapa
```

`break` sai do laço e `continue` pula para a próxima volta. Usar um deles fora de um laço é erro de compilação.

## match

`match` compara um valor com padrões. Veja [Correspondência de padrões](pattern-matching.html).

```velo
let day = "sat"
match day {
  "sat" | "sun" => print("weekend")
  _ => print("work day")
}
```

## defer

`defer` roda uma instrução quando a função ou o bloco atual termina, mesmo que aconteça um erro. É útil para arrumar tudo no final.

```velo
fn save() {
  print("open file")
  defer print("close file")
  print("write data")
}
```
