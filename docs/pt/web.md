<!-- translated from docs/web.md, sha256 2e51f2509c1777e6 -->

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

## Uma página completa: VelloCSS, visão computacional e OCR

Esta página lê o texto de uma foto. [Abra funcionando](../examples/document-reader.html), escolha uma imagem ou aperte "Try with an example". Cada parte faz uma coisa:

- **VelloCSS** cuida da aparência: barra, cartões, botões, abas e cores claras e escuras, sem nenhum CSS seu.
- **`vellocv`**, com os nomes do OpenCV, acha a folha, endireita, lê o QR code, mostra os contornos e desenha as caixas.
- **`ocr`** lê as linhas e diz quanta certeza tem.

Salve como `index.html` e abra com dois cliques:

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

    var photo = nil   # a foto como ela veio
    var page = nil    # a folha, endireitada
    var lines = []    # o que a ocr achou na folha

    # Põe uma imagem da vellocv no canvas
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
          cv.rectangle(marked, [x - 8, y - 5, w + 16, h + 10], [200, 110, 20], 2)   # a cor é azul, verde, vermelho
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
      await sleep(0.05)   # deixa a página mostrar a mensagem antes do trabalho pesado
      try {
        let start = performance.now()
        page = dom.get("#sheet").checked ? cv.straighten(photo) : photo
        let [link, corners] = cv.QRCodeDetector().detectAndDecode(page)
        let clean = page.copy()
        if link != "" { cv.fillPoly(clean, [corners], [255, 255, 255]) }   # cobre o QR code: os quadradinhos dele não são letras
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

    # Uma imagem do navegador (um arquivo, um canvas) vira uma imagem da vellocv, com no máximo 1600 pontos de cada lado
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

    # Um exemplo: uma folha com texto e um QR code, vista de lado sobre uma mesa escura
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

- As imagens são lidas no aparelho e não vão para lugar nenhum. A internet só serve para buscar a folha de estilos, o `velo.js` e as bibliotecas.
- Na sua página, `cv.from_rgba` leva os pontos de um canvas para a `vellocv`, e `cv.to_rgba` traz de volta. É assim que qualquer imagem que o navegador abre chega lá.
- A leitura para a página por um momento: num computador, cerca de 2 segundos neste exemplo. Por isso a mensagem vem antes, seguida de `await sleep(0.05)`.
- A `ocr` lê letras impressas, não letra de mão, e erra nas pequenas ou borradas. Desligue "Find the sheet" para capturas de tela. A página [Visão computacional e OCR](vision.html) tem as outras funções.
- Para deixar a página em português, troque os textos entre aspas e os do HTML.

## Uma página para baixar: seis jogos

[vello-arcade.zip](../downloads/vello-arcade.zip) (1,3 MB) é uma página inteira escrita em VelloScript, com seis jogos. Descompacte e abra `index.html` com dois cliques: não precisa instalar nada nem ter internet. Você também pode [jogar aqui](../examples/arcade.html).

| Jogo | O que o código mostra |
|---|---|
| Cobra | `enum`, `match`, uma função geradora com `yield`, conjuntos |
| Tijolos | classes com herança, vetores com operadores, grupos de sprites da `vellogame` |
| Quatro em linha | o computador pensa nas próximas jogadas, com `@native` em WebAssembly |
| 2048 | listas de listas, compreensões, desfazer, só `dom` e CSS |
| Campo minado | conjuntos, uma fila, botões que leitores de tela entendem |
| Estrada 3D | objetos, luzes, névoa e câmera com `g3d` |

A página também tem recordes que ficam para a próxima visita, sons, pausa, três idiomas, cores claras e escuras, e funciona com dedo, mouse e teclado. O programa fica num lugar só, `index.html`, em partes numeradas e com comentários: mude uma cor, uma velocidade ou uma fase dos Tijolos, salve e recarregue.

Para colocar na internet, envie a pasta para qualquer hospedagem de páginas.

## Como conseguir

- **Exemplo pronto:** baixe [velo-web-example.zip](../downloads/velo-web-example.zip), descompacte e dê dois cliques em `index.html`. Ele tem um relógio e uma calculadora de economias escritos em VelloScript.
- **O arquivo:** [velo.js](../velo.js) (também em cada [release](https://github.com/iagolirapasssos/velo-lang/releases/latest)).
- **De uma CDN, sem baixar nada:** `https://cdn.jsdelivr.net/npm/velo-lang@1.13.0/web/velo.js`, como na página acima. É o `velo.js` do pacote npm `velo-lang`.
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
