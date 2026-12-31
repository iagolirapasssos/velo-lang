# Recursión

Para entender la recursión, primero hay que entender la recursión. El chiste es viejo, y la idea, hermosa: resolver un problema usando la solución de una versión **menor de él mismo**.

## La primera recursión

El factorial de 5 es 5 × 4 × 3 × 2 × 1. Pero fíjate: 4 × 3 × 2 × 1 es el factorial de 4. Entonces el factorial de 5 es 5 por el factorial de 4.

```velo
fn factorial(n) {
  if n <= 1 { return 1 }        # caso base
  return n * factorial(n - 1)   # caso recursivo
}
print(factorial(5), factorial(10))
```

```out
120 3628800
```

Toda recursión tiene dos partes:

- El **caso base**, tan simple que la respuesta es inmediata. Es donde se detiene.
- El **caso recursivo**, que reduce el problema y se llama a sí mismo.

Sin caso base, la función se llama para siempre, hasta que se acaba la memoria:

```velo fail
fn sin_fin(n) = sin_fin(n + 1)
print(sin_fin(0))
```

```out
Runtime error: Maximum call stack size exceeded
  --> main.velo:1
```

## Lo que pasa por dentro

Cada llamada queda esperando a que la siguiente termine. Las llamadas se apilan y después se deshacen en el orden inverso:

```velo
fn factorial(n, nivel = 0) {
  let margen = "  " * nivel
  print("{margen}factorial({n})")
  let respuesta = if n <= 1 { 1 } else { n * factorial(n - 1, nivel + 1) }
  print("{margen}= {respuesta}")
  return respuesta
}
factorial(4)
```

```out
factorial(4)
  factorial(3)
    factorial(2)
      factorial(1)
      = 1
    = 2
  = 6
= 24
```

Esa pila de llamadas tiene un límite, de algunos miles de niveles. Para recorrer una lista de un millón de elementos, usa un bucle.

## El salto de fe

El secreto para **escribir** una recursión es no intentar seguir todas las llamadas en la cabeza. En vez de eso, da un salto de fe: **supón que la función ya funciona para casos menores** y pregunta solo cómo usar esa respuesta.

Dar vuelta a un texto: supón que ya sé dar vuelta a todo menos a la primera letra. Entonces basta poner la primera al final.

```velo
fn invertir(s) = len(s) <= 1 ? s : invertir(s[1:]) + s[0]
print(invertir("recursión"))
```

```out
nóisrucer
```

Sumar los números de una lista que tiene listas dentro, a cualquier profundidad. Un bucle común se enreda aquí, porque no se sabe cuántos niveles hay. La recursión ni se entera:

```velo
fn suma_profunda(x) {
  if x is list { return x.map(suma_profunda).sum() }
  return x
}
print(suma_profunda([1, [2, 3], [4, [5, [6]]], 7]))
```

```out
28
```

Esa es la pista de cuándo usarla: **datos que contienen datos del mismo tipo**. Carpetas dentro de carpetas, comentarios con respuestas, piezas hechas de piezas.

## Las torres de Hanói

Tres postes y una pila de discos. Mueve la pila a otro poste, un disco a la vez, sin poner nunca uno mayor sobre uno menor.

Parece un rompecabezas difícil. Con el salto de fe, son tres frases. Para mover n discos de A a C:

1. mueve los n - 1 de arriba de A a B;
2. mueve el mayor de A a C;
3. mueve los n - 1 de B a C.

```velo
fn hanoi(n, desde, hacia, extra) {
  if n == 0 { return 0 }
  let antes = hanoi(n - 1, desde, extra, hacia)
  print("disco {n}: {desde} -> {hacia}")
  return antes + 1 + hanoi(n - 1, extra, hacia, desde)
}
print(hanoi(3, "A", "C", "B"), "movimientos")
```

```out
disco 1: A -> C
disco 2: A -> B
disco 1: C -> B
disco 3: A -> C
disco 1: B -> A
disco 2: B -> C
disco 1: A -> C
7 movimientos
```

Son 2ⁿ - 1 movimientos. Cuenta la leyenda que unos monjes mueven 64 discos y que el mundo se acaba cuando terminen. A un movimiento por segundo, faltan más de 500 mil millones de años.

## Cuando la recursión exagera

La sucesión de Fibonacci parece hecha para esto: cada número es la suma de los dos anteriores.

```velo
var llamadas = 0
fn fib(n) {
  llamadas += 1
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
for n in [10, 20, 25] {
  llamadas = 0
  print("fib({n}) = {fib(n)} con {llamadas} llamadas")
}
```

```out
fib(10) = 55 con 177 llamadas
fib(20) = 6765 con 21891 llamadas
fib(25) = 75025 con 242785 llamadas
```

Un desastre. `fib(25)` vuelve a calcular `fib(5)` miles de veces. Pero basta recordar las respuestas, como en el capítulo de los mapas:

