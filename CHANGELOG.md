# Changes

## Next version

- Pages that use `vellogame` and the other libraries now open with two clicks, without a server: `velo.js` reads `velo-libs.js`, and `velo build --web` writes it.
- `vellogame.quit()` takes the screen of the game out of the page.
- A page with six games to download, and a document reader, in the [guide for web pages](docs/web.md).

## 1.13.0

- **Loops over numbers go to WebAssembly by themselves.** `for` and `while` over numbers and lists of numbers, anywhere in the program, with no types and no `@native`. In the 9 programs measured against C++ `-O2`, ordinary VelloScript went from 5 times the time to 1.45 times; [the page](docs/benchmarks.md) has each one, also the ones that gain nothing. The results, the errors and the order of the sums are the same. `VELO_AUTO=0` turns it off.
- **Faster ordinary code**: lists of lists, comparisons, `==`, `%`, conditions, `len`, `min` and `max` of two values, `for i, x in xs`, `for k, v in map` and queues.
- `parallel` also sends these loops ready to the other cores.
- `@native` accepts the same matrix twice, and lists of `bool` take 8 times less memory there.
- The compiler reads the source 2 to 3 times faster. The total time to compile changes little, because it now also prepares the loops.

## 1.12.0

- In the interactive editor (`velo`), Ctrl+C typed just as `input()` showed its question closed the editor. Now it only stops the program, as it should.
- **`@native` in pages**: a function that calls another `@native` one could be thousands of times slower in the browser in its first calls, because the lists were copied in each inner call. Fixed; and heavy functions now go to WebAssembly after the first slow call, and not after ten.
- **`vellocv`: computer vision with the names of OpenCV**, without installing anything: more than 130 functions, compared with OpenCV 5.0 in almost 300 cases. It opens photos, finds borders, shapes, circles and corners, follows movement, straightens a sheet of paper, reads QR codes in photos and draws (with accents). It is slower than OpenCV, and [the page](docs/vision.md) says how much.
- **`ocr` reads printed text** in scans, screenshots and photos, in Portuguese, English and Spanish, with columns, inclined pages and light letters over dark. The network was trained for VelloScript and runs on the device.
- `jpeg` opens (also progressive ones) and saves JPEG pictures. `qrcode.read` reads the squares of a QR code and corrects the damaged ones.
- `learn.boost` and `learn.boost_numbers`: gradient boosting for tables, also with missing cells. `learn.line` (linear regression), `learn.report_numbers` and `learn.trial_numbers`.
- `neural` trains about 6 times faster with the same results, because it works with many examples at once. New: `neural.norm()` and `predict_all`. Saved networks still open.
- `language.notes`: a search in your documents that answers with a sentence copied from them.
- [Python and C++ in the same program](docs/python-and-cpp.md): a guide in three languages, with four complete programs (`examples/27_python_and_cpp.velo` and `examples/python-cpp`).

## 1.11.1

- [How to cite VelloScript](docs/citing.md): ready citations in ABNT, APA, IEEE and BibTeX, in three languages, and the ORCID of the author.
- The npm package says who the author is.
- No change to the language or to the libraries. It is the first version made to have a DOI from Zenodo.

## 1.11.0

**Changes that can alter the results of old programs**

- **`nan` in the data is never ignored in silence.** `sorted` puts it after the numbers (it used to spoil the order of the others), and `min`, `max`, `stats.median`, `stats.percentile`, `rankdata`, `spearmanr`, `mannwhitneyu` and `kruskal` answer `nan`. Before, `spearmanr([1, nan, 2, 4], [3, 4, 5, 7])` said that the correlation was 1 with p = 0. `stats.clean` takes the missing values out.
- **CSV files keep every digit of a number**: `csv.stringify`, `csv.write` and `frame.save` cut them at 15. `repr(x)` shows them all too; `print` and `str` still show 15. `nan`, `inf` and `-inf` in a CSV are read back as numbers.
- **`random.seed` reaches the tasks of `parallel`**: each item gets its own numbers, the same in every run and with any number of cores. A seed set inside a task no longer passes to the tasks that run after it on the same worker, so set it in the program, not with `pool.each`. `rand()` and `list.shuffled()` follow the seed as well. Seeds that are text, have decimals or do not fit in 32 bits used to be cut (every text was seed 0); each one now has its own sequence.
- `stats.correlation` and `stats.linear_regression` refuse lists of different sizes, `stats.percentile` a `p` outside 0 to 100, and `stats.histogram` a `nan`.
- **`vellogame` follows pygame more closely.** A `Surface` no longer shows what was drawn outside of its borders, `border_radius` is used, a rectangle that moves after it was drawn no longer drags the drawing along, a key held down gives one `KEYDOWN`, `event.key` is the same with Caps Lock (the letter typed is in `event.unicode`), and `run_loop` makes up to 60 steps in a second on faster screens (`fps: 0` uses them all).

