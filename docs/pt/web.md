<!-- translated from docs/web.md, sha256 69c238d933f50308 -->

# Páginas web em VelloScript (velo.js)

`velo.js` permite que uma página web rode VelloScript no lugar de JavaScript. Coloque-o em qualquer página e escreva o seu código em tags `<script type="text/velo">`.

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

## Uma página sem baixar nada

Você não precisa instalar a VelloScript nem salvar nenhum arquivo dela. A página pega o `velo.js` de um endereço na internet (uma CDN).

1. Crie um arquivo de texto chamado `index.html`.
2. Cole isto nele:

   ```html
   <!doctype html>
   <html lang="en">
   <head>
     <meta charset="utf-8">
     <meta name="viewport" content="width=device-width, initial-scale=1">
     <title>My page</title>
     <script src="https://cdn.jsdelivr.net/npm/velo-lang@1.12.0/web/velo.js"></script>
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
         dom.on(line, "click", fn(e) { dom.remove(line) })   # um clique tira da lista
         dom.add("#list", line)
         dom.get("#item").value = ""
       }

       dom.on("#add", "click", fn(e) { add() })
       dom.on("#item", "keydown", fn(e) { if e.key == "Enter" { add() } })
     </script>
   </body>
   </html>
   ```

3. Dê dois cliques no arquivo. Ele abre no navegador, já funcionando.

Para mudar a página, edite o arquivo e recarregue. Para colocá-la na internet, envie só esse arquivo para qualquer hospedagem web, como o GitHub Pages.

- O número no endereço é a versão. Uma versão publicada nunca muda, então a sua página continua funcionando igual. Para usar uma VelloScript mais nova, troque o número.
- As [bibliotecas](velo-libs.html) também funcionam: com `use velloquantum` ou `use vellogame`, o velo.js as busca no mesmo endereço.
- A página precisa da internet para buscar o `velo.js`. Para uma página que funciona sem ela, baixe o arquivo como mostrado abaixo.

## Como conseguir

