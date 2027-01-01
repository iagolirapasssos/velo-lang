# libs/science — research tools for VelloScript

Six libraries for real scientific work, with the numerical core they all share:

| `use` | What is in it |
|---|---|
| `linalg` | systems, LU, QR, Cholesky, SVD, eigenvalues, pseudo-inverse and exponential of matrices, with SIMD loops |
| `velloscience` | special functions, linear algebra, integration, ODEs (RK45 and BDF), curve fitting, splines, FFT, nine distributions, the usual statistical tests |
| `physics` | mechanics, orbits, relativity, quantum mechanics, statistical mechanics, electromagnetism, waves, uncertainty propagation |
| `chemistry` | the 118 elements, formulas and molar masses, balancing reactions, thermodynamics, acids and bases, kinetics and enzymes |
| `biology` | sequences and the genetic code, melting temperature, protein analysis, alignment, phylogenetics, population genetics, differential expression and networks |
| `medicine` | survival analysis (Kaplan-Meier, Cox), dose-response, pharmacokinetics, epidemiology, diagnostic tests, trial design, meta-analysis, epidemic models |

```velo
use medicine as med
use biology as bio

let km = med.kaplan_meier(times, events)
print("median survival: {km.median()} months")
let fit = med.dose_response(doses, viability)
print("IC50 = {fit.ic50} nM, Hill = {fit.hill}")
print(bio.melting_temp("GTAAAACGACGGCCAGT"))
```

These are research tools. They describe data: they do not diagnose anybody and
they do not decide treatment. What they are for is the arithmetic that sits
under a real study — a survival curve from a trial, an IC50 from a screening
plate, the half-life of a drug, which genes moved between two conditions, how
much of a reactant is left — written so it can run on a laptop, on every core
of a server, or across a cluster.

## Nothing here was invented

Every formula was transcribed from a library that scientists already use, and
every number the tests check comes from running that library, not from
somebody's memory. The sources:

| Source | Licence | What came from it |
|---|---|---|
| [SciPy 1.18.1](https://scipy.org) | BSD-3-Clause | the special functions, `brentq`, Nelder-Mead, `eigh`, `lstsq`, `quad` (Gauss-Kronrod 21), RK45 and BDF, `curve_fit`, the splines, the FFT, the distributions and the statistical tests |
| [Cephes](https://www.netlib.org/cephes/) (Stephen L. Moshier), through SciPy's `xsf` | BSD-3-Clause | the coefficients of `gamma`, `gammaln`, `erf`, `erfc`, `ndtri`, the incomplete gamma and beta functions |
| [Biopython 1.89](https://biopython.org) | Biopython License Agreement | the NCBI codon tables, the nearest-neighbour thermodynamics (`Bio.SeqUtils.MeltingTemp`), the ProtParam tables, BLOSUM62 and the `PairwiseAligner` conventions |
| [lifelines 0.30.3](https://lifelines.readthedocs.io) | MIT | Kaplan-Meier with Greenwood's variance and log-log bands, Nelson-Aalen, the log-rank test, Cox with Efron's handling of ties, the concordance index |
| [chempy 0.10.2](https://github.com/bjodah/chempy) | BSD-2-Clause | the periodic table, formula parsing, balancing by the null space, the water properties (Tanaka 2001, Korson 1969, Bradley-Pitzer 1979) |
| CODATA 2022, through `scipy.constants` | public | every physical constant |
| [Qiskit](https://www.ibm.com/quantum/qiskit) (already in `libs/velloquantum`) | Apache-2.0 | the quantum circuits that `science_quantum_demo.velo` uses |

Papers behind particular functions are named in a comment above them: Dormand
and Prince (1980) for RK45, Shampine and Reichelt (1997) for BDF, Levenberg
(1944) and Marquardt (1963) for `curve_fit`, Gotoh (1982) for affine gaps,
Needleman and Wunsch (1970) and Smith and Waterman (1981) for alignment, Efron
(1977) for Cox's ties, Benjamini and Hochberg (1995) for the FDR, Brandes
(2001) for betweenness, Saitou and Nei (1987) for neighbour joining, Hanley and
McNeil (1982) for the standard error of an AUC, Schoenfeld (1983) for the size
of a survival trial, DerSimonian and Laird (1986) for random effects, Bland and
Altman (1986) for agreement, Onsager (1944) for the critical temperature of the
Ising model.

## How it was checked

`science_test.velo`, `biology_test.velo`, `medicine_test.velo`,
`chemistry_test.velo` and `physics_test.velo` hold about 700 comparisons
against those libraries, most of them to 1e-9 or tighter. `tools/README.md`
says how the reference values are made, so anybody can make them again.

```
npm test                        # runs them with everything else
cd libs/science && velo run medicine_test.velo
```

A handful of tests expect something other than the reference library's number.
Each of those says in a comment what it expects and why — a sharper constant, an
exact root where a textbook used an approximation, a convergence tolerance.

## Many cores, many computers, and quantum hardware

A function sent to `parallel` can use these libraries, so a parameter sweep
spreads over the cores of this computer:

```velo
use parallel
use physics as ph

let curve = await parallel.map(fn(T) = ph.ising_2d(32, T, 400).magnetization,
                               [2.0, 2.1, 2.2, 2.3, 2.4, 2.5])
```

and over a cluster, when each computer runs `velo worker` (see
[docs/parallel.md](../../docs/parallel.md)): the other computers have
VelloScript's own libraries, so the same function runs there unchanged.

```velo
let cluster = parallel.cluster(["10.0.0.11:7070", "10.0.0.12:7070"], token: "...")
let curve = await cluster.map(fn(T) = ph.ising_2d(64, T, 2000).magnetization, temperatures)
```

`science_cluster_demo.velo` does this with three sweeps: temperatures of the
Ising model, a screen of drug candidates, and a scan of reaction rates.

For quantum computers, `use velloquantum` builds the circuits and
`science_quantum_demo.velo` shows the two things that matter here: a variational
eigensolver, where `sp.minimize` drives the circuit's parameters, and the
Hamiltonian of a molecule written down from `chemistry`. The circuits run on the
simulator that comes with the library; to run them on real hardware, send the
same circuit to the machine's own service.
