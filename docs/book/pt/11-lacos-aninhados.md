# Laços dentro de laços

Um relógio tem um ponteiro dentro do outro: para cada hora, os minutos dão a volta inteira. Laços podem fazer o mesmo.

## Linhas e colunas

```velo
for linha in 1..=3 {
  for coluna in 1..=4 {
    print("({linha},{coluna})", end: " ")
  }
  print()
}
```

```out
(1,1) (1,2) (1,3) (1,4)
(2,1) (2,2) (2,3) (2,4)
(3,1) (3,2) (3,3) (3,4)
```

Para **cada** volta do laço de fora, o de dentro roda **inteiro**. Aqui são 3 × 4 = 12 voltas. O `print()` vazio, fora do laço de dentro, pula de linha.

## A tabuada inteira

```velo
for i in 1..=9 {
  for j in 1..=9 { print("{i * j:>3}", end: " ") }
  print()
}
```

```out
  1   2   3   4   5   6   7   8   9
  2   4   6   8  10  12  14  16  18
  3   6   9  12  15  18  21  24  27
  4   8  12  16  20  24  28  32  36
  5  10  15  20  25  30  35  40  45
  6  12  18  24  30  36  42  48  54
  7  14  21  28  35  42  49  56  63
  8  16  24  32  40  48  56  64  72
  9  18  27  36  45  54  63  72  81
```

Duas linhas de código fizeram 81 contas. Cuidado, porém: laços aninhados crescem rápido. Mil por mil já é um milhão de voltas.

## Desenhar com texto

Desenhos são um ótimo treino, porque o olho vê o erro na hora. A pergunta é sempre a mesma: **na linha número tal, quantos espaços e quantos símbolos?**

```velo
let altura = 5
for i in 1..=altura {
  print("*" * i)
}
```

```out
*
**
***
****
*****
```

Um triângulo centralizado. Na linha `i` são `altura - i` espaços e `2 * i - 1` estrelas:

```velo
let altura = 5
for i in 1..=altura {
  print(" " * (altura - i) + "*" * (2 * i - 1))
}
print(" " * (altura - 1) + "|")
```

```out
    *
   ***
  *****
 *******
*********
    |
```

Uma moldura, em que cada posição decide o que é:

```velo
let largura = 12
let altura = 5
for y in 0..altura {
  var linha = ""
  for x in 0..largura {
    let borda = x == 0 or y == 0 or x == largura - 1 or y == altura - 1
    linha += borda ? "#" : "."
  }
  print(linha)
}
```

```out
############
#..........#
#..........#
#..........#
############
```

O último jeito é o mais poderoso. Em vez de pensar em quantos símbolos vêm, perguntamos a cada ponto (x, y): "você faz parte do desenho?". É assim que as placas de vídeo pintam telas. Veja um círculo, usando a distância até o centro:

```velo
let raio = 7
for y in -raio..=raio {
  var linha = ""
  for x in -raio..=raio {
    let distancia = sqrt(x ** 2 + y ** 2)
    linha += distancia <= raio + 0.3 ? "##" : "  "
  }
  print(linha)
}
```

```out
          ##########
      ##################
    ######################
  ##########################
  ##########################
##############################
##############################
##############################
##############################
##############################
  ##########################
  ##########################
    ######################
      ##################
          ##########
```

## Encontrar combinações

Quais números inteiros positivos até 20 formam os lados de um triângulo retângulo, com a² + b² = c²?

```velo
for a in 1..=20 {
  for b in a..=20 {
    for c in b..=20 {
      if a ** 2 + b ** 2 == c ** 2 { print(a, b, c) }
    }
  }
}
```

```out
3 4 5
5 12 13
6 8 10
8 15 17
9 12 15
12 16 20
```

O segundo laço começa em `a`, e o terceiro, em `b`. Assim não repetimos a mesma trinca em outra ordem, e o programa faz menos voltas. Pensar em **onde começar** um laço de dentro é uma economia que se paga sempre.

## Sair de dois laços de uma vez

`break` sai só do laço em que está. Para sair de todos, uma saída limpa é usar uma função com `return`, que você aprende daqui a pouco. Por enquanto, uma variável de aviso resolve:

