# Enums and types

The earlier an error appears, the cheaper it is. The best moment is before the program runs. This chapter shows how to describe your data so clearly that certain errors become impossible.

## Enums: a closed list of options

Imagine keeping the status of an order in a text: `"paid"`, `"shipped"`. One day someone writes `"Paid"`, someone else writes `"pd"`, and the `if` stop working in silence. An **enum** declares all the possible options:

```velo
enum Status { New, Paid, Shipped, Delivered }

let order = Status.Paid
print(order)
print(order.name, order.value)
print(order == Status.Paid)
for s in Status.values() { print(s.name, end: " ") }
print()
```

```out
Status.Paid
Paid 1
true
New Paid Shipped Delivered
```

Getting the name wrong is now an error that shows up:

```velo fail
enum Status { New, Paid, Shipped, Delivered }
fn show(s: Status) = "Order {s.name}"
print(show(Status.Paid))
print(show("paid"))
```

```out
Order Paid
Runtime error: 's' should be Status but got str "paid"
  --> main.velo:2
```

Enums and `match` make a natural pair:

```velo
enum Status { New, Paid, Shipped, Delivered }

fn next(s: Status) = match s {
  Status.New => Status.Paid
  Status.Paid => Status.Shipped
  Status.Shipped => Status.Delivered
  Status.Delivered => nil
}

var s: Status? = Status.New
while s != nil {
  print(s.name)
  s = next(s)
}
```

```out
New
Paid
Shipped
Delivered
```

### State machines

The program above is a **state machine**: something that is always in one situation, out of a known set, and only changes along allowed paths. Traffic lights, lifts, enemies in games and forms are state machines. Drawing the states and the arrows on paper before programming avoids most of the bugs in programs like these.

```velo
enum Door { Open, Closed, Locked }

let paths = {
  "Closed open": Door.Open,
  "Open close": Door.Closed,
  "Closed lock": Door.Locked,
  "Locked unlock": Door.Closed,
}

fn act(state, action) = paths["{state.name} {action}"] ?? state

var door = Door.Closed
for action in ["lock", "open", "unlock", "open", "lock"] {
  let before = door
  door = act(door, action)
  print("{action:<7} {before.name:<7} -> {door.name}{before == door ? "  (nothing happens)" : ""}")
}
```

```out
lock    Closed  -> Locked
open    Locked  -> Locked  (nothing happens)
unlock  Locked  -> Closed
open    Closed  -> Open
lock    Open    -> Open  (nothing happens)
```

Locking an open door does nothing, because there is no arrow for that.

## Types that describe

You have already written `n: int`. The vocabulary of types goes further:

| Write | It means |
|---|---|
| `[str]` | a list of texts |
| `int?` | a whole number or `nil` |
| `int \| str` | a whole number or a text |
| `Account` | an object of the class `Account` |
| `type Name = ...` | a nickname for a type |

```velo
type Code = int | str

fn find(names: [str], target: str) -> int? {
  let i = names.index_of(target)
  return i < 0 ? nil : i
}
fn label(c: Code) -> str = "#{c}"

print(find(["Ana", "Beto"], "Beto"))
print(find(["Ana", "Beto"], "Zeca"))
print(label(42), label("A7"))
```

```out
1
nil
#42 #A7
```

The `int?` warns whoever uses the function: "it may not find it, be prepared". Without the type, that information would be hidden.

## The type checker

Before running, VelloScript looks for combinations that would never work, and warns you:

```velo static
fn area(w: int, h: int) -> int = w * h
let name = "Ana"
print(area(name, 3))
```

When you run `velo check program.velo`, the answer is a warning with the line, the argument `w`, the expected type `int` and the received one, `str`. The program did not even have to reach that point. In a large project, that is like having someone review every function call.

### When to write the types

- In **functions that others will use**: yes. The type is the documentation that never gets old.
- In **class fields**: almost always.
- In **local variables**: rarely. `let total = 0` already says everything.
- In **quick experiments**: leave it for later.

## Making the wrong thing impossible

The best use of types is choosing a shape of data in which the absurd state **does not fit**. Compare:

```velo static
# It can say that it is loading and also that it failed. What do you do in that case?
class Screen { loading = false; error = ""; data = nil }
```

```velo
class Loading {}
class Failed { reason: str }
class Ready { data: [str] }
type Screen = Loading | Failed | Ready

fn draw(s: Screen) = match s {
  Loading => "Please wait..."
  Failed f => "Something went wrong: {f.reason}"
  Ready r => "{len(r.data)} items arrived"
}

print(draw(Loading()))
print(draw(Failed("no internet")))
print(draw(Ready(["a", "b"])))
```

```out
Please wait...
Something went wrong: no internet
2 items arrived
```

Now a screen is **one** of the three things, and each one only has the fields that make sense for it.

## Exercises

**1.** Create an enum `Suit` and a function that says whether the suit is red.

<details><summary>See the answer</summary>

```velo
enum Suit { Hearts, Diamonds, Clubs, Spades }
fn is_red(s: Suit) -> bool = s in [Suit.Hearts, Suit.Diamonds]
for s in Suit.values() { print(s.name, is_red(s)) }
```

```out
Hearts true
Diamonds true
Clubs false
Spades false
```

</details>

**2.** Make a traffic light with an enum and the function `next`. Simulate seven changes.

<details><summary>See the answer</summary>

```velo
enum Light { Green, Yellow, Red }
fn next(l: Light) -> Light = Light.values()[(l.value + 1) % 3]
var light = Light.Red
for _ in 0..7 { print(light.name, end: " "); light = next(light) }
print()
```

```out
Red Green Yellow Red Green Yellow Red
```

</details>

**3.** A payment can be cash (with the amount handed over), card (with the number of installments) or transfer (with nothing else). Describe it with classes and a `type`, and write `describe(p)`.

<details><summary>See the answer</summary>

```velo
class Cash { handed_over = 0.0 }
class Card { installments = 1 }
class Transfer {}
type Payment = Cash | Card | Transfer

fn describe(p: Payment, amount: float) = match p {
  Cash c => "Cash, bring $ {c.handed_over - amount:.2f} in change"
  Card c => "Card in {c.installments} installments of $ {amount / c.installments:.2f}"
  Transfer => "Transfer of $ {amount:.2f}"
}
for p in [Cash(100), Card(3), Transfer()] { print(describe(p, 87.6)) }
```

```out
Cash, bring $ 12.40 in change
Card in 3 installments of $ 29.20
Transfer of $ 87.60
```

</details>

## Summary

- An enum is a closed list of options. With `match`, it makes clear state machines.
- `?` marks what may be missing, `|` joins types, `type` gives nicknames.
- Choose shapes of data in which the absurd does not fit.
