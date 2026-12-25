# Changes

## 1.5.0

**A change that can stop old programs:** math needs numbers. `"5" - 2`, `"5" / 2` and `nil + 1` now stop with a clear message (`Cannot do text "5" - int.`) instead of giving 3 or 1. Turn text into a number with `int(x)` or `float(x)`, and give a missing value a default with `x ?? 0`. `+` with text still joins (`"score: " + 10`), and `*` still repeats text and lists.

- `3 in [bigint(3)]` and `match bigint(3) { 3 => ... }` recognize the same whole number, like `==`.
- `5.x` is a Velo error (a number has no fields); `5.abs()` and the other number methods work.
- Maps are faster, above all in executables.
- Docs: math rules, common runtime errors, pairs in loops, `extern js` values, test exit codes.

## 1.4.13

- The offline AI libraries written in Velo: `learn`, `neural`, `vision`, `hearing`, `language` and `agents` (docs/velo-libs.md).

## 1.4.12

- A class field whose value makes another object of the same class gives the right result.
- `var {}` and `let [a, b]` without a value are Velo errors.

## 1.4.11

- Order of evaluation: `x + f()` reads `x` before `f()` runs (1.4.10 got this wrong). Checked by tests/order.mjs.
- `extern js` gives back the JavaScript value itself.
- `int` variables are checked on every change, not only when declared.

## 1.4.10

- `bigint()`, exact-int checks past 2^53, faster math without types, faster start.
- Maps from `maps.merge`, `copy`, `+`, `url`, `regex`, Python and `parallel` cannot be polluted by `__proto__`.

## 1.4.9

- Faster `[float]` lists and object creation.

## 1.4.8

- Private temporary folders per user, `http.serve` survives bad headers, `safe_html` uses a list of allowed tags, maps without `Object.prototype`.
