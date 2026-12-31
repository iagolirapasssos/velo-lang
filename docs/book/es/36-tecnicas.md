# Técnicas para problemas difíciles

Hay problemas en los que la primera idea funciona, pero tardaría siglos. Este capítulo reúne cuatro técnicas que convierten lo imposible en instantáneo. Son la caja de herramientas de quien compite en olimpiadas de programación y de quien diseña sistemas.

## Fuerza bruta: la referencia

Prueba todas las posibilidades. Es lento, pero es simple y correcto. Empieza por aquí, aunque solo sea para tener con qué comparar.

Una mochila aguanta 10 kg. ¿Qué objetos llevar para tener el mayor valor?

```velo
let objetos = [
  {nombre: "portátil", peso: 3, valor: 40}, {nombre: "cámara", peso: 4, valor: 50},
  {nombre: "carpa", peso: 7, valor: 70}, {nombre: "libro", peso: 1, valor: 10}, {nombre: "hornillo", peso: 5, valor: 45},
]

fn mejor(i, capacidad) {
  if i == len(objetos) { return [0, []] }
  let {nombre, peso, valor} = objetos[i]
  let sin = mejor(i + 1, capacidad)
  if peso > capacidad { return sin }
  let [v, lista] = mejor(i + 1, capacidad - peso)
  return v + valor > sin[0] ? [v + valor, [nombre, ...lista]] : sin
}
print(mejor(0, 10))
```

```out
[110, ["portátil", "carpa"]]
```

Para cada objeto hay dos opciones, llevarlo o no. Con n objetos, 2ⁿ combinaciones. Con 5, todo bien. Con 60, nunca.

## Algoritmos voraces: la mejor elección de ahora

Un algoritmo **voraz** toma, en cada paso, lo que parece mejor, y nunca vuelve atrás. Es rápido. A veces es perfecto, como en el ejercicio de las reuniones del capítulo 31. A veces engaña:

```velo
fn cambio_voraz(valor, monedas) {
  var falta = valor
  var usadas = []
  for m in sorted(monedas, reverse: true) {
    while falta >= m { usadas.append(m); falta -= m }
  }
  return usadas
}
print(cambio_voraz(80, [50, 20, 10, 5, 2, 1]))
print(cambio_voraz(30, [25, 10, 1]))
```

```out
[50, 20, 10]
[25, 1, 1, 1, 1, 1]
```

En el segundo caso, usó seis monedas: 25 y cinco de 1. La mejor respuesta son tres de 10. Ser voraz exige **demostrar** que nunca sale mal. Con las monedas del euro, sale bien. Con otras, no.

## Programación dinámica: nunca resolver dos veces

El nombre asusta, la idea no: divide el problema en menores, resuelve **cada uno una sola vez** y guarda la respuesta. Ya lo hiciste con Fibonacci.

El cambio otra vez. Para saber el mínimo de monedas para 30, supón que ya lo sé para todos los valores menores. La última moneda es 25, 10 o 1. Entonces la respuesta es 1 más la mejor entre las de 5, 20 y 29:

```velo
fn cambio_minimo(valor, monedas) {
  var mejor = [0] + [inf] * valor          # mejor[v]: menos monedas para sumar v
  var ultima = [0] * (valor + 1)
  for v in 1..=valor {
    for m in monedas {
      if m <= v and mejor[v - m] + 1 < mejor[v] {
        mejor[v] = mejor[v - m] + 1
        ultima[v] = m
      }
    }
  }
  if mejor[valor] == inf { return nil }
  var usadas = []
  var v = valor
  while v > 0 { usadas.append(ultima[v]); v -= ultima[v] }
  return usadas
}
print(cambio_minimo(30, [25, 10, 1]))
print(cambio_minimo(63, [25, 21, 10, 5, 1]))
print(cambio_minimo(3, [2]))
```

```out
[10, 10, 10]
[21, 21, 21]
nil
```

El costo es el valor por la cantidad de monedas. Nada de exponencial.

### Cómo reconocerla

Dos señales juntas piden programación dinámica:

1. La respuesta del problema grande sale de las respuestas de problemas menores.
2. Los mismos problemas menores aparecen muchas veces.

La receta: di con palabras qué significa `respuesta[i]`, escribe cómo sale de las anteriores, encuentra los casos base y elige el orden de llenado.

### La distancia entre palabras

Lo prometí en el capítulo 19. ¿Cuántos cambios de una letra llevan de una palabra a otra? Sea `d[i][j]` la distancia entre las primeras `i` letras de una y las primeras `j` de la otra:

