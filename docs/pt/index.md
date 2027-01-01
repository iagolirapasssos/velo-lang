<!-- translated from docs/index.md, sha256 812b0cd38d7f2ec9 -->

# Documentação da VelloScript

A VelloScript é uma linguagem de programação moderna, compilada e de alto nível, criada do zero para ser **fácil para iniciantes** e **poderosa para profissionais**.

```velo
fn greet(name: str) -> str {
  return "Hello, {name}!"
}
print(greet("world"))
```

## Por que VelloScript?

- **Sintaxe legível.** Sem ponto e vírgula, sem `new`, sem código repetitivo. O código se lê quase como inglês comum: `for n in 1..10`, `if x is str`, `not done`.
- **Compilada.** O compilador da VelloScript confere o programa inteiro antes de ele rodar. Erros de digitação, nomes que não existem e mudanças em constantes aparecem com uma mensagem clara, a linha e uma sugestão.
- **Rápida.** A VelloScript compila para JavaScript otimizado, que roda em um motor JIT (V8 ou JavaScriptCore). `velo build --exe` gera um único executável nativo.
- **Funciona com as linguagens que você conhece.** Use direto qualquer biblioteca JavaScript ou npm, rode código e módulos Python e coloque C++ no programa para o trabalho pesado (veja [Interoperabilidade](interop.html) e [Usar bibliotecas](libraries.html)).
- **Biblioteca de IA própria.** Redes neurais com treinamento, aprendizado de máquina, ferramentas de texto e clientes de modelos de linguagem em `use ai`. Veja [Inteligência artificial](ai.html).
- **Aplicativos, 3D e páginas web em VelloScript.** `ui` para janelas e aplicativos, `g3d` para 3D escrito do zero e `velo.js` para usar VelloScript em páginas web no lugar de JavaScript.
- **Já vem completa.** 52 módulos padrão: ai, ui, g3d, dom, math, text, json, csv, http, fs, regex, datas, estatística, matrizes, grafos, testes e mais.
- **Roda em todo lugar.** Terminal no Windows, Linux e macOS, e também o playground no navegador.
- **Fala o seu idioma.** Mensagens do compilador e da linha de comando em inglês, português e espanhol.

## Conteúdo

1. [Primeiros passos](getting-started.html)
2. [O que a VelloScript tem](features.html)
3. [Básico: valores, variáveis e operadores](basics.html)
4. [Controle de fluxo](control-flow.html)
5. [Funções](functions.html)
6. [Coleções: listas, mapas e conjuntos](collections.html)
7. [Classes e enums](classes.html)
8. [Correspondência de padrões](pattern-matching.html)
9. [Erros](errors.html)
10. [Programação assíncrona](async.html)
11. [Programas paralelos: todos os núcleos da CPU e clusters](parallel.html)
12. [Memória](memory.html)
13. [Módulos](modules.html)
14. [Módulos circulares](circular-modules.html)
15. [Interoperabilidade: JavaScript, Python e C++](interop.html)
16. [Usar bibliotecas de outras linguagens](libraries.html)
17. [Python e C++ no mesmo programa](python-and-cpp.html)
18. [Inteligência artificial (ai)](ai.html)
19. [Visão computacional e OCR](vision.html)
20. [Interfaces gráficas (ui)](ui.html)
21. [Gráficos 3D (g3d)](3d.html)
22. [Páginas web em VelloScript (velo.js)](web.html)
23. [Estilos para páginas: VelloCSS](css.html)
24. [Aplicativos para Android e iPhone](mobile.html)
25. [Jogos para computador e celular](games.html)
26. [LaTeX: fórmulas e documentos](latex.html)
27. [PDF: abrir, mostrar, editar e criar](pdf.html)
28. [Um servidor seguro](server.html)
29. [Referência da biblioteca padrão](stdlib.html)
30. [Criptografia pós-quântica: ML-KEM, ML-DSA, SLH-DSA](post-quantum.html)
31. [Bibliotecas escritas em VelloScript: jogos, aplicativos de celular, circuitos quânticos, ciência e mais](velo-libs.html)
32. [Referência das bibliotecas da VelloScript](libs-reference.html)
33. [Pesquisa confiável](research.html)
34. [Funções nativas](native.html)
35. [Otimizações e medições de velocidade](benchmarks.html)
36. [Criar executáveis](executables.html)
37. [Deixar os programas mais rápidos](optimizing.html)
38. [Linha de comando (CLI)](cli.html)
39. [Como o compilador funciona](compiler.html)
40. [Especificação da linguagem](spec.html)
41. [Resumo da linguagem](cheatsheet.html)
42. [Como citar a VelloScript](citing.html)