```velo
var achou = false
for a in 1..100 {
  for b in 1..100 {
    if a * b == 1147 {
      print("{a} x {b}")
      achou = true
      break
    }
  }
  if achou { break }
}
```

```out
31 x 37
```

## O conjunto de Mandelbrot

Este é um dos desenhos mais bonitos da matemática. Cada ponto da tela repete uma conta, e o que importa é se o resultado explode ou fica quieto. Não é preciso entender a conta para apreciar: três laços e poucas linhas fazem surgir uma forma de complexidade infinita.

```velo
for linha in 0..21 {
  var texto = ""
  for coluna in 0..61 {
    let cx = coluna / 61 * 3.2 - 2.2
    let cy = linha / 20 * 2.4 - 1.2
    var x = 0.0
    var y = 0.0
    var voltas = 0
    while x * x + y * y < 4 and voltas < 60 {
      [x, y] = [x * x - y * y + cx, 2 * x * y + cy]
      voltas += 1
    }
    texto += voltas == 60 ? "#" : voltas > 8 ? "+" : voltas > 4 ? "." : " "
  }
  print(texto)
}
```

```out

                                    ......
                                   ....+++..
                                .....+++#++....
                             .......++####++......
                       .......++#+###########+++++..
                  ...........++#################++..
               ...++..++....++###################++..
            ......++#+###+++######################+..
          .....++++###############################...
    ###########################################++....
          .....++++###############################...
            ......++#+###+++######################+..
               ...++..++....++###################++..
                  ...........++#################++..
                       .......++#+###########+++++..
                             .......++####++......
                                .....+++#++....
                                   ....+++..
                                    ......
```

Diminua o `3.2` e o `2.4` para dar zoom, e mude o `2.2` e o `1.2` para escolher onde olhar. Há sempre mais detalhe.

## Exercícios

**1.** Desenhe um tabuleiro de xadrez 8 por 8, alternando `██` e dois espaços.

<details><summary>Ver resposta</summary>

```velo
for y in 0..8 {
  var linha = ""
  for x in 0..8 { linha += (x + y) % 2 == 0 ? "██" : "  " }
  print(linha)
}
```

```out
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
```

A soma da linha com a coluna é par em uma cor e ímpar na outra.

</details>

**2.** Mostre um losango com altura 9.

<details><summary>Ver resposta</summary>

```velo
let meio = 4
for y in -meio..=meio {
  let espacos = abs(y)
  print(" " * espacos + "*" * (2 * (meio - espacos) + 1))
}
```

```out
    *
   ***
  *****
 *******
*********
 *******
  *****
   ***
    *
```

</details>

**3.** Mostre todos os números primos até 60.

<details><summary>Ver resposta</summary>

```velo
for n in 2..=60 {
  var primo = true
  var d = 2
  while d * d <= n {
    if n % d == 0 { primo = false; break }
    d += 1
  }
  if primo { print(n, end: " ") }
}
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59
```

Basta testar divisores até a raiz do número. Se `n = a × b`, um dos dois é menor ou igual à raiz.

</details>

**4.** De quantas formas dá para pagar 1 real com moedas de 10, 25 e 50 centavos?

<details><summary>Ver resposta</summary>

```velo
var formas = 0
for m50 in 0..=2 {
  for m25 in 0..=4 {
    let falta = 100 - m50 * 50 - m25 * 25
    if falta >= 0 and falta % 10 == 0 {
      print("{m50} de 50, {m25} de 25, {falta // 10} de 10")
      formas += 1
    }
  }
}
print(formas, "formas")
```

```out
0 de 50, 0 de 25, 10 de 10
0 de 50, 2 de 25, 5 de 10
0 de 50, 4 de 25, 0 de 10
1 de 50, 0 de 25, 5 de 10
1 de 50, 2 de 25, 0 de 10
2 de 50, 0 de 25, 0 de 10
6 formas
```

Não precisamos de um laço para as moedas de 10: elas completam o que falta.

</details>

## Resumo

- O laço de dentro roda inteiro para cada volta do de fora.
- Para desenhar, pergunte a cada ponto se ele faz parte do desenho.
- Escolha bem onde o laço de dentro começa e você evita trabalho repetido.