```velo
fn distancia(a, b, mostrar = false) {
  var d = [[0] * (len(b) + 1) for _ in 0..=len(a)]
  for i in 0..=len(a) { d[i][0] = i }         # borrar todo
  for j in 0..=len(b) { d[0][j] = j }         # escribir todo
  for i in 1..=len(a) {
    for j in 1..=len(b) {
      let cambio = a[i - 1] == b[j - 1] ? 0 : 1
      d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cambio)
    }
  }
  if mostrar {
    print("      " + b.chars().join("  "))
    for i, fila in d { print("{i == 0 ? " " : a[i - 1]} " + fila.map(n => "{n:>2}").join(" ")) }
  }
  return d[len(a)][len(b)]
}
print(distancia("gato", "rata", mostrar: true))
print(distancia("computador", "competición"))
```

```out
      r  a  t  a
   0  1  2  3  4
g  1  1  2  3  4
a  2  2  1  2  3
t  3  3  2  1  2
o  4  4  3  2  2
2
6
```

Cada casilla mira a tres vecinas: borrar, escribir o cambiar una letra. La misma tabla compara secuencias de ADN y muestra las diferencias entre dos versiones de un archivo.

## Vuelta atrás: intentar, y rendirse pronto

Algunos problemas no tienen un atajo conocido: hay que intentar. Pero se puede **abandonar en cuanto un intento se muestra malo**, en vez de ir hasta el final. Eso se llama **backtracking**.

Coloca 8 reinas en un tablero de ajedrez sin que ninguna ataque a otra:

```velo
fn reinas(n) {
  var columnas = []
  var soluciones = 0
  var primera = nil
  fn segura(columna) {
    let fila = len(columnas)
    for f, c in columnas { if c == columna or abs(c - columna) == fila - f { return false } }
    return true
  }
  fn colocar() {
    if len(columnas) == n {
      soluciones += 1
      primera ??= columnas.copy()
      return
    }
    for c in 0..n {
      if segura(c) {
        columnas.append(c)     # intenta
        colocar()
        columnas.pop()         # vuelve atrás
      }
    }
  }
  colocar()
  return [soluciones, primera]
}
let [cuantas, una] = reinas(8)
for c in una { print(". " * c + "R " + ". " * (7 - c)) }
print(cuantas, "soluciones")
```

```out
R . . . . . . .
. . . . R . . .
. . . . . . . R
. . . . . R . .
. . R . . . . .
. . . . . . R .
. R . . . . . .
. . . R . . . .
92 soluciones
```

Hay más de cuatro mil millones de formas de poner 8 reinas en 64 casillas. El programa mira una fracción minúscula de ellas.

### Un resolvedor de sudoku

El mismo esqueleto, intentar y volver, resuelve sudokus:

```velo
let juego = """
53..7....
6..195...
.98....6.
8...6...3
4..8.3..1
7...2...6
.6....28.
...419..5
....8..79
""".strip().lines().map(l => l.chars().map(c => c == "." ? 0 : int(c)))

fn cabe(g, y, x, n) {
  for i in 0..9 {
    if g[y][i] == n or g[i][x] == n { return false }
    if g[y // 3 * 3 + i // 3][x // 3 * 3 + i % 3] == n { return false }
  }
  return true
}
fn resolver(g) {
  for y in 0..9 { for x in 0..9 {
    if g[y][x] == 0 {
      for n in 1..=9 {
        if cabe(g, y, x, n) {
          g[y][x] = n
          if resolver(g) { return true }
          g[y][x] = 0
        }
      }
      return false         # ningún número sirve aquí: algo anterior está mal
    }
  } }
  return true
}
resolver(juego)
for y, fila in juego {
  print([fila[0:3], fila[3:6], fila[6:9]].map(p => p.join(" ")).join(" | "))
  if y in [2, 5] { print("------+-------+------") }
}
```

```out
5 3 4 | 6 7 8 | 9 1 2
6 7 2 | 1 9 5 | 3 4 8
1 9 8 | 3 4 2 | 5 6 7
------+-------+------
8 5 9 | 7 6 1 | 4 2 3
4 2 6 | 8 5 3 | 7 9 1
7 1 3 | 9 2 4 | 8 5 6
------+-------+------
9 6 1 | 5 3 7 | 2 8 4
2 8 7 | 4 1 9 | 6 3 5
3 4 5 | 2 8 6 | 1 7 9
```

## Cuando nadie conoce la forma rápida

