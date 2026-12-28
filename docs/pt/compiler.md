<!-- translated from docs/compiler.md, sha256 828dea5169ceeb0d -->

# Como o compilador funciona

O compilador da VelloScript foi escrito do zero. Ele tem quatro etapas:

1. **Analisador léxico** (`src/compiler/lexer.js`): lê os caracteres e produz símbolos: nomes, números, textos com partes `{}`, operadores e fins de linha. Uma linha nova termina a instrução, exceto dentro de colchetes e parênteses, depois de um operador, ou antes de uma linha que começa com `.` ou `|>`.
2. **Analisador sintático** (`src/compiler/parser.js`): escrito à mão, desce pela gramática com a precedência dos operadores e monta a árvore sintática.
3. **Conferência e geração de código** (`src/compiler/codegen.js`): percorre a árvore com os escopos. Aponta nomes que não existem (com sugestões), mudanças em constantes `let`, nomes repetidos, `break` fora de laços, `await` fora de `async fn`, valores literais de tipo errado e módulos desconhecidos. Depois gera JavaScript moderno.
4. **Ambiente de execução** (`src/runtime/`): traz as funções embutidas, os 52 módulos padrão, a igualdade por conteúdo, os índices seguros, os formatos e as pontes para Python e C++.

## Velocidade

O compilador descobre os tipos dos valores quando pode: números e textos escritos no código, variáveis que só recebem números, contadores de laços, parâmetros e resultados de funções com tipo, e campos de classe com tipo (`x: float = 0.0`). Onde o tipo é conhecido, ele gera contas simples, boas para a máquina, em vez de funções auxiliares genéricas.

Medido com `node bench/run.mjs` (mediana de 5 execuções, Node.js 22, em milissegundos):

| Programa | Primeira versão da VelloScript 1.0 | VelloScript agora | JavaScript escrito à mão |
|---|---|---|---|
| laços (20 milhões de passos) | 129 | 49 | 48 |
| física nbody (campos com tipo) | 240 | 21 | 19 |
| textos (300 mil itens) | 128 | 109 | 79 |
| listas (1 milhão de itens) | 58 | 58 | 34 |
| fib(30) | 14 | 14 | 10 |
| treino de rede neural (`bench/ai.velo`) | - | 594 | - |

Para comparar a VelloScript com JavaScript, Python e C++ no seu computador, use [`velo bench`](cli.html#measuring-speed).

Dicas para o código mais rápido:

- Dê tipo aos parâmetros e ao resultado quando a função faz contas: `fn fib(n: int) -> int`.
- Dê tipo aos campos das classes: `x: float = 0.0`.
- Dê tipo aos totais acumulados: `var total: float = 0.0`. Uma `var` com tipo mantém as contas rápidas em todo laço que a muda.
- Compile com `--release` para tirar a conferência de tipos durante a execução.

Outros detalhes:

- Laços `for` numéricos sobre intervalos viram laços de contagem simples.
- Comparações com valores literais viram comparações estritas; as outras usam a igualdade por conteúdo.
- O código gerado roda em um compilador just-in-time (V8 no Node.js e no Chrome, JavaScriptCore no Bun e no Safari), que transforma em código de máquina as partes mais usadas.
- `--release` tira a conferência de tipos durante a execução.
- Source maps ligam o código gerado às linhas em VelloScript, então os erros apontam para o seu código.

Veja o código gerado quando quiser com `velo emit file.velo`, ou com o botão "JS" no playground.

## Destinos

| Destino | Como |
|---|---|
| Terminal | `velo run` compila para uma pasta de cache e roda na hora |
| Arquivos para Node.js | `velo build` grava arquivos `.mjs` e um arquivo com o ambiente de execução |
| Executável nativo | `velo build --exe` junta tudo em um arquivo com o Bun |
| Navegador | o playground compila e roda o código na página |

## O executável da VelloScript

Os executáveis do `velo` para Windows, Linux e macOS são montados pelo GitHub Actions a cada versão (`.github/workflows/release.yml`). O playground é montado e publicado no GitHub Pages por `.github/workflows/pages.yml`.
