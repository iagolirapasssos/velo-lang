# Extra libraries

Eight small libraries written in VelloScript. Each one is a module: `use validate`, `use fraction`, and so on.

| Module | What it does |
|---|---|
| `validate` | e-mail, URL, IPv4, UUID, hex color, strong password, Brazilian CPF, CNPJ, CEP and phone numbers, formatters and a declarative `Schema` |
| `fraction` | exact rational numbers (`Fraction`), reduced automatically, with `+`, `-`, `*`, `==`, `from_float` (continued fractions) and `parse` |
| `complex` | complex numbers (`Complex`) in rectangular and polar form, conjugate, modulus, argument, power, root and exponential |
| `cache` | `LRUCache` (with hit/miss counts), `TTLCache` (entries that expire) and `memoize` |
| `markdown` | Markdown to HTML (`to_html`, with escaping), table of contents (`toc`), plain text (`strip`) and `frontmatter` |
| `cli` | command line arguments in the POSIX/GNU style (`--key=value`, `--no-flag`, `-abc`, `--`) and an `App` builder with typed options and `--help` |
| `physics` | SI constants and formulas: kinematics, projectile motion, dynamics, energy, gravitation, circuits, optics and thermodynamics |
| `trie` | prefix tree (`Trie`) with sorted autocomplete, optional case-insensitive search and fuzzy search (Levenshtein distance) |

The Markdown syntax is the one created by John Gruber (https://daringfireball.net/projects/markdown/); the Levenshtein distance is named after Vladimir Levenshtein.

```velo
use validate
use fraction
use physics

print(validate.is_cpf("529.982.247-25"))
print(fraction.create(1, 2) + fraction.create(1, 3))
print(physics.projectile(20.0, 45.0))
```

Tests: `velo run libs/extra/extra_test.velo`

The VelloScript version is part of VelloScript and uses the Apache License 2.0: see [LICENSE](../../LICENSE).