- **Exemplo pronto:** baixe [velo-web-example.zip](../downloads/velo-web-example.zip), descompacte e dê dois cliques em `index.html`. Ele tem um relógio e uma calculadora de economias escritos em VelloScript.
- **O arquivo:** [velo.js](../velo.js) (também em cada [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **De uma CDN, sem baixar nada:** `https://cdn.jsdelivr.net/npm/velo-lang@1.12.0/web/velo.js`, como na página acima. É o `velo.js` do pacote npm `velo-lang`.
- **A partir do seu programa VelloScript:** `velo build app.velo --web` grava `index.html` e `velo.js`.
- **Pré-compilada:** `velo build app.velo --web --precompile` grava uma página cujo programa já é JavaScript (veja abaixo).

Em um projeto com npm, `npm install velo-lang` coloca o mesmo arquivo em `node_modules/velo-lang/web/velo.js`.

## Como funciona

Quando a página carrega, o velo.js compila cada `<script type="text/velo">` em ordem e o roda. `print` escreve no console do navegador, ou em um elemento com `id="velo-output"` se a página tiver um. Erros de compilação e de execução aparecem em uma caixa vermelha no fim da página, com a linha.

Opções na tag script:

| Atributo | Significado |
|---|---|
| `src="app.velo"` | carrega o código de um arquivo (a página precisa vir de um servidor web, não ser aberta do disco) |
| `data-target="#app"` | onde ficam os aplicativos `ui` e as visualizações `g3d` (padrão: o fim da página) |
| `data-release` | compila sem as verificações de tipo da execução, como `velo build --release` (contas mais rápidas) |

A partir do JavaScript, `VelloScript.run(code)` e `VelloScript.compile(code)` também estão disponíveis.

## Páginas pré-compiladas e uma Content-Security-Policy rígida

O velo.js leva o compilador junto e compila o seu código no navegador, o que exige `'unsafe-eval'` em uma Content-Security-Policy. Para um site público, compile antes:

```
velo build app.velo --web --precompile
```

A pasta `dist` passa a ter `index.html`, `app.js`, o seu programa em JavaScript, a parte de execução sem o compilador (cerca de 170 KB, contra cerca de 265 KB com o compilador) e as bibliotecas da VelloScript que o programa usa. A página define `Content-Security-Policy: script-src 'self'` e não tem nenhum script embutido, então um código injetado na página não consegue rodar. Publique a pasta com qualquer servidor web (`npx serve dist`); os navegadores não carregam módulos de uma página aberta do disco.

As bibliotecas escritas em VelloScript (`use velloquantum`, `use vellogame`, ...) funcionam nos dois tipos de página. Com o velo.js, elas são lidas de `velo-libs.json`, ao lado de `velo.js`.

## Projetos maiores: Vite

`velo-lang/vite` é um plugin para o [Vite](https://vite.dev), que junta os arquivos de um projeto, com os pacotes npm, em uma página pequena, e mostra as mudanças na hora enquanto você escreve.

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

- Arquivos `.velo` e `.vello` podem usar uns aos outros, pacotes npm (`use js "three" as THREE`), estilos (`use js "./page.css"`) e os arquivos JavaScript do projeto, e os arquivos JavaScript podem importar os de VelloScript.
- Um worker em VelloScript: `use js "./job.velo?worker" as Job`, e depois `let job = Job()`.
- `await use "./editor"` cria um download separado, buscado quando aquela linha roda.
- Erros de compilação aparecem na página e no terminal com o arquivo e a linha, e as ferramentas do navegador mostram o código em VelloScript.
- A página não precisa de compilador nem de `eval`.

Opções de `velo({...})`: `checks` (as verificações de tipos e campos enquanto o programa roda; ligadas enquanto você escreve, desligadas na versão final), `typecheck: false` (sem avisos do verificador de tipos), `strict: true` (problemas de tipo param a montagem) e `lang` (`"en"`, `"pt"` ou `"es"`, o idioma dos erros).

## Segurança nas páginas

- O texto que você coloca com `dom.text`, `dom.create(..., "text")` e os componentes de `ui` sempre aparece como texto, nunca roda como HTML.
- `dom.html(el, s)` coloca HTML puro na página. Nunca passe a ele um texto que uma pessoa digitou: use `dom.text`, ou `dom.safe_html(el, s)`, que tira scripts, frames, blocos `<template>` (e o que há dentro deles), eventos `on...` e links perigosos.
- `href`, `src`, `action` e os outros atributos de endereço recusam endereços `javascript:` e `vbscript:`, e endereços `data:` que não sejam imagens simples (png, jpeg, gif, webp, avif, bmp, ico). `data:image/svg+xml` e `data:text/html` são recusados, porque podem conter scripts.
- `dom.attr` e `dom.create` recusam atributos `on...` (como `onclick`) e `srcdoc`: use `dom.on(el, "click", fn)` para eventos.
- `crypto.encrypt` e `crypto.decrypt` também funcionam em páginas (AES-256-GCM, com scrypt para senhas). `crypto.pq` só é carregado de `velo-pq.mjs` quando um programa o usa.
- Em uma página, `parallel` roda as partes uma depois da outra na própria página, então as páginas feitas com `--precompile` não têm nenhum `new Function` nem `eval`.
- `use js "package"` em uma página carrega o pacote do esm.sh. Coloque uma versão, como `use js "lodash@4.17.21"`, para a página receber sempre o mesmo código; sem ela, o console do navegador mostra um aviso.
- `<meta name="velo-offline">` na página impede que `ui` carregue a fonte de ícones do Google Fonts.

## A biblioteca dom

| Função | O que faz |
|---|---|
| `dom.get("#id")`, `dom.all(".item")` | encontra elementos |
| `dom.create("button", {class: "big"}, "Text")` | cria um elemento |
| `dom.mount(el)`, `dom.add(parent, el)`, `dom.remove(el)` | coloca ou tira elementos |
| `dom.text(el, s)`, `dom.html(el, s)`, `dom.safe_html(el, s)`, `dom.value(el)`, `dom.attr(el, k, v)` | lê ou muda o conteúdo |
| `dom.css(el, {color: "red"})`, `dom.add_class`, `dom.toggle_class`, `dom.style(css_text)` | estilo |
| `dom.on(el, "click", fn(e) { ... })`, `dom.ready(f)` | eventos |
| `dom.every(seconds, f)`, `dom.frame(fn(dt) { ... })` | cronômetros e animação |

Qualquer objeto do navegador continua funcionando direto, por exemplo `document.title` ou `localStorage.setItem("k", "v")`. Para aplicativos completos, a biblioteca [ui](ui.html) é mais simples do que montar elementos um por um.
