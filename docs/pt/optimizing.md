<!-- translated from docs/optimizing.md, sha256 cd8ce3b27b362884 -->

# Deixar os programas mais rápidos

A maioria dos programas VelloScript é rápida sem esforço nenhum. Quando um for lento, siga estes passos em ordem.

## 1. Primeiro, meça

Descubra o que está lento antes de mudar o código. Meça uma parte do programa com `time.measure`:

```velo
use time

fn slow_part() {
  var total = 0
  for i in 0..1000000 { total += i % 7 }
  return total
}

let r = time.measure(slow_part)
print("{r.value} in {r.ms:.1f} ms")
```

Outras ferramentas:

- `velo run --time app.velo` mostra quanto tempo a compilação levou.
- `velo bench app.velo app.js app.py app.cpp` compara o mesmo programa em quatro linguagens. Veja [Medir a velocidade](cli.html#measuring-speed).

## 2. Dê tipos aos números

Quando o compilador sabe que um valor é um número, ele escreve uma conta simples em vez de um código geral que também cuida de texto e listas. Dê tipos aos parâmetros, aos resultados e aos campos de classe que fazem contas:

```velo
fn distance(x: float, y: float) -> float {
  return (x * x + y * y) ** 0.5
}

class Particle {
  x: float = 0.0
  y: float = 0.0
  speed: float = 1.0
}
```

Variáveis que só recebem números, e contadores de laço, são descobertos pelo compilador sem ajuda.

Listas de números funcionam do mesmo jeito. Escreva `[float]` ou `[int]` em um parâmetro ou em uma variável, e ler ou mudar os itens (`c[i * n + j] += x`) vira uma conta simples, com uma conferência rápida de que o índice está dentro da lista:

```velo
fn matmul(a: [float], b: [float], n: int) -> [float] {
  var c: [float] = [0.0 for _ in 0..n * n]
  for i in 0..n { for k in 0..n {
    let aik = a[i * n + k]
    for j in 0..n { c[i * n + j] += aik * b[k * n + j] }
  } }
  return c
}
```

Objetos de uma classe sem `init` são criados direto, então criar muitos objetos pequenos (nós de árvore, pontos) é rápido.

Mesmo sem tipos, `+`, `-` e `*` com dois números são contas simples: o compilador coloca um teste rápido, e só textos, listas e objetos passam pelo código geral. Variáveis que um laço muda, como `x` e `y` em um laço de Mandelbrot, são reconhecidas como números mesmo quando dependem de um `let` dentro do laço.

## 3. Use as formas rápidas

| Mais lento | Mais rápido | Por quê |
|---|---|---|
| `var i = 0` e `while i < n { ...; i += 1 }` em uma lista | `for i in 0..n { ... }` | vira um laço de contagem simples |
| `list.push(x)` um por um para um tamanho fixo | `[0 for _ in 0..n]` | feito de uma vez só |
| `text = text + piece` em um laço longo | junte os pedaços em uma lista e depois use `pieces.join(", ")` | juntar uma vez só copia menos |
| procurar em uma lista com `x in big_list` muitas vezes | `let s = set(big_list)` e depois `x in s` | um conjunto encontra os itens na hora |
| `sort` dentro de um laço | ordenar uma vez, depois do laço | |
| chamar Python ou C++ dentro de um laço | um único bloco `extern` que faz o laço inteiro | cada chamada inicia a outra linguagem |

## 4. Gere a versão final

As conferências que pegam tipos errados enquanto o programa roda custam um pouco de tempo. Quando o programa estiver testado, tire-as. Com `--release`, o compilador também confia nos tipos que você escreveu, então uma lista `[float]` precisa mesmo ter só números:

```sh
velo run --release app.velo
velo build app.velo --exe --release
```

## 5. Passe a parte pesada para C++

Laços sobre números e listas de números já vão [sozinhos](native.html#laços-que-não-precisam-de-marca) para WebAssembly. Marque a função com [`@native`](native.html) para ter certeza disso, ou quando ela não tem laço: muitas vezes chega perto do C++ sem sair da VelloScript.

Para contas pesadas com muitos dados, escreva só aquela parte em C++. C++ compila para código de máquina e é a mais rápida das linguagens com que a VelloScript trabalha. O C++ compilado fica em cache, então só compila uma vez:

```velo
let n = 50000000
let total = extern cpp(n) {
  long long s = 0;
  for (long long i = 0; i < n; i++) s += i % 7;
  cout << s;
}
print(total)
```

Veja [Usar bibliotecas de outras linguagens](libraries.html#c) para arquivos C++ e opções do compilador.

## 6. Olhe o código gerado

`velo emit app.velo` mostra o JavaScript que a VelloScript escreve. No playground, o botão JS mostra esse código. Linhas simples como `total += i % 7;` querem dizer que o compilador descobriu os tipos. Linhas com `__v.add(...)` ou `__v.idx(...)` querem dizer que não: coloque um tipo ali.

## Quão rápida é a VelloScript?

A VelloScript compila para JavaScript que roda no motor V8, que transforma o código mais usado em código de máquina. Com tipos, a maioria dos programas leva mais ou menos o mesmo tempo que o JavaScript escrito à mão. Laços longos sobre números vão [sozinhos](native.html#laços-que-não-precisam-de-marca) para WebAssembly, e em geral são mais rápidos que isso. As medições estão em [Otimizações e medições de velocidade](benchmarks.html). Veja a tabela em [Como o compilador funciona](compiler.html#speed).
