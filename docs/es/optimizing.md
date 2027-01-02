<!-- translated from docs/optimizing.md, sha256 cd8ce3b27b362884 -->

# Hacer más rápidos los programas

La mayoría de los programas VelloScript son rápidos sin ningún esfuerzo. Cuando uno sea lento, sigue estos pasos en orden.

## 1. Primero, mide

Descubre qué es lento antes de cambiar el código. Mide una parte del programa con `time.measure`:

```velo
use time

fn slow_part() {
  var total = 0
  for i in 0..1000000 { total += i % 7 }
  return total
}

let r = time.measure(slow_part)
print("{r.value} in {r.ms:.1f} ms")
```

Otras herramientas:

- `velo run --time app.velo` muestra cuánto tardó la compilación.
- `velo bench app.velo app.js app.py app.cpp` compara el mismo programa en cuatro lenguajes. Mira [Medir la velocidad](cli.html#measuring-speed).

## 2. Da tipos a los números

Cuando el compilador sabe que un valor es un número, escribe una cuenta simple en lugar de un código general que también se ocupa de textos y listas. Da tipos a los parámetros, a los resultados y a los campos de clase que hacen cuentas:

```velo
fn distance(x: float, y: float) -> float {
  return (x * x + y * y) ** 0.5
}

class Particle {
  x: float = 0.0
  y: float = 0.0
  speed: float = 1.0
}
```

Las variables que solo reciben números, y los contadores de los bucles, los descubre el compilador sin ayuda.

Las listas de números funcionan igual. Escribe `[float]` o `[int]` en un parámetro o una variable, y leer o cambiar sus elementos (`c[i * n + j] += x`) se vuelve una cuenta simple, con una revisión rápida de que el índice está dentro de la lista:

```velo
fn matmul(a: [float], b: [float], n: int) -> [float] {
  var c: [float] = [0.0 for _ in 0..n * n]
  for i in 0..n { for k in 0..n {
    let aik = a[i * n + k]
    for j in 0..n { c[i * n + j] += aik * b[k * n + j] }
  } }
  return c
}
```

Los objetos de una clase sin `init` se crean directamente, así que crear muchos objetos pequeños (nodos de un árbol, puntos) es rápido.

Incluso sin tipos, `+`, `-` y `*` con dos números son cuentas simples: el compilador pone una prueba rápida, y solo los textos, las listas y los objetos pasan por el código general. Las variables que cambia un bucle, como `x` e `y` en un bucle de Mandelbrot, se reconocen como números aunque dependan de un `let` dentro del bucle.

## 3. Usa las formas rápidas

| Más lento | Más rápido | Por qué |
|---|---|---|
| `var i = 0` y `while i < n { ...; i += 1 }` en una lista | `for i in 0..n { ... }` | se vuelve un bucle de conteo simple |
| `list.push(x)` uno por uno para un tamaño fijo | `[0 for _ in 0..n]` | se hace de una sola vez |
| `text = text + piece` en un bucle largo | junta los trozos en una lista y después usa `pieces.join(", ")` | unir una sola vez copia menos |
| buscar en una lista con `x in big_list` muchas veces | `let s = set(big_list)` y después `x in s` | un conjunto encuentra los elementos al instante |
| `sort` dentro de un bucle | ordenar una vez, después del bucle | |
| llamar a Python o C++ dentro de un bucle | un solo bloque `extern` que hace el bucle entero | cada llamada inicia el otro lenguaje |

## 4. Genera la versión final

Las revisiones que detectan tipos equivocados mientras el programa se ejecuta cuestan un poco de tiempo. Cuando el programa esté probado, quítalas. Con `--release`, el compilador también confía en los tipos que escribiste, así que una lista `[float]` debe tener de verdad solo números:

```sh
velo run --release app.velo
velo build app.velo --exe --release
```

## 5. Pasa la parte pesada a C++

Los bucles sobre números y listas de números ya van [solos](native.html#bucles-que-no-necesitan-marca) a WebAssembly. Marca la función con [`@native`](native.html) para estar seguro, o cuando no tiene bucle: muchas veces se acerca a C++ sin salir de VelloScript.

Para cálculos pesados con muchos datos, escribe solo esa parte en C++. C++ compila a código de máquina y es el más rápido de los lenguajes con los que trabaja VelloScript. El C++ compilado queda en caché, así que solo se compila una vez:

```velo
let n = 50000000
let total = extern cpp(n) {
  long long s = 0;
  for (long long i = 0; i < n; i++) s += i % 7;
  cout << s;
}
print(total)
```

Mira [Usar bibliotecas de otros lenguajes](libraries.html#c) para archivos C++ y opciones del compilador.

## 6. Mira el código generado

`velo emit app.velo` muestra el JavaScript que escribe VelloScript. En el playground, el botón JS lo muestra. Las líneas simples como `total += i % 7;` quieren decir que el compilador descubrió los tipos. Las líneas con `__v.add(...)` o `__v.idx(...)` quieren decir que no: pon un tipo ahí.

## ¿Qué tan rápido es VelloScript?

VelloScript compila a JavaScript que se ejecuta en el motor V8, que convierte el código más usado en código de máquina. Con tipos, la mayoría de los programas tarda más o menos lo mismo que el JavaScript escrito a mano. Los bucles largos sobre números van [solos](native.html#bucles-que-no-necesitan-marca) a WebAssembly, y por lo general son más rápidos que eso. Las mediciones están en [Optimizaciones y mediciones de velocidad](benchmarks.html). Mira la tabla en [Cómo funciona el compilador](compiler.html#speed).
