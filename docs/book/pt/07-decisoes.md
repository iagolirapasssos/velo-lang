# Decidir: verdadeiro, falso e if

Um semáforo decide quem passa. Um caixa eletrônico decide se entrega o dinheiro. Decidir é comparar algo e escolher um caminho.

## Perguntas de sim ou não

Uma comparação é uma pergunta, e a resposta é um valor do tipo `bool`: `true` (verdadeiro) ou `false` (falso).

```velo
let idade = 15
print(idade > 18)     # maior que
print(idade < 18)     # menor que
print(idade >= 15)    # maior ou igual
print(idade <= 10)    # menor ou igual
print(idade == 15)    # igual
print(idade != 15)    # diferente
```

```out
false
true
true
false
true
false
```

Atenção à diferença: `=` **guarda** um valor e `==` **pergunta** se dois valores são iguais.

Textos também se comparam. A ordem é a dos números das letras, por isso todas as maiúsculas vêm antes das minúsculas:

```velo
print("abacate" < "banana")
print("Zebra" < "abelha")
print("Ana" == "ana")
```

```out
true
true
false
```

Para comparar sem ligar para maiúsculas, deixe os dois lados iguais antes: `a.lower() == b.lower()`.

## if: se

```velo
let temperatura = 34
if temperatura > 30 {
  print("Está quente!")
  print("Beba água.")
}
print("Fim da previsão")
```

```out
Está quente!
Beba água.
Fim da previsão
```

Leia: "se a temperatura for maior que 30, faça isto". As chaves `{ }` marcam o **bloco**, as linhas que só rodam quando a resposta é verdadeira. A última linha está fora do bloco e roda sempre.

Os espaços no começo das linhas do bloco se chamam **indentação**. O compilador não exige, mas todo mundo usa: eles mostram com o olho o que está dentro do quê.

## else: senão

```velo in="7"
let numero = int(input("Digite um número: "))
if numero % 2 == 0 {
  print("{numero} é par")
} else {
  print("{numero} é ímpar")
}
```

```out
Digite um número: 7
7 é ímpar
```

Um dos dois blocos roda, nunca os dois.

## else if: vários caminhos

```velo in="6.5"
let nota = float(input("Nota: "))
if nota >= 9 {
  print("Excelente")
} else if nota >= 7 {
  print("Aprovado")
} else if nota >= 5 {
  print("Recuperação")
} else {
  print("Reprovado")
}
```

```out
Nota: 6.5
Recuperação
```

O programa testa de cima para baixo e para no **primeiro** que for verdadeiro. A ordem importa. Se `nota >= 5` viesse antes, quem tirou 10 ficaria de recuperação.

## Juntar perguntas

| Operador | É verdadeiro quando |
|---|---|
| `a and b` | os dois são verdadeiros |
| `a or b` | pelo menos um é verdadeiro |
| `not a` | `a` é falso |

```velo
let idade = 16
let tem_autorizacao = true
let e_socio = false

print(idade >= 18 or tem_autorizacao)
print(e_socio and idade >= 12)
print(not e_socio)
```

```out
true
false
true
```

Um engano comum é escrever a frase como se fala. Em português dizemos "se x for 1 ou 2". Em código, cada lado precisa ser uma pergunta completa:

```velo
let x = 5
print(x == 1 or 2)          # errado: dá 2, que conta como verdadeiro
print(x == 1 or x == 2)     # certo
print(x in [1, 2])          # também certo, e mais curto
```

```out
2
false
false
```

### Parar antes

`and` e `or` são preguiçosos. Se o primeiro lado já decide a resposta, o segundo nem é calculado. Isso protege contas perigosas:

```velo
let pessoas = 0
let gasto = 100
if pessoas > 0 and gasto / pessoas > 50 {
  print("Ficou caro")
} else {
  print("Tudo certo")
}
```

```out
Tudo certo
```

## O que conta como falso

Em um `if`, alguns valores que não são `bool` também servem. Contam como falso: `false`, `nil`, `0`, `""` e coleções vazias. O resto conta como verdadeiro.

```velo in=""
let nome = input("Seu nome: ")
if nome {
  print("Oi, {nome}!")
} else {
  print("Você não digitou nada.")
}
```

```out
Seu nome:
Você não digitou nada.
```

## if que devolve um valor

Muitas vezes o `if` só escolhe entre dois valores. Nesse caso ele pode ficar do lado direito do `=`:

