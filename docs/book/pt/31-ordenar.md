# Ordenar

Pôr em ordem é útil por si só e facilita todo o resto: buscar, juntar, achar repetidos, agrupar. É também o melhor laboratório para ver como ideias diferentes resolvem o mesmo problema a custos muito diferentes.

Na vida real você usará `sorted`. Mas quem entende o que há por dentro escolhe melhor.

## Seleção: ache o menor, repita

```velo
fn selecao(lista) {
  let xs = lista.copy()
  for i in 0..len(xs) {
    var menor = i
    for j in i + 1..len(xs) { if xs[j] < xs[menor] { menor = j } }
    [xs[i], xs[menor]] = [xs[menor], xs[i]]
    print(xs)
  }
  return xs
}
selecao([5, 2, 8, 1, 9])
```

```out
[1, 2, 8, 5, 9]
[1, 2, 8, 5, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

É como arrumar livros pegando sempre o mais baixo que sobrou. Dois laços aninhados: O(n²).

## Inserção: como cartas na mão

Pegue uma carta por vez e encaixe no lugar certo entre as que já estão na mão:

```velo
fn insercao(lista) {
  let xs = lista.copy()
  for i in 1..len(xs) {
    let carta = xs[i]
    var j = i
    while j > 0 and xs[j - 1] > carta {
      xs[j] = xs[j - 1]
      j -= 1
    }
    xs[j] = carta
    print(xs)
  }
  return xs
}
insercao([5, 2, 8, 1, 9])
```

```out
[2, 5, 8, 1, 9]
[2, 5, 8, 1, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

Também é O(n²) no pior caso. Mas, se a lista já estiver quase em ordem, cada carta anda pouco, e o custo cai para perto de O(n). Por isso ela é usada, até hoje, dentro dos algoritmos mais rápidos, para arrumar pedaços pequenos.

## Intercalação: dividir para conquistar

Agora uma ideia diferente. Juntar duas pilhas **que já estão em ordem** é fácil: compare as duas cartas de cima, pegue a menor, repita. Custa O(n).

```velo
fn intercalar(a, b) {
  var saida = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { saida.append(a[i]); i += 1 }
    else { saida.append(b[j]); j += 1 }
  }
  return saida + a[i:] + b[j:]
}
print(intercalar([1, 4, 9], [2, 3, 10, 12]))
```

```out
[1, 2, 3, 4, 9, 10, 12]
```

E como conseguir duas metades em ordem? Ordenando cada uma do mesmo jeito. Uma metade de um item só já está em ordem, e aí a divisão para:

```velo
fn intercalar(a, b) {
  var saida = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { saida.append(a[i]); i += 1 }
    else { saida.append(b[j]); j += 1 }
  }
  return saida + a[i:] + b[j:]
}

fn ordenar(xs, nivel = 0) {
  if len(xs) <= 1 { return xs }
  let meio = len(xs) // 2
  let pronto = intercalar(ordenar(xs[:meio], nivel + 1), ordenar(xs[meio:], nivel + 1))
  print("  " * nivel + "{xs} -> {pronto}")
  return pronto
}
ordenar([5, 2, 8, 1, 9, 3])
```

```out
    [2, 8] -> [2, 8]
  [5, 2, 8] -> [2, 5, 8]
    [9, 3] -> [3, 9]
  [1, 9, 3] -> [1, 3, 9]
[5, 2, 8, 1, 9, 3] -> [1, 2, 3, 5, 8, 9]
```

A função chamou a si mesma. Isso se chama **recursão** e é o assunto do próximo capítulo. O custo: a lista é dividida ao meio log n vezes, e em cada nível juntamos n itens. Total: O(n log n).

## Partição: o quicksort

Escolha um item qualquer, o **pivô**. Ponha os menores de um lado e os maiores do outro. O pivô já está no lugar certo. Repita em cada lado:

```velo
use random
random.seed(3)

fn rapido(xs) {
  if len(xs) <= 1 { return xs }
  let pivo = random.choice(xs)
  let menores = [x for x in xs if x < pivo]
  let iguais = [x for x in xs if x == pivo]
  let maiores = [x for x in xs if x > pivo]
  return rapido(menores) + iguais + rapido(maiores)
}
print(rapido([5, 2, 8, 1, 9, 3, 5]))
```

```out
[1, 2, 3, 5, 5, 8, 9]
```

Em média é O(n log n). Se o pivô for sempre o pior possível, cai para O(n²). Sortear o pivô torna esse azar praticamente impossível.

## A corrida

```velo
use random
random.seed(1)

fn contar_selecao(lista) {
  let xs = lista.copy()
  var c = 0
  for i in 0..len(xs) {
    var menor = i
    for j in i + 1..len(xs) { c += 1; if xs[j] < xs[menor] { menor = j } }
    [xs[i], xs[menor]] = [xs[menor], xs[i]]
  }
  return c
}
fn contar_intercalacao(xs) {
  if len(xs) <= 1 { return [xs, 0] }
  let [a, ca] = contar_intercalacao(xs[:len(xs) // 2])
  let [b, cb] = contar_intercalacao(xs[len(xs) // 2:])
  var saida = []
  var i = 0
  var j = 0
  var c = ca + cb
  while i < len(a) and j < len(b) {
    c += 1
    if a[i] <= b[j] { saida.append(a[i]); i += 1 } else { saida.append(b[j]); j += 1 }
  }
  return [saida + a[i:] + b[j:], c]
}

for n in [10, 100, 1000, 3000] {
  let xs = [random.int(0, 9999) for _ in 0..n]
  print("{n:>5} itens: seleção {contar_selecao(xs):>8} comparações, intercalação {contar_intercalacao(xs)[1]:>6}")
}
```

```out
   10 itens: seleção       45 comparações, intercalação     22
  100 itens: seleção     4950 comparações, intercalação    540
 1000 itens: seleção   499500 comparações, intercalação   8701
 3000 itens: seleção  4498500 comparações, intercalação  30882
```

Com dez itens, tanto faz. Com três mil, a diferença passa de cem vezes. É a tabela do capítulo 29 ganhando vida.

## Dá para fazer melhor que n log n?

Comparando itens, não. Está provado: cada comparação tem duas respostas, e são necessárias pelo menos n log n delas para distinguir todas as ordens possíveis.

Mas, se você **souber algo** sobre os valores, dá para não comparar. Notas inteiras de 0 a 10? Conte quantas há de cada uma:

```velo
fn por_contagem(xs, maximo) {
  var quantos = [0] * (maximo + 1)
  for x in xs { quantos[x] += 1 }
  var saida = []
  for valor, vezes in quantos { saida += [valor] * vezes }
  return saida
}
print(por_contagem([7, 3, 10, 7, 0, 3, 7], 10))
```

```out
[0, 3, 3, 7, 7, 7, 10]
```

O(n), sem nenhuma comparação entre itens. Conhecer os seus dados vale mais que qualquer truque.

## Ordenar na prática

```velo
let alunos = [
  {nome: "Bia", turma: "B", nota: 8}, {nome: "Ana", turma: "A", nota: 9},
  {nome: "Caio", turma: "B", nota: 9}, {nome: "Duda", turma: "A", nota: 7},
]
# por nota, da maior para a menor
print(sorted(alunos, key: a => -a.nota).map(a => a.nome))

# por turma e, dentro da turma, por nota
let ordem = sorted(alunos, key: a => [a.turma, -a.nota])
for a in ordem { print(a.turma, a.nota, a.nome) }
```

```out
["Ana", "Caio", "Bia", "Duda"]
A 9 Ana
A 7 Duda
B 9 Caio
B 8 Bia
```

Uma lista como chave compara o primeiro item e, se empatar, o segundo.

### Estabilidade

Quando dois itens empatam, uma ordenação **estável** mantém a ordem em que eles estavam. `sorted` é estável. Isso permite ordenar por nome e depois por nota, e quem empata na nota continua em ordem alfabética.

### Texto com acento e números

```velo
use sort
use text
let nomes = ["Zeca", "Álvaro", "bruno", "Ana"]
print(sorted(nomes))
print(sorted(nomes, key: n => text.remove_accents(n).lower()))
print(sorted(["foto10", "foto2", "foto1"]), sort.natural(["foto10", "foto2", "foto1"]))
```

```out
["Ana", "Zeca", "bruno", "Álvaro"]
["Álvaro", "Ana", "bruno", "Zeca"]
["foto1", "foto10", "foto2"] ["foto1", "foto2", "foto10"]
```

A ordem dos números das letras não é a ordem de um dicionário. Diga ao programa o que você considera ordem.

## Exercícios

**1.** Use uma lista ordenada para achar a menor diferença entre dois números quaisquer de uma lista.

<details><summary>Ver resposta</summary>

```velo
use iter
fn menor_diferenca(xs) = min(list(iter.pairwise(sorted(xs))).map(([a, b]) => b - a))
print(menor_diferenca([30, 5, 18, 26, 90]))
```

```out
4
```

Depois de ordenar, os mais próximos são vizinhos. O que custaria O(n²) passa a custar O(n log n).

</details>

**2.** Escreva uma função que diz se a lista está em ordem.

<details><summary>Ver resposta</summary>

```velo
fn em_ordem(xs) {
  for i in 1..len(xs) { if xs[i - 1] > xs[i] { return false } }
  return true
}
print(em_ordem([1, 2, 2, 5]), em_ordem([3, 1]), em_ordem([]))
```

```out
true false true
```

</details>

**3.** Dadas reuniões com início e fim, qual é o maior número delas que cabe em uma só sala, sem sobreposição?

<details><summary>Ver resposta</summary>

```velo
fn encaixar(reunioes) {
  var livre_a_partir_de = 0
  var escolhidas = []
  for [inicio, fim] in sorted(reunioes, key: r => r[1]) {
    if inicio >= livre_a_partir_de { escolhidas.append([inicio, fim]); livre_a_partir_de = fim }
  }
  return escolhidas
}
print(encaixar([[9, 12], [9, 10], [10, 11], [11, 13], [12, 14]]))
```

```out
[[9, 10], [10, 11], [11, 13]]
```

Escolher sempre a que **termina** primeiro deixa o máximo de tempo livre. Ordenar pelo critério certo resolveu o problema inteiro.

</details>

## Resumo

- Seleção e inserção são simples e O(n²). Intercalação e quicksort são O(n log n).
- Conhecer os dados pode evitar as comparações.
- Na prática, use `sorted` com uma boa `key`.
