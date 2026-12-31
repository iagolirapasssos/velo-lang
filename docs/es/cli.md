<!-- translated from docs/cli.md, sha256 fc8aac79466a55da -->

# Línea de comandos (CLI)

```
velo                        Abre el editor interactivo (velo repl hace lo mismo)
velo run <archivo> [args]   Compila y ejecuta (también archivos .js, .py, .cpp)
velo build <archivo> [opciones] Compila a archivos JavaScript en dist/
    -o <carpeta>            Carpeta de salida (por defecto: dist)
    --exe                   Genera también un ejecutable nativo (necesita Bun)
    --target <destino>      Compila para otro sistema: bun-windows-x64, bun-linux-x64, bun-linux-arm64, bun-darwin-arm64, bun-darwin-x64
    --release               Quita las revisiones de tipo durante la ejecución, para la velocidad máxima
velo check <archivo>        Busca errores y problemas de tipo sin ejecutar, también en los archivos locales que usa (código de salida 1 si hay alguno)
    --strict                Con run o build: se detiene en los problemas de tipo en lugar de avisar
velo emit <archivo>         Muestra el JavaScript que genera VelloScript
velo convert <archivo.js|carpeta> Convierte JavaScript en VelloScript y lista las líneas que hay que revisar (mira Interoperabilidad)
    -o <archivo|carpeta>    Dónde escribir (por defecto: junto a cada archivo)
    --force                 Escribe encima de archivos que ya existen
velo new <nombre>           Crea la carpeta de un proyecto
velo test [carpeta]         Ejecuta todos los archivos *_test.velo
velo bench <archivos...>    Compara el tiempo de compilación y de ejecución con otros lenguajes
    --runs <n>              Cuántas veces medir cada archivo (por defecto: 5)
    --example               Escribe un programa de ejemplo en cuatro lenguajes y los compara
velo worker                 Presta los núcleos de esta computadora a parallel.cluster (mira más abajo)
--time                      Con run o build: muestra cuánto tardó la compilación
velo update                 Trae la versión más nueva (velo upgrade hace lo mismo)
    --check                 Solo dice si hay una más nueva
velo version                Muestra la versión
velo --help                 Muestra esta lista
--lang en|pt|es             Idioma de los mensajes (también VELO_LANG)
```

`velo` y `vello` son el mismo comando: `vello run app.velo` también funciona.

`velo program.velo` es la forma corta de `velo run program.velo`. Las opciones de VelloScript van antes del archivo, antes o después del comando (`velo --time run app.velo` y `velo run --time app.velo` son iguales). Todo lo que viene después del archivo va al programa y está disponible como `argv` (o `os.args()`).

## Modo interactivo

Escribe `velo` (o `vello`) y nada más. El editor ejecuta cada línea mientras escribes, muestra su valor y guarda tus variables:

```
$ velo
VelloScript 1.9.0. Type help for help, exit or Ctrl+D to leave.
velo> let x = 21
velo> x * 2
42
velo> fn double(n) {
  ...   return n * 2
  ... }
velo> double(x)
42
```

Un bloque puede ocupar varias líneas: el editor espera mientras haya una llave o un paréntesis abierto. `use` funciona con los módulos estándar, las bibliotecas y los archivos `.velo` de la carpeta en la que estás. Un nombre se puede declarar otra vez, y el valor nuevo ocupa el lugar del anterior.

| Tecla o comando | Qué hace |
|---|---|
| `Tab` | completa un nombre, un método o un módulo después de `use` |
| Flechas arriba y abajo | líneas que ya escribiste, también de otros días |
| `Ctrl+C` | descarta lo que estás escribiendo; con un programa en marcha, lo detiene y cierra el editor |
| `:vars` | lista tus variables y sus valores |
| `:clear` o `clear` | limpia la pantalla |
| `help` o `:help` | muestra estos comandos |
| `exit`, `quit` o `Ctrl+D` | sale (también `:quit`, `:q` y `:exit`) |

Lo que escribes queda guardado en el archivo `.velo_history` de tu carpeta personal. Usa `VELO_HISTORY=off` para no guardar nada.

Cuando el texto viene de otro programa o de un archivo, `velo` lo ejecuta: `velo < app.velo` o `echo 'print(1 + 1)' | velo`.

## Actualizar

```sh
velo update
```

`velo upgrade` es el mismo comando. Trae la versión más nueva de la misma forma en que instalaste VelloScript:

- **Con npm:** ejecuta `npm install -g velo-lang@latest`. Cuando solo el administrador puede escribir en la carpeta de npm, usa `sudo` y la terminal pide tu contraseña.
- **Con el ejecutable:** descarga el de la versión más nueva para tu sistema, revisa su SHA-256, lo prueba y solo entonces lo pone en el lugar del anterior. Si algo falla, la versión que tienes sigue ahí.
- **Dentro de un proyecto:** muestra el comando para ejecutar en él, `npm install velo-lang@latest`.

`velo update --check` solo dice si hay una versión más nueva. Estos comandos existen desde la versión 1.8.0. Para salir de una versión anterior, ejecuta una vez `npm install -g velo-lang@latest` o el script de instalación.

## Medir la velocidad

Tres herramientas, de la más pequeña a la más grande.

**Dentro de un programa**, `time.measure` ejecuta una función y devuelve su resultado y el tiempo que tardó, en milisegundos:

```velo
use time
let r = time.measure(fn() => sum([i * i for i in 0..1000000]))
print("Result {r.value} in {r.ms:.1f} ms")
```

