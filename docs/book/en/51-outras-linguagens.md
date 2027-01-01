# Working with other languages

No language lives alone. The world has decades of finished code in JavaScript, Python and C++, and VelloScript talks to all three. This chapter shows how and, along the way, why there are so many languages.

## Why so many?

Each language is an opinion about what matters:

| Language | Good at | The price |
|---|---|---|
| C, C++ | speed, control of memory | easy to go badly wrong |
| Python | science, clarity, libraries | slower in loops |
| JavaScript | pages, it is everywhere | many historical traps |
| Java, C# | large systems, large teams | ceremony |
| Rust | speed with safety | steep learning |
| SQL | asking databases questions | it only does that |

The ideas in this book (variables, loops, functions, classes, cost, tests) exist in almost all of them. Whoever learns the first one well learns the second in weeks.

The same program in three:

```python
def average(xs):
    return sum(xs) / len(xs) if xs else 0
print(average([7, 8, 9]))
```

```js
const average = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
console.log(average([7, 8, 9]));
```

```velo
fn average(xs) = xs ? sum(xs) / len(xs) : 0
print(average([7, 8, 9]))
```

```out
8
```

## JavaScript

VelloScript becomes JavaScript, so everything it has is already at hand, without ceremony:

```velo
print(JSON.stringify({a: [1, 2]}))
print(Math.hypot(3, 4))
print(Intl.NumberFormat("en-US", {style: "currency", currency: "USD"}).format(1234.5))
```

```out
{"a":[1,2]}
5
$1,234.50
```

A piece of JavaScript inside the program:

```velo
let double = extern js { (x) => x * 2 }
print(double(21))
let sum = extern js { [1, 2, 3].reduce((a, b) => a + b, 0) }
print(sum)
```

```out
42
6
```

To use an npm package, install it and import it:

```velo static
use js "lodash" as _
print(_.chunk([1, 2, 3, 4, 5], 2))
```

## Python

With Python installed, the values go back and forth:

```velo static
let data = [3, 1, 4, 1, 5, 9, 2, 6]

let r = extern py(data) {
  import statistics
  result = {"mean": statistics.mean(data), "deviation": round(statistics.stdev(data), 3)}
}
print(r)

use py "math" as pymath
print(pymath.factorial(10))
```

The names in parentheses go in, and `result` comes out. It is the bridge to science and artificial intelligence libraries that exist only there.

## C++

For the piece where every nanosecond counts:

```velo static
let limit = 5_000_000
extern cpp(limit) {
  vector<bool> sieve(limit + 1, true);
  long long total = 0;
  for (long long i = 2; i <= limit; i++) {
    if (!sieve[i]) continue;
    total++;
    for (long long j = i * i; j <= limit; j += i) sieve[j] = false;
  }
  cout << total << " primes" << endl;
}
```

You need a compiler, such as `g++`. The program compiles the first time and keeps the result for the next ones.

## Bringing in code that already exists

`velo convert` translates JavaScript files into VelloScript:

```sh
velo convert old.js -o new.velo
```

The result works, but it was written by a translator. Read it, test it and improve it.

And there are the translations you do by hand, because they teach. Here is a C program from 1978, in spirit, and the present-day version:

```c
int i, s = 0;
for (i = 0; i < n; i++)
    if (v[i] > 0)
        s = s + v[i];
```

```velo
let v = [3, -1, 4, -1, 5]
print(sum([x for x in v if x > 0]))
```

```out
12
```

## When to cross the bridge

Each extra language is one more thing to install, learn and maintain. Cross when:

- the library you need exists only on the other side;
- you have measured, and a small piece needs to be much faster;
- there is already a finished and tested program, and rewriting it would be risky.

And keep the crossing **in a single place**: a module with ordinary functions, which hides what is underneath. If one day the piece changes, only that module changes.

## Exercises

**1.** Read the Python program below and write it in VelloScript.

```python
text = "the rat ate the king's red robe"
count = {}
for word in text.split():
    letter = word[0]
    count[letter] = count.get(letter, 0) + 1
print(count)
```

<details><summary>See the answer</summary>

```velo
let text = "the rat ate the king's red robe"
var count = {}
for word in text.words() { count[word[0]] = (count[word[0]] ?? 0) + 1 }
print(count)
```

```out
{t: 2, r: 3, a: 1, k: 1}
```

</details>

**2.** Use JavaScript's `Intl.DateTimeFormat` to show a full date in Japanese.

<details><summary>See the answer</summary>

```velo
print(Intl.DateTimeFormat("ja-JP", {dateStyle: "long", timeZone: "UTC"}).format(Date(Date.UTC(2027, 0, 15))))
```

```out
2027年1月15日
```

</details>

## Summary

- Languages are opinions. The ideas repeat.
- JavaScript is always at hand. Python and C++ come in with `extern`.
- Cross the bridge for a good reason, and in a single place.
