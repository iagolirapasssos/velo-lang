# Quanto custa um algoritmo

Dois programas dão a mesma resposta. Um leva um segundo, o outro leva um ano. O computador é o mesmo e a linguagem também. O que muda é a **ideia**. Esta parte do livro é sobre ideias assim.

## Contar passos, e não segundos

Medir em segundos depende da máquina, do que mais está aberto e da sorte. Então contamos outra coisa: **quantos passos o algoritmo faz, conforme a entrada cresce**.

Vamos contar os passos de duas formas de descobrir se uma lista tem repetidos. A primeira compara cada item com todos os seguintes:

```velo
fn repetido_lento(xs) {
  var passos = 0
  for i in 0..len(xs) {
    for j in i + 1..len(xs) {
      passos += 1
      if xs[i] == xs[j] { return [true, passos] }
    }
  }
  return [false, passos]
}

fn repetido_rapido(xs) {
  var passos = 0
  var vistos = set([])
  for x in xs {
    passos += 1
    if x in vistos { return [true, passos] }
    vistos.add(x)
  }
  return [false, passos]
}

for n in [10, 100, 1000, 4000] {
  let xs = list(0..n)
  print("{n:>5} itens: {repetido_lento(xs)[1]:>9} passos contra {repetido_rapido(xs)[1]:>5}")
}
```

```out
   10 itens:        45 passos contra    10
  100 itens:      4950 passos contra   100
 1000 itens:    499500 passos contra  1000
 4000 itens:   7998000 passos contra  4000
```

Quando a entrada cresce dez vezes, o segundo faz dez vezes mais passos. O primeiro faz **cem** vezes mais. Com um milhão de itens, um termina num piscar de olhos e o outro faria quinhentos bilhões de comparações.

## A notação O

Para falar disso sem se perder em detalhes, usa-se uma notação que diz só o **formato** do crescimento. Lê-se "ó de ene":

| Notação | Nome | Se a entrada dobra, o trabalho... | Exemplo |
|---|---|---|---|
| O(1) | constante | não muda | ler `xs[5]`, achar uma chave em um mapa |
| O(log n) | logarítmico | cresce um pouquinho | busca binária |
| O(n) | linear | dobra | percorrer uma lista |
| O(n log n) | | pouco mais que dobra | ordenar bem |
| O(n²) | quadrático | fica 4 vezes maior | comparar todos com todos |
| O(2ⁿ) | exponencial | **eleva ao quadrado** | testar todas as combinações |

Constantes não entram. Um algoritmo que faz 3n + 20 passos é O(n), porque para entradas grandes o que manda é o n.

Veja os números para sentir o abismo:

```velo fail
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "nem pensar"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{potencia:>14}")
}
```

```out
error: 'math' não foi definido (você quis dizer 'max'?)
  --> main.velo:3:14
   2 | for n in [10, 20, 50, 1000, 1000000] {
   3 |   let logn = math.log2(n)
     |              ^
   4 |   let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "nem pensar"
```

O programa parou no compilador? Leia a mensagem que ele deu e conserte você mesmo antes de olhar a resposta.

<details><summary>Ver o conserto</summary>

Faltou abrir a caixa de ferramentas com `use math`:

```velo
use math
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let potencia = n <= 50 ? "{2.0 ** n:.1e}" : "nem pensar"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{potencia:>14}")
}
```

```out
       n   log n     n log n              n²            2ⁿ
      10     3.3          33             100        1.0e+3
      20     4.3          86             400        1.0e+6
      50     5.6         282            2500       1.1e+15
    1000    10.0        9966         1000000    nem pensar
 1000000    19.9    19931569   1000000000000    nem pensar
```

</details>

2⁵⁰ passa de um quatrilhão. Um computador que faz um bilhão de passos por segundo levaria treze dias. Com n = 100, levaria mais que a idade do universo.

## Descobrir o custo lendo o código

Três regras resolvem quase tudo:

1. **Um laço** que passa pelos n itens: O(n).
2. **Laços um dentro do outro**: multiplique. Dois laços de n dão O(n²).
3. **Laços um depois do outro**: fica o maior. O(n) seguido de O(n²) é O(n²).

