# Command line (CLI)

```
velo                        Open the interactive editor (velo repl does the same)
velo run <file> [args]      Compile and run (also .js, .py, .cpp files)
velo build <file> [options] Compile to JavaScript files in dist/
    -o <dir>                Output folder (default: dist)
    --exe                   Also make a native executable (needs Bun)
    --target <target>       Cross-compile: bun-windows-x64, bun-linux-x64, bun-linux-arm64, bun-darwin-arm64, bun-darwin-x64
    --release               Remove runtime type checks for maximum speed
velo check <file>           Find errors and type problems without running, also in the local files it uses (exit code 1 if any)
    --strict                With run or build: stop on type problems instead of warning
velo emit <file>            Print the JavaScript that VelloScript generates
velo convert <file.js|dir>  Turn JavaScript into VelloScript and list the lines to look at (see Interoperability)
    -o <file|dir>           Where to write (default: next to each file)
    --force                 Write over files that exist
velo new <name>             Create a project folder
velo test [dir]             Run every *_test.velo file
velo bench <files...>       Compare compile time and run time with other languages
    --runs <n>              How many times to measure each file (default: 5)
    --example               Write a sample program in four languages and compare them
velo worker                 Lend this computer's cores to parallel.cluster (see below)
--time                      With run or build: show how long compiling took
velo update                 Get the newest version (velo upgrade does the same)
    --check                 Only say whether there is a newer one
velo version                Show the version
velo --help                 Show this list
--lang en|pt|es             Message language (also VELO_LANG)
```

`velo` and `vello` are the same command: `vello run app.velo` works too.

`velo program.velo` is a short form of `velo run program.velo`. Options for VelloScript go before the file, either before or after the command (`velo --time run app.velo` and `velo run --time app.velo` are the same). Everything after the file goes to the program and is available as `argv` (or `os.args()`).

## Interactive mode

Type `velo` (or `vello`) and nothing else. The editor runs each line as you write it, shows its value and keeps your variables:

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

A block can span several lines: the editor waits while a bracket is open. `use` works with the standard modules, the libraries and the `.velo` files of the folder you are in. A name can be declared again, and the new value takes the place of the old one.

| Key or command | What it does |
|---|---|
| `Tab` | complete a name, a method or a module after `use` |
| Up and down arrows | lines you typed before, also from other days |
| `Ctrl+C` | throw away what you are typing; while a program runs, stop it and close the editor |
| `:vars` | list your variables and their values |
| `:clear` or `clear` | clear the screen |
| `help` or `:help` | show these commands |
| `exit`, `quit` or `Ctrl+D` | leave (also `:quit`, `:q` and `:exit`) |

What you type is kept in the file `.velo_history` of your personal folder. Set `VELO_HISTORY=off` to keep nothing.

When the text comes from another program or from a file, `velo` runs it: `velo < app.velo` or `echo 'print(1 + 1)' | velo`.

## Updating

```sh
velo update
```

`velo upgrade` is the same command. It gets the newest version the same way you installed VelloScript:

- **From npm:** it runs `npm install -g velo-lang@latest`. When only the administrator can write to the npm folder, it uses `sudo` and the terminal asks for your password.
- **The executable:** it downloads the one of the latest release for your system, checks its SHA-256, tries it, and only then puts it in place of the old one. If something fails, the version you have stays.
- **Inside one project:** it shows the command to run there, `npm install velo-lang@latest`.

`velo update --check` only says whether there is a newer version. These commands exist from version 1.8.0 on. To leave an older version, run `npm install -g velo-lang@latest` or the install script once more.

## Measuring speed

Three tools, from the smallest to the largest.

**Inside a program**, `time.measure` runs a function and returns its result and the time it took, in milliseconds:

```velo
use time
let r = time.measure(fn() => sum([i * i for i in 0..1000000]))
print("Result {r.value} in {r.ms:.1f} ms")
```

**Compile time of one program**: add `--time` to `run` or `build`.

