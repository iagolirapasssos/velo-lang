# Ordenar

Poner en orden es útil por sí solo y facilita todo lo demás: buscar, juntar, encontrar repetidos, agrupar. Es también el mejor laboratorio para ver cómo ideas diferentes resuelven el mismo problema con costos muy diferentes.

En la vida real usarás `sorted`. Pero quien entiende lo que hay por dentro elige mejor.

## Selección: encuentra el menor, repite

```velo
fn seleccion(lista) {
  let xs = lista.copy()
  for i in 0..len(xs) {
    var menor = i
    for j in i + 1..len(xs) { if xs[j] < xs[menor] { menor = j } }
    [xs[i], xs[menor]] = [xs[menor], xs[i]]
    print(xs)
  }
  return xs
}
seleccion([5, 2, 8, 1, 9])
```

```out
[1, 2, 8, 5, 9]
[1, 2, 8, 5, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

Es como ordenar libros tomando siempre el más bajo de los que quedan. Dos bucles anidados: O(n²).

## Inserción: como cartas en la mano

Toma una carta a la vez y encájala en el lugar correcto entre las que ya están en la mano:

```velo
fn insercion(lista) {
  let xs = lista.copy()
  for i in 1..len(xs) {
    let carta = xs[i]
    var j = i
    while j > 0 and xs[j - 1] > carta {
      xs[j] = xs[j - 1]
      j -= 1
    }
    xs[j] = carta
    print(xs)
  }
  return xs
}
insercion([5, 2, 8, 1, 9])
```

```out
[2, 5, 8, 1, 9]
[2, 5, 8, 1, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

También es O(n²) en el peor caso. Pero, si la lista ya está casi en orden, cada carta anda poco, y el costo baja a cerca de O(n). Por eso se usa, hasta hoy, dentro de los algoritmos más rápidos, para arreglar pedazos pequeños.

## Mezcla: dividir para vencer

Ahora una idea diferente. Juntar dos pilas **que ya están en orden** es fácil: compara las dos cartas de arriba, toma la menor, repite. Cuesta O(n).

```velo
fn mezclar(a, b) {
  var salida = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { salida.append(a[i]); i += 1 }
    else { salida.append(b[j]); j += 1 }
  }
  return salida + a[i:] + b[j:]
}
print(mezclar([1, 4, 9], [2, 3, 10, 12]))
```

```out
[1, 2, 3, 4, 9, 10, 12]
```

¿Y cómo conseguir dos mitades en orden? Ordenando cada una de la misma manera. Una mitad de un solo elemento ya está en orden, y ahí la división se detiene:

```velo
fn mezclar(a, b) {
  var salida = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { salida.append(a[i]); i += 1 }
    else { salida.append(b[j]); j += 1 }
  }
  return salida + a[i:] + b[j:]
}

fn ordenar(xs, nivel = 0) {
  if len(xs) <= 1 { return xs }
  let medio = len(xs) // 2
  let listo = mezclar(ordenar(xs[:medio], nivel + 1), ordenar(xs[medio:], nivel + 1))
  print("  " * nivel + "{xs} -> {listo}")
  return listo
}
ordenar([5, 2, 8, 1, 9, 3])
```

```out
    [2, 8] -> [2, 8]
  [5, 2, 8] -> [2, 5, 8]
    [9, 3] -> [3, 9]
  [1, 9, 3] -> [1, 3, 9]
[5, 2, 8, 1, 9, 3] -> [1, 2, 3, 5, 8, 9]
```

La función se llamó a sí misma. Eso se llama **recursión** y es el tema del próximo capítulo. El costo: la lista se divide por la mitad log n veces, y en cada nivel juntamos n elementos. Total: O(n log n).

## Partición: el quicksort

Elige un elemento cualquiera, el **pivote**. Pon los menores de un lado y los mayores del otro. El pivote ya está en su lugar. Repite en cada lado:

```velo
use random
random.seed(3)

fn rapido(xs) {
  if len(xs) <= 1 { return xs }
  let pivote = random.choice(xs)
  let menores = [x for x in xs if x < pivote]
  let iguales = [x for x in xs if x == pivote]
  let mayores = [x for x in xs if x > pivote]
  return rapido(menores) + iguales + rapido(mayores)
}
print(rapido([5, 2, 8, 1, 9, 3, 5]))
```

```out
[1, 2, 3, 5, 5, 8, 9]
```

En promedio es O(n log n). Si el pivote es siempre el peor posible, cae a O(n²). Sortear el pivote hace esa mala suerte prácticamente imposible.

## La carrera

```velo
use random
random.seed(1)

fn contar_seleccion(lista) {
  let xs = lista.copy()
  var c = 0
  for i in 0..len(xs) {
    var menor = i
    for j in i + 1..len(xs) { c += 1; if xs[j] < xs[menor] { menor = j } }
    [xs[i], xs[menor]] = [xs[menor], xs[i]]
  }
  return c
}
fn contar_mezcla(xs) {
  if len(xs) <= 1 { return [xs, 0] }
  let [a, ca] = contar_mezcla(xs[:len(xs) // 2])
  let [b, cb] = contar_mezcla(xs[len(xs) // 2:])
  var salida = []
  var i = 0
  var j = 0
  var c = ca + cb
  while i < len(a) and j < len(b) {
    c += 1
    if a[i] <= b[j] { salida.append(a[i]); i += 1 } else { salida.append(b[j]); j += 1 }
  }
  return [salida + a[i:] + b[j:], c]
}

for n in [10, 100, 1000, 3000] {
  let xs = [random.int(0, 9999) for _ in 0..n]
  print("{n:>5} elementos: selección {contar_seleccion(xs):>8} comparaciones, mezcla {contar_mezcla(xs)[1]:>6}")
}
```

```out
   10 elementos: selección       45 comparaciones, mezcla     22
  100 elementos: selección     4950 comparaciones, mezcla    540
 1000 elementos: selección   499500 comparaciones, mezcla   8701
 3000 elementos: selección  4498500 comparaciones, mezcla  30882
```

Con diez elementos, da igual. Con tres mil, la diferencia pasa de cien veces. Es la tabla del capítulo 29 cobrando vida.

## ¿Se puede hacer mejor que n log n?

Comparando elementos, no. Está demostrado: cada comparación tiene dos respuestas, y hacen falta al menos n log n de ellas para distinguir todos los órdenes posibles.

Pero, si **sabes algo** sobre los valores, puedes no comparar. ¿Notas enteras de 0 a 10? Cuenta cuántas hay de cada una:

```velo
fn por_conteo(xs, maximo) {
  var cuantos = [0] * (maximo + 1)
  for x in xs { cuantos[x] += 1 }
  var salida = []
  for valor, veces in cuantos { salida += [valor] * veces }
  return salida
}
print(por_conteo([7, 3, 10, 7, 0, 3, 7], 10))
```

```out
[0, 3, 3, 7, 7, 7, 10]
```

O(n), sin ninguna comparación entre elementos. Conocer tus datos vale más que cualquier truco.

## Ordenar en la práctica

```velo
let alumnos = [
  {nombre: "Bia", grupo: "B", nota: 8}, {nombre: "Ana", grupo: "A", nota: 9},
  {nombre: "Caio", grupo: "B", nota: 9}, {nombre: "Duda", grupo: "A", nota: 7},
]
# por nota, de mayor a menor
print(sorted(alumnos, key: a => -a.nota).map(a => a.nombre))

# por grupo y, dentro del grupo, por nota
let orden = sorted(alumnos, key: a => [a.grupo, -a.nota])
for a in orden { print(a.grupo, a.nota, a.nombre) }
```

```out
["Ana", "Caio", "Bia", "Duda"]
A 9 Ana
A 7 Duda
B 9 Caio
B 8 Bia
```

Una lista como clave compara el primer elemento y, si empata, el segundo.

### Estabilidad

Cuando dos elementos empatan, una ordenación **estable** mantiene el orden en que estaban. `sorted` es estable. Eso permite ordenar por nombre y después por nota, y quien empata en la nota sigue en orden alfabético.

### Texto con acento y números

```velo
use sort
use text
let nombres = ["Zeca", "Álvaro", "bruno", "Ana"]
print(sorted(nombres))
print(sorted(nombres, key: n => text.remove_accents(n).lower()))
print(sorted(["foto10", "foto2", "foto1"]), sort.natural(["foto10", "foto2", "foto1"]))
```

```out
["Ana", "Zeca", "bruno", "Álvaro"]
["Álvaro", "Ana", "bruno", "Zeca"]
["foto1", "foto10", "foto2"] ["foto1", "foto2", "foto10"]
```

El orden de los números de las letras no es el orden de un diccionario. Dile al programa qué consideras orden.

## Ejercicios

**1.** Usa una lista ordenada para encontrar la menor diferencia entre dos números cualesquiera de una lista.

<details><summary>Ver la respuesta</summary>

```velo
use iter
fn menor_diferencia(xs) = min(list(iter.pairwise(sorted(xs))).map(([a, b]) => b - a))
print(menor_diferencia([30, 5, 18, 26, 90]))
```

```out
4
```

Después de ordenar, los más cercanos son vecinos. Lo que costaría O(n²) pasa a costar O(n log n).

</details>

**2.** Escribe una función que diga si la lista está en orden.

<details><summary>Ver la respuesta</summary>

```velo
fn en_orden(xs) {
  for i in 1..len(xs) { if xs[i - 1] > xs[i] { return false } }
  return true
}
print(en_orden([1, 2, 2, 5]), en_orden([3, 1]), en_orden([]))
```

```out
true false true
```

</details>

**3.** Dadas reuniones con comienzo y fin, ¿cuál es el mayor número de ellas que cabe en una sola sala, sin que se crucen?

<details><summary>Ver la respuesta</summary>

```velo
fn encajar(reuniones) {
  var libre_desde = 0
  var elegidas = []
  for [inicio, fin] in sorted(reuniones, key: r => r[1]) {
    if inicio >= libre_desde { elegidas.append([inicio, fin]); libre_desde = fin }
  }
  return elegidas
}
print(encajar([[9, 12], [9, 10], [10, 11], [11, 13], [12, 14]]))
```

```out
[[9, 10], [10, 11], [11, 13]]
```

Elegir siempre la que **termina** primero deja el máximo de tiempo libre. Ordenar por el criterio correcto resolvió el problema entero.

</details>

## Resumen

- Selección e inserción son simples y O(n²). Mezcla y quicksort son O(n log n).
- Conocer los datos puede evitar las comparaciones.
- En la práctica, usa `sorted` con una buena `key`.