Encontrar la ruta más corta que visita 50 ciudades y vuelve a casa: nadie conoce un algoritmo que lo resuelva siempre y deprisa, y tampoco nadie demostró que no exista. Hay miles de problemas así, y todos están unidos: un atajo para uno sería un atajo para todos. Es una de las grandes preguntas abiertas de la ciencia, con un premio de un millón de dólares, conocida como **P versus NP**.

En la práctica, nos conformamos con respuestas **buenas**. Ve siempre a la ciudad más cercana y después mejora, deshaciendo cruces:

```velo
use random
random.seed(8)
let ciudades = [[random.int(0, 100), random.int(0, 100)] for _ in 0..25]
fn dist(a, b) = sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)
fn total(ruta) = [dist(ruta[i], ruta[(i + 1) % len(ruta)]) for i in 0..len(ruta)].sum()

fn vecino_mas_cercano(puntos) {
  var faltan = puntos.copy()
  var ruta = [faltan.remove_at(0)]
  while faltan {
    let proxima = min(faltan, key: c => dist(ruta.last(), c))
    faltan.remove(proxima)
    ruta.append(proxima)
  }
  return ruta
}
fn mejorar(inicial) {
  var ruta = inicial
  var cambio = true
  while cambio {
    cambio = false
    for i in 1..len(ruta) - 1 { for j in i + 1..len(ruta) {
      let nueva = ruta[:i] + ruta[i:j + 1].reversed() + ruta[j + 1:]
      if total(nueva) < total(ruta) - 1e-9 { ruta = nueva; cambio = true }
    } }
  }
  return ruta
}
let primera = vecino_mas_cercano(ciudades)
print("orden dado:            {total(ciudades):.0f}")
print("siempre la más cercana: {total(primera):.0f}")
print("deshaciendo cruces:     {total(mejorar(primera)):.0f}")
```

```out
orden dado:            1223
siempre la más cercana: 483
deshaciendo cruces:     445
```

No es la mejor con garantía, pero es buena, y salió en un instante. Los camiones de reparto usan versiones de esta idea todos los días.

## Ejercicios

**1.** Una hormiga va de la esquina de arriba a la izquierda a la de abajo a la derecha de una cuadrícula, andando solo hacia la derecha o hacia abajo. ¿Cuántos caminos hay en una de 8 por 8?

<details><summary>Ver la respuesta</summary>

```velo
let n = 8
var c = [[1] * n for _ in 0..n]
for y in 1..n { for x in 1..n { c[y][x] = c[y - 1][x] + c[y][x - 1] } }
print(c[n - 1][n - 1])
```

```out
3432
```

Los caminos hasta una casilla son los que llegan por arriba más los que llegan por la izquierda.

</details>

**2.** Encuentra la mayor suma de números **vecinos** en una lista con negativos, en O(n).

<details><summary>Ver la respuesta</summary>

```velo
fn mayor_suma(xs) {
  var aqui = xs[0]
  var mejor = xs[0]
  for x in xs[1:] {
    aqui = max(x, aqui + x)      # ¿vale la pena continuar o volver a empezar?
    mejor = max(mejor, aqui)
  }
  return mejor
}
print(mayor_suma([-2, 3, 5, -1, 4, -9, 6]))
```

```out
11
```

`aqui` es la mejor suma que termina exactamente en este elemento. Decirlo con palabras es lo que destraba el problema.

</details>

**3.** Resuelve la mochila del comienzo con programación dinámica: `m[c]` es el mayor valor con capacidad `c`.

<details><summary>Ver la respuesta</summary>

```velo
let objetos = [[3, 40], [4, 50], [7, 70], [1, 10], [5, 45]]
var m = [0] * 11
for [peso, valor] in objetos {
  for c in 10..=peso step -1 { m[c] = max(m[c], m[c - peso] + valor) }
}
print(m[10])
```

```out
110
```

El bucle de la capacidad va de atrás hacia adelante para no usar el mismo objeto dos veces.

</details>

## Resumen

- Empieza por la fuerza bruta: simple y correcta.
- Lo voraz es rápido, pero hay que demostrarlo.
- La programación dinámica guarda las respuestas de los problemas menores.
- La vuelta atrás intenta, abandona pronto y vuelve.
- Para algunos problemas, una respuesta buena y rápida es lo mejor que se conoce.

La Parte 5 fue la más exigente del libro. Si algo quedó borroso, sigue adelante y vuelve después: estas ideas se asientan con el uso. Ahora vamos a llevar los programas fuera de la memoria.
