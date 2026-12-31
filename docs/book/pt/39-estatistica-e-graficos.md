# Estatística e gráficos

Os números de uma tabela não falam sozinhos. A estatística os resume, e um bom gráfico os mostra. Os dois também podem mentir, e saber como é a melhor defesa.

## O centro

```velo
use stats
let salarios = [2100, 2300, 2300, 2500, 2700, 2900, 48000]
print("média:  {stats.mean(salarios):.0f}")
print("mediana:", stats.median(salarios))
print("moda:   ", stats.mode(salarios))
```

```out
média:  8971
mediana: 2500
moda:    2300
```

A média diz que se ganha quase nove mil. Ninguém ganha isso. Um valor fora da curva puxou a média inteira. A **mediana**, o valor do meio, nem percebeu. Quando ler "a renda média", pergunte pela mediana.

## O espalhamento

Duas turmas com a mesma média podem ser muito diferentes:

```velo
use stats
let turma_a = [7, 7, 6.5, 7.5, 7, 7]
let turma_b = [10, 4, 9.5, 3.5, 10, 5]
for [nome, notas] in [["A", turma_a], ["B", turma_b]] {
  print("{nome}: média {stats.mean(notas):.1f}, desvio {stats.stdev(notas):.2f}, de {min(notas)} a {max(notas)}")
}
```

```out
A: média 7.0, desvio 0.29, de 6.5 a 7.5
B: média 7.0, desvio 2.87, de 3.5 a 10
```

O **desvio padrão** mede o quanto os valores costumam se afastar da média. É a raiz da média dos quadrados das distâncias:

```velo
use stats
fn desvio(xs) {
  let m = xs.avg()
  return sqrt(xs.map(x => (x - m) ** 2).avg())
}
print(desvio([10, 4, 9.5, 3.5, 10, 5]).round(4), stats.stdev([10, 4, 9.5, 3.5, 10, 5]).round(4))
```

```out
2.8723 2.8723
```

## A forma: histogramas

Quantos valores caem em cada faixa? Vamos somar 3 dados, dez mil vezes:

```velo
use random
random.seed(4)
var quantos = {}
for _ in 0..10000 {
  let soma = random.int(1, 6) + random.int(1, 6) + random.int(1, 6)
  quantos[soma] = (quantos[soma] ?? 0) + 1
}
for soma in 3..=18 { print("{soma:>2} {"█" * round((quantos[soma] ?? 0) / 40)}") }
```

```out
 3 █
 4 ███
 5 ███████
 6 ███████████
 7 █████████████████
 8 ████████████████████████
 9 ██████████████████████████████
10 ███████████████████████████████
11 ███████████████████████████████
12 █████████████████████████████
13 ████████████████████████
14 ██████████████████
15 ████████████
16 ███████
17 ███
18 █
```

Essa montanha é a **curva normal**. Ela aparece sempre que muitos pequenos acasos se somam: alturas, erros de medida, notas.

## Relações

Quem estuda mais tira notas melhores? A **correlação** vai de -1 (um sobe, o outro desce) a 1 (sobem juntos). Perto de zero, não há relação em linha reta.

```velo
use stats
let horas = [1, 2, 3, 4, 5, 6, 7, 8]
let notas = [4.0, 4.5, 5.5, 5.0, 6.5, 7.5, 7.0, 9.0]
print("correlação {stats.correlation(horas, notas):.3f}")
let reta = stats.linear_regression(horas, notas)
print("nota = {reta.intercept:.2f} + {reta.slope:.2f} x horas")
print("previsão para 9 horas: {reta.intercept + reta.slope * 9:.1f}")
```

```out
correlação 0.952
nota = 3.18 + 0.65 x horas
previsão para 9 horas: 9.1
```

A **regressão** achou a reta mais próxima dos pontos. Cuidado ao usá-la longe dos dados: com 20 horas, ela prevê uma nota 16.

E o aviso mais importante da estatística: **correlação não é causa**. No verão, crescem as vendas de sorvete e os afogamentos. O sorvete é inocente. O calor causa os dois.

## Gráficos

A biblioteca `charts` faz gráficos como imagens. Aqui na página, o resultado aparece desenhado:

```velo live
use charts
print(charts.bar(["jan", "fev", "mar", "abr", "mai"], [12, 18, 9, 24, 21], {title: "Livros lidos pela turma"}))
```

```velo live
use charts
print(charts.line(["seg", "ter", "qua", "qui", "sex"], {manha: [18, 19, 21, 20, 22], tarde: [27, 29, 31, 28, 30]}, {title: "Temperatura"}))
```

