<!-- translated from docs/latex.md, sha256 51feb227b3cc4adf -->

# LaTeX: fórmulas e documentos

`use latex` mostra fórmulas, química, unidades e documentos LaTeX inteiros em páginas web e em [aplicativos](mobile.html). Funciona sem internet, e as fórmulas são texto de verdade: podem ser selecionadas, ampliadas e lidas em voz alta.

## Uma fórmula

```velo
use latex

print(latex.math(r"\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"))
```

Escreva o texto com `r"..."`, para que cada `\` fique como está. O resultado é MathML, que os navegadores desenham sozinhos.

## As fórmulas de uma página

Escreva entre `$ $` ou `\( \)` no meio de uma linha, e entre `$$ $$` ou `\[ \]` quando ficam sozinhas:

```html
<div id="lesson">
  <p>The area of a circle is $\pi r^2$, and water is \(\ce{H2O}\).</p>
  <p>$$\int_0^1 x\,dx = \frac{1}{2}$$</p>
</div>
```

```velo
use latex

latex.render("#lesson")
```

`render` também põe a fonte de matemática na página, para que todo aparelho mostre o mesmo desenho.

## Um documento inteiro

```velo
use latex
use fs

let source = fs.read("report.tex")
fs.write("report.html", latex.to_html(source, {page: true, lang: "en"}))
print(latex.problems(source))
```

Ela entende seções com números e sumário, listas, tabelas, figuras, teoremas, demonstrações, notas de rodapé, `\label` e `\ref`, bibliografia, `\newcommand`, acentos como `\'a`, e os idiomas de `lang` para palavras como Figura e Tabela.

`problems` dá a lista do que não foi entendido. Cada um desses também aparece em vermelho na página, e o resto do documento é mostrado.

## O que ela conhece

| Assunto | Exemplos |
|---|---|
| Matemática | `\frac`, `\sqrt`, `\sum`, `\int`, `\lim`, `\left( \right)`, `\overbrace`, `\binom`, acentos e todas as letras gregas |
| Tabelas de números | `matrix`, `pmatrix`, `bmatrix`, `cases`, `array`, `align`, `gather`, `split` |
| Letras | `\mathbb`, `\mathcal`, `\mathfrak`, `\mathbf`, `\text`, `\textcolor` |
| Química | `\ce{2H2 + O2 -> 2H2O}`, `\ce{SO4^2-}`, `\ce{A <=>[k] B}` |
| Unidades | `\SI{9.81}{m/s^2}`, `\num{6.02e23}`, `\ang{30}` |

## Comandos seus

```velo
use latex

print(latex.math(r"\R^2 \to \R", false, {R: r"\mathbb{R}"}))
```

Em `render` e em `to_html`, use a opção `macros` do mesmo jeito.

## Limites

- Ela não é um TeX: pacotes com desenhos, como o TikZ, não funcionam.
- O navegador precisa conhecer MathML: Chrome e Edge de 2023 em diante, Firefox e Safari.
- Tudo o que vem no texto é tornado seguro, então um texto escrito por outra pessoa não vira código na sua página.
