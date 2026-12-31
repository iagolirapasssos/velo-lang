# Mapas: achar pelo nome

Em uma lista, você acha as coisas pela posição. Mas ninguém procura um telefone pela posição na agenda: procura pelo nome. Um **mapa** liga cada **chave** a um **valor**.

## Criar e consultar

```velo
let idades = {"Ana": 30, "Beto": 25, "Caio": 41}
print(idades["Beto"])
print(len(idades))
print("Duda" in idades)
print(idades["Duda"])
```

```out
25
3
false
nil
```

A chave que não existe dá `nil`, e não erro. Combine com `??` para ter um valor de reserva:

```velo
let estoque = {maca: 12, pera: 0}
print(estoque["uva"] ?? "não vendemos")
print(estoque["pera"] ?? "não vendemos")
```

```out
não vendemos
0
```

Na segunda linha saiu `0`. O `??` só troca `nil`, e zero é uma resposta de verdade.

## Mapas como fichas

Quando as chaves são nomes simples, dispense as aspas e use o ponto. Assim um mapa vira uma ficha com campos:

```velo
var aluno = {nome: "Ana", idade: 15, notas: [8, 9.5]}
print(aluno.nome, aluno.notas[1])
aluno.idade += 1
aluno.cidade = "Natal"        # cria um campo novo
print(aluno)
```

```out
Ana 9.5
{nome: "Ana", idade: 16, notas: [8, 9.5], cidade: "Natal"}
```

Fichas podem ter fichas dentro. Para descer com segurança em algo que talvez não exista, use `?.`:

```velo
let pessoa = {nome: "Ana", endereco: {rua: "das Flores", numero: 10}}
print(pessoa.endereco.rua)
print(pessoa?.trabalho?.telefone ?? "sem telefone do trabalho")
```

```out
das Flores
sem telefone do trabalho
```

Sem o `?.`, ler `telefone` de algo que é `nil` pararia o programa.

## Percorrer

```velo
let precos = {cafe: 8.5, bolo: 12, suco: 9}
for item, preco in precos {
  print("{item:<6} R$ {preco:>6.2f}")
}
print(keys(precos), values(precos))
print("Tudo:", sum(values(precos)))
```

```out
cafe   R$   8.50
bolo   R$  12.00
suco   R$   9.00
["cafe", "bolo", "suco"] [8.5, 12, 9]
Tudo: 29.5
```

## Tirar

```velo
use maps
var agenda = {ana: "9999-1111", beto: "9999-2222"}
print(maps.remove(agenda, "ana"), maps.remove(agenda, "zeca"))
print(agenda)
```

```out
true false
{beto: "9999-2222"}
```

## Contar com mapas

Esta receita vale decorar. Quantas vezes cada letra aparece?

```velo
var contagem = {}
for letra in "arara azul" {
  if letra == " " { continue }
  contagem[letra] = (contagem[letra] ?? 0) + 1
}
print(contagem)
```

```out
{a: 4, r: 2, z: 1, u: 1, l: 1}
```

Leia a linha principal: "o novo total é o que havia, ou zero se não havia nada, mais um". Em um laço só contamos todas as letras. Com listas, seria preciso procurar cada uma toda vez.

Por ser tão comum, existe pronta:

```velo
use collections { Counter }
let c = Counter("quem canta seus males espanta e quem canta reza duas vezes".words())
print(c.most_common(3))
```

```out
[["quem", 2], ["canta", 2], ["seus", 1]]
```

## Agrupar

Outra receita clássica: separar em gavetas. Compare com a de contar e veja como são parecidas. Os colchetes em `for [nome, turma]` abrem cada par da lista em dois nomes. (Sem eles, os dois nomes seriam a posição e o item, como no capítulo 10.)

```velo
let alunos = [["Ana", "8A"], ["Beto", "8B"], ["Caio", "8A"], ["Duda", "8B"], ["Eva", "8A"]]
var turmas = {}
for [nome, turma] in alunos {
  turmas[turma] ??= []            # cria a gaveta se ainda não existe
  turmas[turma].append(nome)
}
for turma, nomes in turmas { print(turma, nomes.join(", ")) }
```

