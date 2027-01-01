# VelloScript Studio

**VelloScript Studio** is a fast, modern code editor made only for the [VelloScript programming language](../README.md). It works like Sublime Text (Go to Anything, many cursors, split layouts, build systems with `Ctrl+B`) and has an extension API like VS Code, so anyone can add commands, themes, languages and tools.

It comes with the VelloScript compiler inside, so you can write and run VelloScript programs right after installing, with nothing else to set up.

## Use it in the browser

**[Open VelloScript Studio on the web](https://iagolirapasssos.github.io/velo-lang/studio/)**: the same editor, with nothing to install. It runs VelloScript programs inside the browser (`input()` reads the Output panel, and programs with a window open in a preview window), runs tests, builds web pages and runs extensions.

- Your projects are kept in the browser, under **Velo Projects**. In Chrome, Edge and Opera, **File > Open Folder** can also open a folder on your computer and save there directly.
- **File > Download File** and **Download Folder as .zip** take your work out of the browser; **Upload Files** brings files in (you can also drop files on the window).
- In a browser tab, `Ctrl+N`, `Ctrl+W` and `Ctrl+Shift+T` belong to the browser, so use `Alt+N` (new file), `Alt+W` (close the file) and `Alt+Shift+T` (reopen it).
- The desktop app is needed for shell commands (Run a Command, build systems with commands), native executables (`--exe`), `velo bench`, and Python, C++ and the terminal modules (`fs`, `os`, `http` server).

## Download

| System | File |
|---|---|
| Windows 10/11 (64-bit) | [Velo-Studio-win-x64.exe](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-win-x64.exe) (installer) |
| macOS, Apple Silicon (M1 and newer) | [Velo-Studio-mac-arm64.dmg](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-mac-arm64.dmg) |
| macOS, Intel | [Velo-Studio-mac-x64.dmg](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-mac-x64.dmg) |
| Linux (64-bit), any distribution | [Velo-Studio-linux-x86_64.AppImage](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-linux-x86_64.AppImage) |
| Debian, Ubuntu, Mint | [Velo-Studio-linux-amd64.deb](https://github.com/iagolirapasssos/velo-lang/releases/download/studio-latest/Velo-Studio-linux-amd64.deb) |

VelloScript Studio carries its own copy of the VelloScript compiler. Every new version of VelloScript publishes new installers, and VelloScript Studio tells you when one is available.

The newest version is also on the [releases page](https://github.com/iagolirapasssos/velo-lang/releases?q=studio), with the tag `studio-v...`. Of the versions after 1.0.41, only the newest is kept.

**First start:**

- **Windows:** the installer is not signed yet, so Windows SmartScreen may show "Windows protected your PC". Choose **More info > Run anyway**.
- **macOS:** the app is not signed by Apple yet. Open the `.dmg`, drag VelloScript Studio to Applications, then right-click it and choose **Open** (once). If macOS says the app is damaged, run `xattr -cr "/Applications/VelloScript Studio.app"` in Terminal.
- **Linux AppImage:** `chmod +x Velo-Studio-linux-x86_64.AppImage` and run it. **.deb:** `sudo apt install ./Velo-Studio-linux-amd64.deb`, then find VelloScript Studio in your menu or run `velo-studio`.

`.velo` files open in VelloScript Studio when you double-click them.

## Features

**Made for VelloScript**

- Colors for all of VelloScript: keywords, strings with `{interpolation}` and `{value:.2f}` formats, raw strings, `#[ block comments ]#`, and the code inside `extern js { }`, `extern py { }` and `extern cpp { }` blocks colored as JavaScript, Python and C++.
- Live errors while you type, from the real VelloScript compiler, in English, Portuguese or Spanish.
- Completion for keywords, the 70+ built-in functions, the 49 standard modules after `use`, every function of a module after `math.`, list and string methods, your own functions and classes, local files after `use "./`, and snippets (`fn`, `class`, `match`, `for`, `try`, ...).
- Hover with signatures and the `#` comments above your functions, parameter hints while typing a call, Go to Definition (`F12`, `Ctrl+click`) across the files of the folder, Rename (`F2`), the Outline view, breadcrumbs, and a formatter (`Shift+Alt+F`, or on save with `"editor.formatOnSave": true`).
- **Run** with `Ctrl+B` or `F5`: the output shows below, with an input box for programs that ask questions with `input()`, and clickable `file.velo:12` links. **Run With…** (`Ctrl+Shift+B`) checks for errors, shows the generated JavaScript, builds an executable (`--exe`, needs [Bun](https://bun.sh)) or a web page (`--web`), runs tests and benchmarks.
- Programs that use `ui`, `g3d` or `dom` open in a preview window.

**Like Sublime Text**

- **Go to Anything** (`Ctrl+P`): files by fuzzy name, `file:42` for a line, `@name` for a function, `#text` for text. `Ctrl+R` symbols, `Ctrl+Shift+R` symbols in the folder, `Ctrl+G` line.
- **Command Palette** (`Ctrl+Shift+P`) with every command and its shortcut.
- Many cursors: `Ctrl+D` next match, `Alt+F3` all matches, `Ctrl+Shift+L` split selection into lines, `Ctrl+Alt+Up/Down`, `Alt+click`, column selection with `F6` and then drag or `Shift+arrows` (`Shift+F6` goes back to normal), or with `Shift+Alt+drag`.
- Line tools: `Ctrl+Shift+D` duplicate, `Ctrl+Shift+K` delete, `Ctrl+Shift+Up/Down` move, `Ctrl+J` join, `Ctrl+L` select, `Ctrl+M` matching bracket, `Ctrl+K Ctrl+U/L` upper/lower case, `F9` sort.
- Layouts: `Alt+Shift+1/2/3/5/8` for one, two or three columns, a grid of four or two rows. Drag tabs between groups. The X at the top right of a group closes it (its files move to the next one), and closing its last file closes it too.
- Minimap, Find in Files (`Ctrl+Shift+F`) with replace, regular expressions and include/exclude patterns, distraction free mode (`Shift+F11`), full screen (`F11`).
- Hot exit: close the window with unsaved files and they come back next time, with the open folder, tabs, cursors and layout.
- Settings and shortcuts in JSON files with the defaults beside them (`Ctrl+,` and `Ctrl+K Ctrl+S`).

**Modern**

- Five themes (VelloScript Dark, VelloScript Light, VelloScript Midnight, VelloScript Ember, VelloScript High Contrast) and more from extensions. Interface in English (the default), Portuguese and Spanish: click the language (EN, PT or ES) in the status bar to switch.
- Extensions with an API like VS Code's: commands, status bar items, completion, hover, diagnostics, quick fixes, formatters, webviews, build systems, snippets, themes and new languages. They run apart from the window, with permissions. See **[docs/EXTENSIONS.md](docs/EXTENSIONS.md)**.
- Checks for new versions once a day (it only tells you; nothing downloads by itself).

## Build from source

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/iagolirapasssos/velo-lang
cd velo-lang
npm install            # the VelloScript compiler's tools
cd studio
npm install
npm start              # build and open VelloScript Studio
```

| Command | What it does |
|---|---|
| `npm start` | Build and run. |
| `npm run build` | Build the window code into `app/renderer/dist` and copy the VelloScript compiler to `vendor/velo`. |
| `npm test` | Unit tests and end-to-end tests (the end-to-end tests open the real app; on Linux without a screen use `xvfb-run -a npm test`). |
| `npm run dist` | Make the installers for your system in `release/`. |

### Project layout

| Path | Contents |
|---|---|
| `app/main.js`, `app/main/` | The Electron main process: windows, files, search, running VelloScript, extensions on disk, settings files. |
| `app/preload.js` | The only bridge between the window and the system. |
| `app/renderer/src/` | The window: `main.js` (commands, menus, status bar), `editors.js` (tabs, groups, saving, session), `velo/` (the VelloScript language support), `views/` (Explorer, Search, Outline, Extensions), `ext/` (the extension host), `quickopen.js`, `build.js`, `panel.js`, `themes.js`, `i18n.js` and `i18n-dict.js`. |
| `extensions/` | Built-in extensions (the themes). |
| `examples/extensions/` | Example extensions. |
| `tests/` | `unit.mjs` and `e2e.mjs`. |

New interface texts are written in English with `t("...")` and get their Portuguese and Spanish in `app/renderer/src/i18n-dict.js`; the unit tests check that none is missing.

### Releasing a new version

Change `"version"` in `studio/package.json` (for example with `npm version minor` inside `studio/`) and push to `main`. The **VelloScript Studio** workflow tests the app, builds the installers on Windows, Linux and macOS, and puts them in two releases that already exist: the newest `studio-v...`, whose tag changes to the new version, and `studio-latest`, which the download links above point to. No new release is made, because Zenodo gives a permanent DOI to each one, and those are for VelloScript, the language.

## License

VelloScript Studio is part of the VelloScript project and is under the same license (see [LICENSE](LICENSE)). It includes [third-party software](THIRD-PARTY-NOTICES.md) under its own licenses (Monaco Editor and Electron under MIT, Material Symbols under Apache 2.0, JetBrains Mono under the SIL Open Font License).
