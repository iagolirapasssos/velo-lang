<!-- translated from docs/css.md, sha256 cd7fb47da6fd9feb -->

# VelloCSS: una hoja de estilos moderna

VelloCSS hace que las páginas web se vean bien. Es una sola hoja de estilos de 14 KB (comprimida), sin JavaScript. El HTML simple ya queda bien con ella, en claro y en oscuro, y las clases añaden botones, tarjetas, menús, diálogos y lo demás. Viene con VelloScript y también es un paquete propio, para quien usa cualquier otra herramienta. [Mira todos los componentes](https://iagolirapasssos.github.io/velo-lang/css.html).

## Usarla en una página

Pega esto en un archivo llamado `index.html` y ábrelo:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/velo-lang@1.11.1/web/vello.css">
</head>
<body>
  <main class="vl-wrap vl-stack">
    <h1>My robots</h1>
    <article class="vl-card">
      <h3>Carcará</h3>
      <p>Follows the line and does not fall off the table.</p>
      <button class="vl-btn">Open</button>
    </article>
  </main>
</body>
</html>
```

- El número de la dirección es la versión de VelloScript, y esa hoja nunca cambia.
- Tu propio CSS siempre gana a la hoja, sin `!important`, porque VelloCSS está en capas (cascade layers).

## Componentes, tonos y aspectos

Un componente es una clase. Un tono dice su color y un aspecto dice cómo se usa el color:

```html
<button class="vl-btn">Save</button>
<button class="vl-btn vl-danger">Delete</button>
<button class="vl-btn vl-success vl-soft vl-lg">Send</button>
<div class="vl-card vl-warning vl-soft">
  <button class="vl-btn">I am yellow too</button>
</div>
```

Un tono vale para todo lo que está dentro, así que el botón de una tarjeta amarilla es amarillo.

| Grupo | Clases |
|---|---|
| Disposición | `vl-wrap`, `vl-stack`, `vl-row`, `vl-grid`, `vl-split`, `vl-center`, `vl-box` |
| Formularios | `vl-btn`, `vl-group`, `vl-field`, `vl-input`, `vl-check`, `vl-switch`, `vl-range`, `vl-choices` |
| Contenido | `vl-card`, `vl-badge`, `vl-alert`, `vl-avatar`, `vl-chip`, `vl-stat`, `vl-table`, `vl-list`, `vl-hero`, `vl-prose`, `vl-empty`, `vl-kbd` |
| Navegación | `vl-bar`, `vl-nav`, `vl-crumbs`, `vl-pages`, `vl-tabs`, `vl-steps`, `vl-timeline` |
| Por encima de la página | `vl-dialog`, `vl-drawer`, `vl-menu`, `vl-fold`, `vl-toast`, y `data-tip="texto"` para una pista |
| Espera | `vl-progress`, `vl-spinner`, `vl-skeleton`, y `aria-busy="true"` en un botón |
| Tonos | `vl-primary`, `vl-accent`, `vl-neutral`, `vl-success`, `vl-warning`, `vl-danger`, `vl-info` |
| Aspectos y tamaños | `vl-soft`, `vl-outline`, `vl-ghost`, `vl-sm`, `vl-lg` |

## Clases utilitarias

Clases pequeñas, cada una para una cosa. Un tamaño de pantalla delante (`sm:`, `md:`, `lg:`, `xl:`) quiere decir "de este ancho en adelante":

```html
<div class="grid gap-4 p-4 md:cols-3">
  <p class="text-muted hover:text-primary">...</p>
  <img class="w-full rounded-lg" src="robot.jpg" alt="The robot">
</div>
```

| Grupo | Clases |
|---|---|
| Espacio y tamaño | `p-4`, `mx-auto`, `-mt-2`, `gap-3`, `w-1/2`, `h-screen`, `max-w-prose`, `w-[32rem]` |
| Posición | `flex`, `grid`, `cols-3`, `cols-fit-16`, `span-2`, `items-center`, `justify-between`, `sticky`, `top-0` |
| Texto | `text-xl`, `bold`, `text-center`, `text-muted`, `truncate`, `lines-2`, `balance` |
| Color | `bg-primary-100`, `text-danger`, `border-line`, `bg-surface/50` |
| Cuándo | `hover:`, `focus:`, `dark:`, `print:`, `first:`, `md:`, y `@md:` para el ancho de una `vl-box` |

`vello.css` tiene las más comunes. La biblioteca y el comando `vellocss` hacen cualquier otra, solo las que usan tus páginas.

## Teléfonos y aplicaciones

La hoja sabe cuándo la persona usa el dedo: los botones y campos crecen a 48 píxeles, y nada depende de tener el ratón encima. Para páginas que parecen una aplicación:

| Clase | Qué es |
|---|---|
| `vl-app` | toda la pantalla, con una barra arriba, el contenido que se desplaza y pestañas abajo |
| `vl-tabbar` | las pestañas de abajo |
| `vl-sheet` | un panel que sube desde abajo |
| `vl-slides` | tarjetas una al lado de otra que se mueven con el dedo |

Dejan espacio para la cámara y para las esquinas redondeadas de la pantalla. La misma hoja viene en las [aplicaciones para Android y iPhone](mobile.html).

## Tus colores

Cambia las variables en tu propio CSS:

```css
:root { --vl-primary: #0b6bcb; --vl-radius: 1rem; }
```

O deja que la biblioteca haga el tema entero a partir de un color. Calcula los tonos, el modo oscuro y el color del texto sobre cada uno, para que todo se pueda leer (contraste de 4,5 o más, WCAG AA):

```velo
use vellocss

let theme = vellocss.theme({primary: "#0b6bcb", radius: "1rem"})
let page = "<main class='vl-card p-4 md:cols-3'>Hi</main>"
print(vellocss.build(page, theme))
```

También hay temas listos: `velo`, `ocean`, `forest`, `sunset`, `rose`, `sun` y `graphite`, como en `vellocss.theme("forest")`.

## Claro y oscuro

La página sigue al dispositivo. Para elegir, pon `data-theme="dark"` o `data-theme="light"` en la etiqueta `<html>`, o en cualquier parte de la página.

## En una página hecha con VelloScript

Con [velo.js](web.html), `install` pone la hoja en la página y hace cada clase utilitaria cuando aparece:

```velo
use vellocss
use dom

if vellocss.in_page() {
  vellocss.remember_mode()
  vellocss.install({primary: "#1f7a4d"})
  vellocss.tabs()
  dom.on("#save", "click", fn(e) { vellocss.toast("Saved", "success") })
  dom.on("#mode", "click", fn(e) { vellocss.toggle_mode() })
}
```

## Para cualquier otro proyecto: el paquete de npm

El paquete `vellocss` tiene la hoja de estilos, los temas, un comando y las mismas funciones para JavaScript, con tipos para TypeScript. No necesita VelloScript.

```bash
npm install vellocss
```

```js
import "vellocss/css";              // the style sheet, with Vite, Next.js, Astro, webpack...
import "vellocss/themes/ocean.css"; // a ready theme
import { toast, toggleMode } from "vellocss";
```

El comando lee tus archivos (HTML, JSX, Vue, Svelte, PHP, Python y otros) y escribe una hoja solo con las utilitarias que usan. `--watch` lo repite en cada cambio:

```bash
npx vellocss src -o public/app.css --primary "#0b6bcb"
```

## Navegadores

VelloCSS usa lo que los navegadores tienen desde 2024: capas, `light-dark()`, `color-mix()`, `:has()`, reglas anidadas y container queries. Necesita Chrome o Edge 123, Safari 17.5, Firefox 128, o más nuevos. Los botones que abren un diálogo sin JavaScript (`command="show-modal"`) necesitan Chrome 135, Firefox 144 o Safari 26.2; en los más antiguos, llama a `showModal()`.
