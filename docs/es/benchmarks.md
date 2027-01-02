<!-- translated from docs/benchmarks.md, sha256 a18312891c84ab03 -->

# Optimizaciones y mediciones de velocidad

Qué hace rápido a VelloScript, cuánto gana cada programa, dónde todavía pierde y cómo repetir las mediciones. Para acelerar tu propio programa, empieza por [Hacer más rápidos los programas](optimizing.html).

## Resumen

- Un bucle sobre números, escrito de la manera común, tardó de media 1,45 veces el tiempo de C++ compilado con `-O2`, en 9 programas. En la 1.11.0 tardaba 5 veces. Desde la 1.13.0 el compilador hace una versión en WebAssembly de esos bucles [sin que nadie lo pida](native.html#bucles-que-no-necesitan-marca).
- Una función marcada con [`@native`](native.html) tardó 1,24 veces, y el JavaScript escrito a mano, 2,3 veces.
- Entre programas cambia mucho: desde un tiempo igual al de C++, o menor, en los que usan listas y números enteros, hasta 3 a 5 veces el tiempo en el recursivo y en el modelo de Ising.
- C++ con la orden de usar todo lo que tiene el procesador (`-O3 -march=native -ffast-math`) sigue siendo más rápido en la mayoría, hasta 6 veces.
- En la biblioteca `velloscience`, los autovalores de una matriz de 800 x 800 pasaron de 39 s a 0,7 s. NumPy lo hace en 0,12 s.

## Nueve programas en cuatro versiones

Milisegundos; menos es mejor.

| Programa | C++ `-O2` | C++ rápido | JavaScript | VelloScript | con `@native` |
|---|---|---|---|---|---|
| conjunto de Mandelbrot | 209 | 225 | 224 | 229 | 225 |
| `fib(38)` recursivo | 91 | 71 | 307 | 465 | 293 |
| 5 cuerpos y gravedad | 104 | 111 | 166 | 201 | 204 |
| matrices 500 x 500 | 60 | 29 | 186 | 46 | 43 |
| calor en una cuadrícula, listas de listas | 102 | 63 | 459 | 101 | 98 |
| modelo de Ising | 214 | 203 | 415 | 615 | 571 |
| integral de sin y exp | 198 | 44 | 248 | 219 | 259 |
| producto escalar, `reorder: true` | 197 | 49 | 293 | 262 | 88 |
| Collatz, números enteros | 221 | 227 | 1454 | 177 | 204 |

*C++ rápido* es `-O3 -march=native -ffast-math`, que puede cambiar los últimos dígitos de los resultados. Las otras versiones dieron los mismos resultados.

Cómo leer la tabla:

- **Calor, matrices y Collatz** son los que más ganan, con o sin `@native`. La comprobación de los índices se hace una sola vez, antes del bucle, y los bucles simples trabajan con dos números a la vez. Collatz gana con los enteros de verdad: JavaScript calcula los restos con números con decimales.
- **Mandelbrot, la integral y los 5 cuerpos** ganan poco o nada. Son cuentas con pocas variables, que JavaScript ya compila bien, y `sin` y `exp` son las mismas funciones en todas las versiones.
- **Fibonacci** es solo llamadas a funciones, sin bucle, así que la versión común sigue en JavaScript. **Ising** salta por la lista con índices y números al azar que no se pueden conocer antes del bucle: aquí el JavaScript escrito a mano todavía es más rápido.
- **El producto escalar** con `reorder: true` es más rápido que C++ `-O2` porque permite sumar en otro orden, algo que C++ solo hace cuando se le pide. El bucle común nunca cambia el orden, así que mantiene los mismos últimos dígitos.

## Programas de todos los días

Milisegundos de programas escritos como lo haría un principiante, sin tipos y sin `@native`. Están en [`bench/everyday`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/everyday).

| Programa | 1.12.0 | 1.13.0 |
|---|---|---|
| producto de matrices de 300 x 300, listas de listas | 278 | 74 |
| juego de la vida, 400 x 400, 100 pasos | 2453 | 454 |
| 300 cuerpos en una clase, 100 pasos | 312 | 42 |
| mayor parte común de dos listas de 3.000 elementos | 363 | 286 |
| suma de los primos hasta un millón | 352 | 134 |
| pi con 20 millones de puntos, fuera de toda función | 710 | 303 |
| ordenación de burbuja de 6.000 números | 127 | 85 |
| criba de los primos hasta 5 millones | 131 | 148 |

La criba no gana: es una pasada simple por una lista larga, y copiar la lista cuesta tanto como el bucle. Textos, mapas, objetos y ordenación ya estaban cerca del JavaScript escrito a mano; lo que estaba atrás ahora también lo está: `for i, x in xs` pasó de 13 ms a 1 ms con 300.000 elementos, y una cola de 200.000 pasos, de 15 ms a 3 ms.

## Matrices

Milisegundos de las funciones de `velloscience`, con matrices al azar. NumPy 2.5 usa OpenBLAS, escrita a mano para cada procesador.

| Filas | Operación | VelloScript 1.10.1 | VelloScript 1.11.0 | NumPy, 1 hilo |
|---|---|---|---|---|
| 100 | `matmul` | 2,8 | 1,5 | 0,1 |
| 100 | `solve` | 8,0 | 3,8 | 0,1 |
| 100 | `eigh` | 126 | 8,5 | 0,8 |
| 200 | `matmul` | 21 | 3,2 | 0,4 |
| 200 | `solve` | 58 | 4,1 | 0,3 |
| 200 | `eigh` | 547 | 9,5 | 3,5 |
| 400 | `matmul` | 203 | 18 | 3,0 |
| 400 | `solve` | 253 | 27 | 1,9 |
| 400 | `eigh` | 4262 | 61 | 17 |
| 800 | `matmul` | 1703 | 109 | 23 |
| 800 | `solve` | 1957 | 115 | 13 |
| 800 | `eigh` | 39111 | 720 | 115 |

NumPy todavía es de 5 a 9 veces más rápido con 800 filas, y la distancia es mayor con matrices pequeñas. Para matrices más grandes, o para muchas, llama a NumPy con [`extern py`](interop.html).

## Qué se hizo

En las funciones marcadas con `@native`:

- **WebAssembly hecho por el propio compilador**, sin otro programa que instalar. El navegador, Node.js y los ejecutables lo convierten en código de máquina.
- **Números enteros de verdad.** Un `int` es un entero de 64 bits, y no un número con decimales. La comprobación de que queda por debajo de 2^53 se hace una vez para toda la expresión, como `i * n + j`, y se omite en los contadores que no pueden llegar allí.
- **División y resto por un número fijo** (`x % 2`, `x // 10`) usan un código más corto que el general.
- **Dos números a la vez (SIMD)** en bucles simples con `float`, cuando las listas no se solapan y el orden no importa. Los límites de las listas se comprueban una vez, antes del bucle.
- **Menos saltos**: la condición del bucle está al final, y `and` y `or` saltan directamente a donde llevan.
- **La versión buena desde el principio** en Node.js, que de otro modo empezaría con una hecha deprisa y más lenta, y no saldría de ella en medio de un bucle largo.
- **Una salida en lugar de una respuesta equivocada**: lo que WebAssembly haría de otra forma lo detiene, y la versión común se ejecuta desde el principio. Mira [El resultado es el mismo](native.html#it-gives-the-same-result).

En las bibliotecas:

- **Matrices en un solo bloque de memoria**, con bucles SIMD. Los productos y los sistemas se hacen en trozos que caben en la caché del procesador.
- **Bibliotecas compiladas una vez**: `velo run` las guarda en una carpeta temporal privada. Un programa con `use velloscience` empieza y termina en 82 ms; en la 1.10.1 tardaba 252 ms.

## Cómo se midió

- Una máquina virtual con 2 núcleos de un Intel Xeon de 2,1 GHz, Linux x64, Node.js 22.24, g++ 13.3, el 1 de enero de 2027, con el código de la versión 1.13.0. Las tablas de matrices son de la 1.11.0.
- Nueve programas: cada proceso hace el trabajo 3 veces y se queda con la mejor. La tabla tiene el valor central de 7 procesos, con las versiones por turnos. Esta máquina es compartida, y entre el más rápido y el más lento de los 7 la diferencia pasó del 20% varias veces. Los programas de todos los días: el valor central de 5.
- Matrices: el valor central de 5 ejecuciones. Arranque: el central de 11.
- Las medias son geométricas, del tiempo dividido por el de C++ `-O2`.
- El tiempo de compilar no se incluye. C++ compila antes; VelloScript y JavaScript se calientan en la primera de las 3 ejecuciones.
- Los programas son pequeños y los eligió quien hizo `@native`. Muestran cuánto gana cada tipo de bucle, no la velocidad de una aplicación entera. Los navegadores no se midieron.

## Repite las mediciones

Los programas están en el repositorio, en [`bench/native`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/native) y [`bench/linalg`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/linalg). Sin `g++` ni `clang++`, las columnas de C++ se omiten.

```sh
git clone https://github.com/iagolirapasssos/velo-lang
cd velo-lang
npm install
node scripts/bundle.mjs
node bench/native/run.mjs 7
node bench/native/run.mjs 7 heat ising
node src/cli/velo.js run bench/linalg/linalg.velo
```

El número es cuántos procesos ejecutar para cada versión, y los nombres que siguen eligen los programas. El script también avisa cuando dos versiones no dan el mismo resultado. Para comparar programas tuyos, usa [`velo bench`](cli.html#measuring-speed).
