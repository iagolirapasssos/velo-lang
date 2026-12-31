# Técnicas para problemas difíceis

Há problemas em que a primeira ideia funciona, mas levaria séculos. Este capítulo reúne quatro técnicas que transformam o impossível em instantâneo. Elas são a caixa de ferramentas de quem compete em olimpíadas de programação e de quem projeta sistemas.

## Força bruta: a referência

Teste todas as possibilidades. É lento, mas é simples e certo. Comece por aqui, nem que seja para ter com o que comparar.

Uma mochila aguenta 10 kg. Que objetos levar para ter o maior valor?

```velo
let objetos = [
  {nome: "notebook", peso: 3, valor: 40}, {nome: "câmera", peso: 4, valor: 50},
  {nome: "barraca", peso: 7, valor: 70}, {nome: "livro", peso: 1, valor: 10}, {nome: "fogareiro", peso: 5, valor: 45},
]

fn melhor(i, capacidade) {
  if i == len(objetos) { return [0, []] }
  let {nome, peso, valor} = objetos[i]
  let sem = melhor(i + 1, capacidade)
  if peso > capacidade { return sem }
  let [v, lista] = melhor(i + 1, capacidade - peso)
  return v + valor > sem[0] ? [v + valor, [nome, ...lista]] : sem
}
print(melhor(0, 10))
```

```out
[110, ["notebook", "barraca"]]
```

Para cada objeto há duas escolhas, levar ou não. Com n objetos, 2ⁿ combinações. Com 5, tudo bem. Com 60, nunca.

## Algoritmos gulosos: a melhor escolha de agora

Um algoritmo **guloso** pega, a cada passo, o que parece melhor, e nunca volta atrás. É rápido. Às vezes é perfeito, como no exercício das reuniões do capítulo 31. Às vezes engana:

```velo
fn troco_guloso(valor, moedas) {
  var falta = valor
  var usadas = []
  for m in sorted(moedas, reverse: true) {
    while falta >= m { usadas.append(m); falta -= m }
  }
  return usadas
}
print(troco_guloso(80, [50, 25, 10, 5, 1]))
print(troco_guloso(30, [25, 10, 1]))
```

```out
[50, 25, 5]
[25, 1, 1, 1, 1, 1]
```

No segundo caso, ele usou seis moedas: 25 e cinco de 1. A melhor resposta são três de 10. Ser guloso exige **provar** que nunca dá errado. Com as moedas brasileiras, dá certo. Com outras, não.

## Programação dinâmica: nunca resolver duas vezes

O nome assusta, a ideia não: divida o problema em menores, resolva **cada um uma vez só** e guarde a resposta. Você já fez isso com Fibonacci.

O troco de novo. Para saber o mínimo de moedas para 30, suponha que já sei para todos os valores menores. A última moeda é 25, 10 ou 1. Então a resposta é 1 mais a melhor entre as de 5, 20 e 29:

```velo
fn troco_minimo(valor, moedas) {
  var melhor = [0] + [inf] * valor         # melhor[v]: menos moedas para somar v
  var ultima = [0] * (valor + 1)
  for v in 1..=valor {
    for m in moedas {
      if m <= v and melhor[v - m] + 1 < melhor[v] {
        melhor[v] = melhor[v - m] + 1
        ultima[v] = m
      }
    }
  }
  if melhor[valor] == inf { return nil }
  var usadas = []
  var v = valor
  while v > 0 { usadas.append(ultima[v]); v -= ultima[v] }
  return usadas
}
print(troco_minimo(30, [25, 10, 1]))
print(troco_minimo(63, [25, 21, 10, 5, 1]))
print(troco_minimo(3, [2]))
```

```out
[10, 10, 10]
[21, 21, 21]
nil
```

O custo é o valor vezes a quantidade de moedas. Nada de exponencial.

### Como reconhecer

Dois sinais juntos pedem programação dinâmica:

1. A resposta do problema grande sai das respostas de problemas menores.
2. Os mesmos problemas menores aparecem muitas vezes.

A receita: diga com palavras o que `resposta[i]` significa, escreva como ela sai das anteriores, ache os casos base e escolha a ordem de preencher.

### A distância entre palavras

Prometi no capítulo 19. Quantas mudanças de uma letra levam de uma palavra a outra? Seja `d[i][j]` a distância entre as `i` primeiras letras de uma e as `j` primeiras da outra:

