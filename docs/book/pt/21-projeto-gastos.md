# Projeto: controle de gastos

Vamos juntar funções, listas, mapas, textos e erros em um programa útil: anotar gastos, ver totais por categoria e comparar com um limite.

O que vai fazer este projeto dar certo não é nenhuma linha em especial. É a **ordem** em que as coisas são feitas. Preste atenção nela.

## Passo 1: pensar nos dados

Antes de qualquer código, pergunte: **que informação o programa guarda, e em que forma?** Escolher bem aqui simplifica todo o resto.

Um gasto tem descrição, valor e categoria. Vários gastos formam uma lista:

```velo
let gastos = [
  {descricao: "Almoço", valor: 28.5, categoria: "comida"},
  {descricao: "Ônibus", valor: 9.0, categoria: "transporte"},
]
print(len(gastos), "gastos")
```

```out
2 gastos
```

## Passo 2: as contas, sem conversa

Agora as funções que trabalham com esses dados. Nenhuma delas pergunta nem mostra nada. Assim, dá para testar cada uma sozinha:

```velo
fn total(gastos) = gastos.map(g => g.valor).sum()

fn por_categoria(gastos) {
  var somas = {}
  for {categoria, valor} in gastos { somas[categoria] = (somas[categoria] ?? 0) + valor }
  return somas
}

let exemplo = [
  {descricao: "Almoço", valor: 28.5, categoria: "comida"},
  {descricao: "Ônibus", valor: 9.0, categoria: "transporte"},
  {descricao: "Café", valor: 6.5, categoria: "comida"},
]
print(total(exemplo))
print(por_categoria(exemplo))
print(total([]), por_categoria([]))
```

```out
44
{comida: 35, transporte: 9}
0 {}
```

Testamos também a lista vazia. Os casos extremos, como vazio, um só e valores repetidos, são onde os defeitos moram.

## Passo 3: entender o que a pessoa digita

Queremos algo rápido de digitar, como `28,50 comida Almoço no centro`. Transformar um texto em dados organizados tem nome: **analisar** (em inglês, *parse*).

```velo
fn ler_gasto(linha) {
  let partes = linha.words()
  if len(partes) < 2 { throw Error("escreva: valor categoria descrição") }
  let [texto_valor, categoria, ...descricao] = partes
  let valor = float(texto_valor.replace_all(",", "."))
  if valor <= 0 { throw Error("o valor precisa ser maior que zero") }
  return {valor, categoria: categoria.lower(), descricao: descricao.join(" ") or categoria}
}

print(ler_gasto("28,50 comida Almoço no centro"))
print(ler_gasto("9 Transporte"))
for ruim in ["", "abc comida", "-5 comida"] {
  try { print(ler_gasto(ruim)) } catch e { print("recusado:", e.message) }
}
```

```out
{valor: 28.5, categoria: "comida", descricao: "Almoço no centro"}
{valor: 9, categoria: "transporte", descricao: "Transporte"}
recusado: escreva: valor categoria descrição
recusado: float("abc"): not a number
recusado: o valor precisa ser maior que zero
```

## Passo 4: mostrar

```velo
fn reais(v) = "R$ " + "{v:.2f}".replace_all(".", ",")

fn relatorio(somas, limite) {
  let geral = sum(values(somas))
  var linhas = []
  for categoria, valor in sorted(items(somas), key: par => -par[1]) {
    let parte = valor / geral
    linhas.append("{categoria:<12}{reais(valor):>12}  {"█" * round(parte * 20)} {parte:.0%}")
  }
  linhas.append("-" * 24)
  linhas.append("{"total":<12}{reais(geral):>12}")
  let sobra = limite - geral
  linhas.append(sobra >= 0 ? "Ainda sobram {reais(sobra)}" : "Passou do limite em {reais(-sobra)}")
  return linhas.join("\n")
}

print(relatorio({comida: 135, transporte: 45.5, lazer: 80}, 300))
```

```out
comida         R$ 135,00  ██████████ 52%
lazer           R$ 80,00  ██████ 31%
transporte      R$ 45,50  ███ 17%
------------------------
total          R$ 260,50
Ainda sobram R$ 39,50
```

A função devolve o relatório como texto, em vez de mostrar. Se um dia ele for para um e-mail ou uma página, ela já está pronta.

## Passo 5: juntar tudo

O programa principal só coordena. Compare o tamanho dele com o que ele faz:

