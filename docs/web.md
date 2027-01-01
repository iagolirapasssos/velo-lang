# Web pages in VelloScript (velo.js)

`velo.js` lets a web page run VelloScript in place of JavaScript. Add it to any page and write your code in `<script type="text/velo">` tags.

```html
<!doctype html>
<html>
<head>
  <script src="velo.js"></script>
</head>
<body>
  <h1 id="title">Hello</h1>
  <script type="text/velo">
    use dom
    dom.text("#title", "Hello from VelloScript!")
    dom.on("#title", "click", fn(e) { dom.css("#title", {color: "tomato"}) })
  </script>
</body>
</html>
```

## A page with nothing to download

You do not need to install VelloScript or save any file of it. The page takes `velo.js` from an address on the internet (a CDN).

1. Create a text file called `index.html`.
2. Paste this in it:

   ```html
   <!doctype html>
   <html lang="en">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>My page</title>
     <script src="https://cdn.jsdelivr.net/npm/velo-lang@1.11.1/web/velo.js"></script>
   </head>
   <body>
     <h1>Shopping list</h1>
     <input id="item" placeholder="What is missing?">
     <button id="add">Add</button>
     <ul id="list"></ul>

     <script type="text/velo">
       use dom

       fn add() {
         let name = dom.value("#item").strip()
         if name == "" { return }
         let line = dom.create("li", {}, name)
         dom.on(line, "click", fn(e) { dom.remove(line) })   # a click takes it off the list
         dom.add("#list", line)
         dom.get("#item").value = ""
       }

       dom.on("#add", "click", fn(e) { add() })
       dom.on("#item", "keydown", fn(e) { if e.key == "Enter" { add() } })
     </script>
   </body>
   </html>
   ```

3. Double-click the file. It opens in the browser, already working.

To change the page, edit the file and reload it. To put it on the internet, send this one file to any web host, such as GitHub Pages.

- The number in the address is the version. A published version never changes, so your page keeps working the same. To use a newer VelloScript, change the number.
- The [libraries](velo-libs.html) work too: with `use velloquantum` or `use vellogame`, velo.js looks for them at the same address.
- The page needs the internet to get `velo.js`. For a page that works without it, download the file as shown below.

## Get it

