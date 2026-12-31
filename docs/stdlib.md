# Standard library reference

VelloScript comes with 52 standard modules. Import one with `use name`. The [libraries written in VelloScript](velo-libs.html) have [their own reference](libs-reference.html).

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
| [`process`](#process) | The running process. It has everything in `os`, and also: |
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

Functions and values that work everywhere, without `use`.

| How to use it | What it does |
|---|---|
| `print(...values, sep: " ", end: "\n")` | show values, with `sep` between them and `end` after the last |
| `println(...values)` | the same as `print` |
| `input(prompt)` | show the prompt and read a line that the person types, as text |
| `len(x)` | how many items, letters or keys a value has |
| `str(x)` | the value as text |
| `repr(x)` | the value as you would write it in code: text comes with quotes, and numbers with all their digits (`print` shows 15) |
| `int(x, base = 10)` | a whole number from text or a decimal number, which loses its decimals; other bases too: `int("ff", 16)` |
| `bigint(x)` | an exact whole number of any size |
| `float(x)` | a number from text |
| `num(x)` | the same as `float` |
| `bool(x)` | `false` for `false`, `nil`, 0 and anything empty; `true` for the rest |
| `type(x)` | the name of the type: `"int"`, `"str"`, `"list"`... |
| `range(start, end, step = 1)` | the numbers from `start` to the one before `end`; `range(5)` starts at 0 |
| `list(x)` | a list with the items of a text, set, range or generator |
| `tuple(...items)` | a list that cannot be changed |
| `dict(pairs)` | a map made from a list of `[key, value]` pairs or a copy of a map |
| `set(items)` | a set: each value once |
| `freeze(x)` | lock a list or map, so that a change is an error; gives the same value back |
| `abs(x)` | the number without its sign |
| `min(a, b, ...)` | the smallest value, also of one list; `min(people, key: p => p.age)` compares by a key |
| `max(a, b, ...)` | the largest value, with the same forms as `min` |
| `sum(numbers, start = 0)` | add up the numbers of a list |
| `round(x, digits = 0)` | round to that many decimal places |
| `floor(x)` | the whole number just below |
| `ceil(x)` | the whole number just above |
| `sqrt(x)` | square root |
| `sign(x)` | -1, 0 or 1, for negative, zero or positive |
| `clamp(x, low, high)` | keep a number between two limits |
| `lerp(a, b, t)` | the point between `a` and `b`: `t` 0 gives `a`, 1 gives `b`, 0.5 the middle |
| `sorted(xs, key: f, reverse: false)` | a new list in order |
| `reversed(xs)` | a new list or text from the end to the start |
| `enumerate(xs, start = 0)` | pairs `[number, item]`, for loops that need the position |
| `zip(a, b, ...)` | pairs with the first items, the second items and so on, up to the shortest list |
| `keys(m)` | the keys of a map, as a list |
| `values(m)` | the values of a map, as a list |
| `items(m)` | the `[key, value]` pairs of a map |
| `all(xs, f)` | whether every item counts as true, or `f(item)` does |
| `any(xs, f)` | whether at least one item counts as true, or `f(item)` does |
| `filter(xs, f)` | the items for which `f(item)` is true |
| `reduce(xs, f, start)` | join the items into one value: `f(so_far, item)` for each |
| `each(xs, f)` | run `f(item)` for every item |
| `join(xs, sep = "")` | the items as one text, with `sep` between them |
| `split(text, sep)` | cut a text at `sep`, or at the spaces without it |
| `char_list(text)` | the characters of a text, as a list |
| `copy(x)` | a new list, map or set with the same items |
| `deepcopy(x)` | a copy all the way down, with the lists and maps inside copied too |
| `hash(x)` | a whole number that is the same for equal values; not for security |
| `assert(condition, message)` | stop with an error when the condition is false |
| `Error(message, data)` | make an error to `throw`; also a type and a class to extend |
| `panic(message)` | stop with an error |
| `sleep(seconds)` | wait, without stopping other tasks |
| `chr(code)` | the character with that Unicode number |
| `ord(character)` | the Unicode number of a character |
| `hex(n)` | the number in base 16: `"0xff"` |
| `bin(n)` | the number in base 2: `"0b101"` |
| `exit(code = 0)` | end the program |
| `now()` | the time now, in milliseconds since 1970 |
| `rand()` | a random number from 0 up to 1; it follows `random.seed` too |
| `isnil(x)` | whether the value is `nil` |
| `is_int(x)` | whether it is a whole number |
| `is_float(x)` | whether it is a number with decimals |
| `is_str(x)` | whether it is text |
| `is_list(x)` | whether it is a list |
| `is_map(x)` | whether it is a map |
| `is_fn(x)` | whether it is a function |
| `is_object(x)` | whether it has fields or items: a map, a list, a set or an object of a class |
| `same(a, b)` | whether they are the very same value; two equal lists are `==` but not `same` |
| `to_js(x)` | maps as ordinary JavaScript objects, all the way down, for packages that ask for them |
| `format(template, ...values)` | put the values in the `{}` of a template, with formats: `format("\{.2f\}", 3.14159)` |
| `debug(...values)` | show each value with its type, and give the first one back |
| `fetch_json(url)` | get a web address and read the answer as JSON |
| `fetch_text(url)` | get a web address and read the answer as text |
| `pi` | 3.14159... |
| `inf` | infinity |
| `nan` | "not a number", the result of math with no answer |
| `argv` | the words typed after the file in `velo run file.velo ...`, as a list |

## Methods of lists

Lists also have every method of JavaScript arrays: `map`, `filter`, `find`, `some`, `every`, `slice`, `push`, `join` and others.

| How to use it | What it does |
|---|---|
| `xs.append(x)` | add an item at the end |
| `xs.extend(items)` | add every item of another list |
| `xs.insert(i, x)` | put an item at position `i` |
| `xs.remove(x)` | take out the first item equal to `x`; says whether there was one |
| `xs.remove_at(i)` | take out the item at position `i` and give it back |
| `xs.clear()` | take out everything |
| `xs.first()` | the first item, or `nil` |
| `xs.last()` | the last item, or `nil` |
| `xs.is_empty()` | whether there are no items |
| `xs.contains(x)` | whether an item is equal to `x` |
| `xs.count(x)` | how many items are equal to `x`, or for how many `x(item)` is true when `x` is a function |
| `xs.index_of(x)` | the position of the first item equal to `x`, or -1 |
| `xs.sum()` | add up the numbers |
| `xs.avg()` | the average, or 0 for an empty list |
| `xs.min_value()` | the smallest item |
| `xs.max_value()` | the largest item |
| `xs.sorted(key: f, reverse: false)` | a new list in order |
| `xs.sort_by(f)` | put this list in order by `f(item)` |
| `xs.reversed()` | a new list from the end to the start |
| `xs.unique()` | a new list without repeats |
| `xs.shuffled()` | a new list in random order |
| `xs.chunk(n)` | a list of lists with up to `n` items each |
| `xs.take(n)` | the first `n` items |
| `xs.skip(n)` | everything after the first `n` items |
| `xs.each(f)` | run `f(item, position)` for every item |
| `xs.group_by(f)` | a map from each `f(item)` to the list of its items |
| `xs.sum_by(f)` | add up `f(item)` |
| `xs.zip(other)` | pairs with the items of the two lists |
| `xs.flatten()` | one list with the items of the lists inside |
| `xs.join_str(sep)` | the items as one text |
| `xs.copy()` | a new list with the same items |
| `xs.len()` | how many items |
| `xs.to_set()` | a set with the items |

## Methods of text

Text also has every method of JavaScript strings: `trim`, `slice`, `replace`, `repeat`, `padStart` and others. A method gives a new text: the original never changes.

| How to use it | What it does |
|---|---|
| `s.upper()` | in capital letters |
| `s.lower()` | in small letters |
| `s.strip(chars)` | without spaces at both ends, or without those characters |
| `s.lstrip()` | without spaces at the start |
| `s.rstrip()` | without spaces at the end |
| `s.title()` | with a capital at the start of each word |
| `s.capitalize()` | with a capital first letter and the rest small |
| `s.contains(part)` | whether `part` is in the text |
| `s.starts_with(part)` | whether the text starts with `part` |
| `s.ends_with(part)` | whether the text ends with `part` |
| `s.find(part)` | the position of `part`, or -1 |
| `s.count(part)` | how many times `part` shows up |
| `s.is_digit()` | whether it has only digits |
| `s.is_alpha()` | whether it has only letters |
| `s.is_space()` | whether it has only spaces |
| `s.is_empty()` | whether it is `""` |
| `s.lines()` | the lines, as a list |
| `s.words()` | the words, as a list |
| `s.chars()` | the characters, as a list |
| `s.reverse()` | from the end to the start |
| `s.replace_all(a, b)` | with every `a` changed to `b` |
| `s.format(...values)` | put the values in the `{}` of the text |
| `s.center(width, fill = " ")` | in the middle of `width` characters |
| `s.len()` | how many characters |
| `s.to_int()` | a whole number |
| `s.to_float()` | a number |

## Methods of numbers

Methods that every number has.

| How to use it | What it does |
|---|---|
| `n.times(f)` | run `f(i)` for `i` from 0 to `n - 1` |
| `n.to_str()` | the number as text |
| `n.abs()` | the number without its sign |
| `n.round(digits = 0)` | round to that many decimal places |
| `n.is_even()` | whether it is even |
| `n.is_odd()` | whether it is odd |

## math

Numbers: roots, powers, trigonometry, primes, combinatorics.

```velo
use math
```

| How to use it | What it does |
|---|---|
| `math.pi` | 3.14159... |
| `math.e` | 2.71828... |
| `math.tau` | two times pi |
| `math.phi` | the golden ratio, 1.618... |
| `math.inf` | infinity |
| `math.nan` | "not a number" |
| `math.sqrt(x)` | square root |
| `math.cbrt(x)` | cube root |
| `math.pow(x, y)` | `x` to the power `y` |
| `math.exp(x)` | `e` to the power `x` |
| `math.log(x, base)` | logarithm; natural without a base |
| `math.log2(x)` | logarithm in base 2 |
| `math.log10(x)` | logarithm in base 10 |
| `math.sin(x)` | sine; angles are in radians |
| `math.cos(x)` | cosine |
| `math.tan(x)` | tangent |
| `math.asin(x)` | the angle with that sine |
| `math.acos(x)` | the angle with that cosine |
| `math.atan(x)` | the angle with that tangent |
| `math.atan2(y, x)` | the angle of the point (x, y) |
| `math.sinh(x)` | hyperbolic sine |
| `math.cosh(x)` | hyperbolic cosine |
| `math.tanh(x)` | hyperbolic tangent |
| `math.hypot(a, b, ...)` | the square root of the sum of the squares |
| `math.floor(x)` | the whole number just below |
| `math.ceil(x)` | the whole number just above |
| `math.round(x, digits = 0)` | round to that many decimal places |
| `math.trunc(x)` | cut the decimals off |
| `math.abs(x)` | the number without its sign |
| `math.sign(x)` | -1, 0 or 1 |
| `math.min(a, b, ...)` | the smallest value |
| `math.max(a, b, ...)` | the largest value |
| `math.clamp(x, low, high)` | keep a number between two limits |
| `math.lerp(a, b, t)` | the point between `a` and `b`, with `t` from 0 to 1 |
| `math.radians(degrees)` | degrees to radians |
| `math.degrees(radians)` | radians to degrees |
| `math.gcd(a, b)` | greatest common divisor |
| `math.lcm(a, b)` | least common multiple |
| `math.factorial(n)` | 1 × 2 × ... × n |
| `math.comb(n, k)` | ways to choose `k` of `n`, when the order does not matter |
| `math.perm(n, k)` | ways to choose `k` of `n`, when the order matters |
| `math.is_prime(n)` | whether it is a prime number |
| `math.primes(limit)` | every prime up to the limit |
| `math.fib(n)` | the Fibonacci number at position `n`, with `fib(0)` = 0 |
| `math.is_close(a, b, tolerance = 1e-9)` | whether two numbers are almost equal |
| `math.big(x)` | a whole number as a bigint |
| `math.map_range(x, a1, a2, b1, b2)` | move a number from the scale `a1` to `a2` to the scale `b1` to `b2` |

## text

Text tools: case, slugs, wrapping, distance, and text.escape_html for text that visitors sent.

```velo
use text
```

| How to use it | What it does |
|---|---|
| `text.escape_html(s)` | make text that a visitor sent safe to put inside HTML |
| `text.upper(s)` | in capital letters |
| `text.lower(s)` | in small letters |
| `text.strip(s)` | without spaces at both ends |
| `text.title(s)` | with a capital at the start of each word |
| `text.capitalize(s)` | with a capital first letter and the rest small |
| `text.reverse(s)` | from the end to the start |
| `text.repeat(s, n)` | the text `n` times |
| `text.pad_left(s, width, fill = " ")` | fill the left side up to `width` characters |
| `text.pad_right(s, width, fill = " ")` | fill the right side up to `width` characters |
| `text.center(s, width, fill = " ")` | in the middle of `width` characters |
| `text.split(s, sep)` | cut at `sep`, or at the spaces without it |
| `text.join(items, sep = "")` | the items as one text |
| `text.lines(s)` | the lines, as a list |
| `text.words(s)` | the words, as a list |
| `text.chars(s)` | the characters, as a list |
| `text.replace(s, a, b)` | with every `a` changed to `b` |
| `text.contains(s, part)` | whether `part` is in the text |
| `text.starts_with(s, part)` | whether the text starts with `part` |
| `text.ends_with(s, part)` | whether the text ends with `part` |
| `text.count(s, part)` | how many times `part` shows up |
| `text.find(s, part)` | the position of `part`, or -1 |
| `text.is_digit(s)` | whether it has only digits |
| `text.is_alpha(s)` | whether it has only letters |
| `text.slug(s)` | a form for web addresses: `"Olá, mundo!"` becomes `"ola-mundo"` |
| `text.remove_accents(s)` | without accents: `"ação"` becomes `"acao"` |
| `text.truncate(s, length, end = "...")` | cut a long text to that length, with `end` in it |
| `text.wrap(s, width = 80)` | break into lines of up to `width` characters |
| `text.snake_case(s)` | `"myName"` becomes `"my_name"` |
| `text.camel_case(s)` | `"my name"` becomes `"myName"` |
| `text.kebab_case(s)` | `"myName"` becomes `"my-name"` |
| `text.is_palindrome(s)` | whether it reads the same backwards, without looking at spaces and marks |
| `text.levenshtein(a, b)` | how many letters to change, add or take out to turn `a` into `b` |
| `text.format(template, ...values)` | put the values in the `{}` of a template |
| `text.ord(character)` | the Unicode number of a character |
| `text.chr(code)` | the character with that Unicode number |

## string

Same as text.

```velo
use string
```

## lists

List helpers.

```velo
use lists
```

| How to use it | What it does |
|---|---|
| `lists.range(start, end, step = 1)` | a list of numbers, without `end` |
| `lists.sum(xs)` | add up the numbers |
| `lists.min(xs)` | the smallest item |
| `lists.max(xs)` | the largest item |
| `lists.sorted(xs, key: f, reverse: false)` | a new list in order |
| `lists.reversed(xs)` | a new list from the end to the start |
| `lists.unique(xs)` | without repeats |
| `lists.flatten(xs)` | one list with the items of the lists inside |
| `lists.chunk(xs, n)` | a list of lists with up to `n` items each |
| `lists.zip(a, b, ...)` | pairs with the items of the lists |
| `lists.enumerate(xs, start = 0)` | pairs `[number, item]` |
| `lists.shuffle(xs)` | a new list in random order |
| `lists.first(xs)` | the first item, or `nil` |
| `lists.last(xs)` | the last item, or `nil` |
| `lists.count(xs, x)` | how many items are equal to `x` |
| `lists.index_of(xs, x)` | the position of `x`, or -1 |
| `lists.group_by(xs, f)` | a map from each `f(item)` to the list of its items |
| `lists.partition(xs, f)` | two lists: the items for which `f(item)` is true, and the others |
| `lists.fill(n, value)` | a list of `n` equal values, or of `value(i)` when it is a function |
| `lists.repeat(xs, n)` | the list `n` times, one after the other |
| `lists.product(xs)` | multiply all the numbers |
| `lists.window(xs, n)` | every group of `n` neighbours, in order |
| `lists.binary_search(xs, x)` | the position of `x` in a list that is in order, or -1; quick for long lists |

## maps

Map helpers.

```velo
use maps
```

| How to use it | What it does |
|---|---|
| `maps.keys(m)` | the keys, as a list |
| `maps.values(m)` | the values, as a list |
| `maps.items(m)` | the `[key, value]` pairs |
| `maps.has(m, key)` | whether the key is there |
| `maps.get(m, key, default = nil)` | the value of the key, or the default |
| `maps.set(m, key, value)` | give the key a value |
| `maps.remove(m, key)` | take the key out; says whether it was there |
| `maps.merge(a, b, ...)` | a new map with the keys of all; the last one wins |
| `maps.size(m)` | how many keys |
| `maps.map_values(m, f)` | a new map with `f(value, key)` in place of each value |
| `maps.filter(m, f)` | a new map with the entries for which `f(key, value)` is true |
| `maps.invert(m)` | a new map with the values as keys and the keys as values |
| `maps.from_pairs(pairs)` | a map from a list of `[key, value]` pairs |
| `maps.to_pairs(m)` | the `[key, value]` pairs of a map |
| `maps.counter(xs)` | how many times each item shows up |
| `maps.default_get(m, key, make)` | the value of the key; when it is missing, `make()` creates it and it stays in the map |

## sets

Set operations.

```velo
use sets
```

| How to use it | What it does |
|---|---|
| `sets.of(...items)` | a set with those items |
| `sets.from(xs)` | a set with the items of a list |
| `sets.union(a, b)` | the items of either |
| `sets.intersection(a, b)` | the items of both |
| `sets.difference(a, b)` | the items of `a` that are not in `b` |
| `sets.symmetric_difference(a, b)` | the items that are in only one of them |
| `sets.is_subset(a, b)` | whether every item of `a` is in `b` |
| `sets.add(s, x)` | put an item in |
| `sets.remove(s, x)` | take an item out; says whether it was there |
| `sets.has(s, x)` | whether the item is there |
| `sets.to_list(s)` | the items, as a list |

## json

Read and write JSON.

```velo
use json
```

| How to use it | What it does |
|---|---|
| `json.parse(text)` | JSON text as maps, lists and values |
| `json.stringify(value, indent)` | a value as JSON text, with `indent` spaces per level if given |
| `json.pretty(value)` | JSON text that is easy to read |
| `json.read(file)` | read a JSON file |
| `json.write(file, value)` | save a value in a JSON file |

## time

Clocks, timers and measuring.

```velo
use time
```

| How to use it | What it does |
|---|---|
| `time.now()` | milliseconds since 1970 |
| `time.seconds()` | seconds since 1970 |
| `time.perf()` | a precise clock in milliseconds, to measure how long something takes |
| `time.sleep(seconds)` | wait, without stopping other tasks |
| `time.measure(f)` | run `f` and give `{value, ms}`: its result and how long it took |
| `time.timer()` | a stopwatch that starts now; `.elapsed()` gives the milliseconds |
| `time.every(seconds, f)` | run `f` again and again; `.stop()` ends it |
| `time.after(seconds, f)` | run `f` once, later; `.cancel()` gives up |

## date

Dates: create, format, compare. `date.parse("2026-03-05")` and `date.today()` use the calendar of the computer (its time zone): a date without a time is that day, wherever you are.

```velo
use date
```

| How to use it | What it does |
|---|---|
| `date.now()` | the date and time now |
| `date.today()` | today as text, `"2026-03-05"` |
| `date.parse(text)` | a date from text |
| `date.of(year, month, day = 1, hour = 0, minute = 0, second = 0)` | a date from its parts; January is 1 |
| `date.year(d)` | the year; `d` can be a date, a text or milliseconds in all these functions |
| `date.month(d)` | the month, from 1 to 12 |
| `date.day(d)` | the day of the month |
| `date.weekday(d)` | the day of the week, from 0 (Sunday) to 6 (Saturday) |
| `date.hour(d)` | the hour, from 0 to 23 |
| `date.minute(d)` | the minutes |
| `date.add_days(d, n)` | the date `n` days later, or earlier with a negative number |
| `date.diff_days(a, b)` | the days from `a` to `b` |
| `date.format(d, pattern = "YYYY-MM-DD")` | a date as text, with `YYYY`, `MM`, `DD`, `HH`, `mm` and `ss` |
| `date.iso(d)` | the international form in UTC: `"2026-03-05T12:00:00.000Z"` |
| `date.timestamp(d)` | milliseconds since 1970 |
| `date.is_leap(year)` | whether the year has 366 days |
| `date.days_in_month(year, month)` | how many days the month has |

## random

Random numbers, choices, shuffling, seeds.

```velo
use random
```

| How to use it | What it does |
|---|---|
| `random.seed(n)` | start from a fixed number or text, to get the same results in every run, also inside `parallel` |
| `random.float(a = 0, b = 1)` | a decimal number from `a` up to `b` |
| `random.int(a, b)` | a whole number from `a` to `b`, both included |
| `random.choice(xs)` | one item of the list |
| `random.shuffle(xs)` | a new list in random order |
| `random.sample(xs, k)` | `k` different items |
| `random.bool(chance = 0.5)` | `true` with that chance |
| `random.gauss(mean = 0, deviation = 1)` | a number of the normal distribution (bell curve) |
| `random.string(length = 8, chars)` | random letters and digits; for passwords and secrets use `crypto.token` |
| `random.generator(seed = nil, stream = 0)` | numbers of its own, that nothing else in the program changes: `float`, `int`, `bool`, `gauss`, `exponential`, `gamma`, `beta`, `poisson`, `binomial`, `choice`, `shuffle`, `sample`, `floats(n)`, `gausses(n)`, and `state()` and `restore(state)` to stop and go on |

## regex

Regular expressions.

```velo
use regex
```

| How to use it | What it does |
|---|---|
| `regex.compile(pattern, flags)` | prepare a pattern to use many times |
| `regex.test(pattern, s, flags)` | whether the pattern is in the text |
| `regex.match(pattern, s, flags)` | the first match and its groups, as a list, or `nil` |
| `regex.find_all(pattern, s, flags)` | every match; with groups in the pattern, a list of the groups of each one |
| `regex.replace(pattern, s, new)` | change every match to `new`, a text or a function that gets the match and its groups |
| `regex.split(pattern, s)` | cut the text at each match |
| `regex.escape(s)` | a text with its special characters protected, to search for it as it is |
| `regex.groups(pattern, s)` | the groups with names, `(?<year>\d+)`, as a map, or `nil` |

## fs

Files and folders (terminal).

```velo
use fs
```

| How to use it | What it does |
|---|---|
| `fs.read(file)` | the whole file as text |
| `fs.write(file, text)` | save a text, in place of what was there |
| `fs.append(file, text)` | add text at the end |
| `fs.read_lines(file)` | the lines, as a list |
| `fs.read_bytes(file)` | the bytes, as a list of numbers from 0 to 255 |
| `fs.write_bytes(file, bytes)` | save a list of bytes |
| `fs.exists(path)` | whether the file or folder exists |
| `fs.is_dir(path)` | whether it is a folder |
| `fs.is_file(path)` | whether it is a file |
| `fs.list(folder = ".")` | the names of what is in a folder |
| `fs.walk(folder = ".")` | every file in a folder and in the folders inside it |
| `fs.mkdir(folder)` | create a folder, and the ones above it if needed |
| `fs.remove(path)` | delete a file, or a folder with everything in it, without asking |
| `fs.copy(from, to)` | copy a file or folder |
| `fs.rename(from, to)` | rename or move |
| `fs.size(file)` | the size in bytes |
| `fs.cwd()` | the folder where the program runs |
| `fs.temp_dir()` | the folder for temporary files |

## path

File paths.

```velo
use path
```

| How to use it | What it does |
|---|---|
| `path.join(...parts)` | put parts together: `"data/a.txt"` |
| `path.base(p)` | the last part: `"a.txt"` |
| `path.dir(p)` | the folder: `"data"` |
| `path.ext(p)` | the extension, with the dot: `".txt"` |
| `path.stem(p)` | the name without the extension: `"a"` |
| `path.abs(p)` | the full path |
| `path.normalize(p)` | without extra `.` and `..` |
| `path.sep` | the separator of the system: `/` or `\` |

## os

System information and running commands.

```velo
use os
```

| How to use it | What it does |
|---|---|
| `os.name()` | `"windows"`, `"macos"`, `"linux"` or `"web"` |
| `os.arch()` | the type of processor, such as `"x64"` or `"arm64"` |
| `os.cpus()` | the number of CPU cores |
| `os.memory()` | the memory of the computer, in bytes |
| `os.home()` | the folder of the user |
| `os.hostname()` | the name of the computer |
| `os.uptime()` | seconds since the computer started |
| `os.run(command, args)` | run another program and wait: gives `{code, out, err}`. Pass `args` as a list: without it, the text goes to the system's shell, so never put text from other people in it |
| `os.args()` | the words typed after the file, as in `argv` |
| `os.exit(code = 0)` | end the program |

## env

Environment variables.

```velo
use env
```

| How to use it | What it does |
|---|---|
| `env.get(name, default = nil)` | the value of a variable, or the default |
| `env.set(name, value)` | change a variable for this program and the ones it starts |
| `env.has(name)` | whether the variable exists |
| `env.all()` | every variable, as a map |

## process

The running process. It has everything in `os`, and also:

```velo
use process
```

| How to use it | What it does |
|---|---|
| `process.pid()` | the number of this process |
| `process.env` | the `env` module |

## http

HTTP client and a small web server: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"); it listens only on this computer unless you pass host: "0.0.0.0"; bodies over 10 MB get 413, errors in the handler get 500, and answers carry safe headers (nosniff, frame and referrer policies). A text answer is sent as HTML: put text that visitors sent through text.escape_html, or answer {body: ..., type: "text/plain"}.

```velo
use http
```

| How to use it | What it does |
|---|---|
| `http.get(url)` | ask for an address: gives `{status, ok, text, json, headers}`. These functions need `await` |
| `http.post(url, body)` | send data; a map or list goes as JSON |
| `http.request(method, url, body, headers)` | any other request: `"PUT"`, `"DELETE"`... |
| `http.get_json(url)` | only the answer, read as JSON |
| `http.get_text(url)` | only the answer, as text |
| `http.serve(port, handler)` | start a server; the handler gets `{method, path, query, headers, body, json()}` and gives a text, a map (sent as JSON) or `{status, type, headers, body}`. `.stop()` ends it. See [A secure server](server.html) |

## url

Parse and build URLs.

```velo
use url
```

| How to use it | What it does |
|---|---|
| `url.parse(u)` | the parts: `{scheme, host, path, query, hash}` |
| `url.encode(s)` | make a text safe to put in an address |
| `url.decode(s)` | undo `encode` |
| `url.query(m)` | a map as `"a=1&b=2"` |
| `url.join(base, path)` | an address from a base and a relative path |

## crypto

Hashes, secure tokens, password hashing (scrypt), post-quantum cryptography in crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) and AES-256-GCM encryption (crypto.encrypt(text, password) slows down guessing with scrypt and a random salt). md5 and sha1 are legacy: not for passwords or signatures.

```velo
use crypto
```

| How to use it | What it does |
|---|---|
| `crypto.encrypt(text, key)` | encrypt; the key is a password or 32 bytes |
| `crypto.decrypt(box, key)` | open what `encrypt` made; an error if the key is wrong or the box was changed |
| `crypto.hash_password(password)` | a safe form to save in place of a password (terminal) |
| `crypto.verify_password(password, saved)` | whether the password matches the saved form (terminal) |
| `crypto.token(bytes = 16)` | a random secret in base 16, for links and sessions |
| `crypto.random_bytes(n)` | `n` random bytes, good for keys |
| `crypto.sha256(s)` | the SHA-256 fingerprint of a text |
| `crypto.hmac(key, s)` | a fingerprint that only someone with the key can make: HMAC-SHA-256 (terminal) |
| `crypto.sha1(s)` | SHA-1, only for old systems (terminal) |
| `crypto.md5(s)` | MD5, only for old systems (terminal) |
| `crypto.pq` | post-quantum cryptography: see [its page](post-quantum.html) |

## base64

Base64 encoding.

```velo
use base64
```

| How to use it | What it does |
|---|---|
| `base64.encode(s)` | text to base64 |
| `base64.decode(s)` | base64 to text |
| `base64.url_encode(s)` | base64 that can go in web addresses |

## uuid

Unique ids.

```velo
use uuid
```

| How to use it | What it does |
|---|---|
| `uuid.v4()` | a new unique id with 36 characters |
| `uuid.short()` | a short id with 8 characters, for small lists |
| `uuid.is_valid(s)` | whether the text is a well-formed id |

## csv

Read and write CSV.

```velo
use csv
```

| How to use it | What it does |
|---|---|
| `csv.parse(text, options)` | a list of maps, with the first line as the keys. Options: `{sep: ";"}`, `{header: false}` for plain lists, `{raw: true}` to keep numbers as text |
| `csv.stringify(rows, options)` | a list of maps or lists as CSV text |
| `csv.read(file, options)` | read a CSV file |
| `csv.write(file, rows, options)` | save a CSV file |

## color

Colors: hex, RGB, HSL, mixing.

```velo
use color
```

| How to use it | What it does |
|---|---|
| `color.rgb(r, g, b)` | a color `{r, g, b}`, with values from 0 to 255 |
| `color.hex(r, g, b)` | the web code: `"#ff8800"` |
| `color.from_hex(code)` | a color `{r, g, b}` from its web code |
| `color.mix(a, b, t = 0.5)` | a color between two colors |
| `color.hsl_to_rgb(h, s, l)` | a color from hue (0 to 360), saturation and lightness (0 to 100) |
| `color.luminance(c)` | how light a color looks, from 0 to 1 |

## vector

Math vectors with + - * operators.

```velo
use vector
```

| How to use it | What it does |
|---|---|
| `vector.Vec(x, y, ...)` | a vector. It has `x`, `y`, `z`, `len()`, `normalized()`, `dist(other)`, `dot(other)`, `cross(other)` and `to_list()`; `v * 2` scales it and `v * w` is the dot product |
| `vector.of(x, y, ...)` | the same as `Vec` |
| `vector.zero(n = 2)` | a vector with `n` zeros |
| `vector.dot(a, b)` | dot product |
| `vector.cross(a, b)` | cross product, in three dimensions |

## matrix

Matrices: multiply, determinant, inverse, solve.

```velo
use matrix
```

| How to use it | What it does |
|---|---|
| `matrix.Mat(rows)` | a matrix from a list of rows, with `+`, `-` and `*`. It has `rows`, `t()`, `det()`, `inverse()`, `solve(b)` and `to_list()`; `m[i]` is a row |
| `matrix.of(rows)` | the same as `Mat` |
| `matrix.zeros(n, m)` | a matrix of zeros |
| `matrix.identity(n)` | the identity matrix |
| `matrix.det(m)` | determinant |
| `matrix.inverse(m)` | the inverse; an error when there is none |
| `matrix.transpose(m)` | the rows as columns |
| `matrix.solve(m, b)` | the `x` of the system `m * x = b` |

## stats

Statistics.

```velo
use stats
```

| How to use it | What it does |
|---|---|
| `stats.mean(xs)` | the average |
| `stats.median(xs)` | the middle value |
| `stats.mode(xs)` | the value that shows up most |
| `stats.variance(xs, sample = false)` | the variance; `true` for the variance of a sample |
| `stats.stdev(xs, sample = false)` | the standard deviation |
| `stats.percentile(xs, p)` | the value with `p`% of the data below it |
| `stats.correlation(xs, ys)` | how much two lists go together, from -1 to 1 |
| `stats.linear_regression(xs, ys)` | the line closest to the points: `{slope, intercept}` |
| `stats.histogram(xs, bins = 10)` | how many values fall in each of the equal slices |
| `stats.sum(xs)` | add up the numbers |
| `stats.min(xs)` | the smallest |
| `stats.max(xs)` | the largest |
| `stats.range(xs)` | the largest minus the smallest |
| `stats.clean(xs, ys)` | the values without `nil` and `nan`; with two lists, `[xs, ys]` with the pairs in which both are there |
| `stats.summary(xs)` | `{count, missing, mean, stdev, min, q1, median, q3, max}` of the values that are there; `stdev` is the one of a sample |

## test

Unit tests. A program with a failed test ends with exit code 1, so `velo test` and CI tools see the failure.

```velo
use test
```

| How to use it | What it does |
|---|---|
| `test.run(name, f)` | run a test: it passes when `f` ends without an error |
| `test.equal(got, expected, message)` | an error unless the two are equal |
| `test.not_equal(a, b, message)` | an error if the two are equal |
| `test.ok(x, message)` | an error unless the value counts as true |
| `test.throws(f, message)` | an error unless `f` throws one |
| `test.close(a, b, tolerance = 1e-9)` | an error unless the numbers are almost equal |
| `test.summary()` | show how many passed and failed |
| `test.results()` | `{passed, failed, failures}` |

## log

Leveled logging.

```velo
use log
```

| How to use it | What it does |
|---|---|
| `log.debug(...values)` | a message for whoever is looking for a problem; hidden at first |
| `log.info(...values)` | an ordinary message |
| `log.warn(...values)` | a warning |
| `log.error(...values)` | an error |
| `log.level(name)` | the least important level to show: `"debug"`, `"info"`, `"warn"` or `"error"` |

## term

Terminal colors, tables and progress bars.

```velo
use term
```

| How to use it | What it does |
|---|---|
| `term.red(s)` | red text, to use inside `print` |
| `term.green(s)` | green text |
| `term.yellow(s)` | yellow text |
| `term.blue(s)` | blue text |
| `term.magenta(s)` | magenta text |
| `term.cyan(s)` | cyan text |
| `term.gray(s)` | gray text |
| `term.bold(s)` | bold text |
| `term.dim(s)` | faint text |
| `term.underline(s)` | underlined text |
| `term.clear()` | clear the screen |
| `term.width()` | how many characters fit in a line |
| `term.table(rows)` | show a list of maps or lists as a table |
| `term.progress(done, total, width = 30)` | a progress bar, as text |

## ai

Artificial intelligence: tensors, neural networks, machine learning, text, language models.

```velo
use ai
```

| How to use it | What it does |
|---|---|
| `ai.tensor(data)` | a table of numbers for fast math, with `+`, `-` and `*` |
| `ai.zeros(rows, cols = 1)` | a tensor of zeros |
| `ai.ones(rows, cols = 1)` | a tensor of ones |
| `ai.randn(rows, cols = 1)` | a tensor of random numbers (bell curve) |
| `ai.eye(n)` | the identity matrix |
| `ai.matmul(a, b)` | matrix multiplication |
| `ai.model(layers, loss:, optimizer:, lr:)` | a neural network |
| `ai.dense(units, activation = "linear")` | a fully connected layer |
| `ai.dropout(rate = 0.5)` | a layer that turns off a fraction of the values during training |
| `ai.load(file)` | a network saved with `save` |
| `ai.activations()` | the names of the activations |
| `ai.losses()` | the names of the loss functions |
| `ai.sigmoid(x)` | squeeze a number into 0 to 1 |
| `ai.relu(x)` | the number, or 0 when it is negative |
| `ai.tanh(x)` | squeeze a number into -1 to 1 |
| `ai.softmax(xs)` | turn numbers into chances that add up to 1 |
| `ai.linear_regression(x, y)` | fit a line, with `coef`, `intercept`, `predict` and `score` |
| `ai.knn(k = 3)` | classify by the `k` nearest examples: `.fit(x, y)`, `.predict(p)` |
| `ai.kmeans(points, k)` | split points into `k` groups: `{labels, centers}` |
| `ai.naive_bayes(texts, labels)` | classify texts by their words: `.predict(text)` |
| `ai.train_test_split(x, y, test = 0.2)` | shuffle and split the data: `[x_train, x_test, y_train, y_test]` |
| `ai.one_hot(labels)` | each label as a list of zeros with a single 1 |
| `ai.normalize(x)` | each column from 0 to 1: `.data`, and `.apply(row)` for new data |
| `ai.standardize(x)` | each column with average 0 and deviation 1: `.data` and `.apply(row)` |
| `ai.accuracy(predicted, real)` | the fraction of right answers |
| `ai.confusion_matrix(predicted, real)` | how many times each class was taken for each other one: `{labels, matrix}` |
| `ai.seed(n)` | start from a fixed number, to get the same results in every run |
| `ai.tokenize(text)` | the words of a text, small and without accents |
| `ai.bag_of_words(texts)` | how many times each word shows up: `{vocab, vectors}` |
| `ai.tfidf(texts)` | the same, with more weight for rare words |
| `ai.cosine(a, b)` | how alike two vectors are, from -1 to 1 |
| `ai.markov(order = 2)` | a text generator: `.train(text)`, `.generate(words)` |
| `ai.chat(prompt, provider:, model:, key:, system:)` | ask a language model, with `await` |
| `ai.conversation(provider:, system:)` | a conversation that remembers: `.ask(text)`, `.clear()` |
| `ai.embed(text)` | a text as a list of numbers, to compare meanings, with `await` |
| `ai.providers()` | the names of the services |

## ml

Same as ai.

```velo
use ml
```

## ui

Graphical interfaces: windows, buttons, inputs, lists, tables, charts, state.

```velo
use ui
```

| How to use it | What it does |
|---|---|
| `ui.app(title, render, theme:, accent:, background:)` | start an app; `render` gives the widgets |
| `ui.state(value)` | data that the screen shows: change `.value` and it updates |
| `ui.refresh()` | draw again now |
| `ui.column([...])` | widgets one under the other |
| `ui.col([...])` | the same as `column` |
| `ui.row([...])` | widgets side by side |
| `ui.grid([...], cols: 3)` | widgets in a grid |
| `ui.card([...])` | widgets in a box |
| `ui.spacer(size)` | empty space |
| `ui.divider()` | a line between parts |
| `ui.title(text)` | a large title |
| `ui.heading(text, level = 2)` | a smaller title, from 1 to 3 |
| `ui.text(text, muted:, size:, color:, bold:, align:)` | a paragraph |
| `ui.badge(text)` | a small label |
| `ui.icon(name, size:)` | a Google Material Symbols icon |
| `ui.stat(label, value)` | a large number with its label |
| `ui.link(text, url)` | a link that opens in a new tab |
| `ui.image(url, width:, alt:)` | a picture; `alt` describes it for people who cannot see it |
| `ui.button(label, on_click, kind:, icon:, disabled:)` | a button |
| `ui.input(label, bind:, type:, placeholder:, on_enter:)` | a field for text or a number |
| `ui.textarea(label, bind:, rows:)` | a field with several lines |
| `ui.checkbox(label, state, on_change:)` | a yes or no box |
| `ui.slider(label, state, min:, max:, step:)` | a bar to choose a number |
| `ui.select(label, options, state)` | a list to choose one option |
| `ui.tabs(names, state)` | tabs; the state holds the number of the open one |
| `ui.progress(value, max = 100)` | a progress bar |
| `ui.list(items, render)` | a list; `render(item, position)` gives each line |
| `ui.table(rows, columns:)` | a table from a list of maps or lists |
| `ui.chart(values, kind: "bar", labels:, width:, height:)` | a bar or `"line"` chart |
| `ui.canvas(draw, width:, height:)` | an area to draw on, with `clear`, `rect`, `circle`, `line`, `text` and `polygon` |
| `ui.element(x)` | put a `g3d` view or an element of the page in the app |
| `ui.html(s)` | raw HTML: never pass it text that a person typed |
| `ui.toast(message, seconds = 2.5)` | a message that goes away by itself |
| `ui.every(seconds, f)` | a timer that stops with the app |

## g3d

3D graphics written from scratch: scenes, meshes, lights, cameras, animation.

```velo
use g3d
```

| How to use it | What it does |
|---|---|
| `g3d.scene(background:, fog:)` | a scene: `.add(...)` puts objects and lights in it |
| `g3d.camera(position:, target:, fov:)` | the point of view |
| `g3d.view(scene, camera, width:, height:, controls:)` | the area where the scene is drawn: `.loop(f)`, `.draw()`, `.stop()`, `.on_key(f)` |
| `g3d.light(kind, color:, intensity:, direction:, position:)` | a light: `"ambient"`, `"directional"` or `"point"` |
| `g3d.box(width, height, depth, color:)` | a box |
| `g3d.cube(size)` | a cube |
| `g3d.sphere(radius)` | a sphere |
| `g3d.plane(width, depth)` | a flat floor |
| `g3d.cylinder(radius, height, top:)` | a cylinder; `top` is the radius of the upper end |
| `g3d.cone(radius, height)` | a cone |
| `g3d.torus(radius, tube)` | a ring |
| `g3d.mesh(positions, normals, indices)` | a shape from its triangles |
| `g3d.obj(text)` | a model from the text of an .obj file |
| `g3d.group()` | objects that move together |
| `g3d.vec3(x, y, z)` | a point or a direction in space |
| `g3d.color(c)` | the parts of a color, from its code or a list |
| `g3d.deg(degrees)` | degrees to radians, for rotations |

## dom

Web pages: elements, events and timers, in place of JavaScript.

```velo
use dom
```

| How to use it | What it does |
|---|---|
| `dom.get(selector)` | the first element, such as `"#id"` or `".class"` |
| `dom.all(selector)` | every element that fits |
| `dom.body()` | the body of the page |
| `dom.create(tag, attributes, ...children)` | make an element |
| `dom.add(parent, ...children)` | put elements or text inside another element |
| `dom.mount(...children)` | put elements in the page |
| `dom.remove(el)` | take an element out of the page |
| `dom.text(el, s)` | read the text of an element, or change it |
| `dom.html(el, s)` | read or change the raw HTML: never pass it text that a person typed |
| `dom.safe_html(el, s)` | put HTML without scripts and unsafe links |
| `dom.value(el, v)` | read or change what is in a field |
| `dom.attr(el, name, value)` | read or change an attribute |
| `dom.css(el, styles)` | change the style, with a map |
| `dom.add_class(el, name)` | add a CSS class |
| `dom.remove_class(el, name)` | take a CSS class out |
| `dom.toggle_class(el, name)` | add the class, or take it out if it is there |
| `dom.on(el, event, f)` | run `f(event)` when something happens; `el` can be `"window"` or `"document"` |
| `dom.ready(f)` | run `f` when the page has loaded |
| `dom.style(css)` | add CSS rules to the page |
| `dom.title(s)` | read or change the title of the page |
| `dom.every(seconds, f)` | a timer; `.stop()` ends it |
| `dom.frame(f)` | run `f(seconds_since_last)` for each picture on the screen, for animations; `.stop()` ends it |
| `dom.url()` | the address of the page |

## queue

First-in first-out queue.

```velo
use queue
```

| How to use it | What it does |
|---|---|
| `queue.Queue(items)` | a queue: `push(x)`, `pop()` (the oldest, or `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `queue.new(items)` | the same as `Queue` |

## stack

Last-in first-out stack.

```velo
use stack
```

| How to use it | What it does |
|---|---|
| `stack.Stack(items)` | a stack: `push(x)`, `pop()` (the newest, or `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `stack.new(items)` | the same as `Stack` |

## heap

Priority queue.

```velo
use heap
```

| How to use it | What it does |
|---|---|
| `heap.Heap(key, items)` | a queue that gives the smallest `key(item)` first: `push(x)`, `pop()`, `peek()`, `len()`, `is_empty()` |
| `heap.new(key, items)` | the same as `Heap` |
| `heap.min(items)` | the smallest number comes out first |
| `heap.max(items)` | the largest number comes out first |

## graph

Graphs: BFS, DFS, shortest path.

```velo
use graph
```

| How to use it | What it does |
|---|---|
| `graph.Graph(directed = false)` | a graph: `add_node(n)`, `add_edge(a, b, weight = 1)`, `nodes()`, `neighbors(n)`, `bfs(start)`, `dfs(start)`, and `shortest_path(a, b)`, which gives `{path, cost}` or `nil` |
| `graph.new(directed = false)` | the same as `Graph` |

## collections

Queue, Stack, Heap, Graph and Counter.

```velo
use collections
```

| How to use it | What it does |
|---|---|
| `collections.Counter(xs)` | counts items: `add(x, n = 1)`, `get(x)`, `most_common(n)`, `to_map()` |
| `collections.counter(xs)` | the same as `Counter` |
| `collections.Queue(items)` | the queue of the `queue` module |
| `collections.queue(items)` | the same as `Queue` |
| `collections.Stack(items)` | the stack of the `stack` module |
| `collections.stack(items)` | the same as `Stack` |
| `collections.Heap(key, items)` | the priority queue of the `heap` module |
| `collections.heap(key, items)` | the same as `Heap` |
| `collections.Graph(directed = false)` | the graph of the `graph` module |
| `collections.new(items)` | a new stack; the names above are clearer |

## bits

Bit operations.

```velo
use bits
```

| How to use it | What it does |
|---|---|
| `bits.and(a, b)` | bits that are 1 in both |
| `bits.or(a, b)` | bits that are 1 in either |
| `bits.xor(a, b)` | bits that are 1 in only one |
| `bits.not(a)` | every bit the other way round |
| `bits.shl(a, n)` | move the bits `n` places to the left |
| `bits.shr(a, n)` | move to the right, keeping the sign |
| `bits.ushr(a, n)` | move to the right, filling with zeros |
| `bits.count(n)` | how many bits are 1 |
| `bits.get(n, i)` | bit number `i`, 0 or 1 |
| `bits.set(n, i)` | the number with bit `i` at 1 |
| `bits.clear(n, i)` | the number with bit `i` at 0 |
| `bits.to_bin(n, width = 0)` | the bits as text, with zeros on the left up to `width` |
| `bits.from_bin(s)` | a number from its bits as text |

## iter

Lazy sequences, permutations, combinations.

```velo
use iter
```

| How to use it | What it does |
|---|---|
| `iter.count(start = 0, step = 1)` | numbers without end, one at a time |
| `iter.cycle(xs)` | the items again and again, without end |
| `iter.repeat(x, n)` | the same value `n` times, or without end |
| `iter.take(it, n)` | the first `n` values, as a list |
| `iter.chain(a, b, ...)` | the values of one after those of the other |
| `iter.map(it, f)` | `f(value)`, worked out only when asked for |
| `iter.filter(it, f)` | the values for which `f(value)` is true, one at a time |
| `iter.pairwise(xs)` | each item with the next one |
| `iter.product(a, b, ...)` | every way of taking one item from each list |
| `iter.permutations(xs)` | every order of the items |
| `iter.combinations(xs, k)` | every group of `k` items |
| `iter.accumulate(xs, f)` | the running total, or the running `f(so_far, item)` |
| `iter.to_list(it)` | all the values, as a list |

## async

Run tasks at the same time, timeouts, retries.

```velo
use async
```

| How to use it | What it does |
|---|---|
| `async.sleep(seconds)` | wait, without stopping other tasks |
| `async.all(tasks)` | wait for all: a list of results |
| `async.race(tasks)` | the first one to end, well or with an error |
| `async.any(tasks)` | the first one to end well |
| `async.timeout(task, seconds)` | an error if the task takes longer |
| `async.run(f)` | start a function without waiting for it |
| `async.retry(f, times = 3, wait = 0.2)` | try again when there is an error, with `wait` seconds between tries |

## events

Event emitters.

```velo
use events
```

| How to use it | What it does |
|---|---|
| `events.Emitter()` | sends messages between parts of a program: `on(name, f)`, `once(name, f)`, `off(name, f)`, `emit(name, ...values)` |
| `events.new()` | the same as `Emitter` |

## format

Format bytes, durations, ordinals, roman numerals.

```velo
use format
```

| How to use it | What it does |
|---|---|
| `format.number(n, decimals = 0, locale = "en-US")` | with separators: `"1,234"`; `"pt-BR"` gives `"1.234"` |
| `format.percent(n, decimals = 0)` | 0.25 as `"25%"` |
| `format.bytes(n)` | `"1.5 MB"` |
| `format.duration(ms)` | `"2m 5s"` |
| `format.ordinal(n)` | `"1st"`, `"2nd"`, in English |
| `format.roman(n)` | `"XIV"` |
| `format.value(x, spec)` | a value with a format such as `".2f"` |
| `format.pad(s, width)` | fill the left side with spaces |
| `format.template(template, ...values)` | put the values in the `{}` of a template |

## sort

Sorting algorithms and helpers.

```velo
use sort
```

| How to use it | What it does |
|---|---|
| `sort.quick(xs, key)` | a new list in order |
| `sort.by(xs, key, reverse = false)` | in order by `key(item)` |
| `sort.reverse(xs)` | from the largest to the smallest |
| `sort.natural(xs)` | texts with numbers in the order people expect: `"a2"` before `"a10"` |
| `sort.is_sorted(xs)` | whether the list is in order |
| `sort.bubble(xs)` | bubble sort, to study: slow for long lists |
| `sort.merge(xs)` | merge sort, to study |

## geometry

Areas, volumes, distances.

```velo
use geometry
```

| How to use it | What it does |
|---|---|
| `geometry.distance(x1, y1, x2, y2)` | from one point to another |
| `geometry.angle(x1, y1, x2, y2)` | the direction from one point to another, in radians |
| `geometry.circle_area(radius)` | area of a circle |
| `geometry.circle_perimeter(radius)` | length around a circle |
| `geometry.rect_area(width, height)` | area of a rectangle |
| `geometry.triangle_area(base, height)` | area of a triangle |
| `geometry.heron(a, b, c)` | area of a triangle from its three sides |
| `geometry.polygon_area(points)` | area of a shape from its corners, a list of `[x, y]` |
| `geometry.sphere_volume(radius)` | volume of a sphere |
| `geometry.cylinder_volume(radius, height)` | volume of a cylinder |
| `geometry.cone_volume(radius, height)` | volume of a cone |
| `geometry.point_in_rect(px, py, x, y, width, height)` | whether the point is inside the rectangle |

## units

Convert units (length, mass, time, temperature, data).

```velo
use units
```

| How to use it | What it does |
|---|---|
| `units.convert(value, from, to)` | `units.convert(5, "km", "mi")`, `units.convert(30, "c", "f")` |
| `units.list()` | the names of the units |

## money

Currency formatting and safe money math.

```velo
use money
```

| How to use it | What it does |
|---|---|
| `money.format(value, currency = "USD", locale = "en-US")` | `"$1,234.50"`; `money.format(10, "BRL", "pt-BR")` for reais |
| `money.round(value)` | to two decimal places |
| `money.cents(value)` | the value in cents, a whole number |
| `money.from_cents(cents)` | cents back to the value |
| `money.split(total, n)` | split a bill in `n` parts without losing a cent |
| `money.compound(value, rate, years, n = 12)` | compound interest: `rate` 0.05 is 5% a year, added `n` times a year |
| `money.percent_of(p, value)` | `p`% of the value |

## storage

Save small values between runs (localStorage on the web, ~/.velo in the terminal).

```velo
use storage
```

| How to use it | What it does |
|---|---|
| `storage.get(key, default = nil)` | the saved value, or the default |
| `storage.set(key, value)` | save a value |
| `storage.remove(key)` | forget it |

## mem

Memory: see how much is used, free it now, pools, number blocks, weak references.

```velo
use mem
```

| How to use it | What it does |
|---|---|
| `mem.usage()` | `{heap_used, heap_total, rss, external}`, in megabytes |
| `mem.used()` | only `heap_used` |
| `mem.collect()` | free unused memory now; says whether it could |
| `mem.floats(n, fill = 0)` | a block of `n` decimal numbers |
| `mem.ints(n, fill = 0)` | a block of `n` whole numbers of 32 bits |
| `mem.bytes(n, fill = 0)` | a block of `n` numbers from 0 to 255 |
| `mem.pool(make, reset)` | objects to use again: `.take()`, `.give(x)` |
| `mem.weak(obj)` | a reference that does not keep the object in memory: `.get()`, `.alive()` |
| `mem.weak_map()` | a map whose keys are objects that can be freed |
| `mem.on_free(obj, f, info)` | run `f(info)` some time after the object is freed |
| `mem.size_of(value)` | a rough size in bytes |

## memory

Same as mem.

```velo
use memory
```

## parallel

Parallel programs: every CPU core (worker threads), shared memory, and many computers (velo worker).

```velo
use parallel
```

| How to use it | What it does |
|---|---|
| `parallel.cpus()` | the number of CPU cores |
| `parallel.map(f, items)` | `f(item)` for every item, on all cores, with `await` |
| `parallel.ranges(start, end, f, ...args)` | split the numbers among the cores: `f(part_start, part_end, ...args)` |
| `parallel.each(f, ...args)` | run `f(worker, workers, ...args)` once on each worker |
| `parallel.pool(n)` | your own group of `n` workers |
| `parallel.floats(n, fill = 0)` | decimal numbers that every worker shares |
| `parallel.ints(n, fill = 0)` | whole numbers that every worker shares |
| `parallel.bytes(n, fill = 0)` | numbers from 0 to 255 that every worker shares |
| `parallel.add(a, i, v)` | add to a shared item without losing changes from other workers |
| `parallel.load(a, i)` | read a shared item safely |
| `parallel.store(a, i, v)` | write a shared item safely |
| `parallel.in_worker()` | whether this code runs in a worker |
| `parallel.worker_id()` | the number of the worker, or -1 outside one |
| `parallel.cluster(addresses, token:)` | use the cores of other computers |
