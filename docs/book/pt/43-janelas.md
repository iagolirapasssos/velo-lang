# Janelas, botões e campos

Até aqui, os seus programas conversavam por texto. Agora eles ganham rosto. Com o módulo `ui`, você descreve a tela em VelloScript, e ela funciona no computador, em páginas e no celular.

Os programas deste capítulo abrem o aplicativo dentro da própria janela de resultado. Clique em Executar e use.

## A primeira tela

```velo app
use ui

ui.app("Olá", fn() => ui.card([
  ui.title("Minha primeira tela"),
  ui.text("Feita só com VelloScript."),
  ui.button("Clique aqui", fn() { ui.toast("Funcionou!") }, icon: "celebration"),
]))
```

`ui.app` recebe um título e uma função que devolve o desenho da tela: um cartão com três coisas, uma embaixo da outra. O botão recebe um texto e **uma função**, que roda quando alguém clica. São as funções como valores do capítulo 14, trabalhando.

## Estado: a tela segue os dados

Aqui está a grande ideia das interfaces modernas. Você **não** manda a tela mudar. Você muda os dados, e a tela se redesenha sozinha:

```velo app
use ui
let cliques = ui.state(0)

ui.app("Contador", fn() => ui.card([
  ui.stat("Cliques", cliques.value),
  ui.row([
    ui.button("Menos", fn() { cliques.value -= 1 }, icon: "remove", kind: "outline", disabled: cliques.value == 0),
    ui.button("Mais", fn() { cliques.value += 1 }, icon: "add"),
  ]),
  ui.text(cliques.value >= 10 ? "Dez ou mais, que ânimo!" : "Continue clicando", muted: true),
]))
```

`ui.state(0)` guarda um valor que a tela observa. Leia e mude em `.value`. O texto e o botão desligado são só **consequências** do número. Não existe uma linha que "liga o botão". Isso evita o defeito mais comum das telas antigas: esquecer de atualizar um pedaço.

Pense sempre assim: **tela = função(estado)**.

## Campos

`bind:` amarra um campo a um estado. Quem digita muda o estado, e quem lê o estado vê o que foi digitado:

```velo app
use ui
let peso = ui.state("70")
let altura = ui.state("1.75")

fn ler(s) { try { return float(s.value.replace(",", ".")) } catch e { return nil } }

fn resposta() {
  let p = ler(peso)
  let a = ler(altura)
  if p == nil or a == nil or p <= 0 or a <= 0 { return "Preencha os dois campos com números." }
  return "Índice: {p / a ** 2:.1f}"
}

ui.app("Índice de massa corporal", fn() => ui.card([
  ui.heading("Peso e altura"),
  ui.input("Peso, em kg", bind: peso),
  ui.input("Altura, em metros", bind: altura),
  ui.text(resposta(), size: 20, bold: true),
]))
```

Um campo sempre entrega **texto**. E, enquanto a pessoa digita, esse texto passa por formas estranhas, como `1.` ou nada. Uma tela educada não quebra nem briga: só espera.

Há outros jeitos de escolher:

```velo app
use ui
let volume = ui.state(40)
let cor = ui.state("azul")
let negrito = ui.state(false)
let cores = {azul: "#4c8dff", verde: "#3fb950", laranja: "#f0883e"}

ui.app("Controles", fn() => ui.card([
  ui.slider("Tamanho", volume, min: 10, max: 90),
  ui.select("Cor", keys(cores), cor),
  ui.checkbox("Negrito", negrito),
  ui.text("Abc", size: volume.value, color: cores[cor.value], bold: negrito.value),
  ui.progress(volume.value, 90),
]))
```

## Um aplicativo de verdade: lista de tarefas

```velo app
use ui
use storage

let tarefas = ui.state(storage.get("livro_tarefas") ?? [{texto: "Ler o capítulo 43", feita: true}, {texto: "Fazer os exercícios", feita: false}])
let nova = ui.state("")
let filtro = ui.state(0)

fn mudar(lista) {
  tarefas.value = lista
  storage.set("livro_tarefas", lista)
}
fn acrescentar() {
  let texto = nova.value.strip()
  if texto == "" { return }
  mudar([...tarefas.value, {texto, feita: false}])
  nova.value = ""
}
fn alternar(alvo) { mudar(tarefas.value.map(t => same(t, alvo) ? {...t, feita: not t.feita} : t)) }
fn apagar(alvo) { mudar(tarefas.value.filter(t => not same(t, alvo))) }

fn visiveis() = match filtro.value {
  1 => tarefas.value.filter(t => not t.feita)
  2 => tarefas.value.filter(t => t.feita)
  _ => tarefas.value
}

ui.app("Tarefas", fn() => ui.card([
  ui.title("Tarefas"),
  ui.row([
    ui.input("Nova tarefa", bind: nova, placeholder: "O que precisa ser feito?", on_enter: acrescentar),
    ui.button("Pôr na lista", acrescentar, icon: "add"),
  ]),
  ui.tabs(["Todas", "Por fazer", "Feitas"], filtro),
  ui.list(visiveis(), fn(t, i) => ui.row([
    ui.button("", fn() { alternar(t) }, icon: t.feita ? "check_circle" : "radio_button_unchecked", kind: "ghost"),
    ui.text(t.texto, muted: t.feita),
    ui.button("", fn() { apagar(t) }, icon: "delete", kind: "ghost"),
  ])),
  ui.progress(tarefas.value.filter(t => t.feita).len(), max(1, len(tarefas.value))),
]))
```

