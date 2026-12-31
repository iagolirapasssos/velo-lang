# Transformar listas

No capítulo dos laços você viu receitas: contar, acumular, construir. Elas são tão comuns que ganharam nomes e formas curtas. Quem as conhece escreve em uma linha o que antes levava cinco, e a linha se lê quase como uma frase.

## map: transformar cada item

```velo
let precos = [10, 25, 40]
let com_imposto = precos.map(p => p * 1.1)
print(com_imposto.map(p => p.round(2)))
print(["ana", "beto"].map(n => n.capitalize()))
```

```out
[11, 27.5, 44]
["Ana", "Beto"]
```

`map` devolve uma lista **do mesmo tamanho**, com cada item transformado.

## filter: escolher itens

```velo
let idades = [12, 18, 35, 9, 60]
print(idades.filter(i => i >= 18))
print(["sol", "", "lua", ""].filter(s => s != ""))
```

```out
[18, 35, 60]
["sol", "lua"]
```

`filter` devolve só os itens que passam no teste. Os itens em si não mudam.

## reduce: juntar tudo em um valor

```velo
let numeros = [3, 8, 2, 5]
print(numeros.reduce((ate_aqui, n) => ate_aqui + n, 0))
print(numeros.reduce((ate_aqui, n) => ate_aqui * n, 1))
print(numeros.reduce((ate_aqui, n) => max(ate_aqui, n), -inf))
```

```out
18
240
8
```

O último argumento é o valor inicial. Passo a passo, a primeira linha faz 0+3, depois 3+8, depois 11+2, depois 13+5.

Para soma, menor e maior já existem `sum`, `min` e `max`. Reserve o `reduce` para o que não tem nome pronto.

## Emendando

```velo
let vendas = [
  {produto: "caderno", valor: 18.5, quantidade: 4},
  {produto: "caneta", valor: 2.0, quantidade: 30},
  {produto: "mochila", valor: 150.0, quantidade: 1},
  {produto: "borracha", valor: 1.5, quantidade: 5},
]

let total_dos_grandes = vendas
  .map(v => v.valor * v.quantidade)
  .filter(t => t >= 50)
  .reduce((soma, t) => soma + t, 0)

print(total_dos_grandes)
```

```out
284
```

Leia de cima para baixo: calcule o total de cada venda, fique com as de 50 para cima, some. Cada linha é um passo.

## Compreensões

A mesma ideia tem uma forma ainda mais direta, inspirada na matemática: **[o que quero, para cada item, se passar no teste]**.

```velo
print([n ** 2 for n in 1..=10])
print([n for n in 1..=30 if n % 7 == 0])
print([p.upper() for p in ["sol", "lua", "mar"] if p != "lua"])
```

```out
[1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
[7, 14, 21, 28]
["SOL", "MAR"]
```

Uma compreensão dentro de outra monta tabelas:

```velo
let tabuada = [[i * j for j in 1..=5] for i in 1..=5]
for linha in tabuada { print(linha) }
```

```out
[1, 2, 3, 4, 5]
[2, 4, 6, 8, 10]
[3, 6, 9, 12, 15]
[4, 8, 12, 16, 20]
[5, 10, 15, 20, 25]
```

E, desfazendo as linhas com `flatten`, dá todas as combinações em uma lista só:

```velo
print([["{letra}{n}" for n in 1..=3] for letra in "abc"].flatten())
```

```out
["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2", "c3"]
```

### Qual usar?

- Para transformar ou escolher, compreensões costumam ser as mais legíveis.
- Quando há vários passos, `map` e `filter` emendados mostram melhor a ordem.
- Quando o corpo tem mais de uma ação, ou precisa mostrar algo no meio, um `for` comum é o mais claro.

Nenhuma forma é mais "profissional" que as outras. A melhor é a que você entenderia rápido daqui a seis meses.

## Outras ferramentas úteis

