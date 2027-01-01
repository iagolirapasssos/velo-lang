<!-- translated from docs/research.md, sha256 7544c1d1e6fa5cac -->

# Pesquisa confiável

Esta página é para quem vai publicar o que um programa calcula: como a VelloScript trata dados faltantes, números aleatórios, dígitos e versões, o que foi conferido e o que não foi.

## Dados faltantes

`nan` é um valor que não se conhece, e a estatística de dados que não se conhecem também não se conhece. `stats.median`, `stats.percentile`, `min`, `max` e os testes da `velloscience` respondem `nan` quando há um nos dados. `sorted` põe os `nan` depois dos números. Para deixar os valores faltantes de fora, diga isso:

```velo
use stats
use velloscience as sp

let dose = [1.0, 2.0, nan, 4.0, 5.0]
let effect = [2.1, 3.9, 6.2, nil, 9.8]
let [x, y] = stats.clean(dose, effect)     # só os pares em que os dois existem
print(len(x), sp.pearsonr(x, y).statistic)
print(stats.summary(dose).missing)
```

Escreva no artigo quantos valores ficaram de fora: `stats.summary(xs).missing` conta quantos são.

## Números aleatórios que se repetem

`random.seed` fixa todos os números aleatórios do programa, também `rand()`, `list.shuffled()` e os sorteados dentro de `parallel.map`. Uma tarefa recebe números que dependem da semente e do lugar dela na lista, e não do núcleo em que rodou, então o resultado é o mesmo em 2 núcleos e em 64:

```velo
use random
use parallel

random.seed("experiment 7")
let tries = await parallel.map(fn(i) => random.gauss(), [1, 2, 3, 4])
print(tries)
```

`parallel.ranges` e `pool.each` dividem o trabalho pela quantidade de núcleos, então ali os números mudam com ela. Numa simulação longa, use um gerador próprio, cujo estado pode ser salvo num arquivo e retomado depois:

```velo
use random

let g = random.generator(2026, 3)          # semente 2026, sequência 3
let first = g.gausses(1000)
let saved = g.state()
let a = g.float()
print(g.restore(saved).float() == a)
```

`random.seed` com um número inteiro mantém o gerador que a VelloScript sempre teve (mulberry32, 32 bits de estado), bom para jogos e aulas. `random.generator`, as sementes em texto e as tarefas do `parallel` usam o sfc32, com 128 bits de estado e 53 bits aleatórios em cada número: prefira esses em simulações.

## Dígitos

`print` e `str` mostram 15 dígitos, por isso `0.1 + 0.2` aparece como `0.3`. Os arquivos guardam todos: `csv.write`, `json.write` e `frame.save` escrevem números que voltam exatamente iguais na leitura. Quando você mesmo escrever um arquivo, use `repr(x)`.

## Que versão fez este resultado

Um resultado pertence a uma versão da VelloScript e, quando ela roda pelo npm, a uma versão do Node.js. Escreva as duas no artigo e instale essa versão pelo número para repetir o trabalho:

```sh
velo version
node --version
npm install -g velo-lang@VERSION
```

A linguagem usa as funções elementares do motor de JavaScript (`Math.pow`, `Math.exp`), cujo último dígito pode mudar entre versões. `solve_ivp` evita a que foi vista mudando, mas os últimos dígitos das suas próprias fórmulas ainda podem ser diferentes.

## O que foi conferido

| Parte | Comparada com |
|---|---|
| funções especiais, distribuições, testes estatísticos | SciPy 1.18 e mpmath, milhares de valores aleatórios |
| `curve_fit` | os 26 problemas não lineares do NIST que estão no pacote NISTnls, com 2 pontos de partida cada: 50 de 52 dão 6 ou mais dígitos certos |
| `linalg` | NumPy e SciPy, tamanhos de 1 a 200, matrizes singulares, altas e largas |
| `solve_ivp` | soluções exatas, e SciPy com tolerâncias menores |
| teoria do funcional da densidade em `tightbinding` | as energias totais do eminus 3.3 para H2, CH4 e N2, com até 0,01 eV de diferença |

Os dois ajustes que falham partem de muito longe da resposta. Num deles (MGH17), `curve_fit` para em outro vale e diz `success: true`, como o SciPy faz: tente sempre mais de um ponto de partida e olhe a curva.

## O que não foi conferido

- Ninguém de fora do projeto revisou estas bibliotecas ainda. Repita os números principais de um artigo em outro programa.
- A teoria do funcional da densidade foi comparada em moléculas pequenas, não em sólidos.
- `medicine`, `biology` e `chemistry` são comparadas com lifelines, Biopython e chempy só nos testes do próprio projeto. Elas não são dispositivos médicos.

## Como citar

O arquivo `CITATION.cff` do repositório diz como citar a VelloScript, e o GitHub o mostra em "Cite this repository". Cite também a origem do método: os comentários de cada biblioteca dizem qual é.
