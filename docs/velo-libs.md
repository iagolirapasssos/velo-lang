# Libraries written in VelloScript

Besides the standard modules, VelloScript comes with libraries written in VelloScript itself. They live in the [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) folder of the repository, and you load them by name, like a standard module. They work with `velo run`, in programs made with `velo build` and `velo build --exe`, and in the playground.

| Library | What it does | Based on |
|---|---|---|
| `velloscience` | special functions, linear algebra, integration, ODEs (RK45, BDF), curve fitting, splines, FFT, distributions, statistical tests | [SciPy](https://scipy.org) and [Cephes](https://www.netlib.org/cephes/) (Stephen L. Moshier) |
| `physics` | constants (CODATA 2022), mechanics, orbits, relativity, quantum mechanics, statistical mechanics, electromagnetism, waves, uncertainty | `scipy.constants` |
| `chemistry` | the 118 elements, formulas and molar masses, balancing reactions, thermodynamics, acids and bases, kinetics, enzymes | [chempy](https://github.com/bjodah/chempy) |
| `biology` | sequences and the genetic code, melting temperature, protein analysis, alignment, phylogenetics, population genetics, differential expression, networks | [Biopython](https://biopython.org) |
| `medicine` | survival analysis (Kaplan-Meier, Cox), dose-response, pharmacokinetics, epidemiology, diagnostic tests, trial design, meta-analysis, epidemics | [lifelines](https://lifelines.readthedocs.io) |
| `tightbinding` | the tight-binding method for materials: bands, optics, transport, forces, phonons, doping, nanotubes, 23 published parameter sets | |
| `velloquantum` | quantum circuits, statevector simulation, Grover, QFT, teleportation | [Qiskit](https://github.com/Qiskit/qiskit) by IBM and the Qiskit community |
| `vellogame` | 2D games: surfaces, drawing, sprites, collisions, keyboard and mouse, game loop | [pygame](https://www.pygame.org) by Pete Shinners and the pygame community |
| `vellomobile` | [apps for Android and iPhone](mobile.html): `velo mobile` and the plugins | [Capacitor](https://github.com/ionic-team/capacitor) by the Ionic team (Drifty Co.) |
| `learn` | trees, forests, most similar examples, gradient boosting, logistic and linear regression, groups, reports | |
| `neural` | small neural networks for pictures, sounds and numbers | |
| `vision` | movement, colors, gestures and drawings | |
| `vellocv` | [computer vision](vision.html) with the names of OpenCV: filters, contours, perspective, QR codes, drawing | names and results of [OpenCV](https://opencv.org) |
| `ocr` | [text in pictures](vision.html): scans, screenshots and photos | |
| `hearing` | notes, claps, words and noises that you teach | |
| `language` | feelings, language, chat bot, summaries, answers from your documents (en, pt, es) | |
| `agents` | characters that learn by playing: rewards, evolution, thinking ahead | |
| `validate` | e-mail, URL, CPF, CNPJ (also the new one with letters, from July 2026), CEP, phone numbers, schemas | |
| `fraction` | exact fractions | |
| `complex` | complex numbers | |
| `cache` | LRU and expiring caches, `memoize` | |
| `markdown` | Markdown to HTML, table of contents, plain text | |
| `cli` | command line arguments and `--help` | |
| `trie` | prefix tree, autocomplete, fuzzy search | |
| `vellocss` | [VelloCSS](css.html): a modern style sheet, themes from one color, utility classes | |
| `latex` | [LaTeX](latex.html): formulas, chemistry, units and documents, as MathML and HTML | |
| `pdf` | [PDF](pdf.html): open, show, edit, fill in and make files | |
| `png` | open, draw and save PNG pictures | |
| `jpeg` | open and save JPEG pictures | ITU-T T.81 |
| `charts` | bar, line, area, scatter, histogram and pie charts as SVG, light and dark | |
| `frame` | tables of data: CSV, filters, groups, joins, pivots, statistics | |
| `symbolic` | exact algebra: simplify, derivatives, integrals, equations, LaTeX | |
| `solver` | linear programs, whole numbers, assignments, knapsacks, routes, puzzles with rules | |
| `robotics` | PID, odometry, line sensors, Kalman filter, A* paths, pure pursuit, arms | |
| `search` | a search engine for your texts, with accents and typing mistakes | BM25 |
| `qrcode` | QR codes of every size, Wi-Fi, contacts and Pix | ISO/IEC 18004, [Nayuki](https://www.nayuki.io/page/qr-code-generator-library) |
| `zip` | make and open `.zip` and `.gz` | RFC 1951, RFC 1952 |
| `template` | pages and e-mails from a model with `{{ name }}` and `{% for %}` | |
| `router` | addresses of a server or page: `/users/:id` | |
| `i18n` | texts, plurals, numbers and dates in many languages | |
| `machine` | state machines | |
| `cron` | times that repeat: `30 7 * * mon-fri` | |
| `diff` | changes between texts, and patches | |
| `semver` | version numbers and ranges | [semver.org](https://semver.org) |

Every function of these libraries, with what it does: [Reference of the VelloScript libraries](libs-reference.html). `tightbinding` has its own pages in its folder.

The four libraries that follow another project had its name before 1.7.0: `scipy`, `qiskit`, `pygame` and `capacitor`. Now they are `velloscience`, `velloquantum`, `vellogame` and `vellomobile`. The old names still work.

## New in 1.9: data, algebra, robots and pages

Tables and charts. The charts are pictures that work in a page, in a file or in an e-mail:

```velo
use frame
use charts

let f = frame.parse_csv("""
city,month,sales
Teresina,Jan,10
Parnaíba,Jan,5
Teresina,Feb,12.5
""".strip())
let by_city = f.group("city").summary({total: ["sales", "sum"]})
print(by_city)
print(charts.bar(by_city["city"], by_city["total"], {title: "Sales"}))
```

Algebra with exact answers, and the best plan under limits:

```velo
use symbolic
use solver

print(symbolic.diff("x^3 * sin(2x)"))
print(symbolic.integrate("x * e^x"))
print(symbolic.solve("x^2 = 2"))

# 40 motors and 60 hours: how many robots of each kind?
print(solver.maximize({sumo: 50, rescue: 80}, [
  [{sumo: 2, rescue: 2}, "<=", 40],
  [{sumo: 2, rescue: 4}, "<=", 60]
], true))
```

The control of a line follower, and a way around walls:

```velo
use robotics

let pid = robotics.PID(0.8, 0.0, 0.1, -1, 1)
let line = robotics.line_position([0, 0.1, 0.9, 0.4, 0])
print(pid.update(0, line, 0.01))
print(robotics.find_path([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [0, 0], [0, 2]))
```

A small site. The template makes safe what a visitor writes:

```velo
use http
use router
use template

let app = router.router()
let page = template.compile(r"<h1>Hello, {{ name }}!</h1>")
app.get("/", req => "<a href='/hello/Ana'>Say hello</a>")
app.get("/hello/:name", (req, p) => page.render({name: p.name}))
http.serve(8080, req => app.handle(req))
```

## Science: `velloscience`, `physics`, `chemistry`, `biology`, `medicine`

These five are research tools: the arithmetic under a real study, transcribed from libraries that scientists already trust, and checked against them with about 700 comparisons. They describe data; they do not diagnose anybody and they do not decide treatment. [libs/science/README.md](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/science) names every source, paper and licence, and `libs/science/tools/` has the scripts that make the reference values again.

```velo
use medicine as med
use biology as bio

let km = med.kaplan_meier([5.0, 6.0, 6.0, 2.5, 4.0], [true, false, true, true, true])
print("median survival: {km.median()}")

let doses = [1.0, 3.0, 10.0, 30.0, 100.0, 300.0, 1000.0]
let viability = doses.map(d => 5.0 + 95.0 / (1.0 + d / 50.0))
print("IC50 = {med.dose_response(doses, viability).ic50} nM")
print(bio.melting_temp("GTAAAACGACGGCCAGT"))
```

A function sent to [`parallel`](parallel.html) can use these libraries, so a parameter sweep runs on every core of the computer, and on every computer of a cluster.

`velloquantum`, `vellogame` and `vellomobile` follow the design and the API of the projects in the last column, and credit their authors in their folders. They are new implementations in VelloScript, and they are not made or endorsed by those authors.

## Materials: `tightbinding`

The electrons of crystals, sheets, ribbons, nanotubes, tori and molecules, with the parameters of published papers. The same library is the engine of [VelloTB](https://github.com/iagolirapasssos/vello-tb), a research IDE that runs in the browser.

```velo
use tightbinding as tb

# a semiconducting nanotube and a metallic one
for m in [0, 8] {
  let r = await tb.study({
    model: "graphene-pz",
    structure: {build: {kind: "nanotube", n: 8, m: m, cells: 1}},
    study: {optics: false, transport: false, energy: false}
  }, tb.local_pool())
  print("(8, {m}): {r.gap.value.toFixed(2)} eV")
}
```

Everything it covers, its files and its tests: [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

## AI without internet: `learn`, `neural`, `vision`, `hearing`, `language`, `agents`

These six run on the computer, on the phone or in the browser, and never send anything. [`ocr`](vision.html), which reads text in pictures, is in the same folder. They complete the standard module [`ai`](ai.html).

```velo
use learn
use language
use agents

let model = learn.forest().fit([[1, 1], [1, 2], [8, 8], [9, 8]], ["low", "low", "high", "high"])
print(model.predict([8, 9]))

let bot = language.chat().learn("what is your name", "I am Bit.")
print(bot.answer("whats ur name?").text)

print(agents.tic_tac_toe(["X", "X", "", "O", "O", "", "", "", ""], "X"))
```

All functions, examples, tests and credits: [libs/offline-ai](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/offline-ai).

## Quantum circuits: `velloquantum`

```velo
use velloquantum

let qc = velloquantum.bell_state("phi+")
qc.measure_all()
print(qc.draw())
print(velloquantum.simulator().run(qc, 1024, 42).get_counts())

let grover = velloquantum.grover_search("101")
print(velloquantum.simulator().run(grover, 1000, 1).get_counts())
```

## Games: `vellogame`

A program that calls `vellogame.run_loop` opens a window with `velo run`, and draws in the playground. `await vellogame.run_loop(step)` waits until `step` returns `false`. The full game is [examples/22_vellogame.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/22_vellogame.velo). See also [Games for computers and phones](games.html).

```velo
use vellogame

let a = vellogame.Rect(0, 0, 50, 50)
let b = vellogame.Rect(40, 40, 50, 50)
print(a.colliderect(b), a.clip(b))
let v = vellogame.Vector2(3.0, 4.0)
print(v.length())
```

## Mobile apps: `vellomobile`

```velo
use vellomobile

let plugins = vellomobile.register_default_plugins()
plugins["Preferences"].set("theme", "dark")
print(plugins["Preferences"].get("theme"))
print(vellomobile.get_platform())
```

The `cap` command line makes the Android and iOS project files:

```
velo run libs/vellomobile/cap.velo init "My App" com.example.myapp dist
velo run libs/vellomobile/cap.velo add android
velo run libs/vellomobile/cap.velo sync
```

## Libraries together

[examples/23_libraries_together.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/23_libraries_together.velo) uses `velloquantum` for quantum random numbers, the standard module `stats` to check them, `fraction` for an exact share and `markdown` for the report:

```velo
use velloquantum
use fraction
use stats

let qc = velloquantum.circuit(3)
for q in 0..3 { qc.h(q) }
qc.measure_all()
let counts = velloquantum.simulator().run(qc, 800, 7).get_counts()
var numbers = []
for bits, n in counts {
  for i in 0..n { numbers.append(int("0b" + bits)) }
}
print("mean", stats.mean(numbers), "share of 7:", fraction.create(len([x for x in numbers if x == 7]), len(numbers)))
```

## In web pages

With [velo.js](web.html), the libraries are read from `velo-libs.json`, which must sit next to `velo.js` (the downloadable web example has both). A page that uses no library never loads that file.

## Writing your own

A library is a `.velo` file with `pub` functions, classes and values; any program can load it with `use "./my_lib"` (see [Modules](modules.html)). To add one to VelloScript itself, put it in `libs/`, add its name to `VELO_LIBS` in `src/compiler/names.js`, and add a `*_test.velo` file next to it: `npm test` runs it.
