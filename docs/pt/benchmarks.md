<!-- translated from docs/benchmarks.md, sha256 1ecefaca59a14617 -->

# Otimizações e medições de velocidade

O que deixa a VelloScript rápida, quanto cada programa ganha, onde ela ainda perde e como repetir as medições. Para deixar o seu programa mais rápido, comece por [Deixar os programas mais rápidos](optimizing.html).

## Resumo

- Uma função marcada com [`@native`](native.html) levou em média 1,25 vez o tempo do C++ compilado com `-O2`, em 9 programas. A mesma função sem a marca levou 5 vezes, e o JavaScript escrito à mão, 2,5 vezes.
- Entre os programas muda muito: de um tempo igual ao do C++, ou menor, nos que usam listas e números inteiros, até cerca de 3 vezes o tempo no recursivo e no modelo de Ising.
- O C++ com ordem de usar tudo o que o processador tem (`-O3 -march=native -ffast-math`) continua mais rápido na maioria deles, até 6 vezes.
- Na biblioteca `velloscience`, os autovalores de uma matriz 800 x 800 passaram de 39 s para 0,7 s. O NumPy faz em 0,12 s.

## Nove programas em quatro versões

Milissegundos; menos é melhor.

| Programa | C++ `-O2` | C++ rápido | JavaScript | VelloScript | com `@native` |
|---|---|---|---|---|---|
| conjunto de Mandelbrot | 210 | 219 | 222 | 212 | 228 |
| `fib(38)` recursivo | 92 | 87 | 392 | 456 | 294 |
| 5 corpos e gravidade | 102 | 107 | 186 | 234 | 211 |
| matrizes 500 x 500 | 55 | 26 | 183 | 346 | 40 |
| calor numa grade, listas de listas | 96 | 63 | 495 | 5381 | 96 |
| modelo de Ising | 229 | 203 | 479 | 1344 | 681 |
| integral de sin e exp | 199 | 43 | 249 | 238 | 269 |
| produto escalar, `reorder: true` | 236 | 61 | 365 | 2164 | 88 |
| Collatz, números inteiros | 216 | 220 | 1455 | 1719 | 207 |

*C++ rápido* é `-O3 -march=native -ffast-math`, que pode mudar os últimos dígitos dos resultados. As outras versões deram os mesmos resultados.

Como ler a tabela:

- **Calor, matrizes, produto escalar e Collatz** ganham mais. Nos três primeiros, a versão comum confere cada índice em todos os passos; `@native` confere a maioria uma vez só, antes do laço, e trabalha com dois números ao mesmo tempo. O Collatz ganha com os inteiros de verdade: o JavaScript calcula os restos com números com vírgula.
- **Mandelbrot, a integral e os 5 corpos** ganham pouco ou nada. São contas com poucas variáveis, que o JavaScript já compila bem, e `sin` e `exp` são as mesmas funções nas duas versões. Na integral, `@native` foi um pouco mais lento.
- **Fibonacci e Ising** ficam em cerca de 3 vezes o tempo do C++: um é só chamada de função, e o outro salta pela lista com índices e números sorteados que não dá para conhecer antes do laço.
- **O produto escalar** é mais rápido que o C++ `-O2` porque `reorder: true` permite somar em outra ordem, o que o C++ só faz quando alguém pede. O C++ rápido volta a ficar na frente.

## Matrizes

Milissegundos das funções de `velloscience`, com matrizes sorteadas. O NumPy 2.5 usa a OpenBLAS, escrita à mão para cada processador.

| Linhas | Operação | VelloScript 1.10.1 | VelloScript agora | NumPy, 1 thread |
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

- Uma máquina virtual com 2 núcleos de um Intel Xeon de 2,1 GHz, Linux x64, Node.js 22.24, g++ 13.3, em 1º de janeiro de 2027, com o código que vem depois da versão 1.10.1.
- Nove programas: cada processo faz o trabalho 3 vezes e fica com a melhor. A tabela traz o valor do meio de 7 processos, com as versões se revezando. Entre o mais rápido e o mais lento dos 7 houve em geral menos de 15% de diferença, e no máximo 28%.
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
