# Projeto: o jogo da adivinhação

Chegou a hora de fazer um jogo do começo ao fim. O computador pensa em um número de 1 a 100, e você tenta descobrir com dicas de "maior" e "menor".

Mais importante que o jogo é o **jeito de construir**. Ninguém escreve um programa inteiro de uma vez. A gente faz uma versão minúscula que funciona, testa e acrescenta uma coisa por vez.

## Versão 1: um palpite

```velo live
use random
let segredo = random.int(1, 100)
let palpite = int(input("Seu palpite (1 a 100): "))
if palpite == segredo { print("Acertou!") }
else { print("Errou. Era {segredo}.") }
```

Já é um jogo, ainda que muito injusto. Rode e veja se funciona antes de seguir.

## Versão 2: dicas

```velo live
use random
let segredo = random.int(1, 100)
let palpite = int(input("Seu palpite (1 a 100): "))
if palpite == segredo { print("Acertou!") }
else if palpite < segredo { print("O número é maior.") }
else { print("O número é menor.") }
```

## Versão 3: até acertar

Não sabemos quantas tentativas serão, então `loop` com `break` cai bem. Aproveitamos para contar:

```velo live
use random
let segredo = random.int(1, 100)
var tentativas = 0

print("Pensei em um número de 1 a 100.")
loop {
  let palpite = int(input("Seu palpite: "))
  tentativas += 1
  if palpite == segredo { break }
  print(palpite < segredo ? "Maior!" : "Menor!")
}
print("Acertou em {tentativas} tentativas!")
```

## Versão 4: capricho

Agora os detalhes que separam um exercício de um programa: limite de tentativas, dica de proximidade e uma mensagem final que depende do desempenho.

```velo live
use random
let MAXIMO = 100
let LIMITE = 7
let segredo = random.int(1, MAXIMO)
var tentativas = 0
var acertou = false

print("Pensei em um número de 1 a {MAXIMO}. Você tem {LIMITE} tentativas.")

while tentativas < LIMITE and not acertou {
  let texto = input("Tentativa {tentativas + 1}: ")
  if not texto.is_digit() {
    print("Digite só um número.")
    continue                          # não gasta a tentativa
  }
  let palpite = int(texto)
  tentativas += 1
  let distancia = abs(palpite - segredo)
  if distancia == 0 { acertou = true }
  else {
    let direcao = palpite < segredo ? "maior" : "menor"
    let calor = distancia <= 5 ? "Está pegando fogo!" : distancia <= 15 ? "Está quente." : "Está frio."
    print("É {direcao}. {calor}")
  }
}

if acertou {
  let elogio = match tentativas {
    1 => "Você leu a minha mente?"
    2..=4 => "Que faro!"
    _ => "Muito bem!"
  }
  print("Acertou em {tentativas}. {elogio}")
} else {
  print("Acabaram as tentativas. Era {segredo}.")
}
```

`MAXIMO` e `LIMITE` estão no topo, com nome. Para mudar a dificuldade basta mexer ali. Números soltos no meio do código, sem explicação, têm até apelido entre programadores: números mágicos. Dê nome a eles.

## Existe uma estratégia perfeita?

Existe. Chute sempre o **meio**. Se o número está entre 1 e 100, diga 50. Se for maior, sobram 51 a 100: diga 75. Cada resposta corta as possibilidades pela metade.

Vamos fazer o computador jogar contra si mesmo e ver:

```velo
let segredo = 73
var baixo = 1
var alto = 100
var tentativas = 0
loop {
  let palpite = (baixo + alto) // 2
  tentativas += 1
  print("Entre {baixo} e {alto}: chuto {palpite}")
  if palpite == segredo { break }
  if palpite < segredo { baixo = palpite + 1 }
  else { alto = palpite - 1 }
}
print("Achei em {tentativas}")
```

```out
Entre 1 e 100: chuto 50
Entre 51 e 100: chuto 75
Entre 51 e 74: chuto 62
Entre 63 e 74: chuto 68
Entre 69 e 74: chuto 71
Entre 72 e 74: chuto 73
Achei em 6
```

E no pior caso, quantas são necessárias? Em vez de adivinhar, testamos os cem segredos possíveis:

```velo
var pior = 0
for segredo in 1..=100 {
  var baixo = 1
  var alto = 100
  var tentativas = 0
  loop {
    let palpite = (baixo + alto) // 2
    tentativas += 1
    if palpite == segredo { break }
    if palpite < segredo { baixo = palpite + 1 } else { alto = palpite - 1 }
  }
  pior = max(pior, tentativas)
}
print("No pior caso:", pior)
```

```out
No pior caso: 7
```

Sete, e por isso o limite do nosso jogo é 7: quem joga bem sempre ganha. Essa técnica se chama **busca binária**, e reaparece na Parte 5. Com ela, achar um número entre um **bilhão** leva no máximo 30 tentativas.

## Vá além

Ideias para você continuar sozinho:

1. Pergunte a dificuldade: fácil (1 a 50), médio (1 a 100) ou difícil (1 a 500).
2. Inverta os papéis: a pessoa pensa no número e o computador adivinha.
3. Permita jogar de novo e guarde o recorde.

<details><summary>Ver uma resposta do 2</summary>

```velo in="maior|menor|maior|sim"
print("Pense em um número de 1 a 100.")
var baixo = 1
var alto = 100
loop {
  let palpite = (baixo + alto) // 2
  let resposta = input("É {palpite}? (sim, maior, menor) ")
  match resposta {
    "sim" => { print("Eu sabia!"); break }
    "maior" => { baixo = palpite + 1 }
    "menor" => { alto = palpite - 1 }
    _ => print("Responda sim, maior ou menor.")
  }
  if baixo > alto { print("Ei, você se confundiu nas respostas!"); break }
}
```

```out
Pense em um número de 1 a 100.
É 50? (sim, maior, menor) maior
É 75? (sim, maior, menor) menor
É 62? (sim, maior, menor) maior
É 68? (sim, maior, menor) sim
Eu sabia!
```

</details>

## O que você aprendeu a fazer

- Construir aos poucos, sempre com algo que funciona.
- Dar nome aos números importantes.
- Conferir o que a pessoa digita.
- Usar o computador para **testar uma ideia** em todos os casos, em vez de confiar no palpite.

Você terminou a Parte 2. Com valores, decisões e repetições já é possível, em teoria, escrever qualquer programa. O resto do livro mostra como fazer isso sem se perder.
