# Making executables

A VelloScript program can become one file that runs on Windows, Linux or macOS without installing VelloScript, Node.js or anything else.

## One command

```sh
velo build game.velo --exe
```

This writes `dist/game` (or `dist/game.exe` on Windows). Copy that one file to any computer with the same system and run it:

```sh
./dist/game          # Linux and macOS
dist\game.exe        # Windows
```

## For other systems

Add `--target` to build for another system from the one you are on. A Linux computer can build the Windows file and the other way round.

| System | Target |
|---|---|
| Windows (64-bit) | `bun-windows-x64` |
| Linux (64-bit Intel/AMD) | `bun-linux-x64` |
| Linux (ARM, Raspberry Pi 4/5) | `bun-linux-arm64` |
| macOS Apple Silicon (M1 and later) | `bun-darwin-arm64` |
| macOS Intel | `bun-darwin-x64` |

```sh
velo build game.velo --exe --target bun-windows-x64 -o dist/windows
velo build game.velo --exe --target bun-darwin-arm64 -o dist/mac
```

## Fastest executables

Add `--release` to remove the type checks that run while the program works. Use it when the program is finished and tested.

```sh
velo build game.velo --exe --release
```

## What goes inside the file

| Part of your program | Inside the executable? |
|---|---|
| Your `.velo` files and every `use "./other"` file | yes |
| The VelloScript runtime and standard library (`math`, `json`, `ai`, ...) | yes |
| JavaScript packages from `use js "name"` (npm) | yes: VelloScript adds them while building. Run `npm install name` in the project folder first. |
| Python from `use py` and `extern py` | no: the computer that runs it needs Python 3 and the packages |
| C++ from `use cpp` and `extern cpp` | no: the computer that runs it needs `g++` or `clang++`, and the `.cpp` files next to the program |
| Files you read with `fs` | no: send them with the executable |

So, for a program that has to run anywhere, prefer VelloScript and JavaScript code. Python and C++ parts are best for programs you run on your own computer.

## Programs with a window

Programs that `use ui`, `g3d` or `dom` show a window. `velo run` opens them in a Chrome or Edge app window. To share them, build a web page:

```sh
velo build app.velo --web -o site
```

This writes `site/index.html` and `site/velo.js`. Put the folder on any web host (GitHub Pages works) or open `index.html` in a browser.

## Without Bun

The `velo` executable already contains what it needs to build executables. If you run VelloScript from its source code with Node.js instead, install [Bun](https://bun.sh) once; `velo build --exe` uses it.

## Plain JavaScript files

Without `--exe`, `velo build` writes JavaScript files to `dist/`. Run them with Node.js 20 or newer:

```sh
velo build game.velo -o dist
node dist/game.mjs
```
