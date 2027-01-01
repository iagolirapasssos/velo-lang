# Cuánto cuesta un algoritmo

Dos programas dan la misma respuesta. Uno tarda un segundo, el otro tarda un año. La computadora es la misma y el lenguaje también. Lo que cambia es la **idea**. Esta parte del libro trata de ideas así.

## Contar pasos, y no segundos

Medir en segundos depende de la máquina, de qué más está abierto y de la suerte. Así que contamos otra cosa: **cuántos pasos hace el algoritmo, a medida que la entrada crece**.

Vamos a contar los pasos de dos maneras de descubrir si una lista tiene repetidos. La primera compara cada elemento con todos los siguientes:

```velo
fn repetido_lento(xs) {
  var pasos = 0
  for i in 0..len(xs) {
    for j in i + 1..len(xs) {
      pasos += 1
      if xs[i] == xs[j] { return [true, pasos] }
    }
  }
  return [false, pasos]
}

fn repetido_rapido(xs) {
  var pasos = 0
  var vistos = set([])
  for x in xs {
    pasos += 1
    if x in vistos { return [true, pasos] }
    vistos.add(x)
  }
  return [false, pasos]
}

for n in [10, 100, 1000, 4000] {
  let xs = list(0..n)
  print("{n:>5} elementos: {repetido_lento(xs)[1]:>9} pasos contra {repetido_rapido(xs)[1]:>5}")
}
```

```out
   10 elementos:        45 pasos contra    10
  100 elementos:      4950 pasos contra   100
 1000 elementos:    499500 pasos contra  1000
 4000 elementos:   7998000 pasos contra  4000
```

Cuando la entrada crece diez veces, la segunda hace diez veces más pasos. La primera hace **cien** veces más. Con un millón de elementos, una termina en un parpadeo y la otra haría quinientos mil millones de comparaciones.

## La notación O

Para hablar de esto sin perderse en detalles, se usa una notación que dice solo la **forma** del crecimiento. Se lee "o de ene":

| Notación | Nombre | Si la entrada se duplica, el trabajo... | Ejemplo |
|---|---|---|---|
| O(1) | constante | no cambia | leer `xs[5]`, encontrar una clave en un mapa |
| O(log n) | logarítmico | crece un poquito | búsqueda binaria |
| O(n) | lineal | se duplica | recorrer una lista |
| O(n log n) | | poco más que se duplica | ordenar bien |
| O(n²) | cuadrático | queda 4 veces mayor | comparar todos con todos |
| O(2ⁿ) | exponencial | **se eleva al cuadrado** | probar todas las combinaciones |

Las constantes no entran. Un algoritmo que hace 3n + 20 pasos es O(n), porque para entradas grandes lo que manda es la n.

Mira los números para sentir el abismo:

```velo fail
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "ni pensarlo"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{potencia:>14}")
}
```

```out
error: 'math' no está definido (¿quisiste decir 'max'?)
  --> main.velo:3:14
   2 | for n in [10, 20, 50, 1000, 1000000] {
   3 |   let logn = math.log2(n)
     |              ^
   4 |   let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "ni pensarlo"
```

¿El programa se detuvo en el compilador? Lee el mensaje que dio y arréglalo tú mismo antes de mirar la respuesta.

<details><summary>Ver el arreglo</summary>

Faltó abrir la caja de herramientas con `use math`:

```velo
use math
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "ni pensarlo"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{potencia:>14}")
}
```

```out
       n   log n     n log n              n²            2ⁿ
      10     3.3          33             100        1.0e+3
      20     4.3          86             400        1.0e+6
      50     5.6         282            2500       1.1e+15
    1000    10.0        9966         1000000   ni pensarlo
 1000000    19.9    19931569   1000000000000   ni pensarlo
```

</details>

2⁵⁰ pasa de mil billones. Una computadora que hace mil millones de pasos por segundo tardaría trece días. Con n = 100, tardaría más que la edad del universo.

## Descubrir el costo leyendo el código

Tres reglas resuelven casi todo:

1. **Un bucle** que pasa por los n elementos: O(n).
2. **Bucles uno dentro del otro**: multiplica. Dos bucles de n dan O(n²).
3. **Bucles uno después del otro**: queda el mayor. O(n) seguido de O(n²) es O(n²).

