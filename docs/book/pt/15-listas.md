# Listas

Uma variável guarda um valor. Mas uma turma tem trinta alunos, e um mês tem trinta e um dias. Uma **lista** guarda muitos valores, em ordem, sob um nome só.

## Criar e consultar

```velo
let compras = ["pão", "leite", "ovos"]
print(compras)
print(len(compras))
print(compras[0], compras[-1])
print(compras[0:2])
print("leite" in compras)
```

```out
["pão", "leite", "ovos"]
3
pão ovos
["pão", "leite"]
true
```

Tudo o que você aprendeu sobre posições e fatias de textos vale aqui: a contagem começa em zero, números negativos contam do fim, e a fatia não inclui o último número.

Pedir uma posição que não existe para o programa com uma mensagem clara:

```velo fail
let compras = ["pão", "leite", "ovos"]
print(compras[3])
```

```out
Runtime error: Índice 3 fora do intervalo (tamanho 3)
  --> main.velo:2
```

## Mudar

Diferente dos textos, listas podem mudar por dentro:

```velo
var fila = ["Ana", "Beto"]
fila.append("Caio")          # entra no fim
print(fila)
fila.insert(1, "Duda")       # entra na posição 1
print(fila)
fila[0] = "Alice"            # troca
print(fila)
let saiu = fila.remove_at(0) # tira da posição 0 e devolve
print(saiu, "saiu. Ficaram", fila)
fila.remove("Beto")          # tira pelo valor
print(fila)
print(fila.pop(), fila)      # tira o último
```

```out
["Ana", "Beto", "Caio"]
["Ana", "Duda", "Beto", "Caio"]
["Alice", "Duda", "Beto", "Caio"]
Alice saiu. Ficaram ["Duda", "Beto", "Caio"]
["Duda", "Caio"]
Caio ["Duda"]
```

Um detalhe que confunde no começo: uma lista criada com `let` também pode mudar por dentro. O `let` impede que o **nome** passe a apontar para outra lista. O conteúdo é outra história. Para travar o conteúdo, use `freeze`:

```velo fail
let dias = freeze(["seg", "ter", "qua"])
dias.append("qui")
```

```out
Runtime error: Cannot add property 3, object is not extensible
  --> main.velo:2
```

## Dois nomes, a mesma lista

Este é um dos assuntos mais importantes do livro. Pense antes de rodar:

```velo
let a = [1, 2, 3]
let b = a
b.append(4)
print(a)
```

```out
[1, 2, 3, 4]
```

Com números, `b = a` copia o valor. Com listas, `b = a` faz os dois nomes apontarem para a **mesma** lista. É como uma folha compartilhada na internet: dois endereços, um só documento.

Para ter uma lista separada, peça uma cópia:

```velo
let a = [1, 2, 3]
let b = a.copy()
b.append(4)
print(a, b)
```

```out
[1, 2, 3] [1, 2, 3, 4]
```

Se houver listas dentro da lista, `copy` copia só a de fora. Para copiar tudo, em todos os níveis, use `deepcopy`.

O mesmo vale ao entregar uma lista a uma função. A função recebe a lista, e não uma cópia:

```velo
fn dobrar_no_lugar(xs) {
  for i in 0..len(xs) { xs[i] *= 2 }
}
fn dobrados(xs) = xs.map(x => x * 2)

let valores = [1, 2, 3]
print(dobrados(valores), "e o original:", valores)
dobrar_no_lugar(valores)
print("agora mudou:", valores)
```

```out
[2, 4, 6] e o original: [1, 2, 3]
agora mudou: [2, 4, 6]
```

Prefira funções como `dobrados`, que devolvem uma lista nova. Surpresas acontecem quando algo muda longe de onde você está olhando.

## Ordenar

```velo
let notas = [7, 9.5, 4, 8]
print(sorted(notas))
print(sorted(notas, reverse: true))
print(notas)                    # continua como estava

var jogadores = [["Ana", 120], ["Beto", 300], ["Caio", 80]]
jogadores.sort_by(j => -j[1])   # muda a própria lista
print(jogadores)
```

```out
[4, 7, 8, 9.5]
[9.5, 8, 7, 4]
[7, 9.5, 4, 8]
[["Beto", 300], ["Ana", 120], ["Caio", 80]]
```

`sorted(xs)` devolve uma lista nova. `xs.sort()` e `xs.sort_by(f)` mudam a que você tem. O `-j[1]` põe do maior para o menor.

## Perguntas prontas

