# LaTeX: formulas and documents

`use latex` shows formulas, chemistry, units and whole LaTeX documents in web pages and in [apps](mobile.html). It works without internet, and the formulas are real text: they can be selected, enlarged and read aloud.

## One formula

```velo
use latex

print(latex.math(r"\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"))
```

Write the text with `r"..."`, so that each `\` stays as it is. The result is MathML, which browsers draw by themselves.

## The formulas of a page

Write them between `$ $` or `\( \)` in the middle of a line, and between `$$ $$` or `\[ \]` when they stand alone:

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

`render` also puts the font of mathematics in the page, so that every device shows the same drawing.

## A whole document

```velo
use latex
use fs

let source = fs.read("report.tex")
fs.write("report.html", latex.to_html(source, {page: true, lang: "en"}))
print(latex.problems(source))
```

It understands sections with numbers and a table of contents, lists, tables, figures, theorems, proofs, footnotes, `\label` and `\ref`, a bibliography, `\newcommand`, accents such as `\'a`, and the languages of `lang` for words such as Figure and Table.

`problems` gives the list of what was not understood. Each of those also appears in red in the page, and the rest of the document is shown.

## What it knows

| Subject | Examples |
|---|---|
| Mathematics | `\frac`, `\sqrt`, `\sum`, `\int`, `\lim`, `\left( \right)`, `\overbrace`, `\binom`, accents and all the Greek letters |
| Tables of numbers | `matrix`, `pmatrix`, `bmatrix`, `cases`, `array`, `align`, `gather`, `split` |
| Letters | `\mathbb`, `\mathcal`, `\mathfrak`, `\mathbf`, `\text`, `\textcolor` |
| Chemistry | `\ce{2H2 + O2 -> 2H2O}`, `\ce{SO4^2-}`, `\ce{A <=>[k] B}` |
| Units | `\SI{9.81}{m/s^2}`, `\num{6.02e23}`, `\ang{30}` |

## Commands of yours

```velo
use latex

print(latex.math(r"\R^2 \to \R", false, {R: r"\mathbb{R}"}))
```

In `render` and in `to_html`, use the option `macros` in the same way.

## Limits

- It is not a TeX: packages with drawings, such as TikZ, do not work.
- Browsers need to know MathML: Chrome and Edge from 2023 on, Firefox and Safari.
- Everything that comes in the text is made safe, so a text written by another person does not become code in your page.
