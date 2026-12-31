# Deciding: true, false and if

A traffic light decides who goes. A cash machine decides whether to hand over the money. Deciding is comparing something and choosing a path.

## Yes or no questions

A comparison is a question, and the answer is a value of type `bool`: `true` or `false`.

```velo
let age = 15
print(age > 18)     # greater than
print(age < 18)     # less than
print(age >= 15)    # greater or equal
print(age <= 10)    # less or equal
print(age == 15)    # equal
print(age != 15)    # different
```

```out
false
true
true
false
true
false
```

Mind the difference: `=` **stores** a value and `==` **asks** whether two values are equal.

Texts can be compared too. The order is that of the numbers of the letters, so all the capitals come before the lowercase letters:

```velo
print("apple" < "banana")
print("Zebra" < "ant")
print("Ana" == "ana")
```

```out
true
true
false
```

To compare without caring about capitals, make both sides the same first: `a.lower() == b.lower()`.

## if

```velo
let temperature = 34
if temperature > 30 {
  print("It is hot!")
  print("Drink some water.")
}
print("End of the forecast")
```

```out
It is hot!
Drink some water.
End of the forecast
```

Read it as: "if the temperature is greater than 30, do this". The braces `{ }` mark the **block**, the lines that only run when the answer is true. The last line is outside the block and always runs.

The spaces at the beginning of the lines in the block are called **indentation**. The compiler does not require them, but everybody uses them: they show the eye what is inside what.

## else

```velo in="7"
let number = int(input("Type a number: "))
if number % 2 == 0 {
  print("{number} is even")
} else {
  print("{number} is odd")
}
```

```out
Type a number: 7
7 is odd
```

One of the two blocks runs, never both.

## else if: several paths

```velo in="6.5"
let grade = float(input("Grade: "))
if grade >= 9 {
  print("Excellent")
} else if grade >= 7 {
  print("Passed")
} else if grade >= 5 {
  print("Extra exam")
} else {
  print("Failed")
}
```

```out
Grade: 6.5
Extra exam
```

The program tests from top to bottom and stops at the **first** one that is true. The order matters. If `grade >= 5` came first, someone who got a 10 would have to take the extra exam.

## Joining questions

| Operator | It is true when |
|---|---|
| `a and b` | both are true |
| `a or b` | at least one is true |
| `not a` | `a` is false |

```velo
let age = 16
let has_permission = true
let is_member = false

print(age >= 18 or has_permission)
print(is_member and age >= 12)
print(not is_member)
```

```out
true
false
true
```

A common mistake is writing the sentence the way we speak. In English we say "if x is 1 or 2". In code, each side has to be a complete question:

```velo
let x = 5
print(x == 1 or 2)          # wrong: gives 2, which counts as true
print(x == 1 or x == 2)     # right
print(x in [1, 2])          # also right, and shorter
```

```out
2
false
false
```

### Stopping early

`and` and `or` are lazy. If the first side already decides the answer, the second is not even calculated. That protects dangerous calculations:

```velo
let people = 0
let cost = 100
if people > 0 and cost / people > 50 {
  print("That was expensive")
} else {
  print("All good")
}
```

```out
All good
```

## What counts as false

In an `if`, some values that are not `bool` work too. These count as false: `false`, `nil`, `0`, `""` and empty collections. Everything else counts as true.

```velo in=""
let name = input("Your name: ")
if name {
  print("Hi, {name}!")
} else {
  print("You did not type anything.")
}
```

```out
Your name:
You did not type anything.
```

## An if that gives back a value

Often the `if` only chooses between two values. In that case it can sit on the right side of the `=`:

```velo
let balance = -20
let situation = if balance >= 0 { "positive" } else { "negative" }
print("The balance is {situation}")
```

```out
The balance is negative
```

There is an even shorter form, called the **ternary**: `question ? if_yes : if_no`.

```velo
let items = 3
print("{items} {items == 1 ? "item" : "items"}")
```

```out
3 items
```

Use the short form for short things. When it does not fit in a glance, go back to the full `if`.

## Decisions inside decisions

An `if` can live inside another. But many levels turn into a maze:

```velo
let logged_in = true
let has_balance = true
let blocked = false

if logged_in {
  if not blocked {
    if has_balance {
      print("Purchase made")
    } else { print("No balance") }
  } else { print("Account blocked") }
} else { print("Log in to your account") }
```

```out
Purchase made
```

The same program, dealing first with whatever gets in the way:

```velo
let logged_in = true
let has_balance = true
let blocked = false

if not logged_in { print("Log in to your account") }
else if blocked { print("Account blocked") }
else if not has_balance { print("No balance") }
else { print("Purchase made") }
```

```out
Purchase made
```

Same result, much easier to read.

## Complete example: leap years

A year is a leap year when it can be divided by 4. But the ones that can be divided by 100 are not. Unless they can be divided by 400. Rules full of exceptions are the daily bread of anyone who programs:

```velo
for year in [2023, 2024, 1900, 2000] {
  let leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
  print(year, leap ? "is a leap year" : "is not a leap year")
}
```

```out
2023 is not a leap year
2024 is a leap year
1900 is not a leap year
2000 is a leap year
```

The `for` repeats the block for each year in the list. It arrives properly three chapters from now.

## Exercises

**1.** Ask for two numbers and show which one is larger, or say that they are equal.

<details><summary>See the answer</summary>

```velo in="8|8"
let a = float(input("First: "))
let b = float(input("Second: "))
if a > b { print("The first is larger") }
else if b > a { print("The second is larger") }
else { print("They are equal") }
```

```out
First: 8
Second: 8
They are equal
```

</details>

**2.** Fix the battery from chapter 3: when it gains 40, it must not go over 100.

<details><summary>See the answer</summary>

```velo
var battery = 65
battery += 40
if battery > 100 { battery = 100 }
print(battery)
```

```out
100
```

`battery = min(battery + 40, 100)` does the same in one line.

</details>

**3.** Ask for three sides and say whether they form a triangle. In a triangle, each side is smaller than the sum of the other two. If they do, say whether it is equilateral (three equal sides), isosceles (two) or scalene (none).

<details><summary>See the answer</summary>

```velo in="5|5|8"
let a = float(input("Side 1: "))
let b = float(input("Side 2: "))
let c = float(input("Side 3: "))

if a >= b + c or b >= a + c or c >= a + b {
  print("They do not form a triangle")
} else if a == b and b == c {
  print("Equilateral")
} else if a == b or b == c or a == c {
  print("Isosceles")
} else {
  print("Scalene")
}
```

```out
Side 1: 5
Side 2: 5
Side 3: 8
Isosceles
```

</details>

**4.** A shop gives a 10% discount on purchases over 200 and 15% over 500. Work out the final amount.

<details><summary>See the answer</summary>

```velo in="350"
let purchase = float(input("Purchase amount: "))
let discount = if purchase > 500 { 0.15 } else if purchase > 200 { 0.10 } else { 0 }
print("Discount: {discount:.0%}")
print("Total: $ {purchase * (1 - discount):.2f}")
```

```out
Purchase amount: 350
Discount: 10%
Total: $ 315.00
```

</details>

## Summary

- Comparisons give `true` or `false`.
- `if`, `else if` and `else` choose one path, and only one.
- `and`, `or` and `not` join complete questions.
- Deal first with the cases that get in the way, and the main path stays clean.
