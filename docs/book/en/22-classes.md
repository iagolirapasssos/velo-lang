# Classes: creating your own types

Numbers know how to add themselves, texts know how to turn into capitals. What if you could create a new type, such as Account, Player or Recipe, with its own data and skills? That is what a **class** does.

## Data and functions that go together

So far, a bank account would be a map, and the functions would be loose:

```velo
var account = {owner: "Ana", balance: 100}
fn deposit(a, amount) { a.balance += amount }
deposit(account, 50)
account.balance = -9999      # nobody prevents this
print(account)
```

```out
{owner: "Ana", balance: -9999}
```

Two problems. Nothing says that `deposit` belongs to accounts. And anyone can leave the data in an absurd state. With a class:

```velo
class Account {
  owner: str
  balance = 0.0

  fn init(owner, initial = 0) {
    self.owner = owner
    self.balance = initial
  }

  fn deposit(amount) {
    if amount <= 0 { throw Error("a deposit has to be positive") }
    self.balance += amount
  }

  fn withdraw(amount) {
    if amount > self.balance { throw Error("not enough balance") }
    self.balance -= amount
  }

  fn to_str() = "{self.owner}: $ {self.balance:.2f}"
}

let ana = Account("Ana", 100)
let beto = Account("Beto")
ana.deposit(50)
beto.deposit(20)
ana.withdraw(30)
print(ana)
print(beto)
try { beto.withdraw(500) } catch e { print("Bank:", e.message) }
```

```out
Ana: $ 120.00
Beto: $ 20.00
Bank: not enough balance
```

Let us take it piece by piece:

- **`class Account`** is the blueprint of the house. It says what every account has and knows how to do.
- **`Account("Ana", 100)`** builds a house from the blueprint. Each house built is an **object**.
- **`owner` and `balance`** are the **fields**, the data of each object.
- **`init`** runs during construction and prepares the fields.
- **`self`** is "this object". When you call `ana.withdraw(30)`, inside the method `self` is `ana`.
- **`to_str`** says how the object appears in `print`.

Each object has its own data. Ana's withdrawal does not touch Beto's balance.

## Data classes

Many classes only hold information. If you do not write `init`, the fields become the parameters, in order or by name:

```velo
class Book {
  title: str
  author: str
  pages = 0
}

let a = Book("Dom Casmurro", "Machado de Assis", 256)
let b = Book(author: "Clarice Lispector", title: "The Hour of the Star")
print(a)
print(b.title, b.pages)
print(a == Book("Dom Casmurro", "Machado de Assis", 256))
```

```out
Book(title: "Dom Casmurro", author: "Machado de Assis", pages: 256)
The Hour of the Star 0
true
```

An object like this shows itself and compares itself.

**Map or class?** For passing data, a map is great. When the same shape appears in many places, or has rules to respect, create a class. A misspelled field in a map silently becomes `nil`. In a class, the compiler warns you.

## Calculated values

Not everything needs to be stored. The area of a rectangle depends on its sides. If you store all three, one day they will disagree. With `get`, the value is calculated at each reading and used as if it were a field:

```velo
class Rectangle {
  width = 1.0
  height = 1.0
  get area() = self.width * self.height
  get is_square() = self.width == self.height
}
let r = Rectangle(3, 4)
print(r.area, r.is_square)
r.width = 4
print(r.area, r.is_square)
```

```out
12 false
16 true
```

The general rule: **store each piece of information in a single place** and calculate the rest.

## What belongs to the class, and not to each object

`static` marks what belongs to the whole class. It works well for other ways of building:

```velo
class Color {
  r = 0
  g = 0
  b = 0
  fn to_str() = "rgb({self.r}, {self.g}, {self.b})"
  fn lighten(n) = Color(min(self.r + n, 255), min(self.g + n, 255), min(self.b + n, 255))
  static fn gray(n) = Color(n, n, n)
  static fn from_hex(h) = Color(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))
}
print(Color.gray(40))
print(Color.from_hex("#7c5cff"))
print(Color.from_hex("#7c5cff").lighten(30))
```

