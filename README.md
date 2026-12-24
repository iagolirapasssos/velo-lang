<p align="center"><img src="web/assets/logo.svg" width="96" alt="Velo logo"></p>
<h1 align="center">Velo</h1>
<p align="center"><b>A modern, compiled programming language that is easy to learn, fast to run, and works with JavaScript, Python and C++.</b></p>
<p align="center">
  <a href="https://iagolirapasssos.github.io/velo-lang/playground.html">Playground</a> ·
  <a href="https://iagolirapasssos.github.io/velo-lang/docs/index.html">Documentation</a> ·
  <a href="https://github.com/iagolirapasssos/velo-lang/releases/latest">Download</a> ·
  <a href="studio/README.md">Velo Studio (editor)</a>
</p>

```velo
use math

class Item {
  name = ""
  price = 0.0
}

let cart = [Item("Book", 39.9), Item("Pen", 4.5), Item("Bag", 89.0)]
let total = sum([i.price for i in cart])

for i in cart.sorted(key: fn(i) => i.price) {
  print("{i.name:<6} {i.price:>8.2f}")
}

let label = match total {
  t if t > 100 => "free shipping"
  _ => "shipping: 9.90"
}
print("Total {total:.2f} ({label})")
```

## Features

- **Designed from scratch** for readability: no semicolons, no `new`, string interpolation with formats, ranges, `and`/`or`/`not`.
- **Compiled and checked** before it runs: undefined names (with "did you mean"), changes to constants, misplaced `break`/`return`/`await`, literal type mismatches and unknown modules are compile errors with a code frame.
- **Modern**: classes and inheritance, data classes, enums, pattern matching with guards, async/await, generators, decorators, `defer`, pipes (`|>`), comprehensions, destructuring, optional chaining (`?.`), nil default (`??`), named and default arguments, operator methods, optional types.
- **Fast**: compiles to optimized JavaScript run by a JIT engine, with source maps; `velo build --exe` makes a single native executable.
- **Interoperable**:
  - JavaScript: every JS global and npm package (`use js "lodash" as _`), inline `extern js { }`, and `velo run app.js`.
  - Python: `extern py(vars) { ... }` runs real Python and returns `result`; `use py "numpy" as np`; `velo run script.py`.
  - C++: `extern cpp(vars) { ... }` compiles real C++17 (cached); `use cpp "./fast.cpp"`; `velo run main.cpp`.
- **Its own AI library** (`use ai`): tensors, neural networks with backpropagation and Adam, dropout, saving models, linear regression, KNN, k-means, naive Bayes, TF-IDF, Markov text generation, and clients for OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter and Ollama.
- **Apps, 3D and the web, all in Velo**: `ui` (windows and apps with state, inputs, lists, tables, charts; `velo run` opens a window), `g3d` (3D engine written from scratch: WebGL with a software fallback, meshes, lights, orbit camera, .obj models) and `velo.js` (run `<script type="text/velo">` in web pages in place of JavaScript; ready example in the docs).
- **49 standard modules**: ai, ui, g3d, dom, math, text, lists, maps, sets, json, csv, time, date, random, regex, fs, path, os, env, process, http (client and server), url, crypto, base64, uuid, color, vector, matrix, stats, test, log, term, queue, stack, heap, graph, collections, bits, iter, async, events, format, sort, geometry, units, money, storage.
- **Everywhere**: executables for Windows, Linux (x64, ARM64) and macOS (Apple Silicon, Intel), plus a browser playground.
- **Multilingual**: compiler, runtime and CLI messages in English, Portuguese and Spanish (`--lang pt`, or `VELO_LANG`). The website is in all three.

## Install

Download the executable for your system from the [latest release](https://github.com/iagolirapasssos/velo-lang/releases/latest), rename it to `velo` (`velo.exe` on Windows) and put it on your `PATH`.

Or, with Node.js 18+:

```sh
npm install -g github:iagolirapasssos/velo-lang
```

## Velo Studio, the editor

[Velo Studio](studio/README.md) is a code editor made only for Velo, like Sublime Text, with an extension API like VS Code: colors, completion, live errors from the compiler, Go to Anything, many cursors, split layouts and Run with `Ctrl+B`. The Velo compiler comes inside.

| Windows | macOS | Linux |
|---|---|---|
| [Installer (.exe)](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-win-x64.exe) | [Apple Silicon (.dmg)](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-mac-arm64.dmg) · [Intel (.dmg)](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-mac-x64.dmg) | [AppImage](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-linux-x86_64.AppImage) · [.deb](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-linux-amd64.deb) |

Write your own extensions: [studio/docs/EXTENSIONS.md](studio/docs/EXTENSIONS.md).

## Use

```sh
velo new hello        # create a project
velo run main.velo    # compile and run
velo build main.velo --exe   # native executable
velo check main.velo  # errors only
velo emit main.velo   # see the generated JavaScript
velo repl             # interactive mode
velo test             # run *_test.velo files
velo bench a.velo a.js a.py a.cpp   # compare compile and run time with other languages
```

## Interoperability, honestly

Velo has its own syntax. It does not reinterpret JavaScript, Python or C++ source as Velo. Instead, each of those languages runs with its own engine (the JavaScript engine inside Velo, your installed Python, your C++ compiler), and Velo connects them: one command runs them all, values cross between them, and their libraries can be used from Velo code. See [docs/interop.md](docs/interop.md).

## Project layout

```
src/compiler/   lexer, parser, checker and code generator (written from scratch)
src/runtime/    built-ins, standard library, Python and C++ bridges
src/cli/        the velo command
web/            website and playground
docs/           documentation (Markdown, published to GitHub Pages)
examples/       example programs
tests/          output tests, unit tests and doc-example tests
```

## Develop

```sh
npm install
npm test              # all tests
npm run site          # build the website into _site/
npm run build:exe     # build the executables into release/ (needs Bun)
node src/cli/velo.js run examples/01_hello.velo
```

Releases: change the version with `npm version patch` (or minor/major) and push to `main`. GitHub Actions builds the executables, tests them on Windows, Linux and macOS, and publishes the release. The website is published to GitHub Pages on every push.

## License

Velo uses the same license as Python: the [PSF License Agreement (PSF-2.0)](LICENSE), with Velo and its author in place of Python and the Python Software Foundation. You may use, change and share Velo, also in commercial work, as long as you keep the copyright notice and the license, and say what you changed when you share a changed version.