```velo live
use charts
use random
random.seed(2)
let pontos = [[x, 2 + 0.8 * x + random.gauss(0, 1)] for x in 0..20]
print(charts.scatter(pontos, {title: "Horas de estudo e nota", x_title: "horas"}))
```

### Escolher o gráfico

| Pergunta | Gráfico |
|---|---|
| Quem tem mais? | barras |
| Como mudou com o tempo? | linha |
| Como duas medidas se relacionam? | pontos |
| Como os valores se distribuem? | histograma |
| Que parte do todo? | barras empilhadas, ou pizza com duas ou três fatias |

### Como um gráfico mente

O truque mais comum é cortar o eixo. Veja os mesmos dois números, 50 e 52, desenhados a partir do zero e a partir de 49:

```velo
for [titulo, base] in [["começando do zero", 0], ["começando do 49", 49]] {
  print(titulo)
  for [nome, v] in [["marca A", 50], ["marca B", 52]] {
    print("  {nome} {"█" * round((v - base) * 40 / (52 - base))} {v}")
  }
}
```

```out
começando do zero
  marca A ██████████████████████████████████████ 50
  marca B ████████████████████████████████████████ 52
começando do 49
  marca A █████████████ 50
  marca B ████████████████████████████████████████ 52
```

No segundo, B parece o triplo de A. Os números não mudaram. Em barras, comece sempre do zero.

## Simular para entender: o intervalo de confiança

Uma pesquisa ouviu 400 pessoas, e 52% preferem o azul. O azul está na frente? Vamos supor que a verdade fosse **50%** e ver o que pesquisas assim costumam dar:

```velo
use random
random.seed(9)
let resultados = sorted([[random.bool(0.5) ? 1 : 0 for _ in 0..400].sum() / 4 for _ in 0..2000])
print("95 de cada 100 pesquisas dariam entre {resultados[50]:.1f}% e {resultados[1949]:.1f}%")
print("dariam 52% ou mais: {resultados.filter(r => r >= 52).len() / 20:.0f}% das vezes")
```

```out
95 de cada 100 pesquisas dariam entre 45.0% e 54.8%
dariam 52% ou mais: 21% das vezes
```

Mesmo com um empate de verdade, 52% apareceria com frequência. A pesquisa não prova nada. É isso que querem dizer com "margem de erro de cinco pontos". Você acabou de fazer um **teste de hipótese** sem nenhuma fórmula.

## Exercícios

**1.** Qual a chance de, em uma turma de 30 pessoas, duas fazerem aniversário no mesmo dia? Simule.

<details><summary>Ver resposta</summary>

```velo
use random
random.seed(6)
fn repete(n) {
  let dias = [random.int(1, 365) for _ in 0..n]
  return len(set(dias)) < n
}
for n in [10, 23, 30, 50] {
  print("{n} pessoas: {[repete(n) ? 1 : 0 for _ in 0..4000].avg() * 100:.0f}%")
}
```

```out
10 pessoas: 12%
23 pessoas: 50%
30 pessoas: 69%
50 pessoas: 97%
```

Com 23 pessoas já é meio a meio. Quase ninguém acredita antes de ver.

</details>

**2.** Calcule a mediana e a média de tempos de resposta `[80, 95, 90, 100, 85, 4000]`. Qual você mostraria ao chefe? E o que esconderia mostrando só ela?

<details><summary>Ver resposta</summary>

```velo
use stats
let t = [80, 95, 90, 100, 85, 4000]
print(stats.median(t), stats.mean(t), max(t))
```

```out
92.5 741.666666666667 4000
```

A mediana, 92,5, mostra a experiência comum. Mas esconde que uma pessoa esperou quatro segundos. Por isso quem cuida de sistemas olha a mediana **e** os piores casos.

</details>

**3.** Estime π jogando pontos ao acaso em um quadrado e contando quantos caem no círculo.

<details><summary>Ver resposta</summary>

```velo
use random
random.seed(1)
let n = 200000
var dentro = 0
for _ in 0..n { if random.float() ** 2 + random.float() ** 2 <= 1 { dentro += 1 } }
print((4 * dentro / n).round(2))
```

```out
3.14
```

O quarto de círculo ocupa π/4 do quadrado.

</details>

## Resumo

- Mediana para dados com valores extremos, desvio para o espalhamento.
- Correlação não é causa.
- Barras começam no zero.
- Na dúvida, simule: o acaso produz mais padrões do que parece.
