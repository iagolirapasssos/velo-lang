# Web pages in Velo (velo.js)

`velo.js` lets a web page run Velo in place of JavaScript. Add it to any page and write your code in `<script type="text/velo">` tags.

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
    dom.text("#title", "Hello from Velo!")
    dom.on("#title", "click", fn(e) { dom.css("#title", {color: "tomato"}) })
  </script>
</body>
</html>
```

## Get it

- **Ready example:** download [velo-web-example.zip](../downloads/velo-web-example.zip), unzip it and double-click `index.html`. It has a clock and a savings calculator written in Velo.
- **The file:** [velo.js](../velo.js) (also in every [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **From your Velo program:** `velo build app.velo --web` writes `index.html` and `velo.js`.

## How it works

When the page loads, velo.js compiles each `<script type="text/velo">` in order and runs it. `print` writes to the browser console, or to an element with `id="velo-output"` if the page has one. Compile and runtime errors appear in a red box at the bottom of the page, with the line.

Options on the script tag:

| Attribute | Meaning |
|---|---|
| `src="app.velo"` | load the code from a file (the page must be served by a web server, not opened from disk) |
| `data-target="#app"` | where `ui` apps and `g3d` views are placed (default: the end of the page) |
| `data-release` | compile without the run-time type checks, like `velo build --release` (faster number crunching) |

From JavaScript, `Velo.run(code)` and `Velo.compile(code)` are also available.

## The dom library

| Function | Does |
|---|---|
| `dom.get("#id")`, `dom.all(".item")` | find elements |
| `dom.create("button", {class: "big"}, "Text")` | make an element |
| `dom.mount(el)`, `dom.add(parent, el)`, `dom.remove(el)` | add or remove elements |
| `dom.text(el, s)`, `dom.html(el, s)`, `dom.value(el)`, `dom.attr(el, k, v)` | read or change content |
| `dom.css(el, {color: "red"})`, `dom.add_class`, `dom.toggle_class`, `dom.style(css_text)` | style |
| `dom.on(el, "click", fn(e) { ... })`, `dom.ready(f)` | events |
| `dom.every(seconds, f)`, `dom.frame(fn(dt) { ... })` | timers and animation |

Any browser object still works directly, for example `document.title` or `localStorage.setItem("k", "v")`. For full apps, the [ui](ui.html) library is simpler than building elements one by one.
