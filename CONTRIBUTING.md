# Contributing to VelloScript

Thank you for helping. VelloScript is small and young, so every bug report, test and idea counts.

## Report a bug

Open an [issue](https://github.com/iagolirapasssos/velo-lang/issues/new/choose) with:

- the VelloScript version (`velo version`) and your system;
- the smallest program that shows the problem;
- what you expected and what happened (copy the whole message).

A security problem (for example, a way to run code on someone else's computer) should not go in a public issue. Use [a private report](https://github.com/iagolirapasssos/velo-lang/security/advisories/new) instead.

## Suggest a feature

Open an issue with the "Idea" form. Say what you want to write in VelloScript and why the current way is hard. A short example of the code you wish you could write helps a lot.

## Change the code

```sh
git clone https://github.com/iagolirapasssos/velo-lang.git
cd velo-lang
npm install
npm test
node src/cli/velo.js run examples/01_hello.velo
```

Where things are:

| Folder | What it holds |
|---|---|
| `src/compiler/` | lexer, parser, checks and code generator |
| `src/runtime/` | built-in functions, standard modules, bridges to Python and C++ |
| `src/cli/` | the `velo` command |
| `libs/` | libraries written in VelloScript (`use learn`, `use vellogame`...) |
| `docs/` | the documentation, published on the website |
| `tests/` | `run.mjs` (programs and their output), `unit.mjs`, `order.mjs` (order of evaluation), `docs.mjs`, `examples.mjs`, `libs.mjs`, `security.mjs`, `ui.mjs` |

Before a pull request:

1. Add a test for what you changed. A bug fix usually goes in `tests/cases/regressions.velo` with its output in `regressions.out`.
2. Run `npm test`. Everything must pass.
3. Update the documentation in `docs/` when the change is visible to people who write VelloScript, and add a line to `CHANGELOG.md`.
4. The documentation is in three languages: `docs/*.md` (English, the source), `docs/pt/` and `docs/es/`. When you change an English page, change its two translations too, then run `node scripts/docs-i18n.mjs stamp`. If you cannot write one of them, leave it: the page keeps working and shows a notice that points to the English one.
5. A new function of a standard module or of a library in `libs/` needs a line in `docs/reference/`: `npm test` says which one is missing.
6. Keep messages in the three languages (English, Portuguese, Spanish) when you add one: compiler messages are in `src/compiler/i18n.js`, runtime messages in `src/runtime/core.js`.

## Style

- Plain JavaScript (ES modules), no build step for the compiler and runtime.
- Error messages say what went wrong and what to do, in plain words.
- No emoji in the interface, messages or docs.

## License

By sending a contribution you agree that it is shared under the project's license, the [Apache License 2.0](LICENSE).

## The book

`docs/book/pt/` is a course that teaches programming with VelloScript, one file for each chapter. The site publishes it in the Book tab of the documentation. The programs are real: what each one shows is written below it by `node scripts/book.mjs write`, and `npm test` fails when a result changes. The comment at the top of `scripts/book.mjs` lists the words that can follow ```` ```velo ````. A translation goes in `docs/book/en/` or `docs/book/es/`, with the same file name; the chapters without one open in Portuguese.