Y un cuidado: algunas líneas esconden un bucle. `x in lista` recorre la lista. `xs.remove(x)`, `xs.insert(0, x)` y las rebanadas también. Dentro de otro bucle, son un O(n²) disfrazado.

```velo
fn comunes_lento(a, b) = [x for x in a if x in b]        # O(n²): cada "in" recorre b
fn comunes_rapido(a, b) {
  let s = set(b)                                         # O(n) una vez
  return [x for x in a if x in s]                        # cada "in" es O(1)
}
print(comunes_lento([1, 2, 3, 4], [3, 4, 5]), comunes_rapido([1, 2, 3, 4], [3, 4, 5]))
```

```out
[3, 4] [3, 4]
```

## Medir de verdad

Contar pasos da la forma. Para saber si vale la pena tocar algo, mide el tiempo:

```velo live
use time
fn comunes_lento(a, b) = [x for x in a if x in b]
fn comunes_rapido(a, b) { let s = set(b); return [x for x in a if x in s] }

let a = list(0..6000)
let b = list(3000..9000)
print("lento:  {time.measure(fn() => comunes_lento(a, b)).ms:.1f} ms")
print("rápido: {time.measure(fn() => comunes_rapido(a, b)).ms:.1f} ms")
```

## La memoria también es un costo

La manera rápida usó un conjunto extra, del tamaño de la entrada. Cambió **memoria** por **tiempo**. Ese cambio aparece todo el tiempo: guardar resultados para no rehacer cuentas. Casi siempre compensa, pero en aparatos pequeños o con datos inmensos vale la pena pensarlo.

## Cuándo no preocuparse

- Si n es siempre pequeño, cualquier cosa sirve. Ordenar diez nombres con el peor algoritmo lleva microsegundos.
- Primero haz que funcione, después que sea claro, y solo entonces, **si hace falta**, que sea rápido.
- Antes de optimizar, mide. La parte lenta rara vez es la que imaginas.

El científico Donald Knuth lo resumió: la optimización antes de tiempo es la raíz de muchos males. Pero elegir un O(n²) donde cabría un O(n), sabiendo que los datos van a crecer, no es prudencia. Es solo esperar el problema.

## Ejercicios

**1.** ¿Cuál es el costo de cada función?

```velo static
fn a(xs) = xs[0] + xs[-1]
fn b(xs) { var s = 0; for x in xs { s += x }; for x in xs { s -= x }; return s }
fn c(xs) { for x in xs { for y in xs { for z in xs { print(x, y, z) } } } }
fn d(n) { var k = n; while k > 1 { k //= 2 } }
```

<details><summary>Ver la respuesta</summary>

`a` es O(1). `b` es O(n): dos bucles seguidos siguen siendo lineales. `c` es O(n³). `d` es O(log n): cortar por la mitad en cada vuelta es la marca del logaritmo.

</details>

**2.** Dada una lista y un objetivo, di si dos números suman el objetivo. Primero en O(n²), después en O(n).

<details><summary>Ver la respuesta</summary>

```velo
fn suma_dos(xs, objetivo) {
  var vistos = set([])
  for x in xs {
    if objetivo - x in vistos { return [objetivo - x, x] }
    vistos.add(x)
  }
  return nil
}
print(suma_dos([8, 3, 11, 5, 14], 19), suma_dos([1, 2], 10))
```

```out
[8, 11] nil
```

Para cada número, sabemos exactamente cuál falta. Basta preguntar si ya pasó.

</details>

**3.** El programa de abajo une textos en un bucle. ¿Por qué puede volverse lento con cien mil pedazos? ¿Cómo mejorarlo?

```velo static
var todo = ""
for p in pedazos { todo = todo + p + "\n" }
```

<details><summary>Ver la respuesta</summary>

Los textos no cambian, así que cada `+` puede necesitar copiar todo lo que ya había. Sumando las copias, da O(n²). Con `pedazos.join("\n")` el texto se arma de una vez.

</details>

## Resumen

- Cuenta pasos y mira cómo crecen con la entrada.
- O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ): en ese orden, del paraíso al abismo.
- Los conjuntos y los mapas cambian memoria por tiempo.
- Mide antes de optimizar.
