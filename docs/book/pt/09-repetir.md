# Repetir: while e loop

Fazer uma conta uma vez não impressiona. Fazer um milhão, sem errar nem reclamar, sim. Repetir é o que o computador faz de melhor.

## while: enquanto

```velo
var contagem = 5
while contagem > 0 {
  print(contagem)
  contagem -= 1
}
print("Fogo!")
```

```out
5
4
3
2
1
Fogo!
```

Leia: "**enquanto** a contagem for maior que zero, faça isto". O programa testa a pergunta, roda o bloco e volta a testar. Quando a resposta é falsa, segue adiante. Cada volta se chama **iteração**.

Todo laço desse tipo tem três peças:

1. **O começo:** `var contagem = 5`
2. **A pergunta:** `contagem > 0`
3. **O passo que leva ao fim:** `contagem -= 1`

Esqueça a terceira e o programa nunca termina. Isso se chama **laço infinito**. Se acontecer com você no terminal, aperte Ctrl+C. Aqui no livro, aperte **Parar**.

## Acumular

Uma das receitas mais usadas da programação: uma variável que vai juntando resultados. Quanto dá a soma de 1 a 100?

```velo
var soma = 0
var n = 1
while n <= 100 {
  soma += n
  n += 1
}
print(soma)
```

```out
5050
```

Conta-se que o matemático Gauss, ainda criança, achou essa resposta em segundos ao notar que 1+100, 2+99, 3+98 dão sempre 101. São 50 pares, então 50 × 101:

```velo
print(50 * 101)
```

```out
5050
```

O computador vence pela força, e a pessoa vence pela ideia. Os melhores programas usam as duas coisas.

## Quando não se sabe quantas voltas serão

O `while` brilha quando o número de repetições depende do que acontece. Quantos anos leva para dobrar um dinheiro que rende 8% ao ano?

```velo
var dinheiro = 1000.0
var anos = 0
while dinheiro < 2000 {
  dinheiro *= 1.08
  anos += 1
}
print("{anos} anos, com R$ {dinheiro:.2f}")
```

```out
10 anos, com R$ 2158.92
```

## Repetir até a resposta servir

Agora dá para insistir com quem digita errado:

```velo in="200|-5|35"
var idade = int(input("Sua idade: "))
while idade < 0 or idade > 130 {
  print("Essa idade não parece certa.")
  idade = int(input("Sua idade: "))
}
print("Obrigado! {idade} anos.")
```

```out
Sua idade: 200
Essa idade não parece certa.
Sua idade: -5
Essa idade não parece certa.
Sua idade: 35
Obrigado! 35 anos.
```

## loop e break

Às vezes é mais natural decidir a saída no **meio** do caminho. `loop` repete para sempre, e `break` sai:

```velo in="pão|leite|café|"
var quantos = 0
loop {
  let item = input("Item (vazio para terminar): ")
  if item == "" { break }
  quantos += 1
  print("  {quantos}. {item}")
}
print("{quantos} itens na lista")
```

```out
Item (vazio para terminar): pão
  1. pão
Item (vazio para terminar): leite
  2. leite
Item (vazio para terminar): café
  3. café
Item (vazio para terminar):
3 itens na lista
```

## continue: pular para a próxima volta

`continue` abandona a volta atual e começa a seguinte:

```velo
var n = 0
while n < 10 {
  n += 1
  if n % 3 == 0 { continue }   # pula os múltiplos de 3
  print(n, end: " ")
}
print()
```

```out
1 2 4 5 7 8 10
```

Cuidado com a ordem: o `n += 1` precisa vir **antes** do `continue`. Se viesse depois, o programa ficaria preso no 3 para sempre.

## A conjectura de Collatz

Escolha um número. Se for par, divida por 2. Se for ímpar, multiplique por 3 e some 1. Repita. Você sempre chega a 1?

```velo in="27"
var n = int(input("Comece com: "))
var passos = 0
var maior = n
while n != 1 {
  n = if n % 2 == 0 { n // 2 } else { 3 * n + 1 }
  passos += 1
  maior = max(maior, n)
}
print("Chegou a 1 em {passos} passos. O maior foi {maior}.")
```

```out
Comece com: 27
Chegou a 1 em 111 passos. O maior foi 9232.
```

Ninguém no mundo sabe provar que isso sempre termina. Já se testou para números gigantescos e nunca falhou, mas testar não é provar. Seis linhas de código e você está na fronteira da matemática.

## Exercícios

**1.** Mostre a tabuada do 7 usando `while`.

<details><summary>Ver resposta</summary>

```velo
var i = 1
while i <= 10 {
  print("7 x {i} = {7 * i}")
  i += 1
}
```

```out
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

</details>

**2.** Peça números até a pessoa digitar 0 e mostre a média deles.

<details><summary>Ver resposta</summary>

```velo in="7|8|9.5|0"
var soma = 0.0
var quantos = 0
loop {
  let n = float(input("Número (0 termina): "))
  if n == 0 { break }
  soma += n
  quantos += 1
}
if quantos > 0 { print("Média: {soma / quantos:.2f}") }
else { print("Nenhum número") }
```

```out
Número (0 termina): 7
Número (0 termina): 8
Número (0 termina): 9.5
Número (0 termina): 0
Média: 8.17
```

O `if` do final evita dividir por zero quando a pessoa desiste logo.

</details>

**3.** Conte quantos algarismos tem um número, usando `//` por 10.

<details><summary>Ver resposta</summary>

```velo
var n = 9035768
var algarismos = 0
while n > 0 {
  n //= 10
  algarismos += 1
}
print(algarismos)
```

```out
7
```

</details>

**4.** O maior divisor comum de dois números sai de um algoritmo de 2300 anos, o de Euclides: enquanto o segundo não for zero, troque o par (a, b) por (b, resto de a por b). Quando b for zero, a resposta é a. Escreva-o.

<details><summary>Ver resposta</summary>

```velo
var a = 252
var b = 198
while b != 0 {
  print(a, b)
  [a, b] = [b, a % b]
}
print("MDC:", a)
```

```out
252 198
198 54
54 36
36 18
MDC: 18
```

</details>

## Resumo

- `while` repete enquanto a pergunta for verdadeira.
- Garanta que algo dentro do laço leve ao fim.
- `loop` com `break` serve quando a saída fica no meio. `continue` pula para a próxima volta.
- Somar em uma variável a cada volta é acumular.