```velo
fn distancia(a, b, mostrar = false) {
  var d = [[0] * (len(b) + 1) for _ in 0..=len(a)]
  for i in 0..=len(a) { d[i][0] = i }         # apagar tudo
  for j in 0..=len(b) { d[0][j] = j }         # escrever tudo
  for i in 1..=len(a) {
    for j in 1..=len(b) {
      let troca = a[i - 1] == b[j - 1] ? 0 : 1
      d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + troca)
    }
  }
  if mostrar {
    print("      " + b.chars().join("  "))
    for i, linha in d { print("{i == 0 ? " " : a[i - 1]} " + linha.map(n => "{n:>2}").join(" ")) }
  }
  return d[len(a)][len(b)]
}
print(distancia("gato", "rata", mostrar: true))
print(distancia("computador", "competição"))
```

```out
      r  a  t  a
   0  1  2  3  4
g  1  1  2  3  4
a  2  2  1  2  3
t  3  3  2  1  2
o  4  4  3  2  2
2
5
```

Cada quadradinho olha três vizinhos: apagar, escrever ou trocar uma letra. A mesma tabela compara sequências de DNA e mostra as diferenças entre duas versões de um arquivo.

## Retrocesso: tentar, e desistir cedo

Alguns problemas não têm atalho conhecido: é preciso tentar. Mas dá para **desistir assim que uma tentativa se mostra ruim**, em vez de ir até o fim. Isso se chama **backtracking**.

Coloque 8 rainhas em um tabuleiro de xadrez sem que nenhuma ataque outra:

```velo
fn rainhas(n) {
  var colunas = []
  var solucoes = 0
  var primeira = nil
  fn segura(coluna) {
    let linha = len(colunas)
    for l, c in colunas { if c == coluna or abs(c - coluna) == linha - l { return false } }
    return true
  }
  fn colocar() {
    if len(colunas) == n {
      solucoes += 1
      primeira ??= colunas.copy()
      return
    }
    for c in 0..n {
      if segura(c) {
        colunas.append(c)      # tenta
        colocar()
        colunas.pop()          # volta atrás
      }
    }
  }
  colocar()
  return [solucoes, primeira]
}
let [quantas, uma] = rainhas(8)
for c in uma { print(". " * c + "R " + ". " * (7 - c)) }
print(quantas, "soluções")
```

```out
R . . . . . . .
. . . . R . . .
. . . . . . . R
. . . . . R . .
. . R . . . . .
. . . . . . R .
. R . . . . . .
. . . R . . . .
92 soluções
```

São mais de quatro bilhões de formas de pôr 8 rainhas em 64 casas. O programa olha uma fração minúscula delas.

### Um resolvedor de sudoku

O mesmo esqueleto, tentar e voltar, resolve sudokus:

```velo
let jogo = """
53..7....
6..195...
.98....6.
8...6...3
4..8.3..1
7...2...6
.6....28.
...419..5
....8..79
""".strip().lines().map(l => l.chars().map(c => c == "." ? 0 : int(c)))

fn cabe(g, y, x, n) {
  for i in 0..9 {
    if g[y][i] == n or g[i][x] == n { return false }
    if g[y // 3 * 3 + i // 3][x // 3 * 3 + i % 3] == n { return false }
  }
  return true
}
fn resolver(g) {
  for y in 0..9 { for x in 0..9 {
    if g[y][x] == 0 {
      for n in 1..=9 {
        if cabe(g, y, x, n) {
          g[y][x] = n
          if resolver(g) { return true }
          g[y][x] = 0
        }
      }
      return false         # nenhum número serve aqui: algo antes está errado
    }
  } }
  return true
}
resolver(jogo)
for y, linha in jogo {
  print([linha[0:3], linha[3:6], linha[6:9]].map(p => p.join(" ")).join(" | "))
  if y in [2, 5] { print("------+-------+------") }
}
```

```out
5 3 4 | 6 7 8 | 9 1 2
6 7 2 | 1 9 5 | 3 4 8
1 9 8 | 3 4 2 | 5 6 7
------+-------+------
8 5 9 | 7 6 1 | 4 2 3
4 2 6 | 8 5 3 | 7 9 1
7 1 3 | 9 2 4 | 8 5 6
------+-------+------
9 6 1 | 5 3 7 | 2 8 4
2 8 7 | 4 1 9 | 6 3 5
3 4 5 | 2 8 6 | 1 7 9
```