```velo
let notas = [7, 9.5, 4, 8, 7]
print(sum(notas), min(notas), max(notas), notas.avg())
print(notas.count(7), notas.index_of(4), notas.unique())
print(notas.reversed(), notas.first(), notas.last())
print(any(notas, n => n < 5), all(notas, n => n >= 0))
```

```out
35.5 4 9.5 7.1
2 2 [7, 9.5, 4, 8]
[7, 8, 4, 9.5, 7] 7 7
true true
```

## Listas dentro de listas

Uma tabela é uma lista de linhas, e cada linha é uma lista:

```velo
var tabuleiro = [
  [".", ".", "."],
  [".", "X", "."],
  ["O", ".", "."],
]
print(tabuleiro[1][1])        # linha 1, coluna 1
tabuleiro[0][2] = "O"
for linha in tabuleiro { print(linha.join(" ")) }
```

```out
X
. . O
. X .
O . .
```

Para criar uma tabela de um tamanho qualquer, há uma armadilha. Multiplicar a lista repete a **mesma** linha:

```velo
var errado = [[0] * 3] * 2
errado[0][0] = 9
print(errado)

var certo = [[0] * 3 for _ in 0..2]
certo[0][0] = 9
print(certo)
```

```out
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

A forma certa constrói uma linha nova a cada volta. Ela se chama compreensão, e é o assunto do próximo capítulo.

## Exemplo: jogo da velha

Quem ganhou? Basta olhar as oito linhas possíveis:

```velo
fn vencedor(t) {
  let linhas = [
    [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]],
  ]
  for [[a, b], [c, d], [e, f]] in linhas {
    let marca = t[a][b]
    if marca != "." and marca == t[c][d] and marca == t[e][f] { return marca }
  }
  return nil
}

print(vencedor([["X", "O", "O"], [".", "X", "O"], [".", ".", "X"]]))
print(vencedor([["X", "O", "."], [".", ".", "."], [".", ".", "."]]))
```

```out
X
nil
```

O `for [[a, b], [c, d], [e, f]]` já separa cada linha em seis números. O capítulo 18 explica essa forma.

## Exercícios

**1.** Escreva `segundo_maior(xs)` sem ordenar a lista.

<details><summary>Ver resposta</summary>

```velo
fn segundo_maior(xs) {
  var maior = -inf
  var segundo = -inf
  for x in xs {
    if x > maior { segundo = maior; maior = x }
    else if x > segundo and x != maior { segundo = x }
  }
  return segundo
}
print(segundo_maior([4, 9, 2, 9, 7]))
```

```out
7
```

`-inf` é menos infinito: qualquer número é maior que ele.

</details>

**2.** Escreva `girar(xs, n)`, que passa os `n` primeiros itens para o fim.

<details><summary>Ver resposta</summary>

```velo
fn girar(xs, n) {
  let corte = n % len(xs)
  return xs[corte:] + xs[:corte]
}
print(girar([1, 2, 3, 4, 5], 2), girar([1, 2, 3], 4))
```

```out
[3, 4, 5, 1, 2] [2, 3, 1]
```

</details>

**3.** Simule uma fila de banco: comece com três pessoas, atenda duas, faça chegar mais duas e mostre a fila depois de cada acontecimento.

<details><summary>Ver resposta</summary>

```velo
var fila = ["Ana", "Beto", "Caio"]
print("Atendendo", fila.remove_at(0), "- fila:", fila)
print("Atendendo", fila.remove_at(0), "- fila:", fila)
for nova in ["Duda", "Eva"] {
  fila.append(nova)
  print("Chegou", nova, "- fila:", fila)
}
```

```out
Atendendo Ana - fila: ["Beto", "Caio"]
Atendendo Beto - fila: ["Caio"]
Chegou Duda - fila: ["Caio", "Duda"]
Chegou Eva - fila: ["Caio", "Duda", "Eva"]
```

</details>

**4.** Escreva `transposta(tabela)`, que troca linhas por colunas.

<details><summary>Ver resposta</summary>

```velo
fn transposta(tabela) {
  var nova = []
  for coluna in 0..len(tabela[0]) {
    var linha = []
    for l in tabela { linha.append(l[coluna]) }
    nova.append(linha)
  }
  return nova
}
for linha in transposta([[1, 2, 3], [4, 5, 6]]) { print(linha) }
```

```out
[1, 4]
[2, 5]
[3, 6]
```

</details>

## Resumo

- Listas guardam valores em ordem e podem mudar.
- `b = a` não copia uma lista: os dois nomes apontam para a mesma. Use `copy` ou `deepcopy`.
- `sorted` devolve uma nova. `sort` e `sort_by` mudam a própria lista.
- Uma tabela é uma lista de listas.
