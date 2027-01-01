# Listas

Una variable guarda un valor. Pero una clase tiene treinta alumnos, y un mes tiene treinta y un días. Una **lista** guarda muchos valores, en orden, bajo un solo nombre.

## Crear y consultar

```velo
let compras = ["pan", "leche", "huevos"]
print(compras)
print(len(compras))
print(compras[0], compras[-1])
print(compras[0:2])
print("leche" in compras)
```

```out
["pan", "leche", "huevos"]
3
pan huevos
["pan", "leche"]
true
```

Todo lo que aprendiste sobre posiciones y rebanadas de textos vale aquí: la cuenta empieza en cero, los números negativos cuentan desde el final, y la rebanada no incluye el último número.

Pedir una posición que no existe detiene el programa con un mensaje claro:

```velo fail
let compras = ["pan", "leche", "huevos"]
print(compras[3])
```

```out
Runtime error: Índice 3 fuera de rango (tamaño 3)
  --> main.velo:2
```

## Cambiar

A diferencia de los textos, las listas pueden cambiar por dentro:

```velo
var fila = ["Ana", "Beto"]
fila.append("Caio")           # entra al final
print(fila)
fila.insert(1, "Duda")        # entra en la posición 1
print(fila)
fila[0] = "Alicia"            # cambia
print(fila)
let salio = fila.remove_at(0) # quita de la posición 0 y lo devuelve
print("Salió", salio, "y quedaron", fila)
fila.remove("Beto")           # quita por el valor
print(fila)
print(fila.pop(), fila)       # quita el último
```

```out
["Ana", "Beto", "Caio"]
["Ana", "Duda", "Beto", "Caio"]
["Alicia", "Duda", "Beto", "Caio"]
Salió Alicia y quedaron ["Duda", "Beto", "Caio"]
["Duda", "Caio"]
Caio ["Duda"]
```

Un detalle que confunde al principio: una lista creada con `let` también puede cambiar por dentro. `let` impide que el **nombre** pase a apuntar a otra lista. El contenido es otra historia. Para bloquear el contenido, usa `freeze`:

```velo fail
let dias = freeze(["lun", "mar", "mié"])
dias.append("jue")
```

```out
Runtime error: Cannot add property 3, object is not extensible
  --> main.velo:2
```

## Dos nombres, la misma lista

Este es uno de los temas más importantes del libro. Piensa antes de ejecutarlo:

```velo
let a = [1, 2, 3]
let b = a
b.append(4)
print(a)
```

```out
[1, 2, 3, 4]
```

Con números, `b = a` copia el valor. Con listas, `b = a` hace que los dos nombres apunten a la **misma** lista. Es como un documento compartido en internet: dos direcciones, un solo documento.

Para tener una lista separada, pide una copia:

```velo
let a = [1, 2, 3]
let b = a.copy()
b.append(4)
print(a, b)
```

```out
[1, 2, 3] [1, 2, 3, 4]
```

Si hay listas dentro de la lista, `copy` copia solo la de fuera. Para copiar todo, en todos los niveles, usa `deepcopy`.

Lo mismo vale al entregar una lista a una función. La función recibe la lista, y no una copia:

```velo
fn doblar_en_su_lugar(xs) {
  for i in 0..len(xs) { xs[i] *= 2 }
}
fn doblados(xs) = xs.map(x => x * 2)

let valores = [1, 2, 3]
print(doblados(valores), "y el original:", valores)
doblar_en_su_lugar(valores)
print("ahora cambió:", valores)
```

```out
[2, 4, 6] y el original: [1, 2, 3]
ahora cambió: [2, 4, 6]
```

Prefiere funciones como `doblados`, que devuelven una lista nueva. Las sorpresas aparecen cuando algo cambia lejos de donde estás mirando.

## Ordenar

```velo
let notas = [7, 9.5, 4, 8]
print(sorted(notas))
print(sorted(notas, reverse: true))
print(notas)                    # sigue como estaba

var jugadores = [["Ana", 120], ["Beto", 300], ["Caio", 80]]
jugadores.sort_by(j => -j[1])   # cambia la propia lista
print(jugadores)
```

```out
[4, 7, 8, 9.5]
[9.5, 8, 7, 4]
[7, 9.5, 4, 8]
[["Beto", 300], ["Ana", 120], ["Caio", 80]]
```

`sorted(xs)` devuelve una lista nueva. `xs.sort()` y `xs.sort_by(f)` cambian la que tienes. El `-j[1]` ordena de mayor a menor.

## Preguntas ya hechas