```velo
var memoria = {}
var llamadas = 0
fn fib(n) {
  llamadas += 1
  if n < 2 { return n }
  memoria[n] ??= fib(n - 1) + fib(n - 2)
  return memoria[n]
}
print(fib(25), "con", llamadas, "llamadas")
print(fib(78))
```

```out
75025 con 49 llamadas
8944394323791464
```

De O(2ⁿ) a O(n) con una línea. Cuando las mismas preguntas se repiten, guarda las respuestas.

## Dibujar con recursión

Una regla tiene una marca grande en el medio, y cada mitad es una regla menor:

```velo
fn regla(n) = n == 0 ? [] : regla(n - 1) + ["-" * n] + regla(n - 1)
for marca in regla(4) { print(marca) }
```

```out
-
--
-
---
-
--
-
----
-
--
-
---
-
--
-
```

El triángulo de Sierpinski está hecho de tres copias de sí mismo:

```velo
fn sierpinski(n) {
  if n == 0 { return ["*"] }
  let menor = sierpinski(n - 1)
  let espacio = " " * (2 ** (n - 1))
  return menor.map(l => espacio + l + espacio) + menor.map(l => l + " " + l)
}
for linea in sierpinski(4) { print(linea) }
```

```out
               *
              * *
             *   *
            * * * *
           *       *
          * *     * *
         *   *   *   *
        * * * * * * * *
       *               *
      * *             * *
     *   *           *   *
    * * * *         * * * *
   *       *       *       *
  * *     * *     * *     * *
 *   *   *   *   *   *   *   *
* * * * * * * * * * * * * * * *
```

Las formas que se contienen a sí mismas se llaman **fractales**. Los helechos, los relámpagos, las costas y el brócoli romanesco también son así.

## Generar todas las posibilidades

Todos los órdenes de una lista: elige quién va primero y júntalo con todos los órdenes de los que quedan.

```velo
fn ordenes(xs) {
  if len(xs) <= 1 { return [xs] }
  var todos = []
  for i, primero in xs {
    let resto = xs[:i] + xs[i + 1:]
    for o in ordenes(resto) { todos.append([primero, ...o]) }
  }
  return todos
}
for o in ordenes(["a", "b", "c"]) { print(o.join("")) }
print(len(ordenes([1, 2, 3, 4, 5, 6])))
```

```out
abc
acb
bac
bca
cab
cba
720
```

## ¿Recursión o bucle?

Todo lo que hace una, lo hace también el otro. Elige por la forma del problema:

- Una fila de cosas: bucle.
- Cosas dentro de cosas, o división en partes iguales al todo: recursión.

## Ejercicios

**1.** Escribe `potencia(b, e)` en O(log e), usando que b⁸ = (b⁴)².

<details><summary>Ver la respuesta</summary>

```velo
fn potencia(b, e) {
  if e == 0 { return 1 }
  let mitad = potencia(b, e // 2)
  return e % 2 == 0 ? mitad * mitad : mitad * mitad * b
}
print(potencia(2, 10), potencia(3, 13))
```

```out
1024 1594323
```

</details>

**2.** Muestra un árbol de carpetas con sangría. Una carpeta es un mapa, y un archivo es un número con el tamaño. Muestra también el tamaño total.

<details><summary>Ver la respuesta</summary>

```velo
let disco = {fotos: {playa: {a_jpg: 300, b_jpg: 250}, tapa_png: 90}, notas_txt: 4}

fn mostrar(carpeta, nivel = 0) {
  var total = 0
  for nombre, cosa in carpeta {
    if cosa is map {
      print("  " * nivel + nombre + "/")
      total += mostrar(cosa, nivel + 1)
    } else {
      print("  " * nivel + "{nombre} ({cosa} KB)")
      total += cosa
    }
  }
  return total
}
print("Total:", mostrar(disco), "KB")
```

```out
fotos/
  playa/
    a_jpg (300 KB)
    b_jpg (250 KB)
  tapa_png (90 KB)
notas_txt (4 KB)
Total: 644 KB
```

</details>

**3.** ¿De cuántas formas se sube una escalera de n escalones, dando pasos de 1 o 2?

<details><summary>Ver la respuesta</summary>

El último paso fue de 1 o de 2. Suma las formas de llegar a los dos escalones anteriores:

```velo
fn formas(n) = n <= 1 ? 1 : formas(n - 1) + formas(n - 2)
print([formas(n) for n in 1..=8])
```

```out
[1, 2, 3, 5, 8, 13, 21, 34]
```

Fibonacci otra vez. Aparece donde menos se espera.

</details>

## Resumen

- Recursión: un caso base y una versión menor del mismo problema.
- Da el salto de fe: supón que ya resuelve los menores.
- Si las preguntas se repiten, memorízalas.
- Es la herramienta correcta para datos dentro de datos.