```velo
let nomes = ["Ana", "Beto", "Caio"]
let notas = [9, 7, 8]
print(zip(nomes, notas))                      # junta em pares
for nome, nota in zip(nomes, notas) { print(nome, nota) }

print([1, 2, 3, 4, 5, 6, 7].chunk(3))         # em grupos de 3
print([[1, 2], [3], []].flatten())            # desfaz um nível
print([5, 3, 8, 1].take(2), [5, 3, 8, 1].skip(2))
print(["uva", "pera", "figo", "umbu"].group_by(f => f[0]))
```

```out
[["Ana", 9], ["Beto", 7], ["Caio", 8]]
Ana 9
Beto 7
Caio 8
[[1, 2, 3], [4, 5, 6], [7]]
[1, 2, 3]
[5, 3] [8, 1]
{"u":["uva","umbu"],"p":["pera"],"f":["figo"]}
```

Repare no `group_by`: ele separa em gavetas. A chave é a primeira letra, e o valor é a lista do que caiu ali.

## Exemplo: o relatório da turma

```velo
let turma = [
  {nome: "Ana", notas: [9, 8.5, 10]},
  {nome: "Beto", notas: [5, 4, 6.5]},
  {nome: "Caio", notas: [7, 8, 7.5]},
  {nome: "Duda", notas: [3, 5, 4]},
]

let boletim = [{nome: a.nome, media: a.notas.avg()} for a in turma]
let aprovados = boletim.filter(a => a.media >= 6)

for a in sorted(boletim, key: a => -a.media) {
  print("{a.nome:<6}{a.media:>5.1f}  {"#" * round(a.media)}")
}
print("Aprovados:", aprovados.map(a => a.nome).join(", "))
print("Média da turma: {boletim.map(a => a.media).avg():.2f}")
```

```out
Ana     9.2  #########
Caio    7.5  ########
Beto    5.2  #####
Duda    4.0  ####
Aprovados: Ana, Caio
Média da turma: 6.46
```

## Exercícios

**1.** Dada uma lista de temperaturas em Celsius, faça uma em Fahrenheit só com as acima de 25 °C.

<details><summary>Ver resposta</summary>

```velo
let temperaturas = [18, 27, 31, 22, 26]
print([c * 9 / 5 + 32 for c in temperaturas if c > 25])
```

```out
[80.6, 87.8, 78.8]
```

</details>

**2.** Faça uma função que devolve as palavras de uma frase com mais de 4 letras, em ordem alfabética e sem repetir.

<details><summary>Ver resposta</summary>

```velo
fn palavras_longas(frase) = sorted(frase.lower().words().filter(p => p.len() > 4).unique())
print(palavras_longas("Quem canta seus males espanta e quem canta reza duas vezes"))
```

```out
["canta", "espanta", "males", "vezes"]
```

</details>

**3.** Uma matriz identidade tem 1 na diagonal e 0 no resto. Crie uma 4 por 4 em uma linha.

<details><summary>Ver resposta</summary>

```velo
for linha in [[i == j ? 1 : 0 for j in 0..4] for i in 0..4] { print(linha) }
```

```out
[1, 0, 0, 0]
[0, 1, 0, 0]
[0, 0, 1, 0]
[0, 0, 0, 1]
```

</details>

**4.** Sem usar `map`, escreva a sua própria função `mapear(xs, f)`. Depois `filtrar` e `reduzir`.

<details><summary>Ver resposta</summary>

```velo
fn mapear(xs, f) = [f(x) for x in xs]
fn filtrar(xs, f) = [x for x in xs if f(x)]
fn reduzir(xs, f, inicio) {
  var resultado = inicio
  for x in xs { resultado = f(resultado, x) }
  return resultado
}
let xs = [1, 2, 3, 4]
print(mapear(xs, x => x * 10), filtrar(xs, x => x > 2), reduzir(xs, (a, b) => a + b, 0))
```

```out
[10, 20, 30, 40] [3, 4] 10
```

Escrever de novo o que já existe é um ótimo exercício: tira a mágica das ferramentas.

</details>

## Resumo

- `map` transforma, `filter` escolhe, `reduce` junta.
- Uma compreensão faz as duas primeiras em uma linha: `[expressão for x in xs if teste]`.
- `zip`, `chunk`, `flatten` e `group_by` resolvem arrumações comuns.