**Fixed**

- Student's t lost the tail with many degrees of freedom: t = 10 with 1000 degrees gave p = 0 instead of 1.67e-22, in `ttest_ind`, `pearsonr` and `linregress` too.
- `isf` of a distribution keeps the digits of a small probability: `norm().isf(1e-20)` gave `inf`.
- `binom(...).pmf` and `poisson(...).pmf` have about 13 right digits also for large numbers (they had 9).
- `stats.histogram` works with lists of any size; it stopped with more than about 125,000 values.
- `matrix`: a matrix with small numbers, such as 1e-13, is no longer called singular; `matrix.solve`, `det` and `inverse` accept plain lists; sizes that do not fit are an error.
- `curve_fit` goes on for up to 5000 steps and explains how it ended in `message`: 50 of the 52 nonlinear tests of NIST reach the certified values, before it was 46.
- `solve_ivp` gives the same steps in Node.js 20, 22 and 24.
- `biology.fdr_bh` and `bonferroni` do not count a p-value that is `nan` as a test.
- New installers of VelloScript Studio are only made for a new version: each change of the compiler was replacing the ones of the version already released.

**New**

- **`@native fn`** compiles a function on numbers and lists of numbers to WebAssembly, with SIMD where it cannot change the result. In 9 programs it took on average 1.25 times the time of C++ `-O2`; the ordinary function took 5 times. The results and the errors are the same as without it. See [Native functions](docs/native.md).
- **`linalg`**: LU, QR, Cholesky, SVD, eigenvalues of any matrix, pseudo-inverse, rank, condition number and matrix exponential. `matmul`, `solve`, `inv`, `det` and `eigh` of `velloscience` use its blocked SIMD loops for matrices of 24 rows or more. With 800 rows, `eigh` went from 39 s to 0.7 s, and `matmul` from 1.7 s to 0.1 s.
- **`vellogame` for computers and phones**: the game fills the screen of a phone and is sharp on any screen, a finger works as the mouse, `touch.pad` puts buttons on the screen, `image.load` opens pictures, and a figure drawn many times is kept ready: in our test with 500 figures, each step went from 4.5 ms to 0.9 ms on a computer and from 18.5 ms to 4.4 ms in a slow phone simulated by the browser. It is tested in each change inside Android and the iPhone simulator, with `vellomobile`. `velo run` also shows the pictures next to the program. New guide: [docs/games.md](docs/games.md).
- **`random.generator(seed, stream)`**: independent sequences with 128 bits of state, seven distributions, and a state that can be saved.
- `velloscience.bootstrap` and `permutation_test`, `stats.clean` and `stats.summary`.
- Programs that use the larger libraries start faster: `velo run` keeps the compiled libraries in a private temporary folder (`use velloscience` goes from about 0.22 s to 0.08 s after the first run). `VELO_NO_CACHE=1` turns it off.
- [Reliable research](docs/research.md): missing data, seeds, digits and versions, what was checked and what was not. `CITATION.cff` says how to cite VelloScript.
- [Optimizations and benchmarks](docs/benchmarks.md): what was done for speed, the times next to C++, JavaScript and NumPy, and the programs to repeat them (`bench/native`, `bench/linalg`).

## 1.10.1

- **Files that use each other are an error with a clear message.** When `a.velo` uses `b.velo` and `b.velo` uses `a.velo`, directly or through more files, each waited for the other and the program ended without printing anything. Now `velo run` and `velo build` stop before the program starts, with the whole circle and the line that closes it. New guide, with four ways to undo a circle: [docs/circular-modules.md](docs/circular-modules.md).

## 1.10.0

