<p align="center"><img src="web/assets/logo.svg" width="96" alt="VelloScript logo"></p>
<h1 align="center">VelloScript</h1>
<p align="center"><b>A modern, compiled programming language that is easy to learn, fast to run, and works with JavaScript, Python and C++.</b></p>
<p align="center">
  <a href="https://iagolirapasssos.github.io/velo-lang/playground.html">Playground</a> ·
  <a href="https://iagolirapasssos.github.io/velo-lang/docs/index.html">Documentation</a> ·
  <a href="https://github.com/iagolirapasssos/velo-lang/releases/latest">Download</a> ·
  <a href="studio/README.md">VelloScript Studio (editor)</a>
</p>
<p align="center"><a href="https://doi.org/10.5281/zenodo.25873716"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.25873716.svg" alt="DOI 10.5281/zenodo.25873716"></a></p>
<p align="center"><a href="https://buy.stripe.com/14A8wO2Efb9teHd2JK04802"><img src=".github/donate.svg" width="236" height="48" alt="Donate with Stripe"></a></p>

<p align="center"><img src="web/assets/readme-demo.gif" width="720" alt="A VelloScript program subtracts a number from a text, VelloScript stops with a clear message, the code is fixed with int(), and the program prints 8"></p>

VelloScript was called Velo up to version 1.6.0. Nothing else changed: programs end in `.velo` (or the new `.vello`), the command is `velo`, and the npm package is `velo-lang`.

## Why VelloScript

- **Easy to read and write.** No semicolons, no boilerplate: `for n in 1..10`, `if x is str`, `"Total {total:.2f}"`.
- **Clear errors.** Mistakes are caught before or while the program runs, with the line, the reason and what to do, in English, Portuguese or Spanish (`--lang pt`).
- **Works without installing.** Write and run VelloScript in the browser in the [playground](https://iagolirapasssos.github.io/velo-lang/playground.html) or in [VelloScript Studio](https://iagolirapasssos.github.io/velo-lang/studio/). When you want it on your computer, it is one command, and `velo build --exe` makes a program for Windows, Linux or macOS.

```velo
class Item {
  name = ""
  price = 0.0
}

let cart = [Item("Book", 39.9), Item("Pen", 4.5), Item("Bag", 89.0)]
let total = sum([i.price for i in cart])
for i in cart.sorted(key: fn(i) => i.price) {
  print("{i.name:<6} {i.price:>8.2f}")
}
print(total > 100 ? "free shipping" : "shipping: 9.90")
```

VelloScript also talks to JavaScript, Python and C++, runs on every CPU core, has its own AI, UI and 3D libraries, and has post-quantum cryptography. The whole list is in [What VelloScript has](docs/features.md). It also has a modern style sheet of its own, [VelloCSS](docs/css.md), which works in any web project: `npm install vellocss`. One command turns a page into [an app for Android and iPhone](docs/mobile.md), and pages and apps can show [LaTeX](docs/latex.md) and open and edit [PDF files](docs/pdf.md).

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

The script finds your system and processor, downloads the right executable from the [latest release](https://github.com/iagolirapasssos/velo-lang/releases/latest) and puts it on your `PATH`: `~/.local/bin` on Linux and macOS, `%LOCALAPPDATA%\Programs\Velo` on Windows. Then check it with `velo version`, and get new versions with `velo update`. `velo` and `vello` are the same command. Read the scripts first if you like: [install.sh](install.sh), [install.ps1](install.ps1). For a specific version, set `VELO_VERSION=v1.3.3`; for another folder, `VELO_INSTALL=/usr/local/bin`.

Other ways (by hand, a specific version): [Getting started](docs/getting-started.md).

### From npm (Node.js 20+)

VelloScript is on npm as [velo-lang](https://www.npmjs.com/package/velo-lang):

```sh
npm install -g velo-lang
velo version
```

To use VelloScript inside one project only: `npm install velo-lang`, then `npx velo run main.velo`. To get a new version: `velo update`. The latest code from GitHub, before it reaches npm: `npm install -g github:iagolirapasssos/velo-lang`.

## VelloScript Studio, the editor

[VelloScript Studio](studio/README.md) is a code editor made only for VelloScript, like Sublime Text, with an extension API like VS Code: colors, completion, live errors from the compiler, Go to Anything, many cursors, split layouts and Run with `Ctrl+B`. The VelloScript compiler comes inside, and every new VelloScript version gets new installers.

**[Open VelloScript Studio in your browser](https://iagolirapasssos.github.io/velo-lang/studio/)**, nothing to install, or download it:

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
velo                  # interactive editor, line by line (exit leaves)
velo update           # get the newest version (velo upgrade does the same)
velo test             # run *_test.velo files
velo bench --example # write one program in VelloScript, JavaScript, Python and C++ and compare their speed
velo bench app.velo app.js app.py app.cpp   # compare your own files
```

Measured times next to C++, JavaScript and NumPy, and what was done for speed: [Optimizations and benchmarks](docs/benchmarks.md).

## Learn more

- [Documentation](https://iagolirapasssos.github.io/velo-lang/docs/index.html), from the first program to the compiler, also in [Portuguese](https://iagolirapasssos.github.io/velo-lang/docs/pt/index.html) and [Spanish](https://iagolirapasssos.github.io/velo-lang/docs/es/index.html)
- [Web pages with nothing to download](docs/web.md) and [a secure server](docs/server.md)
- [The language specification](docs/spec.md): what each rule means, and what each kind of version may change
- [What changed in each version](CHANGELOG.md)
- [How interop with JavaScript, Python and C++ works](docs/interop.md)
- [How to help](CONTRIBUTING.md)

## Develop

```sh
npm install
npm test              # all tests
npm run site          # build the website into _site/
npm run build:exe     # build the executables into release/ (needs Bun)
node src/cli/velo.js run examples/01_hello.velo
```

Releases: change the version with `npm version patch` (or minor/major) and push to `main`. GitHub Actions builds the executables, tests them on Windows, Linux and macOS, and publishes the release. The website is published to GitHub Pages on every push.

## Cite VelloScript

If you use VelloScript in an article or any other publication, please cite it, with the version you used:

> Passos, F. I. L. (2027). *VelloScript* (Version 1.11.1) [Programming language]. Zenodo. https://doi.org/10.5281/zenodo.25873716

The author is Francisco Iago Lira Passos ([ORCID 0009-0005-8585-4375](https://orcid.org/0009-0005-8585-4375)).

ABNT, APA, IEEE and BibTeX, ready to copy:

- Português: [Como citar a VelloScript](https://iagolirapasssos.github.io/velo-lang/docs/pt/citing.html)
- English: [How to cite VelloScript](https://iagolirapasssos.github.io/velo-lang/docs/citing.html)
- Español: [Cómo citar VelloScript](https://iagolirapasssos.github.io/velo-lang/docs/es/citing.html)

## Support the project

VelloScript is free and open source. If it helps you, you can [donate any amount with Stripe](https://buy.stripe.com/14A8wO2Efb9teHd2JK04802).

## License

VelloScript is under the [Apache License 2.0](LICENSE) since version 1.5.3. You may use, change and share VelloScript, also in commercial work, as long as you keep the copyright notice, the license and the [NOTICE](NOTICE) file, and say what you changed when you share a changed version. Programs you write in VelloScript are yours, with no conditions. Versions up to 1.5.2 keep the Velo License 1.0 they were released with.
