# Páginas da internet

Uma página é feita de três linguagens, cada uma com o seu papel. **HTML** diz o que as coisas *são*. **CSS** diz como elas *parecem*. E uma linguagem de programação diz o que elas *fazem*. Essa última costuma ser JavaScript. Aqui, é VelloScript.

## HTML: a estrutura

```html
<h1>Receitas da Vó</h1>
<p>Três receitas <strong>testadas</strong> por gerações.</p>
<ul>
  <li><a href="bolo.html">Bolo de fubá</a></li>
  <li><a href="pao.html">Pão de queijo</a></li>
</ul>
<button id="surpresa">Me surpreenda</button>
```

Cada **elemento** começa com `<nome>` e termina com `</nome>`. Elementos ficam dentro de elementos: é a árvore do capítulo 34. Os **atributos**, como `href` e `id`, vão na abertura.

Escolha o elemento pelo **significado**. Um título é `h1`, e não um parágrafo com letra grande. Um botão é `button`, e não um desenho clicável. Leitores de tela, buscadores e teclados dependem disso.

## CSS: a aparência

```css
body { font-family: system-ui; max-width: 40rem; margin: auto; padding: 1rem; }
h1 { color: #7c5cff; }
.cartao { padding: 1rem; border-radius: 12px; box-shadow: 0 2px 12px #0002; }
button:hover { filter: brightness(1.1); }
```

Um **seletor** diz a quem a regra se aplica: `h1` a todos os títulos, `.cartao` a quem tem `class="cartao"`, `#surpresa` ao elemento com esse `id`.

Para telas de todos os tamanhos, deixe o conteúdo se acomodar:

```css
.grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
```

Essa linha põe quantas colunas couberem: uma no celular, quatro na tela grande.

Se preferir não começar do zero, a folha de estilos da VelloScript, a [VelloCSS](../css.html), traz botões, cartões, formulários e modo escuro prontos.

## VelloScript na página

Com `dom`, o programa acha elementos, muda-os e reage a eles:

```velo app
use dom

dom.style("""
  body \{ font-family: system-ui; padding: 1.5rem }
  button \{ font: inherit; padding: .6rem 1rem; border: 0; border-radius: 10px; background: #7c5cff; color: white; cursor: pointer }
  #prato \{ font-size: 1.4rem; margin: 1rem 0 }
""")

let pratos = ["Bolo de fubá", "Pão de queijo", "Canjica", "Baião de dois", "Moqueca"]
let prato = dom.create("p", {id: "prato"}, "O que vamos cozinhar?")
let botao = dom.create("button", {}, "Me surpreenda")
dom.mount(dom.create("h1", {}, "Receitas da Vó"), prato, botao)

dom.on(botao, "click", fn(e) { dom.text(prato, rand_choice(pratos)) })

fn rand_choice(xs) = xs[floor(rand() * len(xs))]
```

O navegador guarda a página como uma árvore de objetos chamada **DOM**. Mudar a árvore muda a tela.

### Eventos

Quase tudo na página é reação a algo que aconteceu:

```velo app
use dom

dom.style("body \{ font-family: system-ui; padding: 1.5rem } input \{ font: inherit; padding: .5rem; width: 100%; box-sizing: border-box } .fora \{ color: crimson }")

let campo = dom.create("input", {placeholder: "Escreva uma mensagem de até 40 letras", "aria-label": "Mensagem"})
let conta = dom.create("p", {}, "0 de 40")
dom.mount(campo, conta)

dom.on(campo, "input", fn(e) {
  let n = len(dom.value(campo))
  dom.text(conta, "{n} de 40")
  if n > 40 { dom.add_class(conta, "fora") } else { dom.remove_class(conta, "fora") }
})
dom.on(campo, "keydown", fn(e) {
  if e.key == "Enter" { dom.text(conta, "Enviado: {dom.value(campo)}"); dom.value(campo, "") }
})
```

Os mais usados: `click`, `input` (a cada letra), `change` (ao terminar), `keydown`, `submit`, `pointerdown` e `pointermove`, que servem para mouse e dedo.

## A página completa

