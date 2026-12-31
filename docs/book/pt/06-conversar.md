# Conversar com a pessoa

Até agora os valores estavam escritos no código. Programas de verdade recebem informação de fora: do teclado, de um arquivo, da internet. Vamos começar pelo teclado.

## Perguntar

A função `input` mostra uma pergunta, espera a pessoa digitar e apertar Enter, e devolve o que foi digitado:

```velo in="Ana"
let nome = input("Como você se chama? ")
print("Prazer, {nome}!")
```

```out
Como você se chama? Ana
Prazer, Ana!
```

Ao rodar no livro, a pergunta aparece na própria janela, com um lugar para responder. Abaixo de cada programa você vê um exemplo de conversa.

## Tudo o que se digita é texto

`input` sempre devolve texto, mesmo quando a pessoa digita um número. Este programa erra a conta de um jeito clássico:

```velo in="5|3"
let a = input("Primeiro número: ")
let b = input("Segundo número: ")
print("Soma:", a + b)
```

```out
Primeiro número: 5
Segundo número: 3
Soma: 53
```

O `+` juntou dois textos. Converta antes de fazer contas:

```velo in="5|3"
let a = int(input("Primeiro número: "))
let b = int(input("Segundo número: "))
print("Soma:", a + b)
```

```out
Primeiro número: 5
Segundo número: 3
Soma: 8
```

`int(input(...))` funciona de dentro para fora: primeiro pergunta, depois converte a resposta.

Use `int` para inteiros e `float` para números que podem ter casas decimais. Quem digita no Brasil costuma usar vírgula, então vale trocá-la antes de converter:

```velo in="1,75"
let resposta = input("Qual é a sua altura, em metros? ")
let altura = float(resposta.replace_all(",", "."))
print("Você tem {altura * 100:.0f} centímetros.")
```

```out
Qual é a sua altura, em metros? 1,75
Você tem 175 centímetros.
```

## E se a pessoa digitar errado?

Pessoas digitam "vinte" onde o programa espera 20. Veja o que acontece:

```velo fail in="vinte"
let idade = int(input("Sua idade: "))
print("Ano que vem:", idade + 1)
```

```out
Sua idade: vinte
Runtime error: int("vinte"): not a number
  --> main.velo:1
```

O programa para. No capítulo sobre erros você aprenderá a pedir de novo com educação. Por enquanto, guarde a lição: **tudo o que vem de fora pode vir errado.**

## Mostrar melhor

`print` aceita dois ajustes. `sep` muda o que vai entre os valores, e `end` muda o que vem no final, que normalmente é pular de linha:

```velo
print(2026, 12, 31, sep: "/")
print("Carregando", end: "")
print("...", end: "")
print(" pronto!")
```

```out
2026/12/31
Carregando... pronto!
```

## Entrada, processamento, saída

Quase todo programa tem três partes: recebe dados, trabalha com eles e mostra um resultado. Separar as três deixa o código fácil de ler. Compare com uma cozinha: primeiro você junta os ingredientes, depois cozinha, só então serve.

```velo in="70|1.75"
# entrada
let peso = float(input("Peso em kg: "))
let altura = float(input("Altura em m: "))

# processamento
let imc = peso / altura ** 2

# saída
print("O índice de massa corporal é {imc:.1f}")
```

```out
Peso em kg: 70
Altura em m: 1.75
O índice de massa corporal é 22.9
```

Se amanhã o peso vier de uma balança ligada ao computador, só a primeira parte muda. Se o resultado for para uma tela bonita, só a última. A conta fica intacta.

## Projeto: orçamento de uma viagem

Vamos juntar o que vimos. O programa pergunta a distância, o consumo do carro e o preço do combustível, e calcula o gasto de uma viagem de ida e volta dividido pelas pessoas:

```velo in="180|12|6.29|4"
print("=== Orçamento de viagem ===")
let distancia = float(input("Distância só de ida (km): "))
let consumo = float(input("Km por litro do carro: "))
let preco = float(input("Preço do litro (R$): "))
let pessoas = int(input("Quantas pessoas? "))

let litros = distancia * 2 / consumo
let gasto = litros * preco

print()
print("Combustível: {litros:.1f} litros")
print("Gasto total: R$ {gasto:.2f}")
print("Por pessoa:  R$ {gasto / pessoas:.2f}")
```

```out
=== Orçamento de viagem ===
Distância só de ida (km): 180
Km por litro do carro: 12
Preço do litro (R$): 6.29
Quantas pessoas? 4

Combustível: 30.0 litros
Gasto total: R$ 188.70
Por pessoa:  R$ 47.17
```

Leia o programa com calma e procure as três partes. Depois pense: o que mais entra em uma viagem? Pedágio, comida. Acrescente uma pergunta e inclua o valor na conta.

## Exercícios

**1.** Pergunte o ano de nascimento e mostre a idade que a pessoa faz em 2027.

<details><summary>Ver resposta</summary>

```velo in="2012"
let ano = int(input("Em que ano você nasceu? "))
print("Em 2027 você faz {2027 - ano} anos.")
```

```out
Em que ano você nasceu? 2012
Em 2027 você faz 15 anos.
```

</details>

**2.** Pergunte uma palavra e mostre quantas letras ela tem, a primeira, a última e ela de trás para a frente.

<details><summary>Ver resposta</summary>

```velo in="girassol"
let palavra = input("Digite uma palavra: ")
print("Letras:", len(palavra))
print("Primeira:", palavra[0], " Última:", palavra[-1])
print("Ao contrário:", palavra[::-1])
```

```out
Digite uma palavra: girassol
Letras: 8
Primeira: g  Última: l
Ao contrário: lossarig
```

</details>

**3.** Faça um gerador de histórias: pergunte um nome, um lugar, um animal e um número, e encaixe tudo em um texto divertido.

<details><summary>Ver uma resposta</summary>

```velo in="Caio|biblioteca|pato|37"
let nome = input("Um nome: ")
let lugar = input("Um lugar: ")
let animal = input("Um animal: ")
let numero = input("Um número: ")

print("""
{nome} entrou em {lugar} sem fazer barulho.
Lá dentro, {numero} {animal}s usavam óculos escuros.
"Feche a porta", disse o maior deles. "Estamos em reunião."
""")
```

```out
Um nome: Caio
Um lugar: biblioteca
Um animal: pato
Um número: 37
Caio entrou em biblioteca sem fazer barulho.
Lá dentro, 37 patos usavam óculos escuros.
"Feche a porta", disse o maior deles. "Estamos em reunião."
```

</details>

## Resumo

- `input` devolve sempre texto. Converta com `int` ou `float`.
- `sep` e `end` ajustam o `print`.
- Separe o programa em entrada, processamento e saída.

Com isso termina a primeira parte. Você já sabe guardar valores, fazer contas, montar textos e conversar. Falta o que torna um programa esperto: **escolher** o que fazer.