```out
8A Ana, Caio, Eva
8B Beto, Duda
```

## Lembrar resultados

Um mapa também serve de memória. Se uma conta é demorada e se repete, guarde a resposta:

```velo
var memoria = {}
var contas = 0
fn lento(n) {
  if n in memoria { return memoria[n] }
  contas += 1                     # imagine aqui uma conta de dez segundos
  let resposta = n ** 3 + 1
  memoria[n] = resposta
  return resposta
}
for n in [5, 8, 5, 5, 8] { print(lento(n), end: " ") }
print("\n{contas} contas feitas para 5 perguntas")
```

```out
126 513 126 126 513
2 contas feitas para 5 perguntas
```

Essa técnica se chama **memoização**. No capítulo 36 ela transforma programas impossíveis em instantâneos.

## Por que são tão rápidos

Achar uma chave em um mapa com um milhão de itens leva quase o mesmo tempo que em um com dez. Como?

A chave passa por uma função que a transforma em um número, chamada **função de hash**. Esse número diz em que gaveta guardar. Na hora de procurar, a mesma conta aponta direto para a gaveta certa, sem olhar as outras. É como uma biblioteca em que o próprio título diz a prateleira.

## Combinar mapas

```velo
let padrao = {tema: "claro", fonte: 14, som: true}
let escolhas = {tema: "escuro", fonte: 18}
print({...padrao, ...escolhas})
```

```out
{tema: "escuro", fonte: 18, som: true}
```

Os três pontos espalham o conteúdo. Quando a chave se repete, vale o último. É assim que a maioria dos programas junta as configurações de fábrica com as suas.

## Exercícios

**1.** Faça um tradutor: um mapa com palavras em português e inglês, que traduz uma frase palavra por palavra e deixa como está o que não conhece.

<details><summary>Ver resposta</summary>

```velo
let dicionario = {eu: "I", gosto: "like", de: "of", gatos: "cats", azuis: "blue"}
fn traduzir(frase) = frase.lower().words().map(p => dicionario[p] ?? p).join(" ")
print(traduzir("Eu gosto de gatos azuis e doces"))
```

```out
I like of cats blue e doces
```

O resultado mostra por que traduzir é difícil: não basta trocar palavras.

</details>

**2.** Dadas as vendas `[["ana", 100], ["beto", 50], ["ana", 70]]`, mostre o total de cada pessoa, do maior para o menor.

<details><summary>Ver resposta</summary>

```velo
let vendas = [["ana", 100], ["beto", 50], ["ana", 70], ["caio", 90]]
var totais = {}
for [quem, valor] in vendas { totais[quem] = (totais[quem] ?? 0) + valor }
for quem, total in sorted(items(totais), key: par => -par[1]) { print(quem, total) }
```

```out
ana 170
caio 90
beto 50
```

</details>

**3.** Dois textos são anagramas quando têm as mesmas letras em outra ordem, como "amor" e "roma". Agrupe os anagramas de uma lista.

<details><summary>Ver resposta</summary>

```velo
let palavras = ["amor", "lata", "roma", "alta", "ramo", "sol"]
let grupos = palavras.group_by(p => sorted(p.chars()).join(""))
for grupo in values(grupos) { print(grupo) }
```

```out
["amor", "roma", "ramo"]
["lata", "alta"]
["sol"]
```

Anagramas ficam iguais quando as letras são postas em ordem, então isso serve de chave.

</details>

**4.** Inverta um mapa: valores viram chaves. O que acontece quando dois valores são iguais?

<details><summary>Ver resposta</summary>

```velo
fn inverter(m) {
  var novo = {}
  for chave, valor in m {
    novo[valor] ??= []
    novo[valor].append(chave)
  }
  return novo
}
print(inverter({ana: "azul", beto: "verde", caio: "azul"}))
```

```out
{azul: ["ana", "caio"], verde: ["beto"]}
```

Guardando listas, ninguém se perde.

</details>

## Resumo

- Um mapa liga chaves a valores, e achar pela chave é quase instantâneo.
- Chave que não existe dá `nil`. Use `??` para um valor de reserva e `?.` para descer com segurança.
- Contar, agrupar e lembrar são as três grandes receitas com mapas.
