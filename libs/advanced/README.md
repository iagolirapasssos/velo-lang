# Advanced libraries

Eight larger libraries written in VelloScript.

| Module | What it does | How it was checked |
|---|---|---|
| `charts` | bar, line, area, scatter, histogram and pie charts as SVG | in a browser, light and dark |
| `frame` | tables of data: CSV, filters, groups, joins, pivots, statistics | known answers |
| `symbolic` | exact algebra, derivatives, integrals, equations, Taylor series, LaTeX | 700 random expressions against numeric derivatives |
| `solver` | linear programs (simplex), whole numbers (branch and bound), assignments (Hungarian method), knapsack, routes, puzzles | 400 programs and 400 assignments against SciPy |
| `robotics` | PID, odometry, line sensors, filters, A*, pure pursuit, arms | known answers and simulated robots |
| `search` | search with BM25, accents, typing mistakes and beginnings of words | known answers |
| `qrcode` | QR codes, versions 1 to 40, all levels; Wi-Fi, contacts and Pix | read back with jsQR; the pictures of segno; the example of the Central Bank of Brazil |
| `zip` | DEFLATE, GZIP and ZIP | files opened by Python, `unzip` and `gunzip`, and the other way round |

What they do not do: `zip` does not open ZIP64 files or files with a password; `symbolic` knows the common integrals and gives `nil` for the others; `solver.round_trip` gives a good route, not always the best; `robotics` was tested in simulation, not on a real robot.

Credits: `qrcode` follows [QR Code generator](https://www.nayuki.io/page/qr-code-generator-library) by Project Nayuki (MIT); see [THIRD-PARTY-NOTICES.md](../../THIRD-PARTY-NOTICES.md).

Tests: `velo run libs/advanced/advanced_test.velo`

Apache License 2.0: see [LICENSE](../../LICENSE).
