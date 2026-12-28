# How the numbers in these libraries were obtained and checked

Nothing here runs when you use the libraries. These scripts are the record of
where the tables came from and how the tests know what the right answer is.

They need Python with the libraries that were transcribed:

```
python3 -m venv .venv && . .venv/bin/activate
pip install "scipy==1.18.1" "biopython==1.89" "lifelines==0.30.3" "chempy==0.10.2"
```

| Script | What it does |
|---|---|
| `make_scipy_tables.py` | reads the Cephes coefficients and the CODATA constants out of SciPy and writes `velloscience.velo`'s tables |
| `make_biology_tables.py` | writes `bio_data.json`: the codon tables, nearest-neighbour thermodynamics, BLOSUM62 and the amino-acid tables, taken from Biopython |
| `reference_scipy.py` | runs SciPy and writes `ref.json`: the expected value of every special function, solver, distribution and test |
| `reference_bio_med_chem.py` | runs Biopython, lifelines and chempy and writes `ref2.json` |
| `reference_physics.py` | works out `ref3.json` from `scipy.constants` and the closed-form answers |
| `make_science_test.py` | turns `ref.json` into `science_test.velo` |
| `make_bio_med_chem_tests.py` | turns `ref2.json` into `biology_test.velo`, `medicine_test.velo` and `chemistry_test.velo` |

The tests compare to 1e-9 or tighter. A newer version of one of those libraries
can move the last digits of a value: run the scripts again and look at what
moved before you touch a tolerance. Where a test expects something other than
the reference library's number, the test says so in a comment, with the reason.