- **Apps for Android and iPhone that really build**: `velo mobile` makes a new app, the APK, the AAB for the Play Store and the iOS project, or writes a GitHub workflow that builds them for you. The projects are small and use no other package. Twelve plugins work in the phone and in the browser: `App`, `Device`, `Preferences`, `Filesystem`, `Files`, `Share`, `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar` and `LocalNotifications`, and one line adds a plugin of your own. Each change is tested on GitHub inside Android 13, 15 and 17 and the iPhone simulator. Guide in [docs/mobile.md](docs/mobile.md). Before this version, the projects written by `vellomobile` did not build.
- **Signed with care, for the stores of today**: `velo mobile key` makes the key of the app outside of the project, and a file for other people only comes out signed by it; each signed build reads the signature back and stops when the key is for tests, ends too soon or is not the one of the app. The projects target Android 17 (API 37) and build with Xcode 27, and `velo mobile sync` brings newer versions to the projects that exist. `velo mobile info` changes the name, the id of the package, the version and who makes the app.
- **`latex`**: formulas, chemistry (`\ce`), units (`\SI`) and whole LaTeX documents in pages and apps, as MathML with a font of its own, without internet. Guide in [docs/latex.md](docs/latex.md).
- **`pdf`**: opens, shows, edits and makes PDF files in the terminal, in pages and in apps: text, search, pictures, forms, passwords (RC4 and AES), joining and separating, new documents with tables, fonts of your own, and a reader with tools to write, draw and mark. Its pages were compared with those of MuPDF in 47 test files of Mozilla's PDF.js. Guide in [docs/pdf.md](docs/pdf.md).
- **`png`**: opens, draws, cuts, resizes and saves PNG pictures.
- **VelloCSS 1.1** for phones: buttons and fields grow to 48 pixels where the person uses a finger, and `vl-app`, `vl-tabbar`, `vl-sheet` and `vl-slides` make pages that look like an app, with room for the camera and for rounded corners.
- **Density functional theory in `tightbinding`**: `method: "both"` runs plane-wave DFT (PBE or LDA, pseudopotentials for 94 elements, spin, forces, relaxation) with the same atoms and settings as the tight-binding model, and sets the two side by side. Written after [eminus](https://github.com/wangenau/eminus); 22 published reference energies come out the same.
- Faster: operations with bits (`&`, `|`, `^`, `<<`, `>>`) and opening `.zip` files take about half the time.
- The Linux ARM executable is tested on a real ARM machine before each release.

## 1.9.0

- **VelloCSS** (`use vellocss`, `web/vello.css` and the npm package [`vellocss`](packages/vellocss)): a modern style sheet of our own, 13 KB compressed and with no JavaScript. Plain HTML already looks right; classes add more than 40 components; light and dark follow the device; one color makes a whole theme in which every text can be read (WCAG AA, checked by the tests); utility classes are made on demand. Guide in [docs/css.md](docs/css.md), every component in [css.html](https://iagolirapasssos.github.io/velo-lang/css.html).
- **15 new libraries written in VelloScript.** Small ones: `template`, `router`, `i18n`, `machine` (state machines), `cron`, `diff` and `semver`. Larger ones: `charts` (SVG), `frame` (tables of data), `symbolic` (exact algebra, derivatives, integrals and equations), `solver` (linear programs, assignments, puzzles with rules), `robotics` (PID, odometry, Kalman, A*, pure pursuit), `search`, `qrcode` and `zip`. They were checked against other programs: `solver` with SciPy, `qrcode` with jsQR and segno, `zip` with Python and Info-ZIP, `diff` with git, `symbolic` with numeric derivatives of 700 random expressions.
- **Photoemission in `tightbinding`**: `study: {arpes: {on: true}}` gives the bands and a map at one energy as an ARPES detector sees them, for any photon energy, direction and polarization of the light, circular dichroism included. The wave that leaves can come from each atom, solved with density functional theory (`tb_atom`), from a hydrogen-like orbital, from a plane wave, or from the values measured in graphene (Phys. Rev. Research 8, 043081). Checked against the energies of NIST and against exact integrals.

## 1.8.0

- **`velo` opens an editor in the terminal**, like `python` does: it runs each line as you type it, waits for the rest of a block, completes names with Tab, and remembers what you typed on other days. `exit` or `Ctrl+D` leaves. The list of commands is in `velo --help` only; a wrong command shows one line, not the whole list.
- **`vello` is another name for `velo`**: npm and the install scripts put both in place.
- **`velo update`** (or `velo upgrade`) gets the newest version, from npm or as an executable, the way it was installed. A downloaded executable must have the SHA-256 of the release and start on the computer before it takes the place of the old one. `velo update --check` only looks. Each release now has a `release.json` with its version and those SHA-256 values.
- In the interactive editor, `use` works with the libraries and with the files of the folder, a name can be declared again, `type` can be used by the next lines, a bracket inside a text does not open a block, `input()` works, and an error in a timer does not end the session.
- `velo < program.velo` and `echo '...' | velo` run the text that comes in.

## 1.7.0

- **The documentation is in English, Portuguese and Spanish**, at `/docs/`, `/docs/pt/` and `/docs/es/`. Every standard module, built-in function and method now says how it is called and what it does, and there is a [reference of the libraries](docs/libs-reference.md) written in VelloScript. New pages show how to make a [web page with nothing to download](docs/web.md) and a [secure server](docs/server.md).
- **`velo.js` is in the npm package** (`web/velo.js`, with `velo-libs.json` and `velo-pq.mjs`), so a page can load it from a CDN: `https://cdn.jsdelivr.net/npm/velo-lang@1.7.0/web/velo.js`.
- **Libraries with their own names**: `vellogame` (it was `pygame`), `vellomobile` (`capacitor`), `velloquantum` (`qiskit`) and `velloscience` (`scipy`). The old names still work, and the credits to the original projects stay in the libraries and in THIRD-PARTY-NOTICES.md.
- **Fixed** in the science libraries: `physics.ising_2d` left out half of the neighbours of each spin and gave wrong magnetizations (it now matches the exact result of Onsager); `physics.tunneling_probability` works for energies at or above the top of the barrier; the interval of the bias in `medicine.bland_altman` uses Student's t instead of the normal curve.
- **From JavaScript to VelloScript**: `velo convert app.js` (or a folder) writes the VelloScript version, with the comments and the layout of the original, and lists the lines where the two languages may differ. `velo-lang/convert/watch` warns, while the converted program runs, where it gives a different answer than JavaScript would.
- **Vite**: `velo-lang/vite` is a plugin that builds pages and workers written in VelloScript, with npm packages, styles, JavaScript files, live reload and source maps (new compiler target `esm`, new package entries `velo-lang/vite`, `velo-lang/runtime` and `velo-lang/convert`).
- **Getters and setters** in classes: `get area() = ...` and `set area(v) { ... }`.
- **Richer patterns**: other names, defaults, rests and patterns inside patterns (`let {a as x, b = 1, c as [d], ...rest} = m`), also in parameters and in `for`. `_` more than once in a list pattern skips places.
- `await use "./file"` and `await use js "pkg"` load a file or a package only when the line runs.
- New operators: `>>>`, `??=`, `&=`, `|=`, `^=`, `<<=`, `>>=` and `>>>=`.
- New built-ins: `same(a, b)` (the very same value), `is_object(x)` and `to_js(x)` (ordinary JavaScript objects for packages that ask for them).
- Texts inside the `{...}` of a text can have `{...}` with quotes of their own, and functions with several lines work there.
- **Fixed**: `==` between two objects of a class compares every field they have. Fields made only in `init` or in a method (`self.x = x`, not written in the class) were left out, so `A(1) == A(2)` could be true.
- **Fixed**: `obj[name](x)` calls the method with its object, like `obj.name(x)`. The method lost its `self` (and JavaScript objects their `this`).
- `use js "pkg" { default as x }` works for packages that have only a default export, and JavaScript code can make objects of VelloScript classes with `new`.
- More names of the browser can be used directly: `ResizeObserver`, `AudioContext`, `OffscreenCanvas`, `RTCPeerConnection`, `location`, `Uint16Array` and others.
- **Science libraries** (`libs/science`): `velloscience`, `physics`, `chemistry`, `biology` and `medicine`, for real research work — special functions, linear algebra, integration, stiff and non-stiff ODEs, curve fitting, splines, FFT, nine distributions and the usual statistical tests; mechanics, orbits, relativity, quantum mechanics and statistical mechanics; the 118 elements, molar masses, balancing reactions, acids and bases, kinetics and enzymes; sequences, the genetic code, melting temperature, protein analysis, alignment, phylogenetics, population genetics, differential expression and networks; survival analysis (Kaplan-Meier, Nelson-Aalen, log-rank, Cox), dose-response, pharmacokinetics, epidemiology, diagnostic tests, trial design, meta-analysis and epidemic models. Nothing was invented: every formula was transcribed from SciPy, Cephes, Biopython, lifelines or chempy, each is credited in `libs/science/README.md`, and about 700 comparisons against those libraries check the answers to 1e-9 or tighter. They are research tools: they describe data, they do not diagnose anybody.
- **Tight binding** (`use tightbinding`, in `libs/tightbinding`): electrons, light, currents, forces and vibrations of crystals, sheets, ribbons, nanotubes, tori, wires, dots and molecules. Slater-Koster rules from s to f, overlap, spin-orbit coupling, self-consistent charges, Hubbard U, electric and magnetic fields, doping and defects, exact and Chebyshev solvers, 23 parameter sets with their papers, Wannier90 and DFT files, and a written paper in LaTeX, Markdown or HTML. States next to the gap on each atom, bands over the whole Brillouin zone, and sweeps of the gap against a width, a strain or a field. Checked against the published values (graphene, silicon, diamond, III-V, MoS2, nanotubes, Landau levels, Haldane's model, and the ribbons and sheets of opened C60 of Phys. Rev. B 95, 195124). It is the engine of the VelloTB research IDE. It also writes SIESTA, Quantum ESPRESSO and VASP input files, and sets the distance between layers. It measures and sets the distance between any two atoms, makes the clouds of a state, a spin or a charge and saves them as cube files, and does its large products in WebAssembly. A Hubbard U written in the study now wins over the one of the model, which was used before. The magnetic field can point anywhere in wires, tubes and molecules (`direction`, `turn`), and `tb.tube`, `tb.kp_levels`, `tb.kp_gap` and `tb.kp_edge` are the k·p theory of carbon nanotubes in a field (Ajiki and Ando, J. Phys. Soc. Jpn. 65, 505), checked against tight binding for zigzag, armchair and chiral tubes. Hoppings can come from a paper, from the orbitals themselves (extended Hückel) or from a table pasted as text.
- `use physics` moved from `libs/extra` to `libs/science` and grew (CODATA 2022 constants, orbits, relativity, quantum mechanics, statistical mechanics, electromagnetism, waves, uncertainty propagation). Everything that was there before still works the same way.
- **A function sent to `parallel` can use the modules the file brings in with `use`**: VelloScript's own libraries (`use velloscience`, `use physics`, `use velloquantum`) and your own files. The worker loads the same module itself, so a parameter sweep over the science libraries runs on every core. On a cluster, VelloScript's own libraries travel too: `velo worker` compiles the ones a job names before it runs it. A function that uses one of your own files on a cluster says so, instead of failing on the other computer. Inside `velo build --exe` the workers get the source of the compiled files, which they could not import from the executable before.
- The type checker finds a line that starts with an operator: `return a` followed by a line `+ b * c` does not continue the first line, it works out a value and throws it away. `velo check` reports it, `run` and `build` warn. The value of a block (`if x { "adult" } else { "minor" }`) is not reported.

## 1.6.9

- An enum value made inside a `parallel` task comes back with its own value: with `enum W { A = i }` the tasks gave `[1, 1, 1]` for 1, 2 and 3. A value of an enum declared in a function comes back as the same value that was sent.
- `t.Id?` and `t.Id | nil` work when `Id` is a type alias of another file: `f(5)` was refused with "'b' should be t.Id | nil".
- A `var` with a class, enum, list, map or optional type is checked every time it changes, as the documentation says: with `var a: Box = Box()`, `a = nil` is an error. Only `int`, `float`, `str` and `bool` were checked.
- `Error` can be a type and a parent: `fn f(e: Error)`, `e is Error` and `class NotFound extends Error { path: str = "" }`. `Date`, `Buffer`, `RegExp` and other JavaScript classes can be types too (in 1.6.7 and 1.6.8 they stopped the program from compiling).
- `velo check` checks the local files that the program uses, not only the first one.
- The type checker follows names from file to file: aliases made of other types (`pub type Shape = Box | Color`), an object of the wrong class or enum (`t.Box()` for a `t.Color`), and calls to functions and classes of other files (`t.area(5)`). `a + b` with objects of another file's class that has `op_add` is no longer reported as a problem.
- Each file of a program is read and parsed once: a program of 150 files that share a big one builds in 0.3 s instead of 6 s.
- `fn f(...a, b)` and `...a = 1` are clear errors when the program is compiled.
- Long chains of `else if`, blocks inside blocks and long method chains no longer count as deep expressions.

## 1.6.8

- The type checker knows the pub classes, enums and types of the local files a program uses: with `use "./shapes" as s` and `fn area(b: s.Box)`, `area(5)` is a type problem in `velo check` (and a warning in `run` and `build`). The same holds for `use "./shapes" { Box }`, for enums (`s.Color`) and for type aliases (`s.Size`), in arguments, variables and results. A subclass of `s.Box` is accepted.

## 1.6.7

- An enum declared inside a function is no longer kept in memory for ever at each call (300 000 calls: 269 MB in 1.6.6, under 4 MB now).
- An enum made inside a `parallel` task comes back as itself (`W.A` came back as another enum's `A`), and inside a task `C.A == C.A` is `true` and a set of two `C.A` has one item. Each enum is known by its name and the place where it is declared.
- `extern py` and `extern cpp` outside an `async fn` are a clear error when the program is compiled and in `velo check` (they gave "Unexpected reserved word" when the program ran).
- A very long expression, like a sum of thousands of terms on one line, is a clear error that says how to split it, instead of "Maximum call stack size exceeded". Up to 1 200 levels work.
- A type name that does not exist (`let x: Nada = 1`, `fn f(x: Nada)`) is an error when the program is compiled, `let x: t.Nada` too, and `let x: t.Box = 1` is checked when the program runs.

## 1.6.6

- `deepcopy` of a `Buffer` makes a real copy: in 1.6.5 a change to the copy changed the original.
- `parallel.map` with big lists is as fast as in 1.6.4 again, and `deepcopy` of a list of numbers or text is several times faster. Data with no enum in it is sent as it is.
- `parallel.map` works again with a list that holds itself, and with the same list twice in one task when it has enum values.
- Two enums with the same name in two files stay apart in `parallel.map`.
- `velo check` finds `t.Nada`, a type that the other file does not have, as `run` and `build` do.
- The message for `t.Nada` names the real file (`tq.vello`, not `tq.velo`).

## 1.6.5

- A type alias can be used from another file: `pub type Id = int | str` and then `use "./types" { Id }` or `t.Id`, checked while the program runs (it stopped correct programs with "should be undefined").
- `fn f(t: t.Box)`: a parameter with the name of a module no longer hides the module's type.
- `t.Nada`, a type that the other file does not have, is an error when the program is compiled.
- `copy` and `deepcopy` keep enum values as they are (`deepcopy(C.A) == C.A`), and `deepcopy` keeps the class of objects.
- Enum values can go to `parallel.map` and come back as the same values. A value that cannot go to the workers is a clear error instead of a program that never ends.

## 1.6.4

- An enum works as a type of a parameter, variable, result or field: `fn f(c: Color)` no longer stops with "should be [object Object]", and `Color.Red is Color` is `true`.
- A type alias is checked while the program runs: with `type Id = int | str`, `fn f(x: Id)` refuses a list.
- A class or enum of a module imported with an alias can be a type: `use "./shapes" as t` and then `fn f(b: t.Box)`.

## 1.6.3

- A class can be the type of its own field, and a field can use a class written further down: `class Node { next: Node? = nil }` (it was "Cannot access 'Node' before initialization").
- Giving a value to a typed field is about 10 times faster than in 1.6.2 (more in some loops): as fast as in 1.6.1, now with the check.
- Typed fields are now checked in every form of assignment: `p.n += 0.5`, `xs[0].s = v`, `f().s = v`, `p["s"] = v`, `[p.s] = [v]`, and on objects of classes from other files. `[a, b] = ...` also checks typed variables, and works with negative indexes (`[xs[0], xs[-1]] = [xs[-1], xs[0]]`).
- `xs[i] = v` on a list made with `let xs = [...]` or received as `xs: [int]` is faster (a sieve of primes takes about a third less time).
- An empty `return` in a `-> int` function is an error, like reaching its end.
- `xs.sort(x => x.age)` sorts by a key; with two parameters the function compares, as before.
- Impossible days with a time or with `/` (`"2026-02-30T10:00"`, `"2026/02/30"`) are errors too.
- `...xs` outside a list, a map or a call is a clear error; `stats` accepts `bigint`; "got nil nil" is now "got nil".

## 1.6.2

- The type checker no longer reports correct programs whose lists change their items (`memo = [nil] * 6` and then `memo[i] = ...`, `xs.append(...)`, lists changed by a function), or whose variables change through `[a, b] = ...` or an `extern` block.
- A result type is now always checked while the program runs: `fn f(x: int) -> str { return x }` is an error, and so is a `-> int` function that reaches its end without `return`.
- A typed field is checked when it gets a new value: `p.s = 1` on a `str` field is an error.
- `xs.sort()` orders numbers as numbers (`[10, 2, 1]` gives `[1, 2, 10]`; it used to give `[1, 10, 2]`) and refuses mixed values like `sorted` does.
- `stats.mean`, `median`, `variance`, `stdev`, `percentile` and the others need numbers: `stats.mean([1, "2"])` is an error instead of 6.
- `date.parse("2026-02-30")` is an error instead of March 2.
- `use "./tools"` finds `tools.vello` when there is no `tools.velo`.
- `{b: ...other}` is a clear error instead of broken JavaScript.
- `velo --help` shows `--strict`; the npm package and the standard library page use the name VelloScript.

## 1.6.1

- Velo is now called VelloScript, and Velo Studio is VelloScript Studio. Programs, the `velo` command, the npm package `velo-lang` and the address of the website stay the same. VelloScript Studio keeps its settings and extensions.
- Program files can also end in `.vello` (`.velo` keeps working): `velo run app.vello`, `use "./tools.vello"`, `*_test.vello`.
- `date.year`, `date.format`, `date.add_days` and the other date functions also take a text date like `"2026-03-05"` (what `date.today()` gives), and say clearly when they get something that is not a date.
- A `{` in a text that never closes now says so at the right line (`"{bad"` used to point at line 1 with "Unterminated string"). For the character itself, write `\{`.

## 1.6.0

- New: a type checker. Before a program runs, Velo finds values that can never fit a written type (also item types of lists), calls with a wrong argument, too many arguments or a missing one, results that do not fit the return type, math and comparisons that cannot work, calls to things that are not functions, and methods a class does not have. It only reports what is sure to fail. See [Errors](docs/errors.md#type-problems).
- A change that can stop old programs: `velo check` now exits with 1 when it finds a type problem. `velo run` and `velo build` only warn, unless you add `--strict`.
- `compile()` returns the problems in `warnings`.

## 1.5.3

- Velo is now under the Apache License 2.0 (LICENSE and NOTICE), in place of the Velo License 1.0. Versions up to 1.5.2 keep the Velo License 1.0. Programs you write in Velo are still yours, with no conditions.

## 1.5.2

- `xs[i] = v` past the end of a list is an `IndexError` (it used to leave holes in the list); `xs[len(xs)] = v` still adds an item.
- New: the [language specification](docs/spec.md), with the rules for what each kind of version may change, and a list of [what Velo has](docs/features.md).
- Each change is now also tested against programs written in Velo (Cordel and VeloGPT) before it is released.
- README: shorter, with an animation of an error and its fix; CONTRIBUTING.md and issue forms.

## 1.5.1

- Dates: `date.parse("2026-03-05")` and `date.today()` use the local calendar (in Brazil the date no longer goes back a day).
- `"são joão".title()` gives `São João`.
- `validate.is_cnpj` and `format_cnpj` accept the new CNPJ with letters (from July 2026).
- Comparisons follow the same rule as math: `nil < 1`, `"5" < 6` and `sorted([3, "10", 2])` are errors; `sqrt`, `abs`, `round`, `floor`, `ceil`, `sign` and bit operations need numbers.
- `bigint(7) / 2` is `3.5` (`/` is always exact); `bigint(2) ** -1` is `0.5`.
- Emoji in names are a Velo error (they made invalid JavaScript); in text they still work.
- `language.feeling`: neutral sentences stay neutral ("Dois mais dois são quatro", "um solo de guitarra"); short word roots no longer match. `language.chat().answer` answers only when it is at least 45% sure (it was 30%), otherwise it gives the `other` text.
- Docs: comparisons, dates, operator methods `op_div`, `op_pow`, `op_neg`, sizes and module counts.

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
