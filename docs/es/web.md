<!-- translated from docs/web.md, sha256 2e51f2509c1777e6 -->

# Páginas web en VelloScript (velo.js)

`velo.js` permite que una página web ejecute VelloScript en lugar de JavaScript. Ponlo en cualquier página y escribe tu código en etiquetas `<script type="text/velo">`.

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

## Una página sin descargar nada

No hace falta instalar VelloScript ni guardar ningún archivo suyo. La página toma `velo.js` de una dirección en internet (una CDN).

1. Crea un archivo de texto llamado `index.html`.
2. Pega esto en él:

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
         dom.on(line, "click", fn(e) { dom.remove(line) })   # un clic lo quita de la lista
         dom.add("#list", line)
         dom.get("#item").value = ""
       }

       dom.on("#add", "click", fn(e) { add() })
       dom.on("#item", "keydown", fn(e) { if e.key == "Enter" { add() } })
     </script>
   </body>
   </html>
   ```

3. Haz doble clic en el archivo. Se abre en el navegador, ya funcionando.

Para cambiar la página, edita el archivo y recárgala. Para ponerla en internet, envía solo este archivo a cualquier alojamiento web, como GitHub Pages.

- El número de la dirección es la versión. Una versión publicada nunca cambia, así que tu página sigue funcionando igual. Para usar una VelloScript más nueva, cambia el número.
- Las [bibliotecas](velo-libs.html) también funcionan: con `use velloquantum` o `use vellogame`, velo.js las busca en la misma dirección.
- La página necesita internet para buscar `velo.js`. Para una página que funcione sin ella, descarga el archivo como se muestra más abajo.

## Una página completa: VelloCSS, visión por computadora y OCR

Esta página lee el texto de una foto. [Ábrela funcionando](../examples/document-reader.html), elige una imagen o pulsa "Try with an example". Cada parte hace una cosa:

- **VelloCSS** se ocupa del aspecto: barra, tarjetas, botones, pestañas y colores claros y oscuros, sin nada de CSS tuyo.
- **`vellocv`**, con los nombres de OpenCV, encuentra la hoja, la endereza, lee el código QR, muestra los bordes y dibuja las cajas.
- **`ocr`** lee las líneas y dice cuánta certeza tiene.

Guárdala como `index.html` y ábrela con dos clics:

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

    var photo = nil   # la foto tal como llegó
    var page = nil    # la hoja, enderezada
    var lines = []    # lo que ocr encontró en la hoja

    # Pone una imagen de vellocv en el canvas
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
          cv.rectangle(marked, [x - 8, y - 5, w + 16, h + 10], [200, 110, 20], 2)   # el color es azul, verde, rojo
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
      await sleep(0.05)   # deja que la página muestre el mensaje antes del trabajo pesado
      try {
        let start = performance.now()
        page = dom.get("#sheet").checked ? cv.straighten(photo) : photo
        let [link, corners] = cv.QRCodeDetector().detectAndDecode(page)
        let clean = page.copy()
        if link != "" { cv.fillPoly(clean, [corners], [255, 255, 255]) }   # cubre el código QR: sus cuadritos no son letras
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

    # Una imagen del navegador (un archivo, un canvas) como imagen de vellocv, con 1600 puntos como máximo en cada lado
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

    # Un ejemplo: una hoja con texto y un código QR, vista de lado sobre una mesa oscura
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

- Las imágenes se leen en el dispositivo y no van a ningún lugar. Internet solo hace falta para traer la hoja de estilos, `velo.js` y las bibliotecas.
- En tu página, `cv.from_rgba` lleva los puntos de un canvas a `vellocv`, y `cv.to_rgba` los trae de vuelta. Así llega allí cualquier imagen que el navegador abre.
- La lectura detiene la página un momento: en una computadora, unos 2 segundos en este ejemplo. Por eso el mensaje va antes, seguido de `await sleep(0.05)`.
- `ocr` lee letras impresas, no letra a mano, y se equivoca en las pequeñas o borrosas. Apaga "Find the sheet" para capturas de pantalla. La página [Visión por computadora y OCR](vision.html) tiene las otras funciones.
- Para poner la página en español, cambia los textos entre comillas y los del HTML.

## Una página para descargar: seis juegos

[vello-arcade.zip](../downloads/vello-arcade.zip) (1,3 MB) es una página entera escrita en VelloScript, con seis juegos. Descomprímela y abre `index.html` con dos clics: no hay que instalar nada ni tener internet. También puedes [jugar aquí](../examples/arcade.html).

| Juego | Lo que muestra el código |
|---|---|
| Serpiente | `enum`, `match`, una función generadora con `yield`, conjuntos |
| Ladrillos | clases con herencia, vectores con operadores, grupos de sprites de `vellogame` |
| Cuatro en línea | la computadora piensa las próximas jugadas, con `@native` en WebAssembly |
| 2048 | listas de listas, comprensiones, deshacer, solo `dom` y CSS |
| Buscaminas | conjuntos, una cola, botones que los lectores de pantalla entienden |
| Carretera 3D | objetos, luces, niebla y cámara con `g3d` |

La página también tiene récords que quedan para la próxima visita, sonidos, pausa, tres idiomas, colores claros y oscuros, y funciona con el dedo, el ratón y el teclado. El programa está en un solo lugar, `index.html`, en partes numeradas y con comentarios: cambia un color, una velocidad o una fase de Ladrillos, guarda y recarga.

Para ponerla en internet, envía la carpeta a cualquier alojamiento web.

## Cómo conseguirlo

- **Ejemplo listo:** descarga [velo-web-example.zip](../downloads/velo-web-example.zip), descomprímelo y haz doble clic en `index.html`. Tiene un reloj y una calculadora de ahorros escritos en VelloScript.
- **El archivo:** [velo.js](../velo.js) (también en cada [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **Desde una CDN, sin descargar nada:** `https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/velo.js`, como en la página de arriba. Es el `velo.js` del paquete npm `velo-lang`.
- **Desde tu programa VelloScript:** `velo build app.velo --web` escribe `index.html` y `velo.js`.
- **Precompilada:** `velo build app.velo --web --precompile` escribe una página cuyo programa ya es JavaScript (mira más abajo).

En un proyecto con npm, `npm install velo-lang` pone el mismo archivo en `node_modules/velo-lang/web/velo.js`.

## Cómo funciona

Cuando se carga la página, velo.js compila cada `<script type="text/velo">` en orden y lo ejecuta. `print` escribe en la consola del navegador, o en un elemento con `id="velo-output"` si la página tiene uno. Los errores de compilación y de ejecución aparecen en una caja roja en la parte inferior de la página, con la línea.

Opciones en la etiqueta script:

| Atributo | Significado |
|---|---|
| `src="app.velo"` | carga el código de un archivo (la página debe venir de un servidor web, no abrirse desde el disco) |
| `data-target="#app"` | dónde van las aplicaciones `ui` y las vistas `g3d` (por defecto: al final de la página) |
| `data-release` | compila sin las revisiones de tipo durante la ejecución, como `velo build --release` (cuentas más rápidas) |

Desde JavaScript, `VelloScript.run(code)` y `VelloScript.compile(code)` también están disponibles.

## Páginas precompiladas y una Content-Security-Policy estricta

velo.js lleva el compilador y compila tu código en el navegador, lo que exige `'unsafe-eval'` en una Content-Security-Policy. Para un sitio público, compila antes:

```
velo build app.velo --web --precompile
```

La carpeta `dist` tiene entonces `index.html`, `app.js`, tu programa en JavaScript, la parte de ejecución sin el compilador (unos 170 KB, frente a unos 265 KB con el compilador) y las bibliotecas de VelloScript que usa el programa. La página define `Content-Security-Policy: script-src 'self'` y no tiene ningún script incrustado, así que un código inyectado en la página no puede ejecutarse. Publica la carpeta con cualquier servidor web (`npx serve dist`); los navegadores no cargan módulos de una página abierta desde el disco.

Las bibliotecas escritas en VelloScript (`use velloquantum`, `use vellogame`, ...) funcionan en los dos tipos de página. Con velo.js, se leen de `velo-libs.json`, junto a `velo.js`.

## Proyectos más grandes: Vite

`velo-lang/vite` es un plugin para [Vite](https://vite.dev), que une los archivos de un proyecto, con sus paquetes npm, en una página pequeña, y muestra los cambios al instante mientras escribes.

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

- Los archivos `.velo` y `.vello` pueden usarse entre sí, y usar paquetes npm (`use js "three" as THREE`), estilos (`use js "./page.css"`) y los archivos JavaScript del proyecto, y los archivos JavaScript pueden importar los de VelloScript.
- Un worker en VelloScript: `use js "./job.velo?worker" as Job`, y después `let job = Job()`.
- `await use "./editor"` crea una descarga separada, que se busca cuando esa línea se ejecuta.
- Los errores de compilación aparecen en la página y en la terminal con el archivo y la línea, y las herramientas del navegador muestran el código en VelloScript.
- La página no necesita compilador ni `eval`.

Opciones de `velo({...})`: `checks` (las revisiones de tipos y campos mientras el programa se ejecuta; activadas mientras escribes, desactivadas en la versión final), `typecheck: false` (sin avisos del revisor de tipos), `strict: true` (los problemas de tipo detienen la construcción) y `lang` (`"en"`, `"pt"` o `"es"`, el idioma de los errores).

## Seguridad en las páginas

- El texto que pones con `dom.text`, `dom.create(..., "text")` y los componentes de `ui` siempre aparece como texto, nunca se ejecuta como HTML.
- `dom.html(el, s)` pone HTML puro en la página. Nunca le pases un texto que escribió una persona: usa `dom.text`, o `dom.safe_html(el, s)`, que quita scripts, frames, bloques `<template>` (y lo que hay dentro), eventos `on...` y enlaces peligrosos.
- `href`, `src`, `action` y los otros atributos de dirección rechazan direcciones `javascript:` y `vbscript:`, y direcciones `data:` que no sean imágenes simples (png, jpeg, gif, webp, avif, bmp, ico). `data:image/svg+xml` y `data:text/html` se rechazan, porque pueden llevar scripts.
- `dom.attr` y `dom.create` rechazan atributos `on...` (como `onclick`) y `srcdoc`: usa `dom.on(el, "click", fn)` para los eventos.
- `crypto.encrypt` y `crypto.decrypt` también funcionan en páginas (AES-256-GCM, con scrypt para contraseñas). `crypto.pq` solo se carga de `velo-pq.mjs` cuando un programa lo usa.
- En una página, `parallel` ejecuta las partes una después de otra en la propia página, así que las páginas hechas con `--precompile` no tienen ningún `new Function` ni `eval`.
- `use js "package"` en una página carga el paquete desde esm.sh. Pon una versión, como `use js "lodash@4.17.21"`, para que la página reciba siempre el mismo código; sin ella, la consola del navegador muestra un aviso.
- `<meta name="velo-offline">` en la página impide que `ui` cargue la fuente de iconos de Google Fonts.

## La biblioteca dom

| Función | Qué hace |
|---|---|
| `dom.get("#id")`, `dom.all(".item")` | encuentra elementos |
| `dom.create("button", {class: "big"}, "Text")` | crea un elemento |
| `dom.mount(el)`, `dom.add(parent, el)`, `dom.remove(el)` | pone o quita elementos |
| `dom.text(el, s)`, `dom.html(el, s)`, `dom.safe_html(el, s)`, `dom.value(el)`, `dom.attr(el, k, v)` | lee o cambia el contenido |
| `dom.css(el, {color: "red"})`, `dom.add_class`, `dom.toggle_class`, `dom.style(css_text)` | estilo |
| `dom.on(el, "click", fn(e) { ... })`, `dom.ready(f)` | eventos |
| `dom.every(seconds, f)`, `dom.frame(fn(dt) { ... })` | temporizadores y animación |

Cualquier objeto del navegador sigue funcionando directamente, por ejemplo `document.title` o `localStorage.setItem("k", "v")`. Para aplicaciones completas, la biblioteca [ui](ui.html) es más sencilla que armar los elementos uno por uno.