Veja a organização, que serve para qualquer aplicativo:

1. **O estado**, em cima: poucas variáveis, sem repetição.
2. **As ações**, no meio: funções com nomes de verbos.
3. **A tela**, embaixo: só desenha.

As tarefas visíveis não são guardadas. São calculadas do estado, como manda o capítulo 22: cada informação em um lugar só.

## Telas para gente

Um programa pode estar certo e ainda assim ser ruim de usar. Alguns hábitos simples:

- **Diga o que o botão faz.** "Apagar conta" é melhor que "OK".
- **Responda na hora.** Se algo demora, mostre que está trabalhando.
- **Permita desfazer.** É melhor que perguntar "tem certeza?" a cada passo.
- **Não dependa só da cor.** Cerca de um em cada doze homens confunde algumas delas.
- **Lembre de quem usa só o teclado ou um leitor de tela.** Ícones sozinhos precisam de um texto.
- **Assista alguém usando**, sem ajudar. Cinco minutos ensinam mais que um mês de suposições.

## Exercícios

**1.** Faça um conversor de temperatura com um controle deslizante de -20 a 50 °C, que mostra Fahrenheit e uma palavra (frio, agradável, quente).

<details><summary>Ver resposta</summary>

```velo app
use ui
let c = ui.state(22)
fn palavra() = match c.value { n if n < 15 => "frio", n if n < 28 => "agradável", _ => "quente" }
ui.app("Temperatura", fn() => ui.card([
  ui.slider("Celsius", c, min: -20, max: 50),
  ui.stat("Celsius", "{c.value} °C"),
  ui.stat("Fahrenheit", "{c.value * 9 / 5 + 32:.0f} °F"),
  ui.badge(palavra()),
]))
```

</details>

**2.** Faça um cronômetro com começar, parar e zerar.

<details><summary>Ver resposta</summary>

```velo app
use ui
let decimos = ui.state(0)
let andando = ui.state(false)
ui.app("Cronômetro", fn() => ui.card([
  ui.title("{decimos.value / 10:.1f} s"),
  ui.row([
    ui.button(andando.value ? "Parar" : "Começar", fn() { andando.value = not andando.value }, icon: andando.value ? "pause" : "play_arrow"),
    ui.button("Zerar", fn() { decimos.value = 0 }, kind: "outline"),
  ]),
]))
ui.every(0.1, fn() { if andando.value { decimos.value += 1 } })
```

Um só relógio roda sempre, e o estado `andando` decide se ele conta. Criar um relógio novo a cada clique é o erro clássico deste exercício.

</details>

**3.** Faça um questionário com três perguntas de múltipla escolha que mostra a nota no fim.

<details><summary>Ver resposta</summary>

```velo app
use ui
let perguntas = [
  {texto: "Que estrutura atende por ordem de chegada?", opcoes: ["Pilha", "Fila", "Árvore"], certa: 1},
  {texto: "Qual é o custo da busca binária?", opcoes: ["O(1)", "O(n)", "O(log n)"], certa: 2},
  {texto: "O que uma recursão não pode esquecer?", opcoes: ["O caso base", "O laço", "O print"], certa: 0},
]
let atual = ui.state(0)
let pontos = ui.state(0)
fn responder(i) {
  if i == perguntas[atual.value].certa { pontos.value += 1; ui.toast("Certo!") } else { ui.toast("Não foi dessa vez") }
  atual.value += 1
}
ui.app("Questionário", fn() {
  if atual.value == len(perguntas) {
    return ui.card([ui.title("{pontos.value} de {len(perguntas)}"), ui.button("De novo", fn() { atual.value = 0; pontos.value = 0 })])
  }
  let p = perguntas[atual.value]
  return ui.card([
    ui.progress(atual.value, len(perguntas)),
    ui.heading(p.texto),
    ui.column(p.opcoes.map((o, i) => ui.button(o, fn() { responder(i) }, kind: "outline"))),
  ])
})
```

</details>

## Resumo

- `ui.app` recebe uma função que desenha a tela a partir do estado.
- Mude os dados, e não a tela.
- Estado em cima, ações no meio, desenho embaixo.
- Assista pessoas usando o que você fez.