Para publicar, um arquivo HTML carrega `velo.js` e traz o seu programa:

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Receitas da Vó</title>
  <script src="velo.js"></script>
</head>
<body>
  <h1>Receitas da Vó</h1>
  <button id="surpresa">Me surpreenda</button>
  <p id="prato"></p>
  <script type="text/velo">
    use dom
    let pratos = ["Bolo de fubá", "Canjica"]
    dom.on("#surpresa", "click", fn(e) {
      dom.text("#prato", pratos[floor(rand() * len(pratos))])
    })
  </script>
</body>
</html>
```

Ou deixe o compilador montar tudo:

```sh
velo build receitas.velo --web -o site
```

A pasta `site` pode ir para qualquer hospedagem, inclusive as gratuitas.

## Buscar dados e mostrar

Uma página que pesquisa em outro servidor, com todos os estados possíveis: esperando, vazio, erro e pronto.

```velo app
use dom
use http

dom.style("body \{ font-family: system-ui; padding: 1.5rem } li \{ margin: .4rem 0 } small \{ opacity: .7 }")
let estado = dom.create("p", {}, "Buscando...")
let lista = dom.create("ul")
dom.mount(dom.create("h2", {}, "Projetos de programação com mais estrelas"), estado, lista)

try {
  let r = await http.get("https://api.github.com/search/repositories?q=topic:programming-language&sort=stars&per_page=5")
  if not r.ok { throw Error("o servidor respondeu {r.status}") }
  for p in r.json.items {
    dom.add(lista, dom.create("li", {}, "{p.full_name} ", dom.create("small", {}, "{p.stargazers_count} estrelas")))
  }
  dom.text(estado, len(r.json.items) == 0 ? "Nada encontrado." : "")
} catch e { dom.text(estado, "Não consegui buscar: {e.message}") }
```

Usamos `dom.create` com texto, e não `dom.html`. Assim, se o nome de um projeto tiver um `<script>`, ele aparece escrito em vez de rodar.

## Página comum ou `ui`?

- **`ui`** para aplicativos: muitos estados, muitos botões, visual pronto.
- **`dom` com HTML** para páginas: textos, imagens, um visual só seu, melhor para buscadores.

Os dois convivem: `ui.element` coloca um elemento comum dentro de um aplicativo.

## Exercícios

**1.** Faça um botão que alterna entre fundo claro e escuro.

<details><summary>Ver resposta</summary>

```velo app
use dom
dom.style("body \{ font-family: system-ui; padding: 2rem; transition: .3s; background: white; color: #222 } body.escuro \{ background: #14141c; color: #eee }")
let b = dom.create("button", {}, "Trocar o tema")
dom.mount(dom.create("p", {}, "Leia onde for mais confortável."), b)
dom.on(b, "click", fn(e) { dom.toggle_class(dom.body(), "escuro") })
```

O programa só troca uma classe. A aparência continua no CSS, onde é o lugar dela.

</details>

**2.** Faça uma lista que se filtra enquanto se digita.

<details><summary>Ver resposta</summary>

```velo app
use dom
use text
dom.style("body \{ font-family: system-ui; padding: 1.5rem }")
let frutas = ["Abacaxi", "Acerola", "Caju", "Cajá", "Goiaba", "Graviola", "Maçã", "Manga", "Umbu"]
let campo = dom.create("input", {placeholder: "Procurar", "aria-label": "Procurar"})
let lista = dom.create("ul")
dom.mount(campo, lista)
fn simples(s) = text.remove_accents(s).lower()
fn mostrar() {
  dom.html(lista, "")
  for f in frutas { if simples(dom.value(campo)) in simples(f) { dom.add(lista, dom.create("li", {}, f)) } }
}
dom.on(campo, "input", fn(e) { mostrar() })
mostrar()
```

</details>

**3.** Desenhe no papel a árvore de elementos do primeiro exemplo de HTML deste capítulo.

## Resumo

- HTML diz o que é, CSS diz como parece, VelloScript diz o que faz.
- `dom` acha, cria e muda elementos, e reage a eventos.
- Trate os quatro estados: esperando, vazio, erro e pronto.
- Texto de fora entra como texto, nunca como HTML.
