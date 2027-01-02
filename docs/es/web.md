<!-- translated from docs/web.md, sha256 480b5d821b7d3a04 -->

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