- **Ready example:** download [velo-web-example.zip](../downloads/velo-web-example.zip), unzip it and double-click `index.html`. It has a clock and a savings calculator written in VelloScript.
- **The file:** [velo.js](../velo.js) (also in every [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **From a CDN, with nothing to download:** `https://cdn.jsdelivr.net/npm/velo-lang@1.11.1/web/velo.js`, as in the page above. It is the `velo.js` of the npm package `velo-lang`.
- **From your VelloScript program:** `velo build app.velo --web` writes `index.html` and `velo.js`.
- **Precompiled:** `velo build app.velo --web --precompile` writes a page whose program is already JavaScript (see below).

In a project with npm, `npm install velo-lang` puts the same file in `node_modules/velo-lang/web/velo.js`.

## How it works

When the page loads, velo.js compiles each `<script type="text/velo">` in order and runs it. `print` writes to the browser console, or to an element with `id="velo-output"` if the page has one. Compile and runtime errors appear in a red box at the bottom of the page, with the line.

Options on the script tag:

| Attribute | Meaning |
|---|---|
| `src="app.velo"` | load the code from a file (the page must be served by a web server, not opened from disk) |
| `data-target="#app"` | where `ui` apps and `g3d` views are placed (default: the end of the page) |
| `data-release` | compile without the run-time type checks, like `velo build --release` (faster number crunching) |

From JavaScript, `VelloScript.run(code)` and `VelloScript.compile(code)` are also available.

## Precompiled pages and a strict Content-Security-Policy

velo.js carries the compiler and compiles your code in the browser, which needs `'unsafe-eval'` in a Content-Security-Policy. For a public site, compile ahead of time instead:

```
velo build app.velo --web --precompile
```

The `dist` folder then holds `index.html`, `app.js`, your program as JavaScript, the runtime without the compiler (about 170 KB, against about 265 KB with the compiler) and the VelloScript libraries the program uses. The page sets `Content-Security-Policy: script-src 'self'` and has no inline script, so code injected into the page cannot run. Serve the folder with any web server (`npx serve dist`); browsers do not load modules from a page opened from disk.

Libraries written in VelloScript (`use velloquantum`, `use vellogame`, ...) work in both kinds of page. With velo.js they are read from `velo-libs.json`, next to `velo.js`.

## Bigger projects: Vite

`velo-lang/vite` is a plugin for [Vite](https://vite.dev), which joins the files of a project, npm packages included, into a small page, and shows changes right away while you write.

```bash
npm install -D vite velo-lang
```

```js
// vite.config.js
import velo from "velo-lang/vite";
export default { plugins: [velo()] };
```

```html
<script type="module" src="/src/main.velo"></script>
```

- `.velo` and `.vello` files can use each other, npm packages (`use js "three" as THREE`), styles (`use js "./page.css"`) and the JavaScript files of the project, and JavaScript files can import VelloScript ones.
- A worker in VelloScript: `use js "./job.velo?worker" as Job`, then `let job = Job()`.
- `await use "./editor"` makes a separate download, fetched when that line runs.
- Compile errors show up in the page and in the terminal with the file and the line, and the browser's tools show the VelloScript source.
- The page needs no compiler and no `eval`.

Options of `velo({...})`: `checks` (the checks of types and fields while the program runs; on while you write, off in the build), `typecheck: false` (no warnings from the type checker), `strict: true` (type problems stop the build) and `lang` (`"en"`, `"pt"` or `"es"`, the language of the errors).

## Safety in pages

- Text you put with `dom.text`, `dom.create(..., "text")` and the `ui` widgets is always shown as text, never run as HTML.
- `dom.html(el, s)` puts raw HTML in the page. Never pass it text that a person typed: use `dom.text`, or `dom.safe_html(el, s)`, which removes scripts, frames, `<template>` blocks (and what is inside them), `on...` handlers and unsafe links.
- `href`, `src`, `action` and the other address attributes refuse `javascript:` and `vbscript:` addresses, and `data:` addresses other than plain pictures (png, jpeg, gif, webp, avif, bmp, ico). `data:image/svg+xml` and `data:text/html` are refused, because they can hold scripts.
- `dom.attr` and `dom.create` refuse `on...` attributes (such as `onclick`) and `srcdoc`: use `dom.on(el, "click", fn)` for events.
- `crypto.encrypt` and `crypto.decrypt` work in pages too (AES-256-GCM, with scrypt for passwords). `crypto.pq` is loaded from `velo-pq.mjs` only when a program uses it.
- In a page, `parallel` runs its parts one after the other in the page itself, so pages made with `--precompile` hold no `new Function` or `eval` at all.
- `use js "package"` in a page loads the package from esm.sh. Add a version, like `use js "lodash@4.17.21"`, so the page always gets the same code; without one, the browser console shows a warning.
- `<meta name="velo-offline">` in the page stops `ui` from loading its icon font from Google Fonts.

## The dom library

| Function | Does |
|---|---|
| `dom.get("#id")`, `dom.all(".item")` | find elements |
| `dom.create("button", {class: "big"}, "Text")` | make an element |
| `dom.mount(el)`, `dom.add(parent, el)`, `dom.remove(el)` | add or remove elements |
| `dom.text(el, s)`, `dom.html(el, s)`, `dom.safe_html(el, s)`, `dom.value(el)`, `dom.attr(el, k, v)` | read or change content |
| `dom.css(el, {color: "red"})`, `dom.add_class`, `dom.toggle_class`, `dom.style(css_text)` | style |
| `dom.on(el, "click", fn(e) { ... })`, `dom.ready(f)` | events |
| `dom.every(seconds, f)`, `dom.frame(fn(dt) { ... })` | timers and animation |

Any browser object still works directly, for example `document.title` or `localStorage.setItem("k", "v")`. For full apps, the [ui](ui.html) library is simpler than building elements one by one.