```velo
let saldo = -20
let situacao = if saldo >= 0 { "positivo" } else { "negativo" }
print("Saldo {situacao}")
```

```out
Saldo negativo
```

Há ainda uma forma curtinha, chamada **ternário**: `pergunta ? se_sim : se_não`.

```velo
let itens = 3
print("{itens} {itens == 1 ? "item" : "itens"}")
```

```out
3 itens
```

Use a forma curta para coisas curtas. Quando ela não cabe em um olhar, volte ao `if` completo.

## Decisões dentro de decisões

Um `if` pode morar dentro de outro. Mas muitos níveis viram um labirinto:

```velo
let logado = true
let tem_saldo = true
let bloqueado = false

if logado {
  if not bloqueado {
    if tem_saldo {
      print("Compra feita")
    } else { print("Sem saldo") }
  } else { print("Conta bloqueada") }
} else { print("Entre na sua conta") }
```

```out
Compra feita
```

O mesmo programa, tratando primeiro o que impede:

```velo
let logado = true
let tem_saldo = true
let bloqueado = false

if not logado { print("Entre na sua conta") }
else if bloqueado { print("Conta bloqueada") }
else if not tem_saldo { print("Sem saldo") }
else { print("Compra feita") }
```

```out
Compra feita
```

Mesmo resultado, muito mais fácil de ler.

## Exemplo completo: ano bissexto

Um ano é bissexto quando é divisível por 4. Mas os que são divisíveis por 100 não são. A não ser que sejam divisíveis por 400. Regras cheias de exceções são o pão de cada dia de quem programa:

```velo
for ano in [2023, 2024, 1900, 2000] {
  let bissexto = (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0
  print(ano, bissexto ? "é bissexto" : "não é bissexto")
}
```

```out
2023 não é bissexto
2024 é bissexto
1900 não é bissexto
2000 é bissexto
```

O `for` repete o bloco para cada ano da lista. Ele chega de verdade daqui a três capítulos.

## Exercícios

**1.** Pergunte dois números e mostre qual é o maior, ou avise que são iguais.

<details><summary>Ver resposta</summary>

```velo in="8|8"
let a = float(input("Primeiro: "))
let b = float(input("Segundo: "))
if a > b { print("O primeiro é maior") }
else if b > a { print("O segundo é maior") }
else { print("São iguais") }
```

```out
Primeiro: 8
Segundo: 8
São iguais
```

</details>

**2.** Conserte a bateria do capítulo 3: ao ganhar 40, ela não pode passar de 100.

<details><summary>Ver resposta</summary>

```velo
var bateria = 65
bateria += 40
if bateria > 100 { bateria = 100 }
print(bateria)
```

```out
100
```

`bateria = min(bateria + 40, 100)` faz o mesmo em uma linha.

</details>

**3.** Pergunte três lados e diga se formam um triângulo. Em um triângulo, cada lado é menor que a soma dos outros dois. Se formar, diga se é equilátero (três lados iguais), isósceles (dois) ou escaleno (nenhum).

<details><summary>Ver resposta</summary>

```velo in="5|5|8"
let a = float(input("Lado 1: "))
let b = float(input("Lado 2: "))
let c = float(input("Lado 3: "))

if a >= b + c or b >= a + c or c >= a + b {
  print("Não forma um triângulo")
} else if a == b and b == c {
  print("Equilátero")
} else if a == b or b == c or a == c {
  print("Isósceles")
} else {
  print("Escaleno")
}
```

```out
Lado 1: 5
Lado 2: 5
Lado 3: 8
Isósceles
```

</details>

**4.** Uma loja dá 10% de desconto para compras acima de 200 reais e 15% acima de 500. Calcule o valor final.

<details><summary>Ver resposta</summary>

```velo in="350"
let compra = float(input("Valor da compra: "))
let desconto = if compra > 500 { 0.15 } else if compra > 200 { 0.10 } else { 0 }
print("Desconto: {desconto:.0%}")
print("Total: R$ {compra * (1 - desconto):.2f}")
```

```out
Valor da compra: 350
Desconto: 10%
Total: R$ 315.00
```

</details>

## Resumo

- Comparações dão `true` ou `false`.
- `if`, `else if` e `else` escolhem um caminho, e só um.
- `and`, `or` e `not` juntam perguntas completas.
- Trate primeiro os casos que impedem, e o caminho principal fica limpo.
