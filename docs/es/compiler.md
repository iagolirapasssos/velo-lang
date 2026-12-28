<!-- translated from docs/compiler.md, sha256 828dea5169ceeb0d -->

# Cómo funciona el compilador

El compilador de VelloScript está escrito desde cero. Tiene cuatro etapas:

1. **Analizador léxico** (`src/compiler/lexer.js`): lee los caracteres y produce símbolos: nombres, números, textos con partes `{}`, operadores y fines de línea. Una línea nueva termina la instrucción, excepto dentro de corchetes y paréntesis, después de un operador, o antes de una línea que empieza con `.` o `|>`.
2. **Analizador sintáctico** (`src/compiler/parser.js`): escrito a mano, desciende por la gramática con la precedencia de los operadores y construye el árbol sintáctico.
3. **Revisión y generación de código** (`src/compiler/codegen.js`): recorre el árbol con los ámbitos. Señala nombres que no existen (con sugerencias), cambios en constantes `let`, nombres repetidos, `break` fuera de bucles, `await` fuera de `async fn`, valores literales de tipo equivocado y módulos desconocidos. Después genera JavaScript moderno.
4. **Entorno de ejecución** (`src/runtime/`): aporta las funciones incorporadas, los 52 módulos estándar, la igualdad por contenido, los índices seguros, los formatos y los puentes con Python y C++.

## Velocidad

El compilador descubre los tipos de los valores cuando puede: números y textos escritos en el código, variables que solo reciben números, contadores de bucles, parámetros y resultados de funciones con tipo, y campos de clase con tipo (`x: float = 0.0`). Donde conoce el tipo, genera cuentas simples, buenas para la máquina, en lugar de funciones auxiliares generales.

Medido con `node bench/run.mjs` (mediana de 5 ejecuciones, Node.js 22, en milisegundos):

| Programa | Primera versión de VelloScript 1.0 | VelloScript ahora | JavaScript escrito a mano |
|---|---|---|---|
| bucles (20 millones de pasos) | 129 | 49 | 48 |
| física nbody (campos con tipo) | 240 | 21 | 19 |
| textos (300 mil elementos) | 128 | 109 | 79 |
| listas (1 millón de elementos) | 58 | 58 | 34 |
| fib(30) | 14 | 14 | 10 |
| entrenamiento de red neuronal (`bench/ai.velo`) | - | 594 | - |

Para comparar VelloScript con JavaScript, Python y C++ en tu computadora, usa [`velo bench`](cli.html#measuring-speed).

Consejos para el código más rápido:

- Da tipo a los parámetros y al resultado cuando la función hace cuentas: `fn fib(n: int) -> int`.
- Da tipo a los campos de las clases: `x: float = 0.0`.
- Da tipo a los totales acumulados: `var total: float = 0.0`. Una `var` con tipo mantiene rápidas las cuentas en todo bucle que la cambia.
- Compila con `--release` para quitar la revisión de tipos durante la ejecución.

Otros detalles:

- Los bucles `for` numéricos sobre rangos se vuelven bucles de conteo simples.
- Las comparaciones con valores literales se vuelven comparaciones estrictas; las demás usan la igualdad por contenido.
- El código generado se ejecuta en un compilador just-in-time (V8 en Node.js y Chrome, JavaScriptCore en Bun y Safari), que convierte en código de máquina las partes más usadas.
- `--release` quita la revisión de tipos durante la ejecución.
- Los source maps unen el código generado con las líneas de VelloScript, así que los errores apuntan a tu código.

Mira el código generado cuando quieras con `velo emit file.velo`, o con el botón "JS" en el playground.

## Destinos

| Destino | Cómo |
|---|---|
| Terminal | `velo run` compila a una carpeta de caché y ejecuta al instante |
| Archivos para Node.js | `velo build` escribe archivos `.mjs` y un archivo con el entorno de ejecución |
| Ejecutable nativo | `velo build --exe` une todo en un archivo con Bun |
| Navegador | el playground compila y ejecuta el código en la página |

## El ejecutable de VelloScript

Los ejecutables de `velo` para Windows, Linux y macOS los construye GitHub Actions en cada versión (`.github/workflows/release.yml`). El playground se construye y se publica en GitHub Pages con `.github/workflows/pages.yml`.
