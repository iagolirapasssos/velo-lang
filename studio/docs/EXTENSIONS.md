# Writing extensions for VelloScript Studio

VelloScript Studio extensions work much like VS Code extensions: a folder with a `package.json` (the **manifest**) that says what the extension adds, and, if it needs code, a JavaScript module with an `activate` function.

Many extensions need no code at all: color themes, snippets, build systems, shortcuts and new languages are only JSON.

- [Quick start](#quick-start)
- [Where extensions live](#where-extensions-live)
- [The manifest](#the-manifest)
- [Contributions without code](#contributions-without-code)
- [Code: activate and the `velo` API](#code-activate-and-the-velo-api)
- [API reference](#api-reference)
- [Security model](#security-model)
- [Sharing an extension](#sharing-an-extension)
- [Examples](#examples)

## Quick start

1. Open the Command Palette (`Ctrl+Shift+P`, `Cmd+Shift+P` on macOS) and run **Extensions: Create a New Extension…**.
2. Type a name. VelloScript Studio creates the folder, a `package.json`, an `extension.js` and a `snippets.json`, and starts the extension at once.
3. Run the new **Say Hello** command from the Command Palette, or press `Ctrl+Alt+H`.
4. Choose **Open Its Folder**, change `extension.js`, save, and run **Extensions: Reload Extensions**.

## Where extensions live

| Place | What is there |
|---|---|
| `~/.velo-studio/extensions/<name>/` | Extensions you create or install (Windows: `C:\Users\<you>\.velo-studio\extensions`). |
| Inside the app | Built-in extensions, such as **VelloScript Themes**. They can be turned off, not removed. |

The **Extensions** view (`Ctrl+Shift+X`) lists them all. There you can turn each one on or off, read its README, see what it adds, remove it, and install a new one from a `.zip` file or a folder (**Tools > Install Extension from File… / from Folder…**).

## The manifest

```json
{
  "name": "todo-highlights",
  "displayName": "TODO Highlights",
  "publisher": "your-name",
  "version": "1.0.0",
  "description": "Marks TODO comments in VelloScript files.",
  "icon": "checklist",
  "engines": { "velo-studio": "^1.0.0" },
  "main": "extension.js",
  "activationEvents": ["onLanguage:velo"],
  "capabilities": [],
  "contributes": { }
}
```

| Field | Meaning |
|---|---|
| `name` | Lowercase letters, digits and dashes. With `publisher` it makes the id `publisher.name`. |
| `publisher` | Your name in the same form. `local` when missing. |
| `version`, `description`, `displayName` | Shown in the Extensions view. |
| `icon` | The name of a [Material Symbols](https://fonts.google.com/icons) icon, such as `palette` or `checklist`. |
| `main` | The JavaScript module with `activate`. Leave it out for an extension without code. |
| `activationEvents` | When the code starts: `onStartup` (or `*`), `onLanguage:<id>` (a file of that language opens) or `onCommand:<id>` (someone runs that command). With none, the code starts with the editor. |
| `capabilities` | Extra permissions. `"process"` lets the extension run programs; the user is asked once. |
| `contributes` | What the extension adds (below). |

## Contributions without code

### Commands

```json
"commands": [
  { "command": "todo.list", "title": "List TODOs in This File", "category": "TODO", "icon": "checklist" }
]
```

The command appears in the Command Palette as `TODO: List TODOs in This File`. When someone runs it, the extension starts (if it has not yet) and the function given to `velo.commands.registerCommand("todo.list", ...)` runs.

### Keyboard shortcuts

```json
"keybindings": [
  { "command": "todo.list", "key": "ctrl+alt+t", "mac": "cmd+alt+t", "when": "editorTextFocus" }
]
```

Keys: `ctrl`, `shift`, `alt`, `cmd` (`meta`), `primary` (Ctrl on Windows and Linux, Cmd on macOS), letters, digits, `f1`–`f12`, `up`, `down`, `left`, `right`, `enter`, `escape`, `tab`, `space`, `backspace`, `delete`, `home`, `end`, `pageup`, `pagedown` and symbols. Two keys separated by a space make a chord: `"ctrl+k ctrl+t"`.

`when` conditions: `editorTextFocus`, `editorFocus`, `editorIsVelo`, `folderOpen`, `panelVisible`, `inputFocus`, `quickPickOpen`, `activeLanguage == 'velo'`, combined with `&&`, `||` and `!`.

People can change any shortcut in **Preferences > Keyboard Shortcuts**.

### Menus

```json
"menus": {
  "tools": [{ "command": "todo.list" }],
  "explorer/context": [{ "command": "myext.openInBrowser", "when": "folderOpen" }]
}
```

| Menu | Where |
|---|---|
| `tools` | The **Tools** menu of the menu bar. |
| `explorer/context` | The right-click menu of files and folders in the Explorer. The command gets `{ path, isDirectory }`. |

### Color themes

```json
"themes": [{ "label": "My Night", "uiTheme": "dark", "path": "themes/my-night.json" }]
```

A theme file has `colors` for the window and `tokenColors` for the code:

```json
{
  "name": "My Night",
  "type": "dark",
  "colors": {
    "background": "#14161c", "sidebar": "#101217", "panel": "#101217", "elevated": "#1c1f28",
    "foreground": "#dfe3ee", "muted": "#8a93a8", "border": "#242836",
    "accent": "#7c5cff", "accent2": "#22d3ee", "accentForeground": "#ffffff",
    "hover": "#1f2330", "active": "#2a2f40", "selection": "#7c5cff40",
    "tabActive": "#14161c", "tabInactive": "#101217", "statusBar": "#101217", "statusBarForeground": "#a4adc2",
    "input": "#0d0f14", "error": "#ff6b6b", "warning": "#fbbf24", "info": "#56d4e8", "success": "#34d399",
    "lineHighlight": "#1b1e27", "scrollbar": "#ffffff1a"
  },
  "tokenColors": [
    { "token": "keyword", "foreground": "b48cff" },
    { "token": "comment", "foreground": "6b7488", "fontStyle": "italic" }
  ],
  "editorColors": { "editorCursor.foreground": "#22d3ee" }
}
```

VelloScript tokens you can color: `keyword`, `constant.language` (true, false, nil, self, super), `constant`, `number`, `string`, `string.escape`, `string.format`, `delimiter.interpolation`, `comment`, `function`, `function.declaration`, `predefined` and `predefined.function` (built-ins such as `print`), `type`, `type.identifier`, `type.declaration`, `namespace` (modules after `use`), `operator`, `delimiter`, `annotation`, `identifier`. `editorColors` takes any [Monaco color id](https://code.visualstudio.com/api/references/theme-color) for fine tuning. The built-in **VelloScript Themes** extension (in `studio/extensions/velo-themes`) is a complete example.

### Snippets

```json
"snippets": [{ "language": "velo", "path": "snippets.json" }]
```

```json
{
  "Print a box": { "prefix": "box", "body": ["print(\"+\" + \"-\" * ${1:10} + \"+\")"], "description": "A line of dashes" }
}
```

`$1`, `${1:default}`, `${1|a,b,c|}` and `$0` work as in VS Code.

### Build systems

Like Sublime Text build systems. They show in **Run > Run With…** (`Ctrl+Shift+B`).

```json
"buildSystems": [
  { "name": "Run Python File", "cmd": ["python3", "${file}"], "cwd": "${fileDirname}" },
  { "name": "VelloScript: Run With Timing", "cmd": ["velo", "run", "--time", "${file}"] }
]
```

Variables: `${file}`, `${fileDirname}`, `${fileBasename}`, `${fileBasenameNoExtension}`, `${fileExtname}`, `${folder}` (also `${workspaceFolder}`). A command that starts with `velo` uses the VelloScript inside VelloScript Studio. Any other program needs the person's permission the first time.

### Languages

```json
"languages": [
  { "id": "toml", "extensions": [".toml"], "aliases": ["TOML"], "configuration": "toml-config.json", "grammar": "toml.monarch.json" }
]
```

`grammar` is a [Monarch](https://microsoft.github.io/monaco-editor/monarch.html) grammar in JSON. `configuration` sets comments, brackets and auto-closing pairs.

### Settings

```json
"configuration": {
  "properties": {
    "todo.words": { "type": "array", "default": ["TODO", "FIXME"], "description": "Words that mark a comment as something to do." }
  }
}
```

The settings show in **Preferences > Settings** (Default Settings) and are read with `velo.workspace.getConfiguration("todo").get("words")`.

## Code: activate and the `velo` API

`main` points to an ES module. VelloScript Studio imports it and calls `activate`:

```js
// extension.js
export function activate(context) {
  context.subscriptions.push(
    velo.commands.registerCommand("hello.say", async () => {
      const editor = await velo.window.getActiveEditor();
      velo.window.showInformationMessage("Hello! " + (editor ? editor.document.fileName : "No file is open."));
    })
  );
}

export function deactivate() {}
```

- `velo` is a global object (it is also the second argument of `activate`).
- Put everything you create in `context.subscriptions`; it is cleaned up when the extension stops.
- `import` works for other files of the extension (`import { x } from "./lib/x.js"`), and for modules on the web (`import confetti from "https://esm.sh/canvas-confetti"`).
- Extensions run in a Web Worker, apart from the window, so a slow extension never freezes typing. For that reason most calls return a **Promise**: use `await`.
- Positions count from 1, like the editor: `{ line: 1, column: 1 }` is the first character. A range is `{ start: { line, column }, end: { line, column } }`.

## API reference

### `velo.commands`

| Call | Result |
|---|---|
| `registerCommand(id, fn)` | `Disposable`. `fn(...args)` may be async. |
| `executeCommand(id, ...args)` | Promise with the command's result. Works for every command, built-in ones too (`"build.run"`, `"editor.action.formatDocument"`, ...). |
| `getCommands()` | Promise with the list of command ids. |

### `velo.window`

| Call | Result |
|---|---|
| `showInformationMessage(text, ...buttons)` | Promise with the button pressed (or `undefined`). Also `showWarningMessage` and `showErrorMessage`. |
| `showQuickPick(items, { placeHolder })` | `items`: strings or `{ label, description, detail, icon }`. Promise with the chosen item. |
| `showInputBox({ title, prompt, value, placeHolder, password })` | Promise with the text, or `null`. |
| `createOutputChannel(name)` | `{ append(text), appendLine(text), clear(), show(), dispose() }`. It shows in **Output**. |
| `createStatusBarItem("left" \| "right", priority)` | Set `text`, `icon`, `tooltip`, `command`, `color`, then `show()`. |
| `setStatusBarMessage(text, ms)` | A short message in the status bar. |
| `getActiveEditor()` | Promise with the active `TextEditor`, or `null`. |
| `onDidChangeActiveEditor(fn)` | `fn(editor)` when another file becomes active. |
| `showTextDocument(path, { line, column })` | Opens a file. |
| `createWebviewPanel(viewType, title)` | A tab with your own HTML: `panel.webview.html = "..."`, `panel.webview.postMessage(data)`, `panel.webview.onDidReceiveMessage(fn)`, `panel.dispose()`. Inside the page, `velo.postMessage(data)` and `velo.onMessage(fn)` talk back. The page is sandboxed and gets the theme colors as CSS variables (`--velo-bg`, `--velo-fg`, `--velo-accent`, ...). |

### `TextEditor` and `TextDocument`

An editor is a snapshot of the editor at the moment you asked for it.

| `TextEditor` | |
|---|---|
| `document` | The `TextDocument`. |
| `selection`, `selections` | Ranges with `anchor` and `active` positions. |
| `edit(builder => { builder.insert(pos, text); builder.replace(range, text); builder.delete(range) })` | Promise. One undo step. |
| `insertSnippet(snippet, pos?)` | Inserts a snippet with tab stops. |
| `setSelection(range)`, `setSelections(ranges)`, `revealLine(line)` | Move the cursor or scroll. |

| `TextDocument` | |
|---|---|
| `uri`, `fileName`, `path` (null for a new unsaved file), `languageId`, `version`, `isDirty`, `isUntitled`, `lineCount`, `eol` | |
| `getText(range?)`, `lineAt(line)` → `{ text, lineNumber, isEmptyOrWhitespace }` | |
| `getWordRangeAtPosition(pos)`, `offsetAt(pos)`, `positionAt(offset)` | |

### `velo.workspace`

| Call | Result |
|---|---|
| `rootPath` | The open folder, or `null`. |
| `getConfiguration(section).get(key, default)` / `.update(key, value)` | Settings. |
| `findFiles(glob)` | Promise with the paths in the folder that match, such as `"**/*.velo"`. |
| `readFile(path)`, `writeFile(path, text)` | Files inside the open folder (and reading open files). |
| `openTextDocument(path)` | Promise with a `TextDocument`, without showing it. |
| `getOpenDocuments()` | Promise with the open documents. |
| `onDidOpenTextDocument`, `onDidCloseTextDocument`, `onDidSaveTextDocument`, `onDidChangeTextDocument` (gets `{ document }`), `onDidChangeConfiguration`, `onDidChangeWorkspaceFolder` | Events. Each returns a `Disposable`. |

### `velo.languages`

All `register...Provider(selector, provider)` calls take a language id (`"velo"`), an array of ids, or `{ language }`, and return a `Disposable`. Providers may be async.

| Call | The provider has |
|---|---|
| `registerCompletionItemProvider(sel, provider, ...triggerCharacters)` | `provideCompletionItems(document, position)` → items `{ label, kind, insertText, detail, documentation, sortText, range, command }`. `kind`: `"function"`, `"method"`, `"variable"`, `"class"`, `"module"`, `"keyword"`, `"snippet"`, `"constant"`, `"field"`, `"text"`, ... A `insertText` with `$1` is a snippet. |
| `registerHoverProvider(sel, provider)` | `provideHover(document, position)` → `{ contents: "markdown" or [...], range? }`. |
| `registerDefinitionProvider(sel, provider)` | `provideDefinition(document, position)` → `{ path?, range }` or a list. |
| `registerDocumentFormattingEditProvider(sel, provider)` | `provideDocumentFormattingEdits(document, options)` → the whole new text, or `[{ range, text }]`. |
| `registerCodeActionsProvider(sel, provider)` | `provideCodeActions(document, range, { diagnostics })` → `[{ title, kind: "quickfix", edits: [{ path?, range, text }], command? }]`. |
| `registerInlayHintsProvider(sel, provider)` | `provideInlayHints(document, range)` → `[{ label, position, kind: "type" \| "parameter" }]`. |
| `registerSignatureHelpProvider(sel, provider, ...triggers)` | `provideSignatureHelp(document, position)` → `{ signatures: [{ label, parameters: [{ label }] }], activeSignature, activeParameter }`. |
| `createDiagnosticCollection(name)` | `{ set(path, diagnostics), delete(path), clear(), dispose() }`. A diagnostic: `{ range, message, severity: "error" \| "warning" \| "info" \| "hint", source }`. They show as underlines and in **Problems**. |
| `registerLanguage({ id, extensions, aliases })`, `setMonarchTokensProvider(id, grammar)`, `setLanguageConfiguration(id, config)`, `getLanguages()` | New languages from code. |

### `velo.compiler`

The VelloScript compiler itself, the same version the editor uses:

| Call | Result |
|---|---|
| `compile(source, { file })` | `{ ok: true, code }` with the JavaScript, or `{ ok: false, error: { message, line, column } }`. |
| `tokenize(source)` | `[{ type, value, line, column }]`. |
| `version` | The VelloScript version. |

### `velo.env` and others

| | |
|---|---|
| `velo.version` | VelloScript Studio's version. |
| `velo.env.platform`, `velo.env.language` | `"win32"`, `"darwin"` or `"linux"`; `"en"`, `"pt"` or `"es"`. |
| `velo.env.openExternal(url)` | Opens a web link in the browser. |
| `velo.env.clipboard.writeText(text)`, `.readText()` | The clipboard. |
| `velo.Disposable`, `velo.EventEmitter` | Helpers, as in VS Code. |
| `context.globalState` / `context.workspaceState` | `get(key, default)`, `update(key, value)`, `keys()`. Saved between sessions (workspace state per folder). |
| `context.extensionPath`, `context.asAbsolutePath(relative)` | URLs of the extension's own files (`velo-ext://publisher.name/...`), usable with `fetch` and `import`. |
| `context.process.run(command, args, { cwd, input })` | Only with `"capabilities": ["process"]` and the person's permission. Promise with `{ code, stdout, stderr }`. |

## Security model

- Extension code runs in a Web Worker with no access to Node.js, to the window or to the files of the computer.
- It reaches files only through the API: reading and writing inside the open folder, and reading files that are open.
- Running programs needs `"capabilities": ["process"]` in the manifest, and VelloScript Studio asks the person once ("Allow" or "Not Now"). The list of allowed extensions is the `extensions.allowProcess` setting.
- Webview pages are sandboxed `iframe`s that talk to the extension only through messages.
- An extension can still use the internet (`fetch`), like in VS Code. Install extensions only from people you trust.

## Sharing an extension

Zip the extension folder (the `.zip` may hold the files at its top or inside one folder) and share it. Others install it with **Tools > Install Extension from File…**. A `.velox` file is the same as a `.zip`.

Leave `node_modules` out; bundle what you need into your files (for example with esbuild) or import modules from a CDN such as `https://esm.sh/`.

## Examples

The folder [`studio/examples/extensions`](../examples/extensions) has three:

| Example | Shows |
|---|---|
| [word-count](../examples/extensions/word-count) | A status bar item, events, a command. |
| [todo-highlights](../examples/extensions/todo-highlights) | Diagnostics, a quick pick, a quick fix (code action), a shortcut, a menu item, a setting. |
| [python-runner](../examples/extensions/python-runner) | No code: build systems and snippets. |

Install one with **Tools > Install Extension from Folder…**.
