<!-- translated from docs/features.md, sha256 02dfd2043d4649b3 -->

# O que a VelloScript tem

Uma lista mais longa do que vem com a VelloScript. Para um primeiro contato, veja o [README](https://github.com/iagolirapasssos/velo-lang#readme) e [Primeiros passos](getting-started.html).

- **Criada do zero** para ser legível: sem ponto e vírgula, sem `new`, valores dentro do texto com formatos, intervalos, `and`/`or`/`not`.
- **Compilada e conferida** antes de rodar: nomes que não existem (com "did you mean"), mudanças em constantes, `break`/`return`/`await` fora do lugar, valores literais de tipo errado e módulos desconhecidos são erros de compilação que mostram o trecho do código.
- **Moderna**: classes e herança, classes de dados, enums, correspondência de padrões com condições, async/await, geradores, decoradores, `defer`, pipes (`|>`), compreensões, desestruturação, acesso seguro (`?.`), valor padrão para nil (`??`), argumentos nomeados e com valor padrão, métodos de operador, tipos opcionais.
- **Rápida**: compila para JavaScript otimizado que roda em um motor JIT, com source maps; `velo build --exe` gera um único executável nativo.
- **Conversa com outras linguagens**:
  - JavaScript: todos os objetos globais do JS e pacotes npm (`use js "lodash" as _`), `extern js { }` no meio do código e `velo run app.js`.
  - Python: `extern py(vars) { ... }` roda Python de verdade e devolve `result`; `use py "numpy" as np`; `velo run script.py`.
  - C++: `extern cpp(vars) { ... }` compila C++17 de verdade (com cache); `use cpp "./fast.cpp"`; `velo run main.cpp`.
- **Biblioteca de IA própria** (`use ai`): tensores, redes neurais com retropropagação e Adam, dropout, modelos salvos em arquivo, regressão linear, KNN, k-means, naive Bayes, TF-IDF, geração de texto com Markov e clientes para OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter e Ollama.
- **Aplicativos, 3D e web, tudo em VelloScript**: `ui` (janelas e aplicativos com estado, campos, listas, tabelas e gráficos; `velo run` abre uma janela), `g3d` (motor 3D escrito do zero: WebGL com alternativa por software, malhas, luzes, câmera orbital, modelos .obj) e `velo.js` (roda `<script type="text/velo">` em páginas web no lugar de JavaScript; há um exemplo pronto na documentação).
- **Bibliotecas escritas em VelloScript**: `use velloquantum` (circuitos quânticos, com base no Qiskit da IBM), `use vellogame` (jogos 2D, com base no pygame de Pete Shinners e comunidade), `use vellomobile` (aplicativos de celular, com base no Capacitor da equipe Ionic), e também validate, fraction, complex, cache, markdown, cli e trie. Todas as funções estão na [referência das bibliotecas](libs-reference.html). Veja [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) e [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
- **Aplicativos para Android e iPhone**: `velo mobile` cria o APK, o AAB da Play Store e o projeto de iOS a partir de uma página, no seu computador ou no GitHub. Veja [aplicativos](mobile.html).
- **LaTeX e PDF**: `use latex` mostra fórmulas, química e documentos inteiros, e `use pdf` abre, mostra, edita, preenche e cria arquivos PDF. As duas funcionam sem internet, no terminal, em páginas e em aplicativos. Veja [LaTeX](latex.html) e [PDF](pdf.html).
- **Programas paralelos**: `parallel` roda funções VelloScript em todos os núcleos da CPU com memória compartilhada, e em vários computadores com `velo worker` (veja os exemplos 20 e 21, do modelo de Ising).
- **Criptografia pós-quântica**: `crypto.pq` tem ML-KEM (Kyber), ML-DSA (Dilithium), SLH-DSA (SPHINCS+) e X-Wing, os padrões do NIST, no terminal, nos executáveis e nas páginas web (veja o exemplo 24 e [pós-quântica](post-quantum.html)).
- **Materiais**: `tightbinding` calcula as propriedades eletrônicas, ópticas, de transporte e mecânicas de materiais com o método tight-binding, do grafeno e dos nanotubos ao silício, com parâmetros publicados. Veja [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).
- **Bibliotecas de ciência**: `velloscience`, `physics`, `chemistry`, `biology` e `medicine`, transcritas de SciPy, Biopython, lifelines e chempy, conferidas com elas, e que funcionam dentro de workers e clusters do `parallel` (veja [Bibliotecas escritas em VelloScript](velo-libs.html)).
- **52 módulos padrão**: ai, ui, g3d, dom, parallel, mem, math, text, lists, maps, sets, json, csv, time, date, random, regex, fs, path, os, env, process, http (cliente e servidor), url, crypto, base64, uuid, color, vector, matrix, stats, test, log, term, queue, stack, heap, graph, collections, bits, iter, async, events, format, sort, geometry, units, money, storage.
- **Em todo lugar**: executáveis para Windows, Linux (x64, ARM64) e macOS (Apple Silicon, Intel), e também um playground no navegador.
- **Em vários idiomas**: mensagens do compilador, da execução e da linha de comando em inglês, português e espanhol (`--lang pt` ou `VELO_LANG`). O site está nos três.
- **Bibliotecas de IA offline escritas em VelloScript**: `learn` (árvores, florestas, vizinhos mais próximos, regressão), `neural`, `vision`, `hearing`, `language` e `agents`, sem internet (veja [Bibliotecas da VelloScript](velo-libs.html)).
