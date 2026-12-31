<!-- translated from docs/latex.md, sha256 51feb227b3cc4adf -->

# LaTeX: fórmulas y documentos

`use latex` muestra fórmulas, química, unidades y documentos LaTeX enteros en páginas web y en [aplicaciones](mobile.html). Funciona sin internet, y las fórmulas son texto de verdad: se pueden seleccionar, ampliar y leer en voz alta.

## Una fórmula

```velo
use latex

print(latex.math(r"\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}"))
```

Escribe el texto con `r"..."`, para que cada `\` quede como está. El resultado es MathML, que los navegadores dibujan solos.

## Las fórmulas de una página

Escríbelas entre `$ $` o `\( \)` en medio de una línea, y entre `$$ $$` o `\[ \]` cuando van solas:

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

`render` también pone la fuente de matemáticas en la página, para que todo dispositivo muestre el mismo dibujo.

## Un documento entero

```velo
use latex
use fs

let source = fs.read("report.tex")
fs.write("report.html", latex.to_html(source, {page: true, lang: "en"}))
print(latex.problems(source))
```

Entiende secciones con números e índice, listas, tablas, figuras, teoremas, demostraciones, notas al pie, `\label` y `\ref`, bibliografía, `\newcommand`, acentos como `\'a`, y los idiomas de `lang` para palabras como Figura y Tabla.

`problems` da la lista de lo que no se entendió. Cada uno también aparece en rojo en la página, y el resto del documento se muestra.

## Lo que conoce

| Tema | Ejemplos |
|---|---|
| Matemáticas | `\frac`, `\sqrt`, `\sum`, `\int`, `\lim`, `\left( \right)`, `\overbrace`, `\binom`, acentos y todas las letras griegas |
| Tablas de números | `matrix`, `pmatrix`, `bmatrix`, `cases`, `array`, `align`, `gather`, `split` |
| Letras | `\mathbb`, `\mathcal`, `\mathfrak`, `\mathbf`, `\text`, `\textcolor` |
| Química | `\ce{2H2 + O2 -> 2H2O}`, `\ce{SO4^2-}`, `\ce{A <=>[k] B}` |
| Unidades | `\SI{9.81}{m/s^2}`, `\num{6.02e23}`, `\ang{30}` |

## Comandos tuyos

```velo
use latex

print(latex.math(r"\R^2 \to \R", false, {R: r"\mathbb{R}"}))
```

En `render` y en `to_html`, usa la opción `macros` de la misma manera.

## Límites

- No es un TeX: los paquetes con dibujos, como TikZ, no funcionan.
- El navegador debe conocer MathML: Chrome y Edge de 2023 en adelante, Firefox y Safari.
- Todo lo que viene en el texto se vuelve seguro, así que un texto escrito por otra persona no se convierte en código en tu página.
