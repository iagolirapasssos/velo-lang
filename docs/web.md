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
     <script src="https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/velo.js"></script>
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

## A complete page: VelloCSS, computer vision and OCR

This page reads the text of a photo. [Open it working](../examples/document-reader.html), choose a picture or press "Try with an example". Each part does one thing:

- **VelloCSS** makes the look: bar, cards, buttons, tabs, and light and dark colors, with no CSS of your own.
- **`vellocv`**, with the names of OpenCV, finds the sheet, straightens it, reads the QR code, shows the borders and draws the boxes.
- **`ocr`** reads the lines, and says how sure it is.

Save it as `index.html` and open it with two clicks:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Document reader</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/vello.css">
  <script src="https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/velo.js"></script>
</head>
<body>
  <header class="vl-bar"><strong>Document reader</strong><span class="vl-badge vl-success vl-soft">The photo stays in your device</span></header>

  <main class="vl-wrap vl-stack py-6">
    <section class="vl-card vl-stack">
      <div class="vl-field">
        <label for="file">Photo, scan or screenshot</label>
        <input class="vl-input" id="file" type="file" accept="image/*">
      </div>
      <label class="vl-switch"><input type="checkbox" id="sheet" checked> Find the sheet of paper and straighten it</label>
      <div class="vl-row"><button class="vl-btn" id="sample" disabled>Try with an example</button></div>
      <p class="text-muted" id="status" role="status">Loading the libraries...</p>
    </section>

    <div class="grid gap-4 md:cols-2" id="result" hidden>
      <section class="vl-card vl-stack">
        <div class="vl-choices" id="views" role="radiogroup" aria-label="What to see">
          <label><input type="radio" name="view" value="lines" checked> Lines</label>
          <label><input type="radio" name="view" value="photo"> Photo</label>
          <label><input type="radio" name="view" value="ink"> Ink</label>
          <label><input type="radio" name="view" value="edges"> Edges</label>
        </div>
        <canvas class="w-full rounded border" id="view" role="img" aria-label="The picture that was read"></canvas>
      </section>

      <section class="vl-card vl-stack">
        <div class="vl-row gap-6">
          <dl class="vl-stat"><dt>Lines</dt><dd id="count">0</dd></dl>
          <dl class="vl-stat"><dt>Sure</dt><dd id="sure">0%</dd></dl>
          <dl class="vl-stat"><dt>Time</dt><dd id="time">0 s</dd></dl>
        </div>
        <div class="vl-field">
          <label for="text">Text</label>
          <textarea class="vl-input" id="text" rows="12"></textarea>
        </div>
        <div class="vl-alert vl-info vl-soft break-words" id="code" hidden></div>
        <div class="vl-row"><button class="vl-btn vl-soft" id="copy">Copy the text</button></div>
      </section>
    </div>
  </main>

  <script type="text/velo">
    use dom
    use vellocv as cv
    use ocr
    use qrcode

    var photo = nil   # the picture as it came
    var page = nil    # the sheet, straightened
    var lines = []    # what ocr found in the sheet

    # Puts a picture of vellocv in the canvas
    fn show(img) {
      let pic = cv.to_rgba(img)
      let canvas = dom.get("#view")
      canvas.width = pic.width
      canvas.height = pic.height
      canvas.getContext("2d").putImageData(ImageData(pic.data, pic.width, pic.height), 0, 0)
    }

    fn draw() {
      let view = dom.get("input[name=view]:checked").value
      if view == "photo" { return show(photo) }
      if view == "lines" {
        let marked = page.copy()
        for l in lines {
          let [x, y, w, h] = l.box
          cv.rectangle(marked, [x - 8, y - 5, w + 16, h + 10], [200, 110, 20], 2)   # the color is blue, green, red
        }
        return show(marked)
      }
      let gray = cv.GaussianBlur(cv.cvtColor(page, cv.COLOR_BGR2GRAY), [3, 3], 0)
      if view == "edges" { return show(cv.Canny(gray, 60, 160)) }
      show(cv.adaptiveThreshold(gray, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 31, 12))
    }

    async fn read() {
      dom.text("#status", "Reading...")
      dom.get("#sample").disabled = true
      await sleep(0.05)   # lets the page show the message before the heavy work
      try {
        let start = performance.now()
        page = dom.get("#sheet").checked ? cv.straighten(photo) : photo
        let [link, corners] = cv.QRCodeDetector().detectAndDecode(page)
        let clean = page.copy()
        if link != "" { cv.fillPoly(clean, [corners], [255, 255, 255]) }   # covers the QR code: its squares are not letters
        let found = ocr.read(clean)
        lines = found.lines
        dom.get("#text").value = found.text
        dom.text("#count", str(len(lines)))
        dom.text("#sure", "{round(found.sure * 100)}%")
        dom.text("#time", "{(performance.now() - start) / 1000:.1f} s")
        dom.text("#code", "QR code: {link}")
        dom.get("#code").hidden = link == ""
        dom.get("#result").hidden = false
        draw()
        dom.text("#status", len(lines) > 0 ? "Done. Check the text before you use it." : "No text was found.")
      } catch e {
        dom.text("#status", "This picture could not be read: {e.message}")
      }
      dom.get("#sample").disabled = false
    }

    # A picture of the browser (a file, a canvas) as a picture of vellocv, with at most 1600 dots on each side
    fn take(source) {
      let k = min(1, 1600 / max(source.width, source.height))
      let canvas = dom.create("canvas")
      canvas.width = round(source.width * k)
      canvas.height = round(source.height * k)
      let pen = canvas.getContext("2d")
      pen.drawImage(source, 0, 0, canvas.width, canvas.height)
      return cv.from_rgba(pen.getImageData(0, 0, canvas.width, canvas.height))
    }

    async fn open_file() {
      let file = dom.get("#file").files[0]
      if file == nil { return }
      try { photo = take(await window.createImageBitmap(file)) }
      catch e { return dom.text("#status", "This file is not a picture that the browser opens.") }
      await read()
    }

    # An example: a sheet with text and a QR code, seen from the side over a dark table
    async fn example() {
      let canvas = dom.create("canvas")
      canvas.width = 900
      canvas.height = 640
      let pen = canvas.getContext("2d")
      pen.fillStyle = "#fbfaf5"
      pen.fillRect(0, 0, 900, 640)
      pen.fillStyle = "#222"
      pen.font = "bold 44px Georgia, serif"
      pen.fillText("Robotics workshop", 60, 100)
      pen.font = "28px Georgia, serif"
      let text = ["Saturday, 9 a.m., room 12", "Bring your notebook and a cable.", "", "Motors: 4", "Wheels: 4", "Sensors: 2", "Total: R$ 318,50"]
      for i, line in text { pen.fillText(line, 60, 170 + i * 58) }
      for y, row in qrcode.create("https://iagolirapasssos.github.io/velo-lang/").rows {
        for x, dark in row { if dark == 1 { pen.fillRect(610 + x * 7, 330 + y * 7, 7, 7) } }
      }
      let corners = [[0, 0], [899, 0], [899, 639], [0, 639]]
      let seen = [[90, 70], [960, 120], [910, 760], [50, 690]]
      let how = cv.getPerspectiveTransform(corners, seen)
      photo = cv.warpPerspective(take(canvas), how, [1020, 820], cv.INTER_LINEAR, cv.BORDER_CONSTANT, [70, 60, 50])
      await read()
    }

    async fn copy() {
      await navigator.clipboard.writeText(dom.value("#text"))
      dom.text("#copy", "Copied")
      await sleep(1.5)
      dom.text("#copy", "Copy the text")
    }

    dom.on("#file", "change", fn(e) { open_file() })
    dom.on("#sheet", "change", fn(e) { if photo != nil { read() } })
    dom.on("#views", "change", fn(e) { draw() })
    dom.on("#sample", "click", fn(e) { example() })
    dom.on("#copy", "click", fn(e) { copy() })
    dom.get("#sample").disabled = false
    dom.text("#status", "Choose a picture. On a phone, you can take the photo now.")
  </script>
