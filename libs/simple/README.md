# Simple libraries

Seven small libraries written in VelloScript, each one for one thing.

| Module | What it does |
|---|---|
| `template` | pages, e-mails and other texts from a model: `{{ name }}`, `{% if %}`, `{% for %}`, filters, parts; safe for HTML, and it cannot run code |
| `router` | which function answers each address, for `http.serve` and for pages |
| `i18n` | texts in many languages, plurals, numbers, money and dates |
| `machine` | state machines, with conditions and a drawing in Mermaid |
| `cron` | times that repeat, as in `30 7 * * mon-fri` |
| `diff` | changes between texts (the method by Eugene W. Myers) and patches that `git apply` understands |
| `semver` | version numbers and ranges, after [semver.org](https://semver.org) |

Tests: `velo run libs/simple/simple_test.velo`

Apache License 2.0: see [LICENSE](../../LICENSE).
