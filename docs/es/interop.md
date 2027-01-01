<!-- translated from docs/interop.md, sha256 926e43f26f3e92a7 -->

# Interoperabilidad: JavaScript, Python y C++

VelloScript es un lenguaje propio, con su sintaxis, su compilador y su biblioteca estándar. También fue hecho para trabajar con los tres lenguajes más usados, para que aproveches lo que ya existe.

| | JavaScript | Python | C++ |
|---|---|---|---|
| Usar bibliotecas | `use js "pkg"` (npm, módulos de Node, esm.sh en la web) | `use py "module"` | `use cpp "./file.cpp"` |
| Escribir código en medio | `extern js { ... }` | `extern py(vars) { ... }` | `extern cpp(vars) { ... }` |
| Ejecutar programas enteros | `velo run app.js` | `velo run script.py` | `velo run main.cpp` |
| Necesita | nada (ya viene incluido) | Python 3 en el PATH (en el navegador, carga Pyodide) | `g++` o `clang++` (solo en la terminal) |

## JavaScript

VelloScript compila a JavaScript, así que JavaScript es nativo:

- Todos los objetos globales de JavaScript funcionan: `Math`, `JSON`, `Date`, `Promise`, `fetch`, `document` (en el navegador) y más. VelloScript pone el `new` por ti al llamar a clases de JavaScript, como `Date()` y `Map()`; también puedes escribir `new Thing()`.
- `use js "name" as x` importa cualquier paquete npm (instalado con `npm install` en la carpeta del proyecto) o módulo de Node.js, como `"node:fs"`. En el navegador, los paquetes vienen de esm.sh.
- `extern js { ... }` inserta código JavaScript tal como está.
- `use js "pkg" { default as x }` toma la exportación por defecto de un paquete que también tiene otros nombres.
- `velo run file.js` ejecuta un programa JavaScript directamente en el mismo motor.
- Los archivos JavaScript pueden usar los de VelloScript con un empaquetador ([Vite](web.html#bigger-projects-vite)): `import { Box } from "./shapes.velo"`, y `new Box(3)` funciona como en cualquier clase.

```velo
use js "node:crypto" as nodecrypto
print(nodecrypto.randomUUID())

let shuffled = extern js { [1, 2, 3, 4].sort(() => Math.random() - 0.5) }
```

El valor que entrega `extern js` es el propio valor de JavaScript, no una copia: cambiar un campo de un objeto devuelto lo cambia también en JavaScript, y los getters siguen funcionando. En cambio, los valores que vienen de JSON, Python y `parallel` se vuelven mapas de VelloScript.

Los mapas de VelloScript no tienen `constructor` y no son `instanceof Object`, así que una clave puede tener cualquier nombre. Algunos paquetes miran eso; `to_js(x)` les entrega objetos comunes de JavaScript, en todos los niveles: `finalize(to_js({kind: 1, tags: []}))`.

### Convertir JavaScript en VelloScript

`velo convert app.js` escribe `app.velo` a su lado, y `velo convert src -o new_src` convierte una carpeta. Conserva los comentarios y la organización, usa las formas cortas de VelloScript (`for i in 0..n`, `match`, `get`, `"{name}"`) y lista las líneas que hay que revisar: los lugares donde los dos lenguajes son distintos y el código por sí solo no dice cuál necesita el programa.

| En JavaScript | En VelloScript |
|---|---|
| `if (list)` es verdadero para una lista vacía | una lista, un mapa o un conjunto vacío es falso: escribe `if list != nil` cuando solo quieras saber si existe |
| `a === b` en objetos pregunta si son el mismo objeto | `==` compara el contenido; `same(a, b)` pregunta si son el mismo |
| `xs[99]` es `undefined`, y `xs[-1]` también | `xs[99]` es un error (`xs?.[99]` es nil) y `xs[-1]` es el último elemento |
| `-1 % 5` es `-1` | `-1 % 5` es `4` |
| `null` y `undefined` | solo `nil` |

Después, `use js "velo-lang/convert/watch"` como primera línea del programa convertido (con `npm install velo-lang` en su carpeta) escribe un aviso cada vez que una línea da una respuesta distinta de la que daría JavaScript, mientras el programa se ejecuta. Quita esa línea cuando ya no aparezca ningún aviso.

## Python

`extern py(a, b) { ... }` ejecuta código Python de verdad. Los nombres entre paréntesis se pasan a Python. Si el código crea una variable llamada `result`, esta es el valor del bloque. Todo lo que el código imprime se muestra. El programa espera a Python, así que `extern py` (y `extern cpp`) se puede usar en el nivel principal o dentro de una `async fn`; en una `fn` común es un error al compilar el programa.

```velo
let words = ["velo", "python", "cpp"]
let lengths = extern py(words) {
  result = {w: len(w) for w in words}
}
print(lengths)   # {velo: 4, python: 6, cpp: 3}
```

`use py "module" as m` permite llamar a funciones de Python como si fueran de VelloScript:

```velo
use py "math" as pymath
print(pymath.factorial(20))
use py "numpy" as np          # cualquier paquete instalado
print(np.mean([1, 2, 3]))
```

En la terminal, los valores pasan de un lenguaje al otro como JSON (números, textos, booleanos, listas, mapas). `velo run script.py` ejecuta un archivo Python con el Python que tienes instalado. En el playground del navegador, Python se ejecuta con Pyodide; allí, pon `await` antes de las llamadas a módulos: `await pymath.factorial(5)`.

## C++

`extern cpp(a, b) { ... }` compila y ejecuta código C++17 con `g++` o `clang++`. Las cabeceras comunes ya están incluidas y `using namespace std` ya está definido. Los valores de VelloScript se vuelven constantes de C++ (`long long`, `double`, `std::string`, `bool`, `std::vector`). El código compilado queda en caché, así que la segunda ejecución es inmediata.

```velo
let n = 40
extern cpp(n) {
  long long a = 0, b = 1;
  for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
  cout << "fib(" << n << ") = " << a << endl;
}

let sorted_text = extern cpp {
  vector<int> v = {5, 2, 9};
  sort(v.begin(), v.end());
  for (int x : v) cout << x << " ";
}
print(sorted_text.words())
```

Cuando el bloque se usa como valor, lo que imprime es el valor (un texto). Si el código tiene `int main()`, se usa como el programa entero. `velo run main.cpp` compila y ejecuta un archivo C++. Define la variable de entorno `CXX` para elegir el compilador.

Programas completos que usan los dos juntos: [Python y C++ en el mismo programa](python-and-cpp.html).

## Qué significa "compatible"

VelloScript no lee la sintaxis de JavaScript, Python o C++ como si fuera VelloScript. Cada lenguaje mantiene su sintaxis y se ejecuta con su propio motor (el motor de JavaScript dentro de VelloScript, tu Python, tu compilador de C++), y VelloScript los une: el mismo comando para ejecutar, valores que pasan de uno a otro y bibliotecas que se pueden usar desde código VelloScript. Así, los programas de cada lenguaje siguen funcionando exactamente como esperan sus autores.
