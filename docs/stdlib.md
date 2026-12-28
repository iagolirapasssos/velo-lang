# Standard library reference

VelloScript comes with 52 standard modules. Import one with `use name`.

| Module | What it is for |
|---|---|
| [`math`](#math) | Numbers: roots, powers, trigonometry, primes, combinatorics. |
| [`text`](#text) | Text tools: case, slugs, wrapping, distance, and text.escape_html for text that visitors sent. |
| [`string`](#string) | Same as text. |
| [`lists`](#lists) | List helpers. |
| [`maps`](#maps) | Map helpers. |
| [`sets`](#sets) | Set operations. |
| [`json`](#json) | Read and write JSON. |
| [`time`](#time) | Clocks, timers and measuring. |
| [`date`](#date) | Dates: create, format, compare. `date.parse("2026-03-05")` and `date.today()` use the calendar of the computer (its time zone): a date without a time is that day, wherever you are. |
| [`random`](#random) | Random numbers, choices, shuffling, seeds. |
| [`regex`](#regex) | Regular expressions. |
| [`fs`](#fs) | Files and folders (terminal). |
| [`path`](#path) | File paths. |
| [`os`](#os) | System information and running commands. |
| [`env`](#env) | Environment variables. |
| [`process`](#process) | The running process. |
| [`http`](#http) | HTTP client and a small web server: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"); it listens only on this computer unless you pass host: "0.0.0.0"; bodies over 10 MB get 413, errors in the handler get 500, and answers carry safe headers (nosniff, frame and referrer policies). A text answer is sent as HTML: put text that visitors sent through text.escape_html, or answer {body: ..., type: "text/plain"}. |
| [`url`](#url) | Parse and build URLs. |
| [`crypto`](#crypto) | Hashes, secure tokens, password hashing (scrypt), post-quantum cryptography in crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) and AES-256-GCM encryption (crypto.encrypt(text, password) slows down guessing with scrypt and a random salt). md5 and sha1 are legacy: not for passwords or signatures. |
| [`base64`](#base64) | Base64 encoding. |
| [`uuid`](#uuid) | Unique ids. |
| [`csv`](#csv) | Read and write CSV. |
| [`color`](#color) | Colors: hex, RGB, HSL, mixing. |
| [`vector`](#vector) | Math vectors with + - * operators. |
| [`matrix`](#matrix) | Matrices: multiply, determinant, inverse, solve. |
| [`stats`](#stats) | Statistics. |
| [`test`](#test) | Unit tests. A program with a failed test ends with exit code 1, so `velo test` and CI tools see the failure. |
| [`log`](#log) | Leveled logging. |
| [`term`](#term) | Terminal colors, tables and progress bars. |
| [`ai`](#ai) | Artificial intelligence: tensors, neural networks, machine learning, text, language models. |
| [`ml`](#ml) | Same as ai. |
| [`ui`](#ui) | Graphical interfaces: windows, buttons, inputs, lists, tables, charts, state. |
| [`g3d`](#g3d) | 3D graphics written from scratch: scenes, meshes, lights, cameras, animation. |
| [`dom`](#dom) | Web pages: elements, events and timers, in place of JavaScript. |
| [`queue`](#queue) | First-in first-out queue. |
| [`stack`](#stack) | Last-in first-out stack. |
| [`heap`](#heap) | Priority queue. |
| [`graph`](#graph) | Graphs: BFS, DFS, shortest path. |
| [`collections`](#collections) | Queue, Stack, Heap, Graph and Counter. |
| [`bits`](#bits) | Bit operations. |
| [`iter`](#iter) | Lazy sequences, permutations, combinations. |
| [`async`](#async) | Run tasks at the same time, timeouts, retries. |
| [`events`](#events) | Event emitters. |
| [`format`](#format) | Format bytes, durations, ordinals, roman numerals. |
| [`sort`](#sort) | Sorting algorithms and helpers. |
| [`geometry`](#geometry) | Areas, volumes, distances. |
| [`units`](#units) | Convert units (length, mass, time, temperature, data). |
| [`money`](#money) | Currency formatting and safe money math. |
| [`storage`](#storage) | Save small values between runs (localStorage on the web, ~/.velo in the terminal). |
| [`mem`](#mem) | Memory: see how much is used, free it now, pools, number blocks, weak references. |
| [`memory`](#memory) | Same as mem. |
| [`parallel`](#parallel) | Parallel programs: every CPU core (worker threads), shared memory, and many computers (velo worker). |

## Built-in functions

These work without `use`:

`print`, `println`, `input`, `len`, `str`, `repr`, `int`, `bigint`, `float`, `num`, `bool`, `type`, `range`, `list`, `tuple`, `dict`, `set`, `freeze`, `abs`, `min`, `max`, `sum`, `round`, `floor`, `ceil`, `sqrt`, `sign`, `clamp`, `lerp`, `sorted`, `reversed`, `enumerate`, `zip`, `keys`, `values`, `items`, `all`, `any`, `filter`, `reduce`, `each`, `join`, `split`, `char_list`, `copy`, `deepcopy`, `hash`, `assert`, `Error`, `panic`, `sleep`, `chr`, `ord`, `hex`, `bin`, `exit`, `now`, `rand`, `isnil`, `is_int`, `is_float`, `is_str`, `is_list`, `is_map`, `is_fn`, `is_object`, `same`, `to_js`, `format`, `debug`, `fetch_json`, `fetch_text`, `pi`, `inf`, `nan`, `argv`

## math

Numbers: roots, powers, trigonometry, primes, combinatorics.

```velo
use math
```

`math.abs()` &middot; `math.acos()` &middot; `math.asin()` &middot; `math.atan()` &middot; `math.atan2()` &middot; `math.big()` &middot; `math.cbrt()` &middot; `math.ceil()` &middot; `math.clamp()` &middot; `math.comb()` &middot; `math.cos()` &middot; `math.cosh()` &middot; `math.degrees()` &middot; `math.e` &middot; `math.exp()` &middot; `math.factorial()` &middot; `math.fib()` &middot; `math.floor()` &middot; `math.gcd()` &middot; `math.hypot()` &middot; `math.inf` &middot; `math.is_close()` &middot; `math.is_prime()` &middot; `math.lcm()` &middot; `math.lerp()` &middot; `math.log()` &middot; `math.log10()` &middot; `math.log2()` &middot; `math.map_range()` &middot; `math.max()` &middot; `math.min()` &middot; `math.nan` &middot; `math.perm()` &middot; `math.phi` &middot; `math.pi` &middot; `math.pow()` &middot; `math.primes()` &middot; `math.radians()` &middot; `math.round()` &middot; `math.sign()` &middot; `math.sin()` &middot; `math.sinh()` &middot; `math.sqrt()` &middot; `math.tan()` &middot; `math.tanh()` &middot; `math.tau` &middot; `math.trunc()`

## text

Text tools: case, slugs, wrapping, distance, and text.escape_html for text that visitors sent.

```velo
use text
```

`text.camel_case()` &middot; `text.capitalize()` &middot; `text.center()` &middot; `text.chars()` &middot; `text.chr()` &middot; `text.contains()` &middot; `text.count()` &middot; `text.ends_with()` &middot; `text.escape_html()` &middot; `text.find()` &middot; `text.format()` &middot; `text.is_alpha()` &middot; `text.is_digit()` &middot; `text.is_palindrome()` &middot; `text.join()` &middot; `text.kebab_case()` &middot; `text.levenshtein()` &middot; `text.lines()` &middot; `text.lower()` &middot; `text.ord()` &middot; `text.pad_left()` &middot; `text.pad_right()` &middot; `text.remove_accents()` &middot; `text.repeat()` &middot; `text.replace()` &middot; `text.reverse()` &middot; `text.slug()` &middot; `text.snake_case()` &middot; `text.split()` &middot; `text.starts_with()` &middot; `text.strip()` &middot; `text.title()` &middot; `text.truncate()` &middot; `text.upper()` &middot; `text.words()` &middot; `text.wrap()`

## string

Same as text.

```velo
use string
```

`string.camel_case()` &middot; `string.capitalize()` &middot; `string.center()` &middot; `string.chars()` &middot; `string.chr()` &middot; `string.contains()` &middot; `string.count()` &middot; `string.ends_with()` &middot; `string.escape_html()` &middot; `string.find()` &middot; `string.format()` &middot; `string.is_alpha()` &middot; `string.is_digit()` &middot; `string.is_palindrome()` &middot; `string.join()` &middot; `string.kebab_case()` &middot; `string.levenshtein()` &middot; `string.lines()` &middot; `string.lower()` &middot; `string.ord()` &middot; `string.pad_left()` &middot; `string.pad_right()` &middot; `string.remove_accents()` &middot; `string.repeat()` &middot; `string.replace()` &middot; `string.reverse()` &middot; `string.slug()` &middot; `string.snake_case()` &middot; `string.split()` &middot; `string.starts_with()` &middot; `string.strip()` &middot; `string.title()` &middot; `string.truncate()` &middot; `string.upper()` &middot; `string.words()` &middot; `string.wrap()`

## lists

List helpers.

```velo
use lists
```

`lists.binary_search()` &middot; `lists.chunk()` &middot; `lists.count()` &middot; `lists.enumerate()` &middot; `lists.fill()` &middot; `lists.first()` &middot; `lists.flatten()` &middot; `lists.group_by()` &middot; `lists.index_of()` &middot; `lists.last()` &middot; `lists.max()` &middot; `lists.min()` &middot; `lists.partition()` &middot; `lists.product()` &middot; `lists.range()` &middot; `lists.repeat()` &middot; `lists.reversed()` &middot; `lists.shuffle()` &middot; `lists.sorted()` &middot; `lists.sum()` &middot; `lists.unique()` &middot; `lists.window()` &middot; `lists.zip()`

## maps

Map helpers.

```velo
use maps
```

`maps.counter()` &middot; `maps.default_get()` &middot; `maps.filter()` &middot; `maps.from_pairs()` &middot; `maps.get()` &middot; `maps.has()` &middot; `maps.invert()` &middot; `maps.items()` &middot; `maps.keys()` &middot; `maps.map_values()` &middot; `maps.merge()` &middot; `maps.remove()` &middot; `maps.set()` &middot; `maps.size()` &middot; `maps.to_pairs()` &middot; `maps.values()`

## sets

Set operations.

```velo
use sets
```

`sets.add()` &middot; `sets.difference()` &middot; `sets.from()` &middot; `sets.has()` &middot; `sets.intersection()` &middot; `sets.is_subset()` &middot; `sets.of()` &middot; `sets.remove()` &middot; `sets.symmetric_difference()` &middot; `sets.to_list()` &middot; `sets.union()`

## json

Read and write JSON.

```velo
use json
```

`json.parse()` &middot; `json.pretty()` &middot; `json.read()` &middot; `json.stringify()` &middot; `json.write()`

## time

Clocks, timers and measuring.

```velo
use time
```

`time.after()` &middot; `time.every()` &middot; `time.measure()` &middot; `time.now()` &middot; `time.perf()` &middot; `time.seconds()` &middot; `time.sleep()` &middot; `time.timer()`

## date

Dates: create, format, compare. `date.parse("2026-03-05")` and `date.today()` use the calendar of the computer (its time zone): a date without a time is that day, wherever you are.

```velo
use date
```

`date.add_days()` &middot; `date.day()` &middot; `date.days_in_month()` &middot; `date.diff_days()` &middot; `date.format()` &middot; `date.hour()` &middot; `date.is_leap()` &middot; `date.iso()` &middot; `date.minute()` &middot; `date.month()` &middot; `date.now()` &middot; `date.of()` &middot; `date.parse()` &middot; `date.timestamp()` &middot; `date.today()` &middot; `date.weekday()` &middot; `date.year()`

## random

Random numbers, choices, shuffling, seeds.

```velo
use random
```

`random.bool()` &middot; `random.choice()` &middot; `random.float()` &middot; `random.gauss()` &middot; `random.int()` &middot; `random.sample()` &middot; `random.seed()` &middot; `random.shuffle()` &middot; `random.string()`

## regex

Regular expressions.

```velo
use regex
```

`regex.compile()` &middot; `regex.escape()` &middot; `regex.find_all()` &middot; `regex.groups()` &middot; `regex.match()` &middot; `regex.replace()` &middot; `regex.split()` &middot; `regex.test()`

## fs

Files and folders (terminal).

```velo
use fs
```

`fs.append()` &middot; `fs.copy()` &middot; `fs.cwd()` &middot; `fs.exists()` &middot; `fs.is_dir()` &middot; `fs.is_file()` &middot; `fs.list()` &middot; `fs.mkdir()` &middot; `fs.read()` &middot; `fs.read_bytes()` &middot; `fs.read_lines()` &middot; `fs.remove()` &middot; `fs.rename()` &middot; `fs.size()` &middot; `fs.temp_dir()` &middot; `fs.walk()` &middot; `fs.write()` &middot; `fs.write_bytes()`

## path

File paths.

```velo
use path
```

`path.abs()` &middot; `path.base()` &middot; `path.dir()` &middot; `path.ext()` &middot; `path.join()` &middot; `path.normalize()` &middot; `path.sep` &middot; `path.stem()`

## os

System information and running commands.

```velo
use os
```

`os.arch()` &middot; `os.args()` &middot; `os.cpus()` &middot; `os.exit()` &middot; `os.home()` &middot; `os.hostname()` &middot; `os.memory()` &middot; `os.name()` &middot; `os.run()` &middot; `os.uptime()`

## env

Environment variables.

```velo
use env
```

`env.all()` &middot; `env.get()` &middot; `env.has()` &middot; `env.set()`

## process

The running process.

```velo
use process
```

`process.arch()` &middot; `process.args()` &middot; `process.cpus()` &middot; `process.env` &middot; `process.exit()` &middot; `process.home()` &middot; `process.hostname()` &middot; `process.memory()` &middot; `process.name()` &middot; `process.pid()` &middot; `process.run()` &middot; `process.uptime()`

## http

HTTP client and a small web server: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"); it listens only on this computer unless you pass host: "0.0.0.0"; bodies over 10 MB get 413, errors in the handler get 500, and answers carry safe headers (nosniff, frame and referrer policies). A text answer is sent as HTML: put text that visitors sent through text.escape_html, or answer {body: ..., type: "text/plain"}.

```velo
use http
```

`http.get()` &middot; `http.get_json()` &middot; `http.get_text()` &middot; `http.post()` &middot; `http.request()` &middot; `http.serve()`

## url

Parse and build URLs.

```velo
use url
```

`url.decode()` &middot; `url.encode()` &middot; `url.join()` &middot; `url.parse()` &middot; `url.query()`

## crypto

Hashes, secure tokens, password hashing (scrypt), post-quantum cryptography in crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) and AES-256-GCM encryption (crypto.encrypt(text, password) slows down guessing with scrypt and a random salt). md5 and sha1 are legacy: not for passwords or signatures.

```velo
use crypto
```

`crypto.decrypt()` &middot; `crypto.encrypt()` &middot; `crypto.hash_password()` &middot; `crypto.hmac()` &middot; `crypto.md5()` &middot; `crypto.pq` &middot; `crypto.random_bytes()` &middot; `crypto.sha1()` &middot; `crypto.sha256()` &middot; `crypto.token()` &middot; `crypto.verify_password()`

## base64

Base64 encoding.

```velo
use base64
```

`base64.decode()` &middot; `base64.encode()` &middot; `base64.url_encode()`

## uuid

Unique ids.

```velo
use uuid
```

`uuid.is_valid()` &middot; `uuid.short()` &middot; `uuid.v4()`

## csv

Read and write CSV.

```velo
use csv
```

`csv.parse()` &middot; `csv.read()` &middot; `csv.stringify()` &middot; `csv.write()`

## color

Colors: hex, RGB, HSL, mixing.

```velo
use color
```

`color.from_hex()` &middot; `color.hex()` &middot; `color.hsl_to_rgb()` &middot; `color.luminance()` &middot; `color.mix()` &middot; `color.rgb()`

## vector

Math vectors with + - * operators.

```velo
use vector
```

`vector.Vec()` &middot; `vector.cross()` &middot; `vector.dot()` &middot; `vector.of()` &middot; `vector.zero()`

## matrix

Matrices: multiply, determinant, inverse, solve.

```velo
use matrix
```

`matrix.Mat()` &middot; `matrix.det()` &middot; `matrix.identity()` &middot; `matrix.inverse()` &middot; `matrix.of()` &middot; `matrix.solve()` &middot; `matrix.transpose()` &middot; `matrix.zeros()`

## stats

Statistics.

```velo
use stats
```

`stats.correlation()` &middot; `stats.histogram()` &middot; `stats.linear_regression()` &middot; `stats.max()` &middot; `stats.mean()` &middot; `stats.median()` &middot; `stats.min()` &middot; `stats.mode()` &middot; `stats.percentile()` &middot; `stats.range()` &middot; `stats.stdev()` &middot; `stats.sum()` &middot; `stats.variance()`

## test

Unit tests. A program with a failed test ends with exit code 1, so `velo test` and CI tools see the failure.

```velo
use test
```

`test.close()` &middot; `test.equal()` &middot; `test.not_equal()` &middot; `test.ok()` &middot; `test.results()` &middot; `test.run()` &middot; `test.summary()` &middot; `test.throws()`

## log

Leveled logging.

```velo
use log
```

`log.debug()` &middot; `log.error()` &middot; `log.info()` &middot; `log.level()` &middot; `log.warn()`

## term

Terminal colors, tables and progress bars.

```velo
use term
```

`term.blue()` &middot; `term.bold()` &middot; `term.clear()` &middot; `term.cyan()` &middot; `term.dim()` &middot; `term.gray()` &middot; `term.green()` &middot; `term.magenta()` &middot; `term.progress()` &middot; `term.red()` &middot; `term.table()` &middot; `term.underline()` &middot; `term.width()` &middot; `term.yellow()`

## ai

Artificial intelligence: tensors, neural networks, machine learning, text, language models.

```velo
use ai
```

`ai.accuracy()` &middot; `ai.activations()` &middot; `ai.bag_of_words()` &middot; `ai.chat()` &middot; `ai.confusion_matrix()` &middot; `ai.conversation()` &middot; `ai.cosine()` &middot; `ai.dense()` &middot; `ai.dropout()` &middot; `ai.embed()` &middot; `ai.eye()` &middot; `ai.kmeans()` &middot; `ai.knn()` &middot; `ai.linear_regression()` &middot; `ai.load()` &middot; `ai.losses()` &middot; `ai.markov()` &middot; `ai.matmul()` &middot; `ai.model()` &middot; `ai.naive_bayes()` &middot; `ai.normalize()` &middot; `ai.one_hot()` &middot; `ai.ones()` &middot; `ai.providers()` &middot; `ai.randn()` &middot; `ai.relu()` &middot; `ai.seed()` &middot; `ai.sigmoid()` &middot; `ai.softmax()` &middot; `ai.standardize()` &middot; `ai.tanh()` &middot; `ai.tensor()` &middot; `ai.tfidf()` &middot; `ai.tokenize()` &middot; `ai.train_test_split()` &middot; `ai.zeros()`

## ml

Same as ai.

```velo
use ml
```

`ml.accuracy()` &middot; `ml.activations()` &middot; `ml.bag_of_words()` &middot; `ml.chat()` &middot; `ml.confusion_matrix()` &middot; `ml.conversation()` &middot; `ml.cosine()` &middot; `ml.dense()` &middot; `ml.dropout()` &middot; `ml.embed()` &middot; `ml.eye()` &middot; `ml.kmeans()` &middot; `ml.knn()` &middot; `ml.linear_regression()` &middot; `ml.load()` &middot; `ml.losses()` &middot; `ml.markov()` &middot; `ml.matmul()` &middot; `ml.model()` &middot; `ml.naive_bayes()` &middot; `ml.normalize()` &middot; `ml.one_hot()` &middot; `ml.ones()` &middot; `ml.providers()` &middot; `ml.randn()` &middot; `ml.relu()` &middot; `ml.seed()` &middot; `ml.sigmoid()` &middot; `ml.softmax()` &middot; `ml.standardize()` &middot; `ml.tanh()` &middot; `ml.tensor()` &middot; `ml.tfidf()` &middot; `ml.tokenize()` &middot; `ml.train_test_split()` &middot; `ml.zeros()`

## ui

Graphical interfaces: windows, buttons, inputs, lists, tables, charts, state.

```velo
use ui
```

`ui.app()` &middot; `ui.badge()` &middot; `ui.button()` &middot; `ui.canvas()` &middot; `ui.card()` &middot; `ui.chart()` &middot; `ui.checkbox()` &middot; `ui.col()` &middot; `ui.column()` &middot; `ui.divider()` &middot; `ui.element()` &middot; `ui.every()` &middot; `ui.grid()` &middot; `ui.heading()` &middot; `ui.html()` &middot; `ui.icon()` &middot; `ui.image()` &middot; `ui.input()` &middot; `ui.link()` &middot; `ui.list()` &middot; `ui.progress()` &middot; `ui.refresh()` &middot; `ui.row()` &middot; `ui.select()` &middot; `ui.slider()` &middot; `ui.spacer()` &middot; `ui.stat()` &middot; `ui.state()` &middot; `ui.table()` &middot; `ui.tabs()` &middot; `ui.text()` &middot; `ui.textarea()` &middot; `ui.title()` &middot; `ui.toast()`

## g3d

3D graphics written from scratch: scenes, meshes, lights, cameras, animation.

```velo
use g3d
```

`g3d.box()` &middot; `g3d.camera()` &middot; `g3d.color()` &middot; `g3d.cone()` &middot; `g3d.cube()` &middot; `g3d.cylinder()` &middot; `g3d.deg()` &middot; `g3d.group()` &middot; `g3d.light()` &middot; `g3d.mesh()` &middot; `g3d.obj()` &middot; `g3d.plane()` &middot; `g3d.scene()` &middot; `g3d.sphere()` &middot; `g3d.torus()` &middot; `g3d.vec3()` &middot; `g3d.view()`

## dom

Web pages: elements, events and timers, in place of JavaScript.

```velo
use dom
```

`dom.add()` &middot; `dom.add_class()` &middot; `dom.all()` &middot; `dom.attr()` &middot; `dom.body()` &middot; `dom.create()` &middot; `dom.css()` &middot; `dom.every()` &middot; `dom.frame()` &middot; `dom.get()` &middot; `dom.html()` &middot; `dom.mount()` &middot; `dom.on()` &middot; `dom.ready()` &middot; `dom.remove()` &middot; `dom.remove_class()` &middot; `dom.safe_html()` &middot; `dom.style()` &middot; `dom.text()` &middot; `dom.title()` &middot; `dom.toggle_class()` &middot; `dom.url()` &middot; `dom.value()`

## queue

First-in first-out queue.

```velo
use queue
```

`queue.Queue()` &middot; `queue.new()`

## stack

Last-in first-out stack.

```velo
use stack
```

`stack.Stack()` &middot; `stack.new()`

## heap

Priority queue.

```velo
use heap
```

`heap.Heap()` &middot; `heap.max()` &middot; `heap.min()` &middot; `heap.new()`

## graph

Graphs: BFS, DFS, shortest path.

```velo
use graph
```

`graph.Graph()` &middot; `graph.new()`

## collections

Queue, Stack, Heap, Graph and Counter.

```velo
use collections
```

`collections.Counter()` &middot; `collections.Graph()` &middot; `collections.Heap()` &middot; `collections.Queue()` &middot; `collections.Stack()` &middot; `collections.counter()` &middot; `collections.heap()` &middot; `collections.new()` &middot; `collections.queue()` &middot; `collections.stack()`

## bits

Bit operations.

```velo
use bits
```

`bits.and()` &middot; `bits.clear()` &middot; `bits.count()` &middot; `bits.from_bin()` &middot; `bits.get()` &middot; `bits.not()` &middot; `bits.or()` &middot; `bits.set()` &middot; `bits.shl()` &middot; `bits.shr()` &middot; `bits.to_bin()` &middot; `bits.ushr()` &middot; `bits.xor()`

## iter

Lazy sequences, permutations, combinations.

```velo
use iter
```

`iter.accumulate()` &middot; `iter.chain()` &middot; `iter.combinations()` &middot; `iter.count()` &middot; `iter.cycle()` &middot; `iter.filter()` &middot; `iter.map()` &middot; `iter.pairwise()` &middot; `iter.permutations()` &middot; `iter.product()` &middot; `iter.repeat()` &middot; `iter.take()` &middot; `iter.to_list()`

## async

Run tasks at the same time, timeouts, retries.

```velo
use async
```

`async.all()` &middot; `async.any()` &middot; `async.race()` &middot; `async.retry()` &middot; `async.run()` &middot; `async.sleep()` &middot; `async.timeout()`

## events

Event emitters.

```velo
use events
```

`events.Emitter()` &middot; `events.new()`

## format

Format bytes, durations, ordinals, roman numerals.

```velo
use format
```

`format.bytes()` &middot; `format.duration()` &middot; `format.number()` &middot; `format.ordinal()` &middot; `format.pad()` &middot; `format.percent()` &middot; `format.roman()` &middot; `format.template()` &middot; `format.value()`

## sort

Sorting algorithms and helpers.

```velo
use sort
```

`sort.bubble()` &middot; `sort.by()` &middot; `sort.is_sorted()` &middot; `sort.merge()` &middot; `sort.natural()` &middot; `sort.quick()` &middot; `sort.reverse()`

## geometry

Areas, volumes, distances.

```velo
use geometry
```

`geometry.angle()` &middot; `geometry.circle_area()` &middot; `geometry.circle_perimeter()` &middot; `geometry.cone_volume()` &middot; `geometry.cylinder_volume()` &middot; `geometry.distance()` &middot; `geometry.heron()` &middot; `geometry.point_in_rect()` &middot; `geometry.polygon_area()` &middot; `geometry.rect_area()` &middot; `geometry.sphere_volume()` &middot; `geometry.triangle_area()`

## units

Convert units (length, mass, time, temperature, data).

```velo
use units
```

`units.convert()` &middot; `units.list()`

## money

Currency formatting and safe money math.

```velo
use money
```

`money.cents()` &middot; `money.compound()` &middot; `money.format()` &middot; `money.from_cents()` &middot; `money.percent_of()` &middot; `money.round()` &middot; `money.split()`

## storage

Save small values between runs (localStorage on the web, ~/.velo in the terminal).

```velo
use storage
```

`storage.get()` &middot; `storage.remove()` &middot; `storage.set()`

## mem

Memory: see how much is used, free it now, pools, number blocks, weak references.

```velo
use mem
```

`mem.bytes()` &middot; `mem.collect()` &middot; `mem.floats()` &middot; `mem.ints()` &middot; `mem.on_free()` &middot; `mem.pool()` &middot; `mem.size_of()` &middot; `mem.usage()` &middot; `mem.used()` &middot; `mem.weak()` &middot; `mem.weak_map()`

## memory

Same as mem.

```velo
use memory
```

`memory.bytes()` &middot; `memory.collect()` &middot; `memory.floats()` &middot; `memory.ints()` &middot; `memory.on_free()` &middot; `memory.pool()` &middot; `memory.size_of()` &middot; `memory.usage()` &middot; `memory.used()` &middot; `memory.weak()` &middot; `memory.weak_map()`

## parallel

Parallel programs: every CPU core (worker threads), shared memory, and many computers (velo worker).

```velo
use parallel
```

`parallel.add()` &middot; `parallel.bytes()` &middot; `parallel.cluster()` &middot; `parallel.cpus()` &middot; `parallel.each()` &middot; `parallel.floats()` &middot; `parallel.in_worker()` &middot; `parallel.ints()` &middot; `parallel.load()` &middot; `parallel.map()` &middot; `parallel.pool()` &middot; `parallel.ranges()` &middot; `parallel.store()` &middot; `parallel.worker_id()`

