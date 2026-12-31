# Recursão

Para entender recursão, primeiro é preciso entender recursão. A piada é velha, e a ideia, linda: resolver um problema usando a solução de uma versão **menor dele mesmo**.

## A primeira recursão

O fatorial de 5 é 5 × 4 × 3 × 2 × 1. Mas repare: 4 × 3 × 2 × 1 é o fatorial de 4. Então o fatorial de 5 é 5 vezes o fatorial de 4.

```velo
fn fatorial(n) {
  if n <= 1 { return 1 }        # caso base
  return n * fatorial(n - 1)    # caso recursivo
}
print(fatorial(5), fatorial(10))
```

```out
120 3628800
```

Toda recursão tem duas partes:

- O **caso base**, tão simples que a resposta é imediata. É onde ela para.
- O **caso recursivo**, que reduz o problema e chama a si mesma.

Sem caso base, a função se chama para sempre, até a memória acabar:

```velo fail
fn sem_fim(n) = sem_fim(n + 1)
print(sem_fim(0))
```

```out
Runtime error: Maximum call stack size exceeded
  --> main.velo:1
```

## O que acontece por dentro

Cada chamada fica esperando a seguinte terminar. As chamadas se empilham e depois se desfazem na ordem inversa:

```velo
fn fatorial(n, nivel = 0) {
  let margem = "  " * nivel
  print("{margem}fatorial({n})")
  let resposta = if n <= 1 { 1 } else { n * fatorial(n - 1, nivel + 1) }
  print("{margem}= {resposta}")
  return resposta
}
fatorial(4)
```

```out
fatorial(4)
  fatorial(3)
    fatorial(2)
      fatorial(1)
      = 1
    = 2
  = 6
= 24
```

Essa pilha de chamadas tem um limite, de alguns milhares de níveis. Para percorrer uma lista de um milhão de itens, use um laço.

## O salto de fé

O segredo para **escrever** uma recursão é não tentar seguir todas as chamadas na cabeça. Em vez disso, dê um salto de fé: **suponha que a função já funciona para casos menores** e pergunte só como usar essa resposta.

Virar um texto ao contrário: suponha que já sei virar tudo menos a primeira letra. Então basta colocar a primeira no fim.

```velo
fn inverter(s) = len(s) <= 1 ? s : inverter(s[1:]) + s[0]
print(inverter("recursão"))
```

```out
oãsrucer
```

Somar os números de uma lista que tem listas dentro, em qualquer profundidade. Um laço comum se enrola aqui, porque não se sabe quantos níveis há. A recursão nem percebe:

```velo
fn soma_profunda(x) {
  if x is list { return x.map(soma_profunda).sum() }
  return x
}
print(soma_profunda([1, [2, 3], [4, [5, [6]]], 7]))
```

```out
28
```

Essa é a pista de quando usar: **dados que contêm dados do mesmo tipo**. Pastas dentro de pastas, comentários com respostas, peças feitas de peças.

## As torres de Hanói

Três pinos e uma pilha de discos. Mova a pilha para outro pino, um disco por vez, sem nunca pôr um maior sobre um menor.

Parece um quebra-cabeça difícil. Com o salto de fé, são três frases. Para mover n discos de A para C:

1. mova os n - 1 de cima de A para B;
2. mova o maior de A para C;
3. mova os n - 1 de B para C.

```velo
fn hanoi(n, de, para, extra) {
  if n == 0 { return 0 }
  let antes = hanoi(n - 1, de, extra, para)
  print("disco {n}: {de} -> {para}")
  return antes + 1 + hanoi(n - 1, extra, para, de)
}
print(hanoi(3, "A", "C", "B"), "movimentos")
```

```out
disco 1: A -> C
disco 2: A -> B
disco 1: C -> B
disco 3: A -> C
disco 1: B -> A
disco 2: B -> C
disco 1: A -> C
7 movimentos
```

São 2ⁿ - 1 movimentos. Conta a lenda que monges movem 64 discos e que o mundo acaba quando terminarem. A um movimento por segundo, faltam mais de 500 bilhões de anos.

## Quando a recursão exagera

A sequência de Fibonacci parece feita para isto: cada número é a soma dos dois anteriores.

```velo
var chamadas = 0
fn fib(n) {
  chamadas += 1
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
for n in [10, 20, 25] {
  chamadas = 0
  print("fib({n}) = {fib(n)} com {chamadas} chamadas")
}
```

```out
fib(10) = 55 com 177 chamadas
fib(20) = 6765 com 21891 chamadas
fib(25) = 75025 com 242785 chamadas
```

Um desastre. `fib(25)` recalcula `fib(5)` milhares de vezes. Mas basta lembrar as respostas, como no capítulo dos mapas:

