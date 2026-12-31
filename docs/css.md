# VelloCSS: a modern style sheet

VelloCSS makes web pages look good. It is one style sheet of 13 KB (compressed), with no JavaScript. Plain HTML already looks right with it, in light and dark, and classes add buttons, cards, menus, dialogs and the rest. It comes with VelloScript, and it is also a package of its own, for people who use any other tool. [See every component](https://iagolirapasssos.github.io/velo-lang/css.html).

## Use it in a page

Paste this in a file called `index.html` and open it:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/velo-lang@1.10.0/web/vello.css">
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

- The number in the address is the version of VelloScript, and that sheet never changes.
- Your own CSS always wins over the sheet, with no `!important`, because VelloCSS lives in cascade layers.

## Components, tones and looks

A component is one class. A tone says its color and a look says how the color is used:

```html
<button class="vl-btn">Save</button>
<button class="vl-btn vl-danger">Delete</button>
<button class="vl-btn vl-success vl-soft vl-lg">Send</button>
<div class="vl-card vl-warning vl-soft">
  <button class="vl-btn">I am yellow too</button>
</div>
```

A tone goes to everything inside it, so the button of a yellow card is yellow.

| Group | Classes |
|---|---|
| Layout | `vl-wrap`, `vl-stack`, `vl-row`, `vl-grid`, `vl-split`, `vl-center`, `vl-box` |
| Forms | `vl-btn`, `vl-group`, `vl-field`, `vl-input`, `vl-check`, `vl-switch`, `vl-range`, `vl-choices` |
| Content | `vl-card`, `vl-badge`, `vl-alert`, `vl-avatar`, `vl-chip`, `vl-stat`, `vl-table`, `vl-list`, `vl-hero`, `vl-prose`, `vl-empty`, `vl-kbd` |
| Navigation | `vl-bar`, `vl-nav`, `vl-crumbs`, `vl-pages`, `vl-tabs`, `vl-steps`, `vl-timeline` |
| On top of the page | `vl-dialog`, `vl-drawer`, `vl-menu`, `vl-fold`, `vl-toast`, and `data-tip="text"` for a tip |
| Waiting | `vl-progress`, `vl-spinner`, `vl-skeleton`, and `aria-busy="true"` on a button |
| Tones | `vl-primary`, `vl-accent`, `vl-neutral`, `vl-success`, `vl-warning`, `vl-danger`, `vl-info` |
| Looks and sizes | `vl-soft`, `vl-outline`, `vl-ghost`, `vl-sm`, `vl-lg` |

## Utility classes

Small classes for one thing each. A screen size in front (`sm:`, `md:`, `lg:`, `xl:`) means "from this width up":

```html
<div class="grid gap-4 p-4 md:cols-3">
  <p class="text-muted hover:text-primary">...</p>
  <img class="w-full rounded-lg" src="robot.jpg" alt="The robot">
</div>
```

| Group | Classes |
|---|---|
| Space and size | `p-4`, `mx-auto`, `-mt-2`, `gap-3`, `w-1/2`, `h-screen`, `max-w-prose`, `w-[32rem]` |
| Position | `flex`, `grid`, `cols-3`, `cols-fit-16`, `span-2`, `items-center`, `justify-between`, `sticky`, `top-0` |
| Text | `text-xl`, `bold`, `text-center`, `text-muted`, `truncate`, `lines-2`, `balance` |
| Color | `bg-primary-100`, `text-danger`, `border-line`, `bg-surface/50` |
| When | `hover:`, `focus:`, `dark:`, `print:`, `first:`, `md:`, and `@md:` for the width of a `vl-box` |

`vello.css` has the common ones. The library and the `vellocss` command make any other, only the ones that your pages use.

## Phones and apps

The sheet knows when the person uses a finger: buttons and fields grow to 48 pixels, and nothing depends on the mouse standing over it. For pages that look like an app:

| Class | What it is |
|---|---|
| `vl-app` | the whole screen, with a bar at the top, the content that scrolls and tabs at the bottom |
| `vl-tabbar` | the tabs at the bottom |
| `vl-sheet` | a panel that slides up from the bottom |
| `vl-slides` | cards side by side that move with the finger |

They leave room for the camera and for the rounded corners of the screen. The same sheet comes in the [apps for Android and iPhone](mobile.html).

## Your colors

Change the variables in your own CSS:

```css
:root { --vl-primary: #0b6bcb; --vl-radius: 1rem; }
```

Or let the library make the whole theme from one color. It works out the shades, the dark mode and the color of the text on each one, so that everything can be read (contrast of 4.5 or more, WCAG AA):

```velo
use vellocss

let theme = vellocss.theme({primary: "#0b6bcb", radius: "1rem"})
let page = "<main class='vl-card p-4 md:cols-3'>Hi</main>"
print(vellocss.build(page, theme))
```

There are ready themes too: `velo`, `ocean`, `forest`, `sunset`, `rose`, `sun` and `graphite`, as in `vellocss.theme("forest")`.

## Light and dark

The page follows the device. To choose, put `data-theme="dark"` or `data-theme="light"` in the `<html>` tag, or in any part of the page.

## In a page made with VelloScript

With [velo.js](web.html), `install` puts the sheet in the page and makes each utility class when it shows up:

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

## For any other project: the npm package

The package `vellocss` has the style sheet, the themes, a command and the same functions for JavaScript, with types for TypeScript. It does not need VelloScript.

```bash
npm install vellocss
```

```js
import "vellocss/css";              // the style sheet, with Vite, Next.js, Astro, webpack...
import "vellocss/themes/ocean.css"; // a ready theme
import { toast, toggleMode } from "vellocss";
```

The command reads your files (HTML, JSX, Vue, Svelte, PHP, Python and others) and writes a sheet with only the utilities that they use. `--watch` does it again at each change:

```bash
npx vellocss src -o public/app.css --primary "#0b6bcb"
```

## Browsers

VelloCSS uses what browsers have since 2024: cascade layers, `light-dark()`, `color-mix()`, `:has()`, nesting and container queries. It needs Chrome or Edge 123, Safari 17.5, Firefox 128, or newer. Buttons that open a dialog without JavaScript (`command="show-modal"`) need Chrome 135, Firefox 144 or Safari 26.2; in older ones, call `showModal()`.
