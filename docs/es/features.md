<!-- translated from docs/features.md, sha256 76d72e5f3a6d92db -->

# Qué tiene VelloScript

Una lista más larga de lo que viene con VelloScript. Para un primer vistazo, mira el [README](https://github.com/iagolirapasssos/velo-lang#readme) y [Primeros pasos](getting-started.html).

- **Creado desde cero** para ser legible: sin punto y coma, sin `new`, valores dentro del texto con formatos, rangos, `and`/`or`/`not`.
- **Compilado y revisado** antes de ejecutarse: los nombres que no existen (con "did you mean"), los cambios en constantes, `break`/`return`/`await` fuera de lugar, los valores literales de tipo equivocado y los módulos desconocidos son errores de compilación que muestran el trozo de código.
- **Moderno**: clases y herencia, clases de datos, enums, coincidencia de patrones con condiciones, async/await, generadores, decoradores, `defer`, pipes (`|>`), comprensiones, desestructuración, acceso seguro (`?.`), valor por defecto para nil (`??`), argumentos con nombre y con valor por defecto, métodos de operador, tipos opcionales.
- **Rápido**: compila a JavaScript optimizado que se ejecuta en un motor JIT, con source maps; `velo build --exe` genera un único ejecutable nativo.
- **Se entiende con otros lenguajes**:
  - JavaScript: todos los objetos globales de JS y los paquetes npm (`use js "lodash" as _`), `extern js { }` en medio del código y `velo run app.js`.
  - Python: `extern py(vars) { ... }` ejecuta Python de verdad y devuelve `result`; `use py "numpy" as np`; `velo run script.py`.
  - C++: `extern cpp(vars) { ... }` compila C++17 de verdad (con caché); `use cpp "./fast.cpp"`; `velo run main.cpp`.
- **Su propia biblioteca de IA** (`use ai`): tensores, redes neuronales con retropropagación y Adam, dropout, modelos guardados en archivo, regresión lineal, KNN, k-means, naive Bayes, TF-IDF, generación de texto con Markov y clientes para OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter y Ollama.
- **Aplicaciones, 3D y web, todo en VelloScript**: `ui` (ventanas y aplicaciones con estado, campos, listas, tablas y gráficos; `velo run` abre una ventana), `g3d` (motor 3D escrito desde cero: WebGL con alternativa por software, mallas, luces, cámara orbital, modelos .obj) y `velo.js` (ejecuta `<script type="text/velo">` en páginas web en lugar de JavaScript; hay un ejemplo listo en la documentación).
- **Bibliotecas escritas en VelloScript**: `use velloquantum` (circuitos cuánticos, con base en Qiskit de IBM), `use vellogame` (juegos 2D, con base en pygame de Pete Shinners y su comunidad), `use vellomobile` (aplicaciones móviles, con base en Capacitor del equipo de Ionic), y también validate, fraction, complex, cache, markdown, cli y trie. Todas las funciones están en la [referencia de las bibliotecas](libs-reference.html). Mira [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) y [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
- **Programas paralelos**: `parallel` ejecuta funciones de VelloScript en todos los núcleos de la CPU con memoria compartida, y en varias computadoras con `velo worker` (mira los ejemplos 20 y 21, del modelo de Ising).
- **Criptografía poscuántica**: `crypto.pq` tiene ML-KEM (Kyber), ML-DSA (Dilithium), SLH-DSA (SPHINCS+) y X-Wing, los estándares del NIST, en la terminal, los ejecutables y las páginas web (mira el ejemplo 24 y [poscuántica](post-quantum.html)).
- **Materiales**: `tightbinding` calcula las propiedades electrónicas, ópticas, de transporte y mecánicas de los materiales con el método tight-binding, del grafeno y los nanotubos al silicio, con parámetros publicados. Mira [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).
- **Bibliotecas de ciencia**: `velloscience`, `physics`, `chemistry`, `biology` y `medicine`, transcritas de SciPy, Biopython, lifelines y chempy, comprobadas con ellas, y que funcionan dentro de workers y clústeres de `parallel` (mira [Bibliotecas escritas en VelloScript](velo-libs.html)).
- **52 módulos estándar**: ai, ui, g3d, dom, parallel, mem, math, text, lists, maps, sets, json, csv, time, date, random, regex, fs, path, os, env, process, http (cliente y servidor), url, crypto, base64, uuid, color, vector, matrix, stats, test, log, term, queue, stack, heap, graph, collections, bits, iter, async, events, format, sort, geometry, units, money, storage.
- **En todas partes**: ejecutables para Windows, Linux (x64, ARM64) y macOS (Apple Silicon, Intel), y también un playground en el navegador.
- **En varios idiomas**: mensajes del compilador, de la ejecución y de la línea de comandos en inglés, portugués y español (`--lang es` o `VELO_LANG`). El sitio está en los tres.
- **Bibliotecas de IA sin conexión escritas en VelloScript**: `learn` (árboles, bosques, vecinos más cercanos, regresión), `neural`, `vision`, `hearing`, `language` y `agents`, sin internet (mira [Bibliotecas de VelloScript](velo-libs.html)).
