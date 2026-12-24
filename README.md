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
- **Libraries written in Velo**: `use qiskit` (quantum circuits, based on Qiskit by IBM), `use pygame` (2D games, based on pygame by Pete Shinners and community), `use capacitor` (mobile apps, based on Capacitor by the Ionic team), and validate, fraction, complex, cache, markdown, cli, physics, trie. See [libs/](libs/) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
- **Parallel programs**: `parallel` runs Velo functions on every CPU core with shared memory, and on many computers with `velo worker` (see the Ising model examples 20 and 21).
- **Post-quantum cryptography**: `crypto.pq` has ML-KEM (Kyber), ML-DSA (Dilithium), SLH-DSA (SPHINCS+) and X-Wing, the NIST standards, in the terminal, executables and web pages (see example 24 and docs/post-quantum.md).
- **51 standard modules**: ai, ui, g3d, dom, parallel, mem, math, text, lists, maps, sets, json, csv, time, date, random, regex, fs, path, os, env, process, http (client and server), url, crypto, base64, uuid, color, vector, matrix, stats, test, log, term, queue, stack, heap, graph, collections, bits, iter, async, events, format, sort, geometry, units, money, storage.
- **Everywhere**: executables for Windows, Linux (x64, ARM64) and macOS (Apple Silicon, Intel), plus a browser playground.
- **Multilingual**: compiler, runtime and CLI messages in English, Portuguese and Spanish (`--lang pt`, or `VELO_LANG`). The website is in all three.

## Install

### From the terminal (recommended)

**Linux and macOS** (Terminal):

```sh
curl -fsSL https://iagolirapasssos.github.io/velo-lang/install.sh | sh
```

**Windows** (PowerShell):

```powershell
irm https://iagolirapasssos.github.io/velo-lang/install.ps1 | iex
```

The script finds your system and processor, downloads the right executable from the [latest release](https://github.com/iagolirapasssos/velo-lang/releases/latest) and puts it on your `PATH`: `~/.local/bin` on Linux and macOS, `%LOCALAPPDATA%\Programs\Velo` on Windows. Then check it with `velo version`. Read the scripts first if you like: [install.sh](install.sh), [install.ps1](install.ps1). For a specific version, set `VELO_VERSION=v1.3.3`; for another folder, `VELO_INSTALL=/usr/local/bin`.

### By hand, without a script

Linux (x64; for ARM use `velo-linux-arm64`):

```sh
curl -fL -o velo https://github.com/iagolirapasssos/velo-lang/releases/latest/download/velo-linux-x64
chmod +x velo
sudo mv velo /usr/local/bin/
```

macOS (Apple Silicon; for Intel use `velo-macos-x64`):

```sh
curl -fL -o velo https://github.com/iagolirapasssos/velo-lang/releases/latest/download/velo-macos-arm64
chmod +x velo
xattr -d com.apple.quarantine velo 2>/dev/null
sudo mv velo /usr/local/bin/
```

Windows (Command Prompt or PowerShell, Windows 10 and 11 include `curl`):

```bat
mkdir %LOCALAPPDATA%\Programs\Velo
curl -fL -o %LOCALAPPDATA%\Programs\Velo\velo.exe https://github.com/iagolirapasssos/velo-lang/releases/latest/download/velo-windows-x64.exe
setx PATH "%PATH%;%LOCALAPPDATA%\Programs\Velo"
```

Open a new terminal after `setx`. You can also download the files from the [release page](https://github.com/iagolirapasssos/velo-lang/releases/latest) in the browser.

### From npm (Node.js 20+)

Velo is on npm as [velo-lang](https://www.npmjs.com/package/velo-lang):

```sh
npm install -g velo-lang
velo version
```

To use Velo inside one project only: `npm install velo-lang`, then `npx velo run main.velo`. To get a new version: `npm update -g velo-lang`. The latest code from GitHub, before it reaches npm: `npm install -g github:iagolirapasssos/velo-lang`.

## Velo Studio, the editor

[Velo Studio](studio/README.md) is a code editor made only for Velo, like Sublime Text, with an extension API like VS Code: colors, completion, live errors from the compiler, Go to Anything, many cursors, split layouts and Run with `Ctrl+B`. The Velo compiler comes inside, and every new Velo version gets new installers.

**[Open Velo Studio in your browser](https://iagolirapasssos.github.io/velo-lang/studio/)**, nothing to install, or download it:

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
velo bench --example # write one program in Velo, JavaScript, Python and C++ and compare their speed
velo bench app.velo app.js app.py app.cpp   # compare your own files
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

Velo has its own license, the [Velo License 1.0](LICENSE). You may use, change and share Velo, also in commercial work, as long as you keep the copyright notice and the license, and say what you changed when you share a changed version. Programs you write in Velo are yours, with no conditions.
