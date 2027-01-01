# Repeating: while and loop

Doing a sum once impresses nobody. Doing a million, without mistakes or complaints, does. Repeating is what a computer does best.

## while

```velo
var count = 5
while count > 0 {
  print(count)
  count -= 1
}
print("Lift-off!")
```

```out
5
4
3
2
1
Lift-off!
```

Read it as: "**while** the count is greater than zero, do this". The program tests the question, runs the block and tests again. When the answer is false, it moves on. Each turn is called an **iteration**.

Every loop of this kind has three pieces:

1. **The start:** `var count = 5`
2. **The question:** `count > 0`
3. **The step that leads to the end:** `count -= 1`

Forget the third and the program never finishes. That is called an **infinite loop**. If it happens to you in the terminal, press Ctrl+C. Here in the book, press **Stop**.

## Accumulating

One of the most used recipes in programming: a variable that gathers results as it goes. What is the sum from 1 to 100?

```velo
var sum = 0
var n = 1
while n <= 100 {
  sum += n
  n += 1
}
print(sum)
```

```out
5050
```

The story goes that the mathematician Gauss, still a child, found that answer in seconds when he noticed that 1+100, 2+99, 3+98 always give 101. There are 50 pairs, so 50 × 101:

```velo
print(50 * 101)
```

```out
5050
```

The computer wins by force, and the person wins by the idea. The best programs use both.

## When you do not know how many turns there will be

`while` shines when the number of repetitions depends on what happens. How many years does it take to double money that earns 8% a year?

```velo
var money = 1000.0
var years = 0
while money < 2000 {
  money *= 1.08
  years += 1
}
print("{years} years, with $ {money:.2f}")
```

```out
10 years, with $ 2158.92
```

## Repeating until the answer will do

Now we can insist with someone who types it wrong:

```velo in="200|-5|35"
var age = int(input("Your age: "))
while age < 0 or age > 130 {
  print("That age does not look right.")
  age = int(input("Your age: "))
}
print("Thank you! {age} years old.")
```

```out
Your age: 200
That age does not look right.
Your age: -5
That age does not look right.
Your age: 35
Thank you! 35 years old.
```

## loop and break

Sometimes it is more natural to decide the way out in the **middle** of the path. `loop` repeats forever, and `break` leaves:

```velo in="bread|milk|coffee|"
var how_many = 0
loop {
  let item = input("Item (empty to finish): ")
  if item == "" { break }
  how_many += 1
  print("  {how_many}. {item}")
}
print("{how_many} items on the list")
```

```out
Item (empty to finish): bread
  1. bread
Item (empty to finish): milk
  2. milk
Item (empty to finish): coffee
  3. coffee
Item (empty to finish):
3 items on the list
```

## continue: skipping to the next turn

`continue` abandons the current turn and starts the next one:

```velo
var n = 0
while n < 10 {
  n += 1
  if n % 3 == 0 { continue }   # skips the multiples of 3
  print(n, end: " ")
}
print()
```

```out
1 2 4 5 7 8 10
```

Be careful with the order: `n += 1` has to come **before** the `continue`. If it came after, the program would be stuck on 3 forever.

## The Collatz conjecture

Choose a number. If it is even, divide it by 2. If it is odd, multiply it by 3 and add 1. Repeat. Do you always reach 1?

```velo in="27"
var n = int(input("Start with: "))
var steps = 0
var highest = n
while n != 1 {
  n = if n % 2 == 0 { n // 2 } else { 3 * n + 1 }
  steps += 1
  highest = max(highest, n)
}
print("Reached 1 in {steps} steps. The highest was {highest}.")
```

```out
Start with: 27
Reached 1 in 111 steps. The highest was 9232.
```

Nobody in the world knows how to prove that this always ends. It has been tested for gigantic numbers and has never failed, but testing is not proving. Six lines of code and you are at the frontier of mathematics.

## Exercises

**1.** Show the 7 times table using `while`.

<details><summary>See the answer</summary>

```velo
var i = 1
while i <= 10 {
  print("7 x {i} = {7 * i}")
  i += 1
}
```

```out
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

</details>

**2.** Ask for numbers until the person types 0, and show their average.

<details><summary>See the answer</summary>

```velo in="7|8|9.5|0"
var sum = 0.0
var how_many = 0
loop {
  let n = float(input("Number (0 to finish): "))
  if n == 0 { break }
  sum += n
  how_many += 1
}
if how_many > 0 { print("Average: {sum / how_many:.2f}") }
else { print("No numbers") }
```

```out
Number (0 to finish): 7
Number (0 to finish): 8
Number (0 to finish): 9.5
Number (0 to finish): 0
Average: 8.17
```

The `if` at the end avoids dividing by zero when the person gives up straight away.

</details>

**3.** Count how many digits a number has, using `//` by 10.

<details><summary>See the answer</summary>

```velo
var n = 9035768
var digits = 0
while n > 0 {
  n //= 10
  digits += 1
}
print(digits)
```

```out
7
```

</details>

**4.** The greatest common divisor of two numbers comes from a 2300-year-old algorithm, Euclid's: while the second is not zero, replace the pair (a, b) with (b, remainder of a by b). When b is zero, the answer is a. Write it.

<details><summary>See the answer</summary>

```velo
var a = 252
var b = 198
while b != 0 {
  print(a, b)
  [a, b] = [b, a % b]
}
print("GCD:", a)
```

```out
252 198
198 54
54 36
36 18
GCD: 18
```

</details>

## Summary

- `while` repeats as long as the question is true.
- Make sure that something inside the loop leads to the end.
- `loop` with `break` is for when the way out is in the middle. `continue` skips to the next turn.
- Adding to a variable at each turn is accumulating.
