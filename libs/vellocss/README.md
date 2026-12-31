# VelloCSS

A modern style sheet, its themes and its utility classes, all made in VelloScript.

| File | What it holds |
|---|---|
| `vellocss_sheet.velo` | the CSS of the base and of the components |
| `vellocss.velo` | colors, themes, utility classes, and the functions for pages |
| `vellocss_test.velo` | the tests: `velo run libs/vellocss/vellocss_test.velo` |

`npm run bundle` makes from them `web/vello.css` (in the `velo-lang` package and on the website) and the npm package [`packages/vellocss`](../../packages/vellocss). The guide is [docs/css.md](../../docs/css.md).

The colors use OKLab, the color space by [Björn Ottosson](https://bottosson.github.io/posts/oklab/).

Apache License 2.0: see [LICENSE](../../LICENSE).
