<!-- translated from docs/benchmarks.md, sha256 644250fbe3771cfc -->

# Otimizações e medições de velocidade

O que deixa a VelloScript rápida, quanto cada programa ganha, onde ela ainda perde e como repetir as medições. Para deixar o seu programa mais rápido, comece por [Deixar os programas mais rápidos](optimizing.html).

## Resumo

- Um laço sobre números, escrito do jeito comum, levou em média 1,45 vez o tempo do C++ compilado com `-O2`, em 9 programas. Na 1.11.0 levava 5 vezes. Desde a 1.13.0 o compilador faz uma versão em WebAssembly desses laços [sem ninguém pedir](native.html#laços-que-não-precisam-de-marca).
- Uma função marcada com [`@native`](native.html) levou 1,24 vez, e o JavaScript escrito à mão, 2,3 vezes.
- Entre os programas muda muito: de um tempo igual ao do C++, ou menor, nos que usam listas e números inteiros, até 3 a 5 vezes o tempo no recursivo e no modelo de Ising.
- O C++ com ordem de usar tudo o que o processador tem (`-O3 -march=native -ffast-math`) continua mais rápido na maioria deles, até 6 vezes.
- Na biblioteca `velloscience`, os autovalores de uma matriz 800 x 800 passaram de 39 s para 0,7 s. O NumPy faz em 0,12 s.

## Nove programas em quatro versões

Milissegundos; menos é melhor.

| Programa | C++ `-O2` | C++ rápido | JavaScript | VelloScript | com `@native` |
|---|---|---|---|---|---|
| conjunto de Mandelbrot | 209 | 225 | 224 | 229 | 225 |
| `fib(38)` recursivo | 91 | 71 | 307 | 465 | 293 |
| 5 corpos e gravidade | 104 | 111 | 166 | 201 | 204 |
| matrizes 500 x 500 | 60 | 29 | 186 | 46 | 43 |
| calor numa grade, listas de listas | 102 | 63 | 459 | 101 | 98 |
| modelo de Ising | 214 | 203 | 415 | 615 | 571 |
| integral de sin e exp | 198 | 44 | 248 | 219 | 259 |
| produto escalar, `reorder: true` | 197 | 49 | 293 | 262 | 88 |
| Collatz, números inteiros | 221 | 227 | 1454 | 177 | 204 |

*C++ rápido* é `-O3 -march=native -ffast-math`, que pode mudar os últimos dígitos dos resultados. As outras versões deram os mesmos resultados.

Como ler a tabela:

- **Calor, matrizes e Collatz** ganham mais, com ou sem `@native`. A conferência dos índices é feita uma vez só, antes do laço, e laços simples trabalham com dois números ao mesmo tempo. O Collatz ganha com os inteiros de verdade: o JavaScript calcula os restos com números com vírgula.
- **Mandelbrot, a integral e os 5 corpos** ganham pouco ou nada. São contas com poucas variáveis, que o JavaScript já compila bem, e `sin` e `exp` são as mesmas funções em todas as versões.
- **Fibonacci** é só chamada de função, sem laço, então a versão comum continua em JavaScript. **Ising** salta pela lista com índices e números sorteados que não dá para conhecer antes do laço: aqui o JavaScript escrito à mão ainda é mais rápido.
- **O produto escalar** com `reorder: true` é mais rápido que o C++ `-O2` porque permite somar em outra ordem, o que o C++ só faz quando alguém pede. O laço comum nunca muda a ordem, então mantém os mesmos últimos dígitos.

## Programas do dia a dia

Milissegundos de programas escritos como um iniciante escreveria, sem tipos e sem `@native`. Eles estão em [`bench/everyday`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/everyday).

| Programa | 1.12.0 | 1.13.0 |
|---|---|---|
| produto de matrizes 300 x 300, listas de listas | 278 | 74 |
| jogo da vida, 400 x 400, 100 passos | 2453 | 454 |
| 300 corpos numa classe, 100 passos | 312 | 42 |
| maior parte comum de duas listas de 3.000 itens | 363 | 286 |
| soma dos primos até um milhão | 352 | 134 |
| pi com 20 milhões de pontos, fora de qualquer função | 710 | 303 |
| ordenação por bolha de 6.000 números | 127 | 85 |
| crivo dos primos até 5 milhões | 131 | 148 |

O crivo não ganha: ele é uma passada simples por uma lista longa, e copiar a lista custa tanto quanto o laço. Textos, mapas, objetos e ordenação já estavam perto do JavaScript escrito à mão; o que estava atrás agora também está: `for i, x in xs` foi de 13 ms para 1 ms com 300.000 itens, e uma fila de 200.000 passos, de 15 ms para 3 ms.

## Matrizes

Milissegundos das funções de `velloscience`, com matrizes sorteadas. O NumPy 2.5 usa a OpenBLAS, escrita à mão para cada processador.

| Linhas | Operação | VelloScript 1.10.1 | VelloScript 1.11.0 | NumPy, 1 thread |
|---|---|---|---|---|
| 100 | `matmul` | 2,8 | 1,5 | 0,1 |
| 100 | `solve` | 8,0 | 3,8 | 0,1 |
| 100 | `eigh` | 126 | 8,5 | 0,8 |
| 200 | `matmul` | 21 | 3,2 | 0,4 |
| 200 | `solve` | 58 | 4,1 | 0,3 |
| 200 | `eigh` | 547 | 9,5 | 3,5 |
| 400 | `matmul` | 203 | 18 | 3,0 |
| 400 | `solve` | 253 | 27 | 1,9 |
| 400 | `eigh` | 4262 | 61 | 17 |
| 800 | `matmul` | 1703 | 109 | 23 |
| 800 | `solve` | 1957 | 115 | 13 |
| 800 | `eigh` | 39111 | 720 | 115 |

O NumPy ainda é de 5 a 9 vezes mais rápido com 800 linhas, e a distância é maior com matrizes pequenas. Para matrizes maiores, ou muitas delas, chame o NumPy com [`extern py`](interop.html).

## O que foi feito

Nas funções marcadas com `@native`:

- **WebAssembly feito pelo próprio compilador**, sem outro programa para instalar. O navegador, o Node.js e os executáveis transformam esse código em código de máquina.
- **Números inteiros de verdade.** Um `int` é um inteiro de 64 bits, e não um número com vírgula. A conferência de que ele fica abaixo de 2^53 é feita uma vez para a expressão inteira, como `i * n + j`, e some nos contadores que não têm como chegar lá.
- **Divisão e resto por um número fixo** (`x % 2`, `x // 10`) usam um código mais curto que o geral.
- **Dois números ao mesmo tempo (SIMD)** em laços simples com `float`, quando as listas não se sobrepõem e a ordem não importa. Os limites das listas são conferidos uma vez, antes do laço.
- **Menos saltos**: o teste do laço fica no fim dele, e `and` e `or` saltam direto para onde levam.
- **A versão boa desde o começo** no Node.js, que de outro modo começaria com uma feita às pressas e mais lenta, e não sairia dela no meio de um laço longo.
- **Uma saída em vez de uma resposta errada**: o que o WebAssembly faria de outro jeito o faz parar, e a versão comum roda desde o início. Veja [O resultado é o mesmo](native.html#it-gives-the-same-result).

Nas bibliotecas:

- **Matrizes num só bloco de memória**, com laços SIMD. Produtos e sistemas são feitos em pedaços que cabem no cache do processador.
- **Bibliotecas compiladas uma vez**: `velo run` as guarda numa pasta temporária particular. Um programa com `use velloscience` começa e termina em 82 ms; na 1.10.1 levava 252 ms.

## Como foi medido

- Uma máquina virtual com 2 núcleos de um Intel Xeon de 2,1 GHz, Linux x64, Node.js 22.24, g++ 13.3, em 1º de janeiro de 2027, com o código da versão 1.13.0. As tabelas de matrizes são da 1.11.0.
- Nove programas: cada processo faz o trabalho 3 vezes e fica com a melhor. A tabela traz o valor do meio de 7 processos, com as versões se revezando. Esta máquina é dividida com outras pessoas, e entre o mais rápido e o mais lento dos 7 a diferença passou de 20% várias vezes. Os programas do dia a dia: o valor do meio de 5.
- Matrizes: o valor do meio de 5 execuções. Partida: o do meio de 11.
- As médias são geométricas, do tempo dividido pelo do C++ `-O2`.
- O tempo de compilar não entra. O C++ compila antes; a VelloScript e o JavaScript esquentam na primeira das 3 execuções.
- Os programas são pequenos e foram escolhidos por quem fez o `@native`. Eles mostram quanto cada tipo de laço ganha, e não a velocidade de um aplicativo inteiro. Navegadores não foram medidos.

## Repita as medições

Os programas estão no repositório, em [`bench/native`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/native) e [`bench/linalg`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/linalg). Sem `g++` ou `clang++`, as colunas do C++ ficam de fora.

```sh
git clone https://github.com/iagolirapasssos/velo-lang
cd velo-lang
npm install
node scripts/bundle.mjs
node bench/native/run.mjs 7
node bench/native/run.mjs 7 heat ising
node src/cli/velo.js run bench/linalg/linalg.velo
```

O número é quantos processos rodar para cada versão, e os nomes depois dele escolhem os programas. O script também avisa quando duas versões não dão o mesmo resultado. Para comparar programas seus, use [`velo bench`](cli.html#measuring-speed).
