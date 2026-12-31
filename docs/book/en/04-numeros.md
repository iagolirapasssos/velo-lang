# Numbers and arithmetic

The computer was born to do sums. In this chapter you learn to ask it for them, and also to be suspicious of some of the answers.

## The operators

```velo
print(7 + 2)    # addition
print(7 - 2)    # subtraction
print(7 * 2)    # multiplication
print(7 / 2)    # division
print(7 // 2)   # integer division: how many times it fits
print(7 % 2)    # remainder of the integer division
print(7 ** 2)   # power: 7 squared
```

```out
9
5
14
3.5
3
1
49
```

You know the first four. The other three are less famous and very useful.

`//` answers "how many whole times does it fit?" and `%` answers "how much is left over?". Think of sharing 17 sweets among 5 children:

```velo
let sweets = 17
let children = 5
print("Each child gets", sweets // children)
print("Left over:", sweets % children)
```

```out
Each child gets 3
Left over: 2
```

The remainder turns up everywhere. A number is even when its remainder by 2 is zero. The last digit of a number is its remainder by 10. The hours of a clock are a remainder by 24:

```velo
print(10 % 2, 11 % 2)
print(4738 % 10)
print("In 30 hours it will be", (18 + 30) % 24, "o'clock")
```

```out
0 1
8
In 30 hours it will be 0 o'clock
```

## The order of the operations

The school rule applies: first powers, then multiplications and divisions, then additions and subtractions. Parentheses jump the queue.

```velo
print(2 + 3 * 4)
print((2 + 3) * 4)
print(10 - 4 - 3)
print(2 ** 3 ** 2)
```

```out
14
20
3
512
```

For operations on the same level, the calculation goes from left to right. The exception is the power, which goes from right to left: `2 ** 3 ** 2` is `2 ** 9`. When in doubt, use parentheses. They cost nothing and help whoever reads.

## Example: turning seconds into hours

How long is 10 thousand seconds? An hour has 3600 seconds, so we use `//` for the hours and `%` for what is left:

```velo
let total = 10_000
let hours = total // 3600
let rest = total % 3600
let minutes = rest // 60
let seconds = rest % 60
print(hours, "h", minutes, "min", seconds, "s")
```

```out
2 h 46 min 40 s
```

This pair, integer division and remainder, also solves change in banknotes, a position in a table and conversion between number bases.

## Functions for numbers

Some functions come ready to use:

```velo
print(abs(-8))            # without the sign
print(round(3.7))         # rounds
print(round(3.14159, 2))  # to 2 places
print(floor(3.7), ceil(3.2))  # down, up
print(min(4, 9, 2), max(4, 9, 2))
print(sqrt(81))           # square root
print(clamp(130, 0, 100)) # keeps it between 0 and 100
```

```out
8
4
3.14
3 4
2 9
9
100
```

Others live in **modules**, which are toolboxes. To open a box, write `use` at the start of the program. The `math` module has the tools for mathematics:

```velo
use math
print(math.pi)
print(math.hypot(3, 4))     # diagonal of a 3 by 4 rectangle
print(math.gcd(24, 36))     # greatest common divisor
print(math.factorial(5))    # 1 * 2 * 3 * 4 * 5
print(math.is_prime(97))
```

```out
3.14159265358979
5
12
120
true
```

The point in `math.pi` reads as "the `pi` that is inside `math`".

## The surprise of decimal places

Run this program and be a little amazed:

```velo
print(0.1 + 0.2 == 0.3)
print("{0.1 + 0.2:.20f}")
```

```out
false
0.30000000000000004441
```

Did the computer make a mistake? Not exactly. It stores numbers in base 2, and 0.1 in base 2 goes on repeating forever, like 1/3 in our base 10. It stores the best approximation that fits, and the tiny leftovers appear in the sum. This happens in almost every language.

In practice, two habits solve it:

**To compare,** ask whether the numbers are almost equal:

```velo
use math
print(math.is_close(0.1 + 0.2, 0.3))
```

```out
true
```

**For money,** count cents, which are whole numbers. Whole numbers are exact:

```velo
let price_in_cents = 1990
let quantity = 3
let total = price_in_cents * quantity
print("$ {total / 100:.2f}")
```

```out
$ 59.70
```

The part `:.2f` inside the braces asks for two decimal places. The next chapter explains this way of building texts.

## Large numbers

Ordinary whole numbers are exact up to a little over 9 quadrillion (9007199254740991). To go beyond that without losing a single digit, use `bigint`:

```velo
print(2 ** 100)
print(bigint(2) ** bigint(100))
```

```out
1.2676506002282294e+30
1267650600228229401496703205376
```

The first result is approximate and appears in **scientific notation**: `1.26e+30` means 1.26 times 10 to the power of 30. The second has every digit.

## Random numbers

Games and simulations need luck. The `random` module takes care of that:

```velo live
use random
print("Die:", random.int(1, 6))
print("Coin:", random.choice(["heads", "tails"]))
print("Lottery:", random.sample(list(1..=60), 6))
```

Run it a few times: a different result comes out each time. When you need to repeat the same luck, to test a program, give it a **seed**:

```velo
use random
random.seed(42)
print(random.int(1, 6), random.int(1, 6), random.int(1, 6))
```

```out
4 3 6
```

With the same seed, the sequence is always the same. Deep down, the computer does not draw lots: it does scrambled sums starting from an initial number.

## Exercises

**1.** A pizza has 8 slices. There are 5 people and 3 pizzas. How many slices does each person eat, and how many are left?

<details><summary>See the answer</summary>

```velo
let slices = 3 * 8
print("Each:", slices // 5, "Left:", slices % 5)
```

```out
Each: 4 Left: 4
```

</details>

**2.** Convert 86 degrees Fahrenheit to Celsius. The formula is (F - 32) × 5 / 9.

<details><summary>See the answer</summary>

```velo
let f = 86
let c = (f - 32) * 5 / 9
print("{f} °F is {c} °C")
```

```out
86 °F is 30 °C
```

Without the parentheses, the program would do 32 × 5 / 9 first and the answer would be wrong.

</details>

**3.** Given the number 4738, show each digit separately, using only `//` and `%`.

<details><summary>See the answer</summary>

```velo
let n = 4738
print(n // 1000, n // 100 % 10, n // 10 % 10, n % 10)
```

```out
4 7 3 8
```

</details>

**4.** A cash machine has notes of 100, 50, 20 and 10. How many of each should it hand out for 280, using as few notes as possible?

<details><summary>See the answer</summary>

```velo
var amount = 280
print("100:", amount // 100)
amount %= 100
print("50:", amount // 50)
amount %= 50
print("20:", amount // 20)
amount %= 20
print("10:", amount // 10)
```

```out
100: 2
50: 1
20: 1
10: 1
```

</details>

## Summary

- `//` says how many times it fits. `%` says how much is left.
- Parentheses decide the order.
- Decimal places are approximate: compare with `math.is_close` and store money in cents.
- Modules are opened with `use`.
