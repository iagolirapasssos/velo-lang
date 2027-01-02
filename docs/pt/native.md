<!-- translated from docs/native.md, sha256 e0e3356cd2e15de8 -->

# Funções nativas: `@native`

`@native` acima de uma função que trabalha com números faz ela ser compilada para WebAssembly em vez de JavaScript. Laços com números e listas ficam mais rápidos, no mesmo programa, sem instalar nenhum compilador, no Node.js, nos executáveis e no navegador.

```velo
@native
fn heat(u: [[float]], w: [[float]], steps: int) {
  let n = len(u)
  for _ in 0..steps {
    for i in 1..n - 1 { for j in 1..n - 1 {
      w[i][j] = u[i][j] + 0.2 * (u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j])
    } }
    for i in 1..n - 1 { for j in 1..n - 1 { u[i][j] = w[i][j] } }
  }
}

let plate = [[i == 5 ? 100.0 : 0.0 for j in 0..11] for i in 0..11]
heat(plate, [[0.0 for _ in 0..11] for _ in 0..11], 50)
print(plate[5][5])
```

## O resultado é o mesmo

Uma versão comum da função também é criada. A de WebAssembly trabalha numa cópia das listas e, quando encontra algo que não faz exatamente do mesmo jeito (um índice fora da lista, um inteiro acima de 2^53, um `throw`), a cópia é descartada e a versão comum roda desde o início. Assim, os resultados, as listas alteradas e os erros, com as linhas, são os que a função tem sem `@native`. O mesmo acontece onde não há WebAssembly.

Os testes do projeto comparam as duas versões de centenas de funções aleatórias, dígito por dígito.

## Laços que não precisam de marca

Desde a 1.13.0, laços `for` e `while` sobre números e listas de números ganham sozinhos uma versão em WebAssembly, em qualquer lugar do programa: fora de funções, em funções e em métodos, e sem tipos escritos. Este programa não precisa de `@native`:

```velo
fn matmul(a, b) {
  let out = [[0.0 for _ in b[0]] for _ in a]
  for i in 0..len(a) {
    for j in 0..len(b[0]) {
      var s = 0
      for k in 0..len(b) { s += a[i][k] * b[k][j] }
      out[i][j] = s
    }
  }
  return out
}
print(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]))
```

O compilador descobre os tipos pelo uso de cada variável, e os valores são conferidos antes de o laço começar. A versão em WebAssembly só roda quando há trabalho suficiente para pagar a cópia das listas; senão, e sempre que algo não é o esperado, roda o laço comum. Os resultados e os erros são os mesmos, e a ordem das somas nunca muda.

Um laço continua em JavaScript quando tem textos, mapas, `print`, `return`, itens novos em uma lista ou chamadas a funções que fazem essas coisas. Marque a função com `@native` quando quiser ter certeza: o compilador diz o que não cabe. É também o jeito de permitir somas em outra ordem e de acelerar funções sem laço, como uma recursiva.

`VELO_AUTO=0 velo run program.velo` desliga esses laços, para comparar o tempo.

## O que ela pode usar

- Parâmetros e resultado com tipo: `int`, `float`, `bool`, `[int]`, `[float]` e, como parâmetro, `[[float]]` e `[[int]]` (linhas do mesmo tamanho). `Float64Array` serve como `[float]`.
- `let`, `var`, `if`, `while`, `loop`, `for` sobre intervalos e listas, `break`, `continue`, `return`, `throw` e `[a, b] = [b, a]`.
- Contas, comparações, `and`, `or`, `not`, `a ? b : c`, `len`, `min`, `max`, `abs`, `sqrt`, `int`, `float`, `round`, as funções de `Math` e `math`, `rand()` e `random.float()`.
- Outras funções `@native` do mesmo arquivo, ela mesma inclusive, e `let NOME = número` do topo do arquivo.
- Listas criadas dentro dela: `Float64Array(n)` e `[0.0 for _ in 0..n]`. Elas podem ser o resultado.

Textos, mapas, classes, `print` e funções comuns não podem ser usados: o compilador diz onde. Deixe isso fora e ponha só o cálculo na função `@native`.

## SIMD e somas em outra ordem

Um laço simples com floats (`for i in a..b`, com itens em `i`, `i + 1`, `i * n + j`...) trabalha com dois números por vez quando isso não pode mudar o resultado. Uma soma depende da ordem das parcelas nos últimos dígitos, então ela continua uma a uma, a menos que você permita outra ordem:

```velo
@native(reorder: true)
fn dot(x: [float], y: [float]) -> float {
  var s = 0.0
  for i in 0..len(x) { s += x[i] * y[i] }
  return s
}
print(dot([1.0, 2.0], [3.0, 4.0]))
```

Os últimos dígitos de `dot` podem então ser diferentes dos da função comum.

## Quanto mais rápido

Milissegundos, Node.js 22 e g++ 13 num computador Linux x64. Outros computadores dão outros números; meça o seu próprio programa.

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

Em média, `@native` levou 1,24 vez o tempo do C++ `-O2`, e a função comum, 1,45 vez. Ajuda mais com listas e números inteiros, e pouco onde o programa já era conta simples com poucas variáveis. Como cada número foi medido, mais sobre cada programa e os próprios programas: [Otimizações e medições de velocidade](benchmarks.html).

## Quando não ajuda

- **Funções curtas que recebem listas longas.** As listas são copiadas na entrada, e na volta quando mudam. Ler um item de uma lista com um milhão fica mais lento que antes. `Float64Array` é copiado muito mais rápido que uma lista.
- **Funções que sempre param no meio**, como uma que lê depois do fim da lista ou cujos inteiros passam de 2^53. Depois de 8 vezes seguidas, só a versão comum é usada.
- **As primeiras chamadas num navegador.** Os navegadores compilam WebAssembly de um jeito rápido e pouco otimizado no começo, então as 10 primeiras chamadas de uma função curta usam a versão comum. Depois de uma chamada demorada, as próximas já vão para WebAssembly.

`VELO_NATIVE=0 velo run program.velo` roda só as versões comuns, para comparar o tempo.
