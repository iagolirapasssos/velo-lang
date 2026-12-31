# Paralelismo: vários núcleos

O capítulo 40 ensinou a aproveitar as **esperas**. Este é sobre **contas**. O seu computador tem vários processadores, os núcleos, e um programa comum usa um só. Oito cozinheiros, e sete olhando.

Os exemplos com `parallel` rodam no seu computador, com `velo run`.

## Quanto dá para ganhar

Antes de tudo, a conta que esfria os ânimos. Se 10% do trabalho não pode ser dividido, nem mil núcleos fazem o programa ficar mais de 10 vezes mais rápido. É a **lei de Amdahl**:

```velo
fn ganho(parte_paralela, nucleos) = 1 / ((1 - parte_paralela) + parte_paralela / nucleos)
print("{"núcleos":>8}{"50%":>8}{"90%":>8}{"99%":>8}")
for n in [1, 2, 4, 8, 64, 1000] {
  print("{n:>8}{ganho(0.5, n):>8.1f}{ganho(0.9, n):>8.1f}{ganho(0.99, n):>8.1f}")
}
```

```out
 núcleos     50%     90%     99%
       1     1.0     1.0     1.0
       2     1.3     1.8     2.0
       4     1.6     3.1     3.9
       8     1.8     4.7     7.5
      64     2.0     8.8    39.3
    1000     2.0     9.9    91.0
```

Portanto: primeiro o algoritmo (capítulo 29), depois o código (capítulo 49), e só então os núcleos.

## Dividir uma lista

`parallel.map` funciona como `map`, com cada item indo para um núcleo livre:

```velo term
use parallel

fn pesada(n) {
  var primos = 0
  for k in 2..n {
    var d = 2
    while d * d <= k and k % d != 0 { d += 1 }
    if d * d > k { primos += 1 }
  }
  return primos
}

print(await parallel.map(pesada, [1000, 5000, 10000, 20000]))
```

```out
[168, 669, 1229, 2262]
```

O resultado vem na ordem da entrada, mesmo que os itens terminem fora de ordem.

## Dividir um intervalo

```velo term
use parallel

let partes = await parallel.ranges(1, 1_000_001, fn(inicio, fim) {
  var soma = 0
  for i in inicio..fim { soma += i }
  return soma
})
print(sum(partes))
```

```out
500000500000
```

Cada núcleo recebe um pedaço, e no fim juntamos as respostas. **Dividir, calcular, juntar**: esse trio está por trás dos sistemas que processam a internet inteira.

## A regra: nada é compartilhado

Cada trabalhador vive em um mundo próprio. A função que você manda **não enxerga** as variáveis de fora. O que ela precisa vai pelos parâmetros:

```velo term
use parallel
let fator = 10
let r = await parallel.ranges(0, 4, fn(a, b, fator) => [i * fator for i in a..b], fator)
print(r.flatten())
```

```out
[0, 10, 20, 30]
```

Parece um incômodo e é uma bênção. Se dois trabalhadores não dividem nada, nenhum atrapalha o outro.

## Quando dividir é preciso

Às vezes os dados são grandes demais para copiar. `parallel.ints` e `parallel.floats` criam blocos que todos enxergam. E o perigo volta:

```velo term
use parallel
let c = parallel.ints(1)
await parallel.ranges(0, 10000, fn(a, b, c) {
  for _ in a..b { parallel.add(c, 0, 1) }
  return nil
}, c)
print(parallel.load(c, 0))
```

```out
10000
```

Por que `parallel.add`, e não `c[0] += 1`? Porque somar são três passos: ler, somar e gravar. Se dois trabalhadores lerem 7 ao mesmo tempo, os dois gravam 8, e uma contagem se perde. `parallel.add` faz os três de uma vez só, sem que ninguém entre no meio. Operações assim se chamam **atômicas**.

Vamos ver o acidente em câmera lenta, simulando dois trabalhadores:

```velo
var c = 0
let passos = [["A", "lê"], ["B", "lê"], ["A", "grava"], ["B", "grava"]]
var visto = {}
for [quem, acao] in passos {
  if acao == "lê" { visto[quem] = c } else { c = visto[quem] + 1 }
  print("{quem} {acao:<6} contador = {c}")
}
print("duas somas, resultado", c)
```

```out
A lê     contador = 0
B lê     contador = 0
A grava  contador = 1
B grava  contador = 1
duas somas, resultado 1
```

O pior desses defeitos é que eles **quase nunca** acontecem. O programa passa em todos os testes e falha uma vez por mês, no pior dia possível.

## Impasse

Outro clássico: Ana pega o garfo e espera a faca. Beto pega a faca e espera o garfo. Os dois esperam para sempre. Isso é um **deadlock**. A cura mais simples: todos pegam as coisas **na mesma ordem**.

## Quando vale a pena

| Situação | Use |
|---|---|
| esperar por rede, disco, relógio | `async` (capítulo 40) |
| muitas contas independentes e demoradas | `parallel.map` ou `ranges` |
| contas pequenas | nada: mandar o trabalho custa mais que fazê-lo |
| a tela trava durante uma conta | leve a conta para um trabalhador |

Meça sempre, com e sem:

```velo term live
use parallel
use time
fn conta(n) { var s = 0; for i in 0..n { s += i % 7 }; return s }
let entrada = [30_000_000] * 8
let um = time.measure(fn() => entrada.map(conta)).ms
let inicio = time.perf()
await parallel.map(conta, entrada)
print("{parallel.cpus()} núcleos: {um:.0f} ms em um, {time.perf() - inicio:.0f} ms em todos")
```

## Exercícios

**1.** Um programa leva 60 segundos, e 45 deles podem ser divididos. Quanto leva com 4 núcleos? E com infinitos?

<details><summary>Ver resposta</summary>

```velo
for n in [4, inf] { print(15 + 45 / n) }
```

```out
26.25
15
```

Com 4, cai para 26 segundos. E nunca fica abaixo de 15.

</details>

**2.** Estime π com pontos ao acaso, dividindo o trabalho. O que cada trabalhador recebe e o que devolve?

<details><summary>Ver resposta</summary>

Cada um recebe quantos pontos sortear e devolve quantos caíram no círculo. Só no fim se divide.

```velo term
use parallel
let n = 2_000_000
let dentro = sum(await parallel.ranges(0, n, fn(a, b) {
  var d = 0
  for _ in a..b { if rand() ** 2 + rand() ** 2 <= 1 { d += 1 } }
  return d
}))
print((4 * dentro / n).round(2))
```

```out
3.14
```

</details>

**3.** Por que somar os números de uma lista dá para dividir, e calcular Fibonacci um a um não dá?

<details><summary>Ver resposta</summary>

A soma de pedaços pode ser juntada em qualquer ordem. Em Fibonacci, cada número precisa dos anteriores: é uma corrente, e não há como começar pelo meio. Procure sempre a **dependência** antes de paralelizar.

</details>

## Resumo

- A parte que não se divide manda no ganho.
- Mande tudo pelos parâmetros e junte as respostas no fim.
- Dividir memória exige operações atômicas.
- Meça: às vezes um núcleo vence.
