# Variables: giving names to things

Imagine a program that works out a restaurant bill. The price of the food appears in the sum, in the service charge and in the total. Writing the same number three times is asking to forget to change one of them. The solution is to give the value a **name**.

```velo
let food = 80
let service = food * 0.1
let total = food + service
print("Food:", food)
print("Service:", service)
print("Total:", total)
```

```out
Food: 80
Service: 8
Total: 88
```

Change the `80` to another value and run it: everything adjusts. That is the power of a name.

## let: a name that does not change

`let food = 80` reads as "let food be equal to 80". From then on, `food` is 80 until the end of the program. If you try to change it, you are warned before the program even runs:

```velo fail
let food = 80
food = 95
```

```out
error: Cannot change 'food' because it was declared with 'let'. Use 'var' for values that change.
  --> main.velo:2:1
   1 | let food = 80
   2 | food = 95
     | ^
```

Why would anyone want a value that does not change? Because most of them do not change anyway. And when something cannot change, there is one less thing that can go wrong.

## var: a name that changes

Points in a game, money in a wallet, the number of tries: all of these change. For them there is `var`, short for variable.

```velo
var points = 0
print("Start:", points)

points = points + 10
print("Found a coin:", points)

points = points + 50
print("Finished the level:", points)
```

```out
Start: 0
Found a coin: 10
Finished the level: 60
```

The line `points = points + 10` frightens anyone who remembers school equations. But here `=` does not mean "is equal to". It means **now becomes**. The computer first works out the right side with the old value (0 + 10) and then stores the result in the name on the left.

Adding something to a variable is so common that there is a shortcut:

```velo
var points = 100
points += 10    # the same as points = points + 10
points -= 30
points *= 2
points /= 4
print(points)
```

```out
40
```

> **A simple rule:** always start with `let`. If you later need to change the value, switch to `var`. That way, whoever reads `var` already knows that the value will change.

## How to choose names

A name can have letters, digits and `_`, but it cannot start with a digit or contain a space. Uppercase and lowercase letters are different: `Total` and `total` are two names.

Compare these two programs. They do the same thing:

```velo
let a = 5
let b = 3
let c = a * b
print(c)
```

```out
15
```

```velo
let width = 5
let height = 3
let area = width * height
print(area)
```

```out
15
```

The second one needs no explanation. A good name says what the value **means**. Some habits help:

- Use whole words: `quantity`, not `qty`.
- When there are two words, join them with `_`: `total_price`.
- For yes or no, use a question: `is_open`, `has_discount`.
- Important fixed values usually come in capitals: `SPEED_OF_LIGHT`.

Some words belong to the language and cannot be used as names, such as `let`, `if` and `for`:

```velo fail
let for = 10
```

```out
error: Expected a name but found 'for'
  --> main.velo:1:5
   1 | let for = 10
     |     ^
```

## The types of values

Every value has a **type**, which says what you can do with it. The function `type` tells you which one it is:

```velo
print(type(42))
print(type(3.14))
print(type("hello"))
print(type(true))
print(type(nil))
```

```out
int
float
str
bool
nil
```

| Type | What it is | Examples |
|---|---|---|
| `int` | whole number | `42`, `-7`, `1_000_000` |
| `float` | number with decimal places | `3.14`, `-0.5` |
| `str` | text (from *string*, a string of letters) | `"hello"` |
| `bool` | true or false | `true`, `false` |
| `nil` | nothing, the absence of a value | `nil` |

The decimal places are always marked with a **point**: `3.14`. The comma is there to separate values.

In long numbers, use `_` as a separator. It does not change the value, it only makes it easier to read: `1_000_000`.

## Saying the type

You can write the type after the name. It is optional:

```velo
let name: str = "Ana"
let age: int = 30
var height: float = 1.65
print(name, age, height)
```

```out
Ana 30 1.65
```

When the type is written, VelloScript checks it and complains if something does not match:

```velo fail
let age: int = "thirty"
```

```out
error: Type mismatch: 'age' is declared as int but gets a str
  --> main.velo:1:16
   1 | let age: int = "thirty"
     |                ^
```

In small programs, leaving the type out is lighter. In large programs, types work like the labels on the boxes when you move house. We will come back to them later, when they make a difference.

## nil: when there is no value

Sometimes we do not know the value yet. For that there is `nil`:

```velo
var winner = nil
print("Winner:", winner)
winner = "Bia"
print("Winner:", winner)
```

```out
Winner: nil
Winner: Bia
```

`nil` is neither zero nor an empty text. Zero is a known quantity. `nil` means "there is nothing here". The sign `??` gives a spare value to use in place of `nil`:

```velo
let nickname = nil
print("Hello,", nickname ?? "visitor")
```

```out
Hello, visitor
```

## A program step by step

To understand a program, pretend that you are the computer. Take a piece of paper, make a column for each variable and go line by line. Try it with this one before you run it:

```velo
var a = 3
var b = 5
a = a + b
b = a - b
a = a - b
print(a, b)
```

```out
5 3
```

| After the line | a | b |
|---|---|---|
| `var a = 3` | 3 | |
| `var b = 5` | 3 | 5 |
| `a = a + b` | 8 | 5 |
| `b = a - b` | 8 | 3 |
| `a = a - b` | 5 | 3 |

The values swapped places. This technique is called **desk checking** and it is worth gold: when a program does not do what you expect, going through it line by line is how you find out where it parted ways with your idea.

By the way, in VelloScript swapping two values is simpler:

```velo
var a = 3
var b = 5
[a, b] = [b, a]
print(a, b)
```

```out
5 3
```

## Exercises

**1.** Create variables for the price of a notebook and the quantity bought. Show the total.

<details><summary>See the answer</summary>

```velo
let price = 18.5
let quantity = 4
print("Total:", price * quantity)
```

```out
Total: 74
```

</details>

**2.** A battery starts at 100. It loses 15, then another 20, then gains 40. Make the program show the charge after each change.

<details><summary>See the answer</summary>

```velo
var battery = 100
battery -= 15
print(battery)
battery -= 20
print(battery)
battery += 40
print(battery)
```

```out
85
65
105
```

The battery went over 100. The computer did exactly what we asked. In the chapter about decisions you will learn to prevent that.

</details>

**3.** Without running it, say what this program shows. Then check.

```velo
var x = 2
var y = x
x = 10
print(x, y)
```

```out
10 2
```

<details><summary>See the explanation</summary>

`y = x` copies the **value** that `x` had at that moment. Changing `x` later does not change `y`. The two names are not tied to each other.

</details>

## Summary

- `let` names a value that does not change. `var` names one that does.
- `=` means "now becomes".
- Every value has a type: `int`, `float`, `str`, `bool`, `nil`.
- Good names save you comments.
