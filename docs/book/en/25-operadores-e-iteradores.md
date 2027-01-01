# Teaching operators to your objects

With numbers, you write `a + b`. With lists, you use `for`, `in` and square brackets. Your own types can learn all of that, and the code that uses them becomes as natural as the language's own.

## Adding, comparing, multiplying

A **vector** is an arrow on the plane, with so much to the side and so much up. Vectors can be added, multiplied by numbers, and they have a length. All you need is to define methods with special names:

```velo
class Vector {
  x = 0.0
  y = 0.0
  fn op_add(o) = Vector(self.x + o.x, self.y + o.y)
  fn op_sub(o) = Vector(self.x - o.x, self.y - o.y)
  fn op_mul(k) = Vector(self.x * k, self.y * k)
  fn op_neg() = Vector(-self.x, -self.y)
  get length() = sqrt(self.x ** 2 + self.y ** 2)
  fn to_str() = "({self.x}, {self.y})"
}

let position = Vector(10, 5)
let velocity = Vector(2, -1)
print(position + velocity * 3)
print(-velocity, (position - velocity).length.round(2))
```

```out
(16, 2)
(-2, 1) 10
```

`position + velocity * 3` reads like physics on paper. Compare it with `position.add(velocity.multiply(3))`.

| Method | Operator |
|---|---|
| `op_add`, `op_sub`, `op_mul`, `op_div` | `+` `-` `*` `/` |
| `op_mod`, `op_pow`, `op_neg` | `%` `**` and the minus sign |
| `op_eq` | `==` and `!=` |
| `op_cmp` | `<` `>` `<=` `>=` and sorting |
| `op_index`, `op_set_index` | `x[i]` and `x[i] = v` |
| `op_in` | `in` |
| `iter` | `for` |

A warning: use operators only when the meaning is obvious. Adding two vectors, yes. Adding two users, no.

## Putting things in order

`op_cmp` returns a negative number if the object comes before, zero if they tie and a positive one if it comes after. With this single method, `<`, `>`, `sorted`, `min` and `max` all work:

```velo
class Version {
  parts = []
  fn init(text) { self.parts = text.split(".").map(p => int(p)) }
  fn op_cmp(other) {
    for i in 0..3 {
      if self.parts[i] != other.parts[i] { return self.parts[i] - other.parts[i] }
    }
    return 0
  }
  fn to_str() = self.parts.join(".")
}
let versions = ["1.10.0", "1.9.3", "2.0.0", "1.9.12"].map(v => Version(v))
print(sorted(versions).map(v => str(v)))
print(max(versions), Version("1.10.0") > Version("1.9.9"))
print(sorted(["1.10.0", "1.9.3"]))
```

```out
["1.9.3", "1.9.12", "1.10.0", "2.0.0"]
2.0.0 true
["1.10.0", "1.9.3"]
```

The last line shows why this matters. As texts, `1.10` would come before `1.9`.

## Square brackets and in

```velo
class Matrix {
  rows = 0
  columns = 0
  data = []
  fn init(rows, columns) {
    self.rows = rows
    self.columns = columns
    self.data = [0] * (rows * columns)
  }
  fn op_index(pos) = self.data[pos[0] * self.columns + pos[1]]
  fn op_set_index(pos, value) { self.data[pos[0] * self.columns + pos[1]] = value }
  fn op_in(value) = value in self.data
  fn to_str() = [self.data[i * self.columns:(i + 1) * self.columns].join(" ") for i in 0..self.rows].join("\n")
}
let m = Matrix(3, 4)
m[[1, 2]] = 7
m[[2, 0]] = 5
print(m)
print(m[[1, 2]], 7 in m, 9 in m)
```

```out
0 0 0 0
0 0 7 0
5 0 0 0
7 true false
```

Inside, the table is a single row, and a calculation finds the position. Whoever uses it does not need to know. If one day you change the way of storing, the rest of the program will not even notice. Hiding the "how" and showing only the "what" is called **encapsulation**.

## Going through with for

The method `iter` returns something that can be gone through:

```velo
class Playlist {
  name = ""
  songs = []
  fn iter() = self.songs
}
for s in Playlist("Studying", ["Rain", "Piano", "Sea"]) { print("♪", s) }
```

```out
♪ Rain
♪ Piano
♪ Sea
```

## Generators: values on demand

What if the sequence is huge, or infinite? You cannot build the whole list. A **generator**, marked with `fn*`, hands over one value at a time, with `yield`, and waits until the next is asked for:

```velo
fn* count(from) {
  var n = from
  loop {
    yield n
    n += 1
  }
}

for n in count(10) {
  if n > 13 { break }
  print(n)
}
```

```out
10
11
12
13
```

The loop inside the generator is infinite, and the program does not hang. The generator only works when someone asks.

Generators fit together in a line, each one taking from the one before:

```velo
use iter

fn* naturals() { var n = 1; loop { yield n; n += 1 } }
fn* only_even(it) { for n in it { if n % 2 == 0 { yield n } } }
fn* squares(it) { for n in it { yield n * n } }

print(iter.take(squares(only_even(naturals())), 6))
```

```out
[4, 16, 36, 64, 100, 144]
```

No list was created along the way. To process a file of many gigabytes line by line, this is the technique.

A class can use a generator in `iter`:

```velo
class Tree {
  value = 0
  left = nil
  right = nil
  fn* iter() {
    if self.left != nil { for v in self.left { yield v } }
    yield self.value
    if self.right != nil { for v in self.right { yield v } }
  }
}
let t = Tree(5, Tree(2, Tree(1), Tree(3)), Tree(8))
print(list(t))
```

```out
[1, 2, 3, 5, 8]
```

Do not worry if this last one looks like magic. It uses recursion and trees, which arrive in chapters 32 and 34.

## Exercises

**1.** Complete the class `Fraction` from chapter 22 with addition, multiplication, equality and order.

<details><summary>See the answer</summary>

```velo
use math
class Fraction {
  n = 0
  d = 1
  fn init(n, d = 1) {
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn op_add(o) = Fraction(self.n * o.d + o.n * self.d, self.d * o.d)
  fn op_mul(o) = Fraction(self.n * o.n, self.d * o.d)
  fn op_eq(o) = self.n == o.n and self.d == o.d
  fn op_cmp(o) = self.n * o.d - o.n * self.d
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
let half = Fraction(1, 2)
let third = Fraction(1, 3)
print(half + third, half * third, half > third, Fraction(2, 4) == half)
print(Fraction(1, 10) + Fraction(2, 10) == Fraction(3, 10))
```

```out
5/6 1/6 true true
true
```

The last line gives `true`, unlike `0.1 + 0.2 == 0.3`. Fractions are exact.

</details>

**2.** Write a generator of prime numbers, without a limit, and show the first 12.

<details><summary>See the answer</summary>

```velo
use iter
fn* primes() {
  var found = []
  var n = 2
  loop {
    if all(found.filter(p => p * p <= n), p => n % p != 0) { found.append(n); yield n }
    n += 1
  }
}
print(iter.take(primes(), 12))
```

```out
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
```

</details>

**3.** Create the class `Polynomial([1, 0, 2])`, which represents 1 + 0x + 2x², with a method `at(x)` that calculates its value, and addition.

<details><summary>See the answer</summary>

```velo
class Polynomial {
  c = []
  fn at(x) {
    var total = 0
    for a in self.c.reversed() { total = total * x + a }
    return total
  }
  fn op_add(o) {
    let n = max(len(self.c), len(o.c))
    return Polynomial([(i < len(self.c) ? self.c[i] : 0) + (i < len(o.c) ? o.c[i] : 0) for i in 0..n])
  }
}
let p = Polynomial([1, 0, 2])
print(p.at(3), (p + Polynomial([0, 5])).c)
```

```out
19 [1, 5, 2]
```

The way of calculating in `at` is called Horner's method: it avoids the powers and does fewer sums.

</details>

## Summary

- Methods such as `op_add`, `op_cmp` and `op_index` teach operators to your types.
- `iter` lets you use the object in a `for`.
- Generators (`fn*` and `yield`) produce values only when they are asked for, even from infinite sequences.