```out
rgb(40, 40, 40)
rgb(124, 92, 255)
rgb(154, 122, 255)
```

Note that `lighten` does not change the color: it returns a new one. Objects that never change are easier to trust, for the same reason as pure functions.

## A larger example: a workout log

```velo
class Workout {
  name: str
  minutes = 0
  calories_per_minute = 5
  get calories() = self.minutes * self.calories_per_minute
}

class Log {
  workouts = []

  fn record(workout) {
    self.workouts.append(workout)
    return self                     # lets calls be chained
  }
  get total_minutes() = self.workouts.map(w => w.minutes).sum()
  get total_calories() = self.workouts.map(w => w.calories).sum()
  fn best() = max(self.workouts, key: w => w.calories)

  fn to_str() {
    let lines = ["{w.name:<10}{w.minutes:>4} min {w.calories:>5} kcal" for w in self.workouts]
    return lines.join("\n") + "\n{"total":<10}{self.total_minutes:>4} min {self.total_calories:>5} kcal"
  }
}

let log = Log()
log.record(Workout("running", 30, 10))
  .record(Workout("cycling", 45, 7))
  .record(Workout("stretching", 15, 2))
print(log)
print("Best:", log.best().name)
```

```out
running     30 min   300 kcal
cycling     45 min   315 kcal
stretching  15 min    30 kcal
total       90 min   645 kcal
Best: cycling
```

`Log` is made of `Workout` objects. Classes that contain other classes are the normal way to assemble large programs: small pieces inside larger pieces.

## Exercises

**1.** Create the class `Lamp`, with `turn_on()`, `turn_off()`, `toggle()` and a counter of how many times it was turned on.

<details><summary>See the answer</summary>

```velo
class Lamp {
  lit = false
  times = 0
  fn turn_on() {
    if not self.lit { self.lit = true; self.times += 1 }
  }
  fn turn_off() { self.lit = false }
  fn toggle() { if self.lit { self.turn_off() } else { self.turn_on() } }
}
let l = Lamp()
l.turn_on()
l.turn_on()
l.toggle()
l.toggle()
print(l.lit, l.times)
```

```out
true 2
```

Turning on a lamp that is already lit does not count again. The rule lives inside the class, and whoever uses it does not need to remember it.

</details>

**2.** Create the class `Deck` with the 52 cards, the methods `shuffle()` and `draw(n)`, and a `get` that says how many are left.

<details><summary>See the answer</summary>

```velo
use random
random.seed(7)

class Deck {
  cards = []
  fn init() {
    for suit in ["hearts", "diamonds", "clubs", "spades"] {
      for value in ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] {
        self.cards.append("{value} of {suit}")
      }
    }
  }
  fn shuffle() { self.cards = random.shuffle(self.cards); return self }
  fn draw(n = 1) = [self.cards.pop() for _ in 0..min(n, self.left)]
  get left() = len(self.cards)
}
let d = Deck().shuffle()
print(d.draw(3))
print(d.left)
```

```out
["A of hearts", "4 of hearts", "10 of spades"]
49
```

</details>

**3.** Create `Fraction(numerator, denominator)`, which simplifies itself when built and shows itself as `3/4`.

<details><summary>See the answer</summary>

```velo
use math
class Fraction {
  n = 0
  d = 1
  fn init(n, d = 1) {
    if d == 0 { throw Error("the denominator is zero") }
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
print(Fraction(6, 8), Fraction(10, 5), Fraction(3, -9))
```

```out
3/4 2 -1/3
```

In chapter 25 these fractions will learn to add.

</details>

## Summary

- A class joins data (fields) and skills (methods). An object is one unit created from it.
- `init` prepares, `self` is the object itself, `to_str` presents it.
- `get` calculates instead of storing. `static` belongs to the class.
- The rules about the data stay next to the data.
