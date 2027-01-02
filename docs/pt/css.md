<!-- translated from docs/css.md, sha256 91cdb856e28a4efa -->

# VelloCSS: uma folha de estilos moderna

O VelloCSS deixa páginas web bonitas. É uma única folha de estilos de 14 KB (comprimida), sem JavaScript. O HTML puro já fica bem com ela, no claro e no escuro, e as classes acrescentam botões, cartões, menus, diálogos e o resto. Ele vem com a VelloScript e também é um pacote próprio, para quem usa qualquer outra ferramenta. [Veja todos os componentes](https://iagolirapasssos.github.io/velo-lang/css.html).

## Usar em uma página

Cole isto em um arquivo chamado `index.html` e abra:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/vello.css">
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

- O número no endereço é a versão da VelloScript, e essa folha nunca muda.
- O seu próprio CSS sempre vence a folha, sem `!important`, porque o VelloCSS fica em camadas (cascade layers).

## Componentes, tons e aparências

Um componente é uma classe. Um tom diz a cor e uma aparência diz como a cor é usada:

```html
<button class="vl-btn">Save</button>
<button class="vl-btn vl-danger">Delete</button>
<button class="vl-btn vl-success vl-soft vl-lg">Send</button>
<div class="vl-card vl-warning vl-soft">
  <button class="vl-btn">I am yellow too</button>
</div>
```

Um tom vale para tudo o que está dentro, então o botão de um cartão amarelo é amarelo.

| Grupo | Classes |
|---|---|
| Disposição | `vl-wrap`, `vl-stack`, `vl-row`, `vl-grid`, `vl-split`, `vl-center`, `vl-box` |
| Formulários | `vl-btn`, `vl-group`, `vl-field`, `vl-input`, `vl-check`, `vl-switch`, `vl-range`, `vl-choices` |
| Conteúdo | `vl-card`, `vl-badge`, `vl-alert`, `vl-avatar`, `vl-chip`, `vl-stat`, `vl-table`, `vl-list`, `vl-hero`, `vl-prose`, `vl-empty`, `vl-kbd` |
| Navegação | `vl-bar`, `vl-nav`, `vl-crumbs`, `vl-pages`, `vl-tabs`, `vl-steps`, `vl-timeline` |
| Por cima da página | `vl-dialog`, `vl-drawer`, `vl-menu`, `vl-fold`, `vl-toast`, e `data-tip="texto"` para uma dica |
| Espera | `vl-progress`, `vl-spinner`, `vl-skeleton`, e `aria-busy="true"` em um botão |
| Tons | `vl-primary`, `vl-accent`, `vl-neutral`, `vl-success`, `vl-warning`, `vl-danger`, `vl-info` |
| Aparências e tamanhos | `vl-soft`, `vl-outline`, `vl-ghost`, `vl-sm`, `vl-lg` |

## Classes utilitárias

Classes pequenas, cada uma para uma coisa. Um tamanho de tela na frente (`sm:`, `md:`, `lg:`, `xl:`) quer dizer "desta largura para cima":

```html
<div class="grid gap-4 p-4 md:cols-3">
  <p class="text-muted hover:text-primary">...</p>
  <img class="w-full rounded-lg" src="robot.jpg" alt="The robot">
</div>
```

| Grupo | Classes |
|---|---|
| Espaço e tamanho | `p-4`, `mx-auto`, `-mt-2`, `gap-3`, `w-1/2`, `h-screen`, `max-w-prose`, `w-[32rem]` |
| Posição | `flex`, `grid`, `cols-3`, `cols-fit-16`, `span-2`, `items-center`, `justify-between`, `sticky`, `top-0` |
| Texto | `text-xl`, `bold`, `text-center`, `text-muted`, `truncate`, `lines-2`, `balance` |
| Cor | `bg-primary-100`, `text-danger`, `border-line`, `bg-surface/50` |
| Quando | `hover:`, `focus:`, `dark:`, `print:`, `first:`, `md:`, e `@md:` para a largura de uma `vl-box` |

O `vello.css` tem as mais comuns. A biblioteca e o comando `vellocss` fazem qualquer outra, só as que as suas páginas usam.

## Celulares e aplicativos

A folha sabe quando a pessoa usa o dedo: botões e campos crescem para 48 pixels, e nada depende do mouse parado em cima. Para páginas com cara de aplicativo:

| Classe | O que é |
|---|---|
| `vl-app` | a tela inteira, com uma barra no alto, o conteúdo que rola e abas embaixo |
| `vl-tabbar` | as abas de baixo |
| `vl-sheet` | um painel que sobe de baixo |
| `vl-slides` | cartões lado a lado que andam com o dedo |

Elas deixam espaço para a câmera e para os cantos arredondados da tela. A mesma folha vem nos [aplicativos para Android e iPhone](mobile.html).

## As suas cores

Mude as variáveis no seu próprio CSS:

```css
:root { --vl-primary: #0b6bcb; --vl-radius: 1rem; }
```

Ou deixe a biblioteca fazer o tema inteiro a partir de uma cor. Ela calcula os tons, o modo escuro e a cor do texto sobre cada um, para que tudo possa ser lido (contraste de 4,5 ou mais, WCAG AA):

```velo
use vellocss

let theme = vellocss.theme({primary: "#0b6bcb", radius: "1rem"})
let page = "<main class='vl-card p-4 md:cols-3'>Hi</main>"
print(vellocss.build(page, theme))
```

Também há temas prontos: `velo`, `ocean`, `forest`, `sunset`, `rose`, `sun` e `graphite`, como em `vellocss.theme("forest")`.

## Claro e escuro

A página segue o aparelho. Para escolher, ponha `data-theme="dark"` ou `data-theme="light"` na tag `<html>`, ou em qualquer parte da página.

## Em uma página feita com VelloScript

Com o [velo.js](web.html), `install` põe a folha na página e faz cada classe utilitária quando ela aparece:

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

## Para qualquer outro projeto: o pacote do npm

O pacote `vellocss` tem a folha de estilos, os temas, um comando e as mesmas funções para JavaScript, com tipos para TypeScript. Ele não precisa da VelloScript.

```bash
npm install vellocss
```

```js
import "vellocss/css";              // the style sheet, with Vite, Next.js, Astro, webpack...
import "vellocss/themes/ocean.css"; // a ready theme
import { toast, toggleMode } from "vellocss";
```

O comando lê os seus arquivos (HTML, JSX, Vue, Svelte, PHP, Python e outros) e escreve uma folha só com as utilitárias que eles usam. `--watch` refaz a cada mudança:

```bash
npx vellocss src -o public/app.css --primary "#0b6bcb"
```

## Navegadores

O VelloCSS usa o que os navegadores têm desde 2024: camadas, `light-dark()`, `color-mix()`, `:has()`, regras aninhadas e container queries. Ele precisa de Chrome ou Edge 123, Safari 17.5, Firefox 128, ou mais novos. Botões que abrem um diálogo sem JavaScript (`command="show-modal"`) precisam de Chrome 135, Firefox 144 ou Safari 26.2; nos mais antigos, chame `showModal()`.
