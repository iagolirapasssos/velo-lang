<!-- translated from docs/native.md, sha256 e0e3356cd2e15de8 -->

# Funciones nativas: `@native`

`@native` encima de una función que trabaja con números la compila a WebAssembly en vez de JavaScript. Los bucles con números y listas van más rápido, en el mismo programa, sin instalar ningún compilador, en Node.js, en los ejecutables y en el navegador.

```velo
@native
fn heat(u: [[float]], w: [[float]], steps: int) {
  let n = len(u)
  for _ in 0..steps {
    for i in 1..n - 1 { for j in 1..n - 1 {
      w[i][j] = u[i][j] + 0.2 * (u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j])
    } }
    for i in 1..n - 1 { for j in 1..n - 1 { u[i][j] = w[i][j] } }
  }
}

let plate = [[i == 5 ? 100.0 : 0.0 for j in 0..11] for i in 0..11]
heat(plate, [[0.0 for _ in 0..11] for _ in 0..11], 50)
print(plate[5][5])
```

## El resultado es el mismo

También se crea una versión común de la función. La de WebAssembly trabaja en una copia de las listas y, cuando encuentra algo que no hace exactamente igual (un índice fuera de la lista, un entero por encima de 2^53, un `throw`), la copia se descarta y la versión común se ejecuta desde el principio. Así, los resultados, las listas cambiadas y los errores, con sus líneas, son los que la función tiene sin `@native`. Lo mismo ocurre donde no hay WebAssembly.

Las pruebas del proyecto comparan las dos versiones de cientos de funciones aleatorias, dígito por dígito.

## Qué puede usar

- Parámetros y resultado con tipo: `int`, `float`, `bool`, `[int]`, `[float]` y, como parámetro, `[[float]]` y `[[int]]` (filas del mismo tamaño). `Float64Array` sirve como `[float]`.
- `let`, `var`, `if`, `while`, `loop`, `for` sobre rangos y listas, `break`, `continue`, `return`, `throw` y `[a, b] = [b, a]`.
- Cuentas, comparaciones, `and`, `or`, `not`, `a ? b : c`, `len`, `min`, `max`, `abs`, `sqrt`, `int`, `float`, `round`, las funciones de `Math` y `math`, `rand()` y `random.float()`.
- Otras funciones `@native` del mismo archivo, ella misma incluida, y `let NOMBRE = número` del principio del archivo.
- Listas creadas dentro: `Float64Array(n)` y `[0.0 for _ in 0..n]`. Pueden ser el resultado.

No se pueden usar textos, mapas, clases, `print` ni funciones comunes: el compilador dice dónde. Deja eso fuera y pon solo el cálculo en la función `@native`.

## SIMD y sumas en otro orden

Un bucle simple con floats (`for i in a..b`, con elementos en `i`, `i + 1`, `i * n + j`...) trabaja con dos números a la vez cuando eso no puede cambiar el resultado. Una suma depende del orden de sus términos en los últimos dígitos, así que sigue de uno en uno, a menos que permitas otro orden:

```velo
@native(reorder: true)
fn dot(x: [float], y: [float]) -> float {
  var s = 0.0
  for i in 0..len(x) { s += x[i] * y[i] }
  return s
}
print(dot([1.0, 2.0], [3.0, 4.0]))
```

Los últimos dígitos de `dot` pueden entonces ser distintos de los de la función común.

## Cuánto más rápido

Milisegundos, Node.js 22 y g++ 13 en un ordenador Linux x64. Otros ordenadores dan otros números; mide tu propio programa.

| Programa | C++ `-O2` | C++ rápido | JavaScript | VelloScript | con `@native` |
|---|---|---|---|---|---|
| conjunto de Mandelbrot | 210 | 219 | 222 | 212 | 228 |
| `fib(38)` recursivo | 92 | 87 | 392 | 456 | 294 |
| 5 cuerpos y gravedad | 102 | 107 | 186 | 234 | 211 |
| matrices 500 x 500 | 55 | 26 | 183 | 346 | 40 |
| calor en una cuadrícula, listas de listas | 96 | 63 | 495 | 5381 | 96 |
| modelo de Ising | 229 | 203 | 479 | 1344 | 681 |
| integral de sin y exp | 199 | 43 | 249 | 238 | 269 |
| producto escalar, `reorder: true` | 236 | 61 | 365 | 2164 | 88 |
| Collatz, números enteros | 216 | 220 | 1455 | 1719 | 207 |

De media, `@native` tardó 1,25 veces el tiempo de C++ `-O2`, y la función común, 5 veces. Ayuda más con listas y números enteros, y poco donde el programa ya eran cuentas simples con pocas variables. Cómo se midió cada número, más sobre cada programa y los propios programas: [Optimizaciones y mediciones de velocidad](benchmarks.html).

## Cuándo no ayuda

- **Funciones cortas que reciben listas largas.** Las listas se copian al entrar, y al volver cuando cambian. Leer un elemento de una lista con un millón es más lento que antes. `Float64Array` se copia mucho más rápido que una lista.
- **Funciones que siempre se detienen a medias**, como una que lee después del final de la lista o cuyos enteros pasan de 2^53. Después de 8 veces seguidas solo se usa la versión común.
- **Las primeras llamadas en un navegador.** Los navegadores compilan WebAssembly de forma rápida y poco optimizada al principio, así que las 10 primeras llamadas usan la versión común. Una función que se llama una sola vez, y tarda mucho, no gana nada ahí.

`VELO_NATIVE=0 velo run program.velo` ejecuta solo las versiones comunes, para comparar el tiempo.
