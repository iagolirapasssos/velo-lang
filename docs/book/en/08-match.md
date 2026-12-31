# Choosing with match

When a single value has many possibilities, a ladder of `else if` becomes repetitive. For that there is `match`, which compares a value with several **patterns**.

## The basics

```velo in="3"
let day = int(input("Day of the week (1 to 7): "))
match day {
  1 => print("Sunday")
  2 => print("Monday")
  3 => print("Tuesday")
  4 => print("Wednesday")
  5 => print("Thursday")
  6 => print("Friday")
  7 => print("Saturday")
  _ => print("There is no such day")
}
```

```out
Day of the week (1 to 7): 3
Tuesday
```

The program looks from top to bottom and uses the first line that fits. The `_` fits anything: it is the "else" of `match`, and that is why it comes last.

## Several options on the same line

The bar `|` means "or". And a range such as `1..=5` fits every number from 1 to 5:

```velo
let month = 7
let season = match month {
  12 | 1 | 2 => "winter"
  3..=5 => "spring"
  6..=8 => "summer"
  9..=11 => "autumn"
  _ => "an invalid month"
}
print("In the northern hemisphere, month {month} is {season}")
```

```out
In the northern hemisphere, month 7 is summer
```

(The seasons change around the 21st, so this is an approximation.)

Notice that the `match` **gave back** a value, which was stored in `season`. It works both ways: to do something or to choose a value.

About ranges: `3..=5` includes the 5, and `3..5` does not. The equals sign reminds you that the last one is in.

## Conditions

Put an `if` after the pattern to require something more. A name in the place of the pattern holds the value:

```velo
for age in [-3, 8, 15, 40, 70] {
  let group = match age {
    n if n < 0 => "invalid age"
    n if n < 12 => "child"
    n if n < 18 => "teenager"
    n if n < 60 => "adult"
    _ => "senior"
  }
  print(age, group)
}
```

```out
-3 invalid age
8 child
15 teenager
40 adult
70 senior
```

## By type

The pattern can also be a type. That is useful when a value can be several things:

```velo
for value in [42, "hello", 2.5, true, nil] {
  let description = match value {
    nil => "nothing"
    bool b => "yes or no: {b}"
    int n => "the whole number {n}"
    float f => "the decimal {f}"
    str s => "a text with {s.len()} letters"
    _ => "something else"
  }
  print(description)
}
```

```out
the whole number 42
a text with 5 letters
the decimal 2.5
yes or no: true
nothing
```

## When to use each one

- **`if`** when the question is yes or no, or when each path tests something different.
- **`match`** when you look at **one** value and there are several shapes it can have.

`match` can do more: look inside lists, maps and objects. When those subjects arrive, we will come back to it.

## Project: calculator

```velo in="12|/|5"
let a = float(input("First number: "))
let operation = input("Operation (+ - * /): ")
let b = float(input("Second number: "))

let result = match operation {
  "+" => a + b
  "-" => a - b
  "*" | "x" => a * b
  "/" if b == 0 => nil
  "/" => a / b
  _ => nil
}

if result == nil { print("I cannot do that sum") }
else { print("{a} {operation} {b} = {result}") }
```

```out
First number: 12
Operation (+ - * /): /
Second number: 5
12 / 5 = 2.4
```

Two things to notice. Division has two lines: the first, with the condition `b == 0`, prevents dividing by zero. And `nil` works as a sign that "it did not work", which the `if` at the end deals with in one go.

## Exercises

**1.** Ask for a letter and say whether it is a vowel, a consonant or something else.

<details><summary>See the answer</summary>

```velo in="E"
let letter = input("A letter: ").lower()
match letter {
  "a" | "e" | "i" | "o" | "u" => print("Vowel")
  "a"..="z" => print("Consonant")
  _ => print("Not a letter without an accent")
}
```

```out
A letter: E
Vowel
```

Ranges of letters work too. The vowels come first, because the range would fit them as well.

</details>

**2.** Rock, paper, scissors: given two moves, say who won.

<details><summary>See the answer</summary>

```velo in="rock|scissors"
let ana = input("Ana: ")
let bia = input("Bia: ")
let beats = match ana {
  "rock" => "scissors"
  "paper" => "rock"
  "scissors" => "paper"
  _ => nil
}
if ana == bia { print("Draw") }
else if beats == bia { print("Ana won") }
else { print("Bia won") }
```

```out
Ana: rock
Bia: scissors
Ana won
```

Instead of writing the nine combinations, we store what each move beats. Thinking a little beforehand shortens the program.

</details>

**3.** Show how many days a month has, given its number and whether the year is a leap year.

<details><summary>See the answer</summary>

```velo
let month = 2
let leap = true
let days = match month {
  2 => leap ? 29 : 28
  4 | 6 | 9 | 11 => 30
  1..=12 => 31
  _ => nil
}
print(days)
```

```out
29
```

</details>

## Summary

- `match` compares a value with patterns and uses the first one that fits.
- `|` joins options, `..=` covers a range, `_` takes the rest.
- A pattern can have a condition with `if`, and it can be a type.
