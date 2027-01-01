<!-- translated from docs/interop.md, sha256 926e43f26f3e92a7 -->

# Interoperabilidade: JavaScript, Python e C++

A VelloScript é uma linguagem própria, com sintaxe, compilador e biblioteca padrão próprios. Ela também foi feita para trabalhar com as três linguagens mais usadas, para você aproveitar o que já existe.

| | JavaScript | Python | C++ |
|---|---|---|---|
| Usar bibliotecas | `use js "pkg"` (npm, módulos do Node, esm.sh na web) | `use py "module"` | `use cpp "./file.cpp"` |
| Escrever código no meio | `extern js { ... }` | `extern py(vars) { ... }` | `extern cpp(vars) { ... }` |
| Rodar programas inteiros | `velo run app.js` | `velo run script.py` | `velo run main.cpp` |
| Precisa de | nada (já vem junto) | Python 3 no PATH (no navegador, carrega o Pyodide) | `g++` ou `clang++` (só no terminal) |

## JavaScript

A VelloScript compila para JavaScript, então o JavaScript é nativo:

- Todos os objetos globais do JavaScript funcionam: `Math`, `JSON`, `Date`, `Promise`, `fetch`, `document` (no navegador) e mais. A VelloScript coloca o `new` para você ao chamar classes do JavaScript, como `Date()` e `Map()`; você também pode escrever `new Thing()`.
- `use js "name" as x` importa qualquer pacote npm (instalado com `npm install` na pasta do projeto) ou módulo do Node.js, como `"node:fs"`. No navegador, os pacotes vêm do esm.sh.
- `extern js { ... }` insere código JavaScript do jeito que está.
- `use js "pkg" { default as x }` pega a exportação padrão de um pacote que também tem outros nomes.
- `velo run file.js` roda um programa JavaScript direto no mesmo motor.
- Arquivos JavaScript podem usar os de VelloScript com um empacotador ([Vite](web.html#bigger-projects-vite)): `import { Box } from "./shapes.velo"`, e `new Box(3)` funciona como em qualquer classe.

```velo
use js "node:crypto" as nodecrypto
print(nodecrypto.randomUUID())

let shuffled = extern js { [1, 2, 3, 4].sort(() => Math.random() - 0.5) }
```

O valor que o `extern js` entrega é o próprio valor do JavaScript, não uma cópia: mudar um campo de um objeto devolvido muda também no JavaScript, e os getters continuam funcionando. Já os valores que vêm de JSON, Python e `parallel` viram mapas da VelloScript.

Os mapas da VelloScript não têm `constructor` e não são `instanceof Object`, então uma chave pode ter qualquer nome. Alguns pacotes olham para isso; `to_js(x)` entrega a eles objetos comuns do JavaScript, em todos os níveis: `finalize(to_js({kind: 1, tags: []}))`.

### Transformar JavaScript em VelloScript

`velo convert app.js` grava `app.velo` ao lado, e `velo convert src -o new_src` converte uma pasta. Ele mantém os comentários e a organização, usa as formas curtas da VelloScript (`for i in 0..n`, `match`, `get`, `"{name}"`) e lista as linhas para conferir: os lugares onde as duas linguagens são diferentes e o código sozinho não diz de qual delas o programa precisa.

| Em JavaScript | Em VelloScript |
|---|---|
| `if (list)` é verdadeiro para uma lista vazia | uma lista, um mapa ou um conjunto vazio é falso: escreva `if list != nil` quando quiser saber só se ele existe |
| `a === b` em objetos pergunta se são o mesmo objeto | `==` compara o conteúdo; `same(a, b)` pergunta se são o mesmo |
| `xs[99]` é `undefined`, e `xs[-1]` também | `xs[99]` é um erro (`xs?.[99]` é nil) e `xs[-1]` é o último item |
| `-1 % 5` é `-1` | `-1 % 5` é `4` |
| `null` e `undefined` | só `nil` |

Depois disso, `use js "velo-lang/convert/watch"` como primeira linha do programa convertido (com `npm install velo-lang` na pasta dele) escreve um aviso cada vez que uma linha dá uma resposta diferente da que o JavaScript daria, enquanto o programa roda. Tire essa linha quando não aparecer mais nenhum aviso.

## Python

`extern py(a, b) { ... }` roda código Python de verdade. Os nomes entre parênteses são passados para o Python. Se o código criar uma variável chamada `result`, ela vira o valor do bloco. Tudo o que o código imprime aparece. O programa espera o Python, então `extern py` (e `extern cpp`) pode ser usado no nível principal ou dentro de uma `async fn`; em uma `fn` comum é um erro na compilação do programa.

```velo
let words = ["velo", "python", "cpp"]
let lengths = extern py(words) {
  result = {w: len(w) for w in words}
}
print(lengths)   # {velo: 4, python: 6, cpp: 3}
```

`use py "module" as m` permite chamar funções do Python como se fossem da VelloScript:

```velo
use py "math" as pymath
print(pymath.factorial(20))
use py "numpy" as np          # qualquer pacote instalado
print(np.mean([1, 2, 3]))
```

No terminal, os valores passam de uma linguagem para a outra como JSON (números, textos, booleanos, listas, mapas). `velo run script.py` roda um arquivo Python com o Python que você tem instalado. No playground do navegador, o Python roda com o Pyodide; lá, coloque `await` antes das chamadas de módulo: `await pymath.factorial(5)`.

## C++

`extern cpp(a, b) { ... }` compila e roda código C++17 com `g++` ou `clang++`. Os cabeçalhos comuns já estão incluídos e `using namespace std` já está definido. Os valores da VelloScript viram constantes do C++ (`long long`, `double`, `std::string`, `bool`, `std::vector`). O código compilado fica em cache, então a segunda execução é imediata.

```velo
let n = 40
extern cpp(n) {
  long long a = 0, b = 1;
  for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
  cout << "fib(" << n << ") = " << a << endl;
}

let sorted_text = extern cpp {
  vector<int> v = {5, 2, 9};
  sort(v.begin(), v.end());
  for (int x : v) cout << x << " ";
}
print(sorted_text.words())
```

Quando o bloco é usado como valor, o que ele imprime é o valor (um texto). Se o código tiver `int main()`, ele é usado como o programa inteiro. `velo run main.cpp` compila e roda um arquivo C++. Defina a variável de ambiente `CXX` para escolher o compilador.

Programas completos que usam os dois juntos: [Python e C++ no mesmo programa](python-and-cpp.html).

## O que "compatível" quer dizer

A VelloScript não lê a sintaxe de JavaScript, Python ou C++ como se fosse VelloScript. Cada linguagem mantém a sua sintaxe e roda com o seu próprio motor (o motor JavaScript dentro da VelloScript, o seu Python, o seu compilador C++), e a VelloScript faz a ligação: o mesmo comando para rodar, valores que passam de uma para a outra e bibliotecas que podem ser usadas no código VelloScript. Assim, os programas de cada linguagem continuam funcionando exatamente como os autores deles esperam.
