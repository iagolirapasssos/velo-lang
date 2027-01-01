<!-- translated from docs/research.md, sha256 7544c1d1e6fa5cac -->

# Investigación confiable

Esta página es para quienes van a publicar lo que calcula un programa: cómo trata VelloScript los datos que faltan, los números aleatorios, los dígitos y las versiones, qué se comprobó y qué no.

## Datos que faltan

`nan` es un valor que no se conoce, y la estadística de datos que no se conocen tampoco se conoce. `stats.median`, `stats.percentile`, `min`, `max` y las pruebas de `velloscience` responden `nan` cuando hay uno en los datos. `sorted` pone los `nan` después de los números. Para dejar fuera los valores que faltan, dilo:

```velo
use stats
use velloscience as sp

let dose = [1.0, 2.0, nan, 4.0, 5.0]
let effect = [2.1, 3.9, 6.2, nil, 9.8]
let [x, y] = stats.clean(dose, effect)     # solo los pares en que existen los dos
print(len(x), sp.pearsonr(x, y).statistic)
print(stats.summary(dose).missing)
```

Escribe en el artículo cuántos valores quedaron fuera: `stats.summary(xs).missing` los cuenta.

## Números aleatorios que se repiten

`random.seed` fija todos los números aleatorios del programa, también `rand()`, `list.shuffled()` y los que se sortean dentro de `parallel.map`. Una tarea recibe números que dependen de la semilla y de su lugar en la lista, no del núcleo en que se ejecutó, así que el resultado es el mismo en 2 núcleos y en 64:

```velo
use random
use parallel

random.seed("experiment 7")
let tries = await parallel.map(fn(i) => random.gauss(), [1, 2, 3, 4])
print(tries)
```

`parallel.ranges` y `pool.each` reparten el trabajo según la cantidad de núcleos, así que ahí los números cambian con ella. En una simulación larga usa un generador propio, cuyo estado se puede guardar en un archivo y retomar después:

```velo
use random

let g = random.generator(2026, 3)          # semilla 2026, secuencia 3
let first = g.gausses(1000)
let saved = g.state()
let a = g.float()
print(g.restore(saved).float() == a)
```

`random.seed` con un número entero mantiene el generador que VelloScript siempre tuvo (mulberry32, 32 bits de estado), bueno para juegos y clases. `random.generator`, las semillas de texto y las tareas de `parallel` usan sfc32, con 128 bits de estado y 53 bits aleatorios en cada número: prefiérelos en simulaciones.

## Dígitos

`print` y `str` muestran 15 dígitos, por eso `0.1 + 0.2` aparece como `0.3`. Los archivos guardan todos: `csv.write`, `json.write` y `frame.save` escriben números que al leerlos son exactamente iguales. Cuando escribas un archivo por tu cuenta, usa `repr(x)`.

## Qué versión hizo este resultado

Un resultado pertenece a una versión de VelloScript y, cuando se ejecuta desde npm, a una versión de Node.js. Escribe las dos en el artículo e instala esa versión por su número para repetir el trabajo:

```sh
velo version
node --version
npm install -g velo-lang@VERSION
```

El lenguaje usa las funciones elementales del motor de JavaScript (`Math.pow`, `Math.exp`), cuyo último dígito puede cambiar entre versiones. `solve_ivp` evita la que se vio cambiar, pero los últimos dígitos de tus propias fórmulas aún pueden ser distintos.

## Qué se comprobó

| Parte | Comparada con |
|---|---|
| funciones especiales, distribuciones, pruebas estadísticas | SciPy 1.18 y mpmath, miles de valores aleatorios |
| `curve_fit` | los 26 problemas no lineales del NIST que están en el paquete NISTnls, con 2 puntos de partida cada uno: 50 de 52 dan 6 o más dígitos correctos |
| `linalg` | NumPy y SciPy, tamaños de 1 a 200, matrices singulares, altas y anchas |
| `solve_ivp` | soluciones exactas, y SciPy con tolerancias menores |
| teoría del funcional de la densidad en `tightbinding` | las energías totales de eminus 3.3 para H2, CH4 y N2, con hasta 0,01 eV de diferencia |

Los dos ajustes que fallan parten de muy lejos de la respuesta. En uno de ellos (MGH17), `curve_fit` se detiene en otro valle y dice `success: true`, como hace SciPy: prueba siempre más de un punto de partida y mira la curva.

## Qué no se comprobó

- Nadie de fuera del proyecto ha revisado todavía estas bibliotecas. Repite los números principales de un artículo en otro programa.
- La teoría del funcional de la densidad se comparó en moléculas pequeñas, no en sólidos.
- `medicine`, `biology` y `chemistry` se comparan con lifelines, Biopython y chempy solo en las pruebas del propio proyecto. No son dispositivos médicos.

## Cómo citar

El archivo `CITATION.cff` del repositorio dice cómo citar VelloScript, y GitHub lo muestra en "Cite this repository". Cita también el origen del método: los comentarios de cada biblioteca lo nombran.
