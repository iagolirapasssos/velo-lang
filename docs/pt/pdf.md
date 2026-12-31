<!-- translated from docs/pdf.md, sha256 2f10bd4613b53151 -->

# PDF: abrir, mostrar, editar e criar

`use pdf` trabalha com arquivos PDF no terminal, em páginas web e em [aplicativos](mobile.html), sem internet e sem nenhum outro programa.

## Ler um arquivo

```velo
use pdf

let doc = pdf.load("report.pdf")
print(len(doc.pages), doc.info().title)
print(doc.pages[0].text())
print(doc.find("robot"))
```

- `text()` dá as palavras, `find()` diz onde elas estão, `images()` dá as imagens e `svg()` dá a página como desenho.
- Em uma página ou em um aplicativo, use `pdf.open(bytes)`. Um arquivo com senha a recebe como segundo valor: `pdf.open(bytes, "secret")`.
- Arquivos quebrados são consertados quando dá.

## Um leitor na sua página

```html
<div id="reader" style="height: 80vh"></div>
```

```velo
use pdf

let bytes = await (await fetch("report.pdf")).bytes()
pdf.show("#reader", bytes, {edit: true, name: "report.pdf"})
```

A pessoa pode ampliar, buscar, selecionar palavras, seguir links e preencher formulários. Com `edit: true`, também pode escrever, desenhar e marcar, e salvar o arquivo novo.

| Opção | O que faz |
|---|---|
| `edit` | mostra as ferramentas de escrever, desenhar, marcar e desfazer |
| `on_save` | uma função que recebe os bytes, no lugar do download |
| `on_change` | uma função chamada depois de cada mudança |
| `toolbar`, `search`, `forms` | `false` esconde essa parte |
| `password`, `name`, `lang` | a senha do arquivo, o nome do download, o idioma dos botões |

`show` devolve o leitor, com `go(page)`, `set_zoom(2)`, `search("words")`, `use_tool("pen")`, `undo()` e `save()`.

## Escrever nas páginas

```velo
use pdf

let doc = pdf.load("report.pdf")
let page = doc.pages[0]
page.write("Approved", 72, 72, {size: 24, bold: true, color: "#0a7d33", angle: -8})
page.highlight(page.find("total"))
page.rect(60, 300, 200, 80, {stroke: "red", width: 2, radius: 8})
page.link(72, 72, 120, 24, "https://example.com")
page.note(500, 40, "Check this number")
doc.write("approved.pdf")
```

Os lugares são em pontos, a partir do canto de cima, à esquerda: 72 pontos fazem uma polegada. `pdf.cm(2)` e `pdf.mm(20)` convertem. Um texto com `width` quebra em linhas sozinho.

## Juntar, separar e girar

```velo
use pdf

let all = pdf.merge([pdf.load("cover.pdf"), pdf.load("report.pdf")])
all.move_page(0, 1)
all.pages[0].rotate(90)
all.write("complete.pdf")
all.extract([0, 1]).write("first-two.pdf")
```

## Formulários

```velo
use pdf

let doc = pdf.load("form.pdf")
for f in doc.fields() { print(f.name, f.type, f.value) }
doc.fill({name: "Ana", accept: true})
doc.flatten()
doc.write("filled.pdf")
```

`flatten` transforma as respostas em parte da página, para que ninguém as mude por engano.

## Um documento do zero

```velo
use pdf

let doc = pdf.create({size: "A4"})
doc.set_info({title: "Robots of 2027"})
doc.flow({margin: 60})
  .heading("Robots of 2027")
  .text("Each team built a robot that follows a line.")
  .list(["Carcará", "Asa Branca"])
  .table([["Team", "Points"], ["Carcará", 95], ["Asa Branca", 88]], {align: ["left", "right"]})
  .page_numbers()
doc.write("robots.pdf")
```

`flow` passa para uma página nova quando uma enche, e repete o cabeçalho da tabela que continua.

## Letras de qualquer idioma

As fontes comuns têm as letras do português, do inglês, do espanhol e de outras línguas da Europa ocidental. Para o resto, dê uma fonte. Só as letras usadas vão para o arquivo:

```velo
use pdf
use fs

let doc = pdf.create()
let font = doc.font(fs.read_bytes("NotoSans-Regular.ttf"))
doc.add_page().write("Привет, Γειά σου", 72, 72, {font: font, size: 20})
doc.write("hello.pdf")
```

## Limites

- Imagens em JPEG 2000 só aparecem no Safari, e imagens em JBIG2 não aparecem. `page.problems()` avisa quando isso acontece.
- Um retângulo sobre um texto só o cobre: as palavras continuam no arquivo. Não use isso para esconder segredos.
- Ela muda a página acrescentando coisas. Ela não reescreve um parágrafo que já está lá.
- Ela não faz assinatura digital e não põe senha em arquivos novos.