## Quando ninguém sabe o jeito rápido

Achar a rota mais curta que visita 50 cidades e volta para casa: ninguém conhece um algoritmo que resolva sempre e depressa, e também ninguém provou que ele não exista. Há milhares de problemas assim, e todos estão ligados: um atalho para um seria um atalho para todos. É uma das grandes perguntas em aberto da ciência, com um prêmio de um milhão de dólares, conhecida como **P versus NP**.

Na prática, contentamo-nos com respostas **boas**. Vá sempre à cidade mais próxima e depois melhore, desfazendo cruzamentos:

```velo
use random
random.seed(8)
let cidades = [[random.int(0, 100), random.int(0, 100)] for _ in 0..25]
fn dist(a, b) = sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)
fn total(rota) = [dist(rota[i], rota[(i + 1) % len(rota)]) for i in 0..len(rota)].sum()

fn vizinho_mais_proximo(pontos) {
  var faltam = pontos.copy()
  var rota = [faltam.remove_at(0)]
  while faltam {
    let proxima = min(faltam, key: c => dist(rota.last(), c))
    faltam.remove(proxima)
    rota.append(proxima)
  }
  return rota
}
fn melhorar(inicial) {
  var rota = inicial
  var mudou = true
  while mudou {
    mudou = false
    for i in 1..len(rota) - 1 { for j in i + 1..len(rota) {
      let nova = rota[:i] + rota[i:j + 1].reversed() + rota[j + 1:]
      if total(nova) < total(rota) - 1e-9 { rota = nova; mudou = true }
    } }
  }
  return rota
}
let primeira = vizinho_mais_proximo(cidades)
print("ordem dada:            {total(cidades):.0f}")
print("sempre a mais próxima: {total(primeira):.0f}")
print("desfazendo cruzamentos: {total(melhorar(primeira)):.0f}")
```

```out
ordem dada:            1223
sempre a mais próxima: 483
desfazendo cruzamentos: 445
```

Não é garantidamente a melhor, mas é boa, e saiu em um instante. Caminhões de entrega usam versões dessa ideia todos os dias.

## Exercícios

**1.** Uma formiga vai do canto de cima à esquerda até o de baixo à direita de uma grade, andando só para a direita ou para baixo. Quantos caminhos há em uma grade 8 por 8?

<details><summary>Ver resposta</summary>

```velo
let n = 8
var c = [[1] * n for _ in 0..n]
for y in 1..n { for x in 1..n { c[y][x] = c[y - 1][x] + c[y][x - 1] } }
print(c[n - 1][n - 1])
```

```out
3432
```

Os caminhos até uma casa são os que chegam por cima mais os que chegam pela esquerda.

</details>

**2.** Ache a maior soma de números **vizinhos** em uma lista com negativos, em O(n).

<details><summary>Ver resposta</summary>

```velo
fn maior_soma(xs) {
  var aqui = xs[0]
  var melhor = xs[0]
  for x in xs[1:] {
    aqui = max(x, aqui + x)      # vale a pena continuar ou recomeçar?
    melhor = max(melhor, aqui)
  }
  return melhor
}
print(maior_soma([-2, 3, 5, -1, 4, -9, 6]))
```

```out
11
```

`aqui` é a melhor soma que termina exatamente neste item. Dizer isso com palavras é o que destrava o problema.

</details>

**3.** Resolva a mochila do começo com programação dinâmica: `m[c]` é o maior valor com capacidade `c`.

<details><summary>Ver resposta</summary>

```velo
let objetos = [[3, 40], [4, 50], [7, 70], [1, 10], [5, 45]]
var m = [0] * 11
for [peso, valor] in objetos {
  for c in 10..=peso step -1 { m[c] = max(m[c], m[c - peso] + valor) }
}
print(m[10])
```

```out
110
```

O laço da capacidade vai de trás para a frente para não usar o mesmo objeto duas vezes.

</details>

## Resumo

- Comece pela força bruta: simples e certa.
- Guloso é rápido, mas precisa ser provado.
- Programação dinâmica guarda as respostas dos problemas menores.
- Retrocesso tenta, desiste cedo e volta.
- Para alguns problemas, uma resposta boa e rápida é o melhor que se conhece.

A Parte 5 foi a mais exigente do livro. Se algo ficou nebuloso, siga em frente e volte depois: essas ideias assentam com o uso. Agora vamos levar os programas para fora da memória.