```velo
let notas = [7, 9.5, 4, 8, 7]
print(sum(notas), min(notas), max(notas), notas.avg())
print(notas.count(7), notas.index_of(4), notas.unique())
print(notas.reversed(), notas.first(), notas.last())
print(any(notas, n => n < 5), all(notas, n => n >= 0))
```

```out
35.5 4 9.5 7.1
2 2 [7, 9.5, 4, 8]
[7, 8, 4, 9.5, 7] 7 7
true true
```

## Listas dentro de listas

Una tabla es una lista de filas, y cada fila es una lista:

```velo
var tablero = [
  [".", ".", "."],
  [".", "X", "."],
  ["O", ".", "."],
]
print(tablero[1][1])        # fila 1, columna 1
tablero[0][2] = "O"
for fila in tablero { print(fila.join(" ")) }
```

```out
X
. . O
. X .
O . .
```

Para crear una tabla de cualquier tamaño, hay una trampa. Multiplicar la lista repite la **misma** fila:

```velo
var mal = [[0] * 3] * 2
mal[0][0] = 9
print(mal)

var bien = [[0] * 3 for _ in 0..2]
bien[0][0] = 9
print(bien)
```

```out
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

La forma correcta construye una fila nueva en cada vuelta. Se llama comprensión, y es el tema del próximo capítulo.

## Ejemplo: tres en raya

¿Quién ganó? Basta mirar las ocho líneas posibles:

```velo
fn ganador(t) {
  let lineas = [
    [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]],
  ]
  for [[a, b], [c, d], [e, f]] in lineas {
    let marca = t[a][b]
    if marca != "." and marca == t[c][d] and marca == t[e][f] { return marca }
  }
  return nil
}

print(ganador([["X", "O", "O"], [".", "X", "O"], [".", ".", "X"]]))
print(ganador([["X", "O", "."], [".", ".", "."], [".", ".", "."]]))
```

```out
X
nil
```

El `for [[a, b], [c, d], [e, f]]` ya separa cada línea en seis números. El capítulo 18 explica esa forma.

## Ejercicios

**1.** Escribe `segundo_mayor(xs)` sin ordenar la lista.

<details><summary>Ver la respuesta</summary>

```velo
fn segundo_mayor(xs) {
  var mayor = -inf
  var segundo = -inf
  for x in xs {
    if x > mayor { segundo = mayor; mayor = x }
    else if x > segundo and x != mayor { segundo = x }
  }
  return segundo
}
print(segundo_mayor([4, 9, 2, 9, 7]))
```

```out
7
```

`-inf` es menos infinito: cualquier número es mayor que él.

</details>

**2.** Escribe `girar(xs, n)`, que pasa los `n` primeros elementos al final.

<details><summary>Ver la respuesta</summary>

```velo
fn girar(xs, n) {
  let corte = n % len(xs)
  return xs[corte:] + xs[:corte]
}
print(girar([1, 2, 3, 4, 5], 2), girar([1, 2, 3], 4))
```

```out
[3, 4, 5, 1, 2] [2, 3, 1]
```

</details>

**3.** Simula la fila de un banco: empieza con tres personas, atiende a dos, haz que lleguen dos más y muestra la fila después de cada suceso.

<details><summary>Ver la respuesta</summary>

```velo
var fila = ["Ana", "Beto", "Caio"]
print("Atendiendo a", fila.remove_at(0), "- fila:", fila)
print("Atendiendo a", fila.remove_at(0), "- fila:", fila)
for nueva in ["Duda", "Eva"] {
  fila.append(nueva)
  print("Llegó", nueva, "- fila:", fila)
}
```

```out
Atendiendo a Ana - fila: ["Beto", "Caio"]
Atendiendo a Beto - fila: ["Caio"]
Llegó Duda - fila: ["Caio", "Duda"]
Llegó Eva - fila: ["Caio", "Duda", "Eva"]
```

</details>

**4.** Escribe `transpuesta(tabla)`, que cambia filas por columnas.

<details><summary>Ver la respuesta</summary>

```velo
fn transpuesta(tabla) {
  var nueva = []
  for columna in 0..len(tabla[0]) {
    var fila = []
    for f in tabla { fila.append(f[columna]) }
    nueva.append(fila)
  }
  return nueva
}
for fila in transpuesta([[1, 2, 3], [4, 5, 6]]) { print(fila) }
```

```out
[1, 4]
[2, 5]
[3, 6]
```

</details>

## Resumen

- Las listas guardan valores en orden y pueden cambiar.
- `b = a` no copia una lista: los dos nombres apuntan a la misma. Usa `copy` o `deepcopy`.
- `sorted` devuelve una nueva. `sort` y `sort_by` cambian la propia lista.
- Una tabla es una lista de listas.