**Tiempo de compilación de un programa**: pon `--time` en `run` o `build`.

```sh
velo build examples/19_benchmark.velo --time
# Compiled in 12.5 ms
```

**Comparar con otros lenguajes**: `velo bench` recibe archivos VelloScript, JavaScript, Python y C++ que hacen el mismo trabajo, compila y ejecuta cada uno varias veces y muestra los tiempos medianos.

Para probarlo de inmediato, `velo bench --example` escribe un programa de ejemplo en los cuatro lenguajes en una carpeta `bench-example` y los compara:

```sh
velo bench --example
```

Con tus propios archivos, pasa el nombre de cada uno:

```sh
velo bench examples/19_benchmark.velo examples/benchmark/primes.js examples/benchmark/primes.py examples/benchmark/primes.cpp
```

```
Language     File                 Compile        Run   vs fastest
----------   -----------------   --------   --------   ----------
VelloScript         19_benchmark.velo    68.8 ms   101.8 ms        8.92x
JavaScript   primes.js            28.7 ms    76.2 ms        6.67x
Python       primes.py            26.6 ms   262.8 ms       23.03x
C++          primes.cpp          226.4 ms    11.4 ms        1.00x

Median of 7 runs. Compile and run times are whole processes, start-up included.
The VelloScript compiler itself took 1.2 ms; the rest of its compile time is start-up.
JavaScript has no separate compile step: its column is a syntax check, and the engine compiles while it runs.
```

Cómo leer el resultado (Linux, Node.js 22):

- **Compile** es el comando entero, con el arranque: `velo build --release`, `python -m py_compile`, `g++ -O2`, y `node --check` para JavaScript. El compilador de VelloScript por sí solo necesita cerca de 1 ms para este programa.
- **Run** es el proceso entero. Dentro del programa, VelloScript tardó 45 ms y JavaScript 41 ms (los ejemplos también muestran esta línea); el resto es el arranque.
- C++ es el más lento para compilar y el más rápido para ejecutar. Python arranca rápido y es el más lento para ejecutar. VelloScript queda junto a JavaScript.
- Cada comando necesita su herramienta instalada: `node`, `python3` (o `VELO_PYTHON`), `g++` o `clang++` (o `CXX`). Un archivo cuya herramienta falta se salta.
- Usa archivos que hagan el mismo trabajo y muestren la misma primera línea; `velo bench` avisa cuando las primeras líneas son distintas.
- Los números cambian de una máquina a otra. Compara en la misma computadora.

## Idioma de los mensajes

Los mensajes están en inglés. Para verlos en portugués o español, pon `--lang pt` o `--lang es`, o define la variable de entorno `VELO_LANG`:

```sh
velo run --lang pt app.velo
VELO_LANG=es velo check app.velo
```

## Variables de entorno

| Variable | Uso |
|---|---|
| `VELO_LANG` | Idioma de los mensajes (`en`, `pt`, `es`) |
| `VELO_PYTHON` | Comando de Python para `extern py` (por defecto: `python3`, después `python`, después `py`) |
| `CXX` | Compilador de C++ para `extern cpp` (por defecto: `g++`, después `clang++`) |
| `NO_COLOR` | Quita los colores |
| `VELO_DEBUG` | Muestra la pila completa de JavaScript en los errores |
| `VELO_CXXFLAGS` | Más opciones para el compilador de C++, como `-I/opt/include -lsqlite3` |
| `VELO_PORT` | Puerto de la página que abre `velo run` para programas con `ui`, `g3d` y `dom` (por defecto: cualquiera libre) |
| `VELO_NO_OPEN` | No abre la ventana o el navegador por sí solo; la dirección se muestra igual |
| `VELO_HEADLESS` | Ejecuta un juego de `vellogame` en la terminal, sin ventana (para pruebas) |
| `VELO_NO_CACHE` | No guarda la parte de ejecución compilada entre un uso y otro |
| `VELO_HISTORY` | Archivo que guarda lo que escribes en el editor interactivo (por defecto: `.velo_history` en tu carpeta personal); `off` no guarda nada |
| `VELO_UPDATE_URL` | Dirección donde `velo update` busca los ejecutables, para una copia de las versiones en tu propia red |

## Generar ejecutables nativos

```sh
velo build game.velo --exe                         # para esta computadora
velo build game.velo --exe --target bun-windows-x64   # para Windows, desde cualquier sistema
```

El ejecutable contiene tu programa y lo que VelloScript necesita para ejecutarlo, y funciona sin instalar nada.

## Páginas web

| Comando | Escribe |
|---|---|
| `velo build app.velo --web` | `index.html` con tu código y `velo.js` (compila en el navegador) |
| `velo build app.velo --web --precompile` | `index.html`, `app.js`, el programa en JavaScript y la parte de ejecución sin el compilador, para una Content-Security-Policy estricta |

Mira [Páginas web en VelloScript](web.html).

## Aplicaciones para teléfonos: `velo mobile`

```sh
velo mobile new myapp "My App" com.example.myapp
velo mobile add android
velo mobile build android
velo mobile workflow
```

`velo mobile` solo lista todos sus comandos. La guía está en [Aplicaciones para Android y iPhone](mobile.html).

## Prestar núcleos de la CPU: `velo worker`

`velo worker` permite que `parallel.cluster` en otra computadora use los núcleos de esta. Solo atiende a esta computadora, a menos que pongas `--host 0.0.0.0`, exige un token y acepta `--cert` y `--key` para HTTPS. Mira [Programas paralelos](parallel.html#many-computers-velo-worker-and-parallel-cluster).