</body>
</html>
```

- The pictures are read in the device and go nowhere. The internet is only needed to bring the style sheet, `velo.js` and the libraries.
- In your page, `cv.from_rgba` takes the dots of a canvas to `vellocv`, and `cv.to_rgba` brings them back. That is how any picture that the browser opens gets there.
- The reading stops the page for a moment: in a computer, about 2 seconds for this example. That is why the message comes first, followed by `await sleep(0.05)`.
- `ocr` reads printed letters, not handwriting, and makes mistakes in small or blurred ones. Turn off "Find the sheet" for screenshots. The page [Computer vision and OCR](vision.html) has the other functions.

## A page to download: six games

[vello-arcade.zip](../downloads/vello-arcade.zip) (1.3 MB) is a whole page written in VelloScript, with six games. Unzip it and open `index.html` with two clicks: it needs no installation and no internet. You can also [play it here](../examples/arcade.html).

| Game | What its code shows |
|---|---|
| Snake | `enum`, `match`, a generator with `yield`, sets |
| Bricks | classes that inherit, vectors with operators, groups of sprites from `vellogame` |
| Four in a row | the computer thinks ahead, with `@native` in WebAssembly |
| 2048 | lists of lists, comprehensions, undo, only `dom` and CSS |
| Minefield | sets, a queue, buttons that screen readers understand |
| Road 3D | objects, lights, fog and camera with `g3d` |

The page also has records that stay for the next visit, sounds, pause, three languages, light and dark colors, and works with fingers, mouse and keyboard. The program is in one place, `index.html`, in numbered parts with comments: change a color, a speed or a stage of Bricks, save and reload.

To put it on the internet, send the folder to any web host.

## Get it

- **Ready example:** download [velo-web-example.zip](../downloads/velo-web-example.zip), unzip it and double-click `index.html`. It has a clock and a savings calculator written in VelloScript.
- **The file:** [velo.js](../velo.js) (also in every [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **From a CDN, with nothing to download:** `https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/velo.js`, as in the page above. It is the `velo.js` of the npm package `velo-lang`.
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
