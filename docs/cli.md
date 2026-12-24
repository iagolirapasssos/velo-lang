# Command line (CLI)

```
velo run <file> [args]      Compile and run (also .js, .py, .cpp files)
velo build <file> [options] Compile to JavaScript files in dist/
    -o <dir>                Output folder (default: dist)
    --exe                   Also make a native executable (needs Bun)
    --target <target>       Cross-compile: bun-windows-x64, bun-linux-x64, bun-linux-arm64, bun-darwin-arm64, bun-darwin-x64
    --release               Remove runtime type checks for maximum speed
velo check <file>           Find errors without running
velo emit <file>            Print the JavaScript that Velo generates
velo repl                   Interactive mode
velo new <name>             Create a project folder
velo test [dir]             Run every *_test.velo file
velo version                Show the version
--lang en|pt|es             Message language (also VELO_LANG)
```

`velo program.velo` is a short form of `velo run program.velo`. Arguments after the file go to the program and are available as `argv` (or `os.args()`).

## Message language

Messages follow your system language when it is English, Portuguese or Spanish. Choose one with `--lang pt` or the `VELO_LANG` environment variable:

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

## Building native executables

```sh
velo build game.velo --exe                         # for this computer
velo build game.velo --exe --target bun-windows-x64   # for Windows, from any system
```

The executable contains your program and the Velo runtime, and runs without installing anything.