```velo
var memoria = {}
var chamadas = 0
fn fib(n) {
  chamadas += 1
  if n < 2 { return n }
  memoria[n] ??= fib(n - 1) + fib(n - 2)
  return memoria[n]
}
print(fib(25), "com", chamadas, "chamadas")
print(fib(78))
```

```out
75025 com 49 chamadas
8944394323791464
```

De O(2ⁿ) para O(n) com uma linha. Quando as mesmas perguntas se repetem, guarde as respostas.

## Desenhar com recursão

Uma régua tem uma marca grande no meio, e cada metade é uma régua menor:

```velo
fn regua(n) = n == 0 ? [] : regua(n - 1) + ["-" * n] + regua(n - 1)
for marca in regua(4) { print(marca) }
```

```out
-
--
-
---
-
--
-
----
-
--
-
---
-
--
-
```

O triângulo de Sierpinski é feito de três cópias dele mesmo:

```velo
fn sierpinski(n) {
  if n == 0 { return ["*"] }
  let menor = sierpinski(n - 1)
  let espaco = " " * (2 ** (n - 1))
  return menor.map(l => espaco + l + espaco) + menor.map(l => l + " " + l)
}
for linha in sierpinski(4) { print(linha) }
```

```out
               *
              * *
             *   *
            * * * *
           *       *
          * *     * *
         *   *   *   *
        * * * * * * * *
       *               *
      * *             * *
     *   *           *   *
    * * * *         * * * *
   *       *       *       *
  * *     * *     * *     * *
 *   *   *   *   *   *   *   *
* * * * * * * * * * * * * * * *
```

Formas que contêm a si mesmas se chamam **fractais**. Samambaias, relâmpagos, litorais e brócolis romanescos também são assim.

## Gerar todas as possibilidades

Todas as ordens de uma lista: escolha quem vem primeiro e junte com todas as ordens dos que sobraram.

```velo
fn ordens(xs) {
  if len(xs) <= 1 { return [xs] }
  var todas = []
  for i, primeiro in xs {
    let resto = xs[:i] + xs[i + 1:]
    for o in ordens(resto) { todas.append([primeiro, ...o]) }
  }
  return todas
}
for o in ordens(["a", "b", "c"]) { print(o.join("")) }
print(len(ordens([1, 2, 3, 4, 5, 6])))
```

```out
abc
acb
bac
bca
cab
cba
720
```

## Recursão ou laço?

Tudo o que uma faz, o outro também faz. Escolha pelo formato do problema:

- Uma fila de coisas: laço.
- Coisas dentro de coisas, ou divisão em partes iguais ao todo: recursão.

## Exercícios

**1.** Escreva `potencia(b, e)` em O(log e), usando que b⁸ = (b⁴)².

<details><summary>Ver resposta</summary>

```velo
fn potencia(b, e) {
  if e == 0 { return 1 }
  let metade = potencia(b, e // 2)
  return e % 2 == 0 ? metade * metade : metade * metade * b
}
print(potencia(2, 10), potencia(3, 13))
```

```out
1024 1594323
```

</details>

**2.** Mostre uma árvore de pastas com recuo. Uma pasta é um mapa, e um arquivo é um número com o tamanho. Mostre também o tamanho total.

<details><summary>Ver resposta</summary>

```velo
let disco = {fotos: {praia: {a_jpg: 300, b_jpg: 250}, capa_png: 90}, notas_txt: 4}

fn mostrar(pasta, nivel = 0) {
  var total = 0
  for nome, item in pasta {
    if item is map {
      print("  " * nivel + nome + "/")
      total += mostrar(item, nivel + 1)
    } else {
      print("  " * nivel + "{nome} ({item} KB)")
      total += item
    }
  }
  return total
}
print("Total:", mostrar(disco), "KB")
```

```out
fotos/
  praia/
    a_jpg (300 KB)
    b_jpg (250 KB)
  capa_png (90 KB)
notas_txt (4 KB)
Total: 644 KB
```

</details>

**3.** De quantas formas se sobe uma escada de n degraus, dando passos de 1 ou 2?

<details><summary>Ver resposta</summary>

O último passo foi de 1 ou de 2. Some as formas de chegar aos dois degraus anteriores:

```velo
fn formas(n) = n <= 1 ? 1 : formas(n - 1) + formas(n - 2)
print([formas(n) for n in 1..=8])
```

```out
[1, 2, 3, 5, 8, 13, 21, 34]
```

Fibonacci outra vez. Ele aparece onde menos se espera.

</details>

## Resumo

- Recursão: um caso base e uma versão menor do mesmo problema.
- Dê o salto de fé: suponha que ela já resolve os menores.
- Se as perguntas se repetem, memorize.
- É a ferramenta certa para dados dentro de dados.