```sh
velo build examples/19_benchmark.velo --time
# Compiled in 12.5 ms
```

**Compare with other languages**: `velo bench` takes VelloScript, JavaScript, Python and C++ files that do the same work, compiles and runs each one several times, and prints the median times.

To try it at once, `velo bench --example` writes a sample program in all four languages to a `bench-example` folder and compares them:

```sh
velo bench --example
```

With your own files, give each one's name:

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

How to read it (Linux, Node.js 22):

- **Compile** is the whole command, start-up included: `velo build --release`, `python -m py_compile`, `g++ -O2`, and `node --check` for JavaScript. The VelloScript compiler itself needs about 1 ms for this program.
- **Run** is the whole process. Inside the program, VelloScript took 45 ms and JavaScript 41 ms (the examples print this line too); the rest is start-up of the runtime.
- C++ compiles slowest and runs fastest. Python starts fast and runs slowest. VelloScript sits next to JavaScript.
- Each command needs its tool installed: `node`, `python3` (or `VELO_PYTHON`), `g++` or `clang++` (or `CXX`). A file whose tool is missing is skipped.
- Use files that do the same work and print the same first line; `velo bench` warns when the first lines differ.
- Numbers change from machine to machine. Compare on the same computer.

## Message language

Messages are in English. To see them in Portuguese or Spanish, add `--lang pt` or `--lang es`, or set the `VELO_LANG` environment variable:

```sh
velo run --lang pt app.velo
VELO_LANG=es velo check app.velo
```

## Environment variables

| Variable | Use |
|---|---|
| `VELO_LANG` | Message language (`en`, `pt`, `es`) |
| `VELO_PYTHON` | Python command for `extern py` (default: `python3`, then `python`, then `py`) |
| `CXX` | C++ compiler for `extern cpp` (default: `g++`, then `clang++`) |
| `NO_COLOR` | Turn off colors |
| `VELO_DEBUG` | Show the full JavaScript stack on errors |
| `VELO_CXXFLAGS` | More options for the C++ compiler, such as `-I/opt/include -lsqlite3` |
| `VELO_PORT` | Port of the page that `velo run` opens for `ui`, `g3d` and `dom` programs (default: any free one) |
| `VELO_NO_OPEN` | Do not open the window or browser by itself; the address is still printed |
| `VELO_HEADLESS` | Run a `vellogame` game in the terminal, without a window (for tests) |
| `VELO_NO_CACHE` | Do not keep the compiled runtime between runs |
| `VELO_HISTORY` | File that keeps what you type in the interactive editor (default: `.velo_history` in your personal folder); `off` keeps nothing |
| `VELO_UPDATE_URL` | Address where `velo update` looks for the executables, for a copy of the releases in your own network |

## Building native executables

```sh
velo build game.velo --exe                         # for this computer
velo build game.velo --exe --target bun-windows-x64   # for Windows, from any system
```

The executable contains your program and the VelloScript runtime, and runs without installing anything.

## Web pages

| Command | Writes |
|---|---|
| `velo build app.velo --web` | `index.html` with your code and `velo.js` (compiles in the browser) |
| `velo build app.velo --web --precompile` | `index.html`, `app.js`, the program as JavaScript and a runtime without the compiler, for a strict Content-Security-Policy |

See [Web pages in VelloScript](web.html).

## Apps for phones: `velo mobile`

```sh
velo mobile new myapp "My App" com.example.myapp
velo mobile add android
velo mobile build android
velo mobile workflow
```

`velo mobile` alone lists all its commands. The guide is in [Apps for Android and iPhone](mobile.html).

## Lending CPU cores: `velo worker`

`velo worker` lets `parallel.cluster` on another computer use this computer's cores. It listens on this computer only unless you add `--host 0.0.0.0`, needs a token, and takes `--cert` and `--key` for HTTPS. See [Parallel programs](parallel.html#many-computers-velo-worker-and-parallel-cluster).