E um cuidado: algumas linhas escondem um laço. `x in lista` percorre a lista. `xs.remove(x)`, `xs.insert(0, x)` e fatias também. Dentro de outro laço, viram O(n²) disfarçado.

```velo
fn comuns_lento(a, b) = [x for x in a if x in b]        # O(n²): cada "in" percorre b
fn comuns_rapido(a, b) {
  let s = set(b)                                        # O(n) uma vez
  return [x for x in a if x in s]                       # cada "in" é O(1)
}
print(comuns_lento([1, 2, 3, 4], [3, 4, 5]), comuns_rapido([1, 2, 3, 4], [3, 4, 5]))
```

```out
[3, 4] [3, 4]
```

## Medir de verdade

Contar passos dá o formato. Para saber se vale a pena mexer, meça o tempo:

```velo live
use time
fn comuns_lento(a, b) = [x for x in a if x in b]
fn comuns_rapido(a, b) { let s = set(b); return [x for x in a if x in s] }

let a = list(0..6000)
let b = list(3000..9000)
print("lento:  {time.measure(fn() => comuns_lento(a, b)).ms:.1f} ms")
print("rápido: {time.measure(fn() => comuns_rapido(a, b)).ms:.1f} ms")
```

## Memória também é custo

O jeito rápido usou um conjunto extra, do tamanho da entrada. Trocou **memória** por **tempo**. Essa troca aparece o tempo todo: guardar resultados para não refazer contas. Quase sempre compensa, mas em aparelhos pequenos ou com dados imensos vale pensar.

## Quando não se preocupar

- Se n é sempre pequeno, qualquer coisa serve. Ordenar dez nomes com o pior algoritmo leva microssegundos.
- Primeiro faça funcionar, depois faça claro, e só então, **se for preciso**, faça rápido.
- Antes de otimizar, meça. A parte lenta raramente é a que você imagina.

O cientista Donald Knuth resumiu: a otimização antes da hora é a raiz de muitos males. Mas escolher um O(n²) onde caberia um O(n), sabendo que os dados vão crescer, não é prudência. É só esperar pelo problema.

## Exercícios

**1.** Qual é o custo de cada função?

```velo static
fn a(xs) = xs[0] + xs[-1]
fn b(xs) { var s = 0; for x in xs { s += x }; for x in xs { s -= x }; return s }
fn c(xs) { for x in xs { for y in xs { for z in xs { print(x, y, z) } } } }
fn d(n) { var k = n; while k > 1 { k //= 2 } }
```

<details><summary>Ver resposta</summary>

`a` é O(1). `b` é O(n): dois laços seguidos continuam lineares. `c` é O(n³). `d` é O(log n): cortar pela metade a cada volta é a marca do logaritmo.

</details>

**2.** Dada uma lista e um alvo, diga se dois números somam o alvo. Primeiro em O(n²), depois em O(n).

<details><summary>Ver resposta</summary>

```velo
fn soma_dois(xs, alvo) {
  var vistos = set([])
  for x in xs {
    if alvo - x in vistos { return [alvo - x, x] }
    vistos.add(x)
  }
  return nil
}
print(soma_dois([8, 3, 11, 5, 14], 19), soma_dois([1, 2], 10))
```

```out
[8, 11] nil
```

Para cada número, sabemos exatamente qual falta. Basta perguntar se ele já passou.

</details>

**3.** O programa abaixo junta textos em um laço. Por que ele pode ficar lento com cem mil pedaços? Como melhorar?

```velo static
var tudo = ""
for p in pedacos { tudo = tudo + p + "\n" }
```

<details><summary>Ver resposta</summary>

Textos não mudam, então cada `+` pode precisar copiar tudo o que já havia. Somando as cópias, dá O(n²). Com `pedacos.join("\n")` o texto é montado de uma vez.

</details>

## Resumo

- Conte passos e veja como crescem com a entrada.
- O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ): nessa ordem, do paraíso ao abismo.
- Conjuntos e mapas trocam memória por tempo.
- Meça antes de otimizar.