```velo in="28,50 comida Almoço|9 transporte Ônibus|60 lazer Cinema|batata|12 comida Lanche|desfazer|total|sair"
fn total(gastos) = gastos.map(g => g.valor).sum()

fn por_categoria(gastos) {
  var somas = {}
  for {categoria, valor} in gastos { somas[categoria] = (somas[categoria] ?? 0) + valor }
  return somas
}

fn ler_gasto(linha) {
  let partes = linha.words()
  if len(partes) < 2 { throw Error("escreva: valor categoria descrição") }
  let [texto_valor, categoria, ...descricao] = partes
  let valor = float(texto_valor.replace_all(",", "."))
  if valor <= 0 { throw Error("o valor precisa ser maior que zero") }
  return {valor, categoria: categoria.lower(), descricao: descricao.join(" ") or categoria}
}

fn reais(v) = "R$ " + "{v:.2f}".replace_all(".", ",")

fn relatorio(somas, limite) {
  let geral = sum(values(somas))
  if geral == 0 { return "Nenhum gasto ainda." }
  var linhas = []
  for categoria, valor in sorted(items(somas), key: par => -par[1]) {
    linhas.append("{categoria:<12}{reais(valor):>12}  {"█" * round(valor / geral * 20)}")
  }
  let sobra = limite - geral
  linhas.append("{"total":<12}{reais(geral):>12}")
  linhas.append(sobra >= 0 ? "Ainda sobram {reais(sobra)}" : "Passou do limite em {reais(-sobra)}")
  return linhas.join("\n")
}

let LIMITE = 100
var gastos = []
print("Digite: valor categoria descrição. Ou: total, desfazer, sair.")

loop {
  let linha = input("> ").strip()
  match linha.lower() {
    "" => { continue }
    "sair" => { break }
    "total" => print(relatorio(por_categoria(gastos), LIMITE))
    "desfazer" => {
      let ultimo = gastos.pop()
      print(ultimo ? "Tirei {ultimo.descricao}." : "Não há o que desfazer.")
    }
    _ => {
      try {
        let gasto = ler_gasto(linha)
        gastos.append(gasto)
        print("Anotado: {gasto.descricao}, {reais(gasto.valor)}. Total: {reais(total(gastos))}")
      } catch e { print("Não entendi. {e.message}") }
    }
  }
}
print("Até logo! Foram {len(gastos)} gastos.")
```

```out
Digite: valor categoria descrição. Ou: total, desfazer, sair.
> 28,50 comida Almoço
Anotado: Almoço, R$ 28,50. Total: R$ 28,50
> 9 transporte Ônibus
Anotado: Ônibus, R$ 9,00. Total: R$ 37,50
> 60 lazer Cinema
Anotado: Cinema, R$ 60,00. Total: R$ 97,50
> batata
Não entendi. escreva: valor categoria descrição
> 12 comida Lanche
Anotado: Lanche, R$ 12,00. Total: R$ 109,50
> desfazer
Tirei Lanche.
> total
lazer           R$ 60,00  ████████████
comida          R$ 28,50  ██████
transporte       R$ 9,00  ██
total           R$ 97,50
Ainda sobram R$ 2,50
> sair
Até logo! Foram 3 gastos.
```

## O que há de bom nessa organização

- **Dados** no centro, em uma forma simples.
- **Contas** em funções puras, fáceis de testar.
- **Conversa** com a pessoa em um lugar só.

Quando esses três papéis se misturam, cada mudança mexe em tudo. Separados, cada um muda sozinho. Quase todos os programas grandes do mundo, por baixo, seguem alguma versão dessa ideia.

## Vá além

1. Permita um limite por categoria, com aviso quando ela passar.
2. Acrescente a data de cada gasto e um relatório por semana.
3. Crie o comando `apagar 2`, que tira o segundo gasto da lista.

<details><summary>Dica para o 3</summary>

Separe o comando em palavras e use a forma da lista no `match`:

```velo
var gastos = ["Almoço", "Ônibus", "Cinema"]
fn executar(linha) = match linha.words() {
  ["apagar", n] if n.is_digit() and int(n) in 1..=len(gastos) => "Tirei {gastos.remove_at(int(n) - 1)}"
  ["apagar", ..._] => "Diga um número de 1 a {len(gastos)}"
  _ => "Não entendi"
}
print(executar("apagar 2"), gastos)
print(executar("apagar 9"))
```

```out
Tirei Ônibus ["Almoço", "Cinema"]
Diga um número de 1 a 2
```

</details>

Quando o programa termina, os gastos somem, porque estavam só na memória. No capítulo 37 você vai guardá-los em um arquivo.

Aqui termina a Parte 3. Você já escreve programas de verdade. A próxima parte ensina a manter a casa em ordem quando eles crescem.
