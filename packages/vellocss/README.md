# VelloCSS

A modern style sheet: more than 40 components, light and dark, whole themes from one color, and utility classes on demand. 14 KB compressed, no JavaScript, no dependencies.

[See every component](https://iagolirapasssos.github.io/velo-lang/css.html) · [Guide](https://iagolirapasssos.github.io/velo-lang/docs/css.html)

## Start

With nothing to install:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/vellocss@1/vello.min.css">

<article class="vl-card">
  <h3>Hello</h3>
  <p>Plain HTML already looks right.</p>
  <button class="vl-btn">Open</button>
</article>
```

In a project with Vite, Next.js, Astro, webpack or another bundler:

```bash
npm install vellocss
```

```js
import "vellocss/css";
import "vellocss/themes/ocean.css"; // optional: ocean, forest, sunset, rose, sun, graphite
```

## One class, then a tone and a look

```html
<button class="vl-btn">Save</button>
<button class="vl-btn vl-danger">Delete</button>
<button class="vl-btn vl-success vl-soft">Send</button>
```

- **Components:** `vl-btn`, `vl-card`, `vl-input`, `vl-switch`, `vl-table`, `vl-tabs`, `vl-dialog`, `vl-menu`, `vl-toast`, `vl-alert` and [the others](https://iagolirapasssos.github.io/velo-lang/css.html).
- **Tones:** `vl-primary`, `vl-accent`, `vl-neutral`, `vl-success`, `vl-warning`, `vl-danger`, `vl-info`. A tone goes to everything inside it.
- **Looks:** `vl-soft`, `vl-outline`, `vl-ghost`.
- **Utilities:** `p-4`, `flex`, `md:cols-3`, `text-muted`, `hover:shadow-lg`, `dark:hidden`.

Your own CSS always wins, with no `!important`, because VelloCSS lives in cascade layers. `data-theme="dark"` or `"light"` on any element chooses the mode; without it, the page follows the device.

## Your colors

```css
:root { --vl-primary: #0b6bcb; --vl-radius: 1rem; }
```

Or make the whole theme from one color, with only the utilities that your files use:

```bash
npx vellocss src -o public/app.css --primary "#0b6bcb"
```

It works out the shades, the dark mode and the color of the text on each one, so that everything can be read (contrast of 4.5 or more, WCAG AA). `--watch` writes it again at each change; `npx vellocss --help` shows the other options.

## From JavaScript

```js
import { build, contrast, palette, sheet, toast, toggleMode } from "vellocss";

const css = build(['<main class="p-4 md:cols-3">'], { theme: { primary: "#1f7a4d" } });
palette("#1f7a4d")["600"];
contrast("#ffffff", "#1f7a4d"); // 1 to 21
toast("Saved", { tone: "success" }); // in a page
```

`index.js` carries the small runtime of [VelloScript](https://github.com/iagolirapasssos/velo-lang), the language in which VelloCSS is written. Pages that only use the style sheet do not load it.

## Browsers

Chrome and Edge 123, Safari 17.5, Firefox 128, or newer.

## License

Apache License 2.0. Made by Francisco Iago Lira Passos.
