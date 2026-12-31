# Functions: teaching new words

You have been using functions since the first page: `print`, `len`, `round`. Now you will create your own. Creating a function is teaching the computer a new word: you explain it once, and after that you just say the name.

## The first one

```velo
fn greet(name) {
  print("Hello, {name}!")
  print("It is good to see you.")
}

greet("Ana")
greet("Beto")
```

```out
Hello, Ana!
It is good to see you.
Hello, Beto!
It is good to see you.
```

- `fn` starts the definition, and `greet` is the name.
- `name`, in parentheses, is a **parameter**: a variable that receives the value at the moment of the call.
- The lines between braces are the **body**. They only run when someone calls the function.
- `"Ana"` is the **argument**, the value handed over in that call.

## Returning a result

The function above shows something. Others calculate something and **return** the result, with `return`:

```velo
fn rectangle_area(width, height) {
  return width * height
}

let living_room = rectangle_area(5, 4)
let bedroom = rectangle_area(3, 3.5)
print("Total:", living_room + bedroom, "m²")
```

```out
Total: 30.5 m²
```

Showing and returning are very different things. A function that **returns** can be used in sums, stored, passed along. A function that only shows ends there. When in doubt, prefer returning, and leave the `print` to whoever called.

When the body is a single calculation, there is a short form, with `=`:

```velo
fn area(width, height) = width * height
fn celsius(f) = (f - 32) * 5 / 9
fn is_even(n) = n % 2 == 0

print(area(5, 4), celsius(212), is_even(7))
```

```out
20 100 false
```

`return` also **ends** the function on the spot. That lets you leave early, without ladders of `else`:

```velo
fn verdict(grade) {
  if grade < 0 or grade > 10 { return "invalid grade" }
  if grade >= 9 { return "great" }
  if grade >= 6 { return "good" }
  return "needs work"
}
print(verdict(9.5), verdict(6), verdict(11), sep: " | ")
```

```out
great | good | invalid grade
```

And it solves the problem from chapter 11 of leaving two loops:

```velo
fn factors(n) {
  for a in 2..n {
    for b in a..n {
      if a * b == n { return [a, b] }
    }
  }
  return nil
}
print(factors(1147), factors(13))
```

```out
[31, 37] nil
```

## Default values and named arguments

A parameter can have a value for when nobody says anything:

```velo
fn coffee(size = "medium", sugar = 1) = "{size} coffee with {sugar} sugar"

print(coffee())
print(coffee("large"))
print(coffee("large", 0))
print(coffee(sugar: 3))
```

```out
medium coffee with 1 sugar
large coffee with 1 sugar
large coffee with 0 sugar
medium coffee with 3 sugar
```

In the last line we said the **name** of the parameter. That lets us skip the others and makes the call clearer. Compare: what could `create_window(300, 200, true, false)` be? And `create_window(width: 300, height: 200, visible: true)`?

## As many arguments as come

Three dots before the last parameter gather whatever comes into a list:

```velo
fn largest_of(...numbers) {
  var largest = numbers[0]
  for n in numbers { if n > largest { largest = n } }
  return largest
}
print(largest_of(4, 19, 7))
print(largest_of(3, 1))
```

```out
19
3
```

## Types in functions

This is where types start to be worth it. They explain the function to whoever reads it and give an early warning of a wrong use:

```velo
fn discounted_price(price: float, percent: int = 10) -> float {
  return price * (1 - percent / 100)
}
print(discounted_price(200))
print(discounted_price(200, 25))
```

```out
180
150
```

The `-> float` gives the type of what the function returns. And see the protection in action:

```velo fail
fn double(n: int) -> int = n * 2
print(double("7"))
```

```out
Runtime error: 'n' should be int but got str "7"
  --> main.velo:1
```

Without the type, `"7" * 2` would give `"77"`, because a text times a number repeats the text. A wrong and silent result is worse than an error.

## Why use functions

**So as not to repeat yourself.** If the same idea appears twice in the code, one day you will fix one and forget the other.

**To give names to ideas.** `if is_leap(year)` tells a story. The calculation with 4, 100 and 400 forces you to think.

**To divide the problem.** One large problem is frightening. Ten small ones are not. This is the most important secret of the trade.

Let us see it with an example: showing the calendar of a month. It looks difficult. Once divided, each part fits in your head:

```velo
use date

fn header(year, month) {
  let names = ["January", "February", "March", "April", "May", "June",
               "July", "August", "September", "October", "November", "December"]
  return "{names[month - 1]} {year}".center(27) + "\nSun Mon Tue Wed Thu Fri Sat"
}

fn weeks(year, month) {
  var text = "    " * date.weekday(date.of(year, month, 1))    # empty until the 1st
  for day in 1..=date.days_in_month(year, month) {
    text += "{day:>3} "
    if date.weekday(date.of(year, month, day)) == 6 { text += "\n" }
  }
  return text
}

fn show_calendar(year, month) {
  print(header(year, month))
  print(weeks(year, month))
}

show_calendar(2027, 1)
```

```out
       January 2027
Sun Mon Tue Wed Thu Fri Sat
                      1   2
  3   4   5   6   7   8   9
 10  11  12  13  14  15  16
 17  18  19  20  21  22  23
 24  25  26  27  28  29  30
 31
```

Read it from the bottom up. The last line states the intention. `show_calendar` names the two parts. Each part looks after a single thing.

## Good functions

- They do **one** thing. If the name needs an "and", like `calculate_and_show`, perhaps it is two functions.
- They have a name that says what they do, usually a verb: `calculate_shipping`, `find_student`.
- They are short. If one does not fit on the screen, look for a part to take out.
- They receive what they need as parameters, instead of depending on variables scattered around.

## Exercises

**1.** Write `is_prime(n)` and use it to show the primes up to 40.

<details><summary>See the answer</summary>

```velo
fn is_prime(n) {
  if n < 2 { return false }
  var d = 2
  while d * d <= n {
    if n % d == 0 { return false }
    d += 1
  }
  return true
}
for n in 1..=40 { if is_prime(n) { print(n, end: " ") } }
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37
```

</details>

**2.** Write `count_vowels(text)` without caring about capitals or accents.

<details><summary>See the answer</summary>

```velo
use text
fn count_vowels(sentence) {
  var total = 0
  for letter in text.remove_accents(sentence).lower() {
    if letter in "aeiou" { total += 1 }
  }
  return total
}
print(count_vowels("An Open Café"))
```

```out
5
```

</details>

**3.** Write `encipher(text, key)` with Caesar's cipher, for capitals and lowercase letters. Decipher using the same function.

<details><summary>See the answer</summary>

```velo
fn turn(letter, key, base) = chr((ord(letter) - ord(base) + key) % 26 + ord(base))

fn encipher(text, key) {
  var result = ""
  for letter in text {
    result += match letter {
      "a"..="z" => turn(letter, key, "a")
      "A"..="Z" => turn(letter, key, "A")
      _ => letter
    }
  }
  return result
}

let secret = encipher("Meet me in the square", 5)
print(secret)
print(encipher(secret, -5))
```

```out
Rjjy rj ns ymj xvzfwj
Meet me in the square
```

</details>

**4.** Write `in_words(n)` for numbers from 0 to 99.

<details><summary>See the answer</summary>

```velo
fn in_words(n: int) -> str {
  let up_to_19 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
  let tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
  if n < 20 { return up_to_19[n] }
  if n % 10 == 0 { return tens[n // 10] }
  return "{tens[n // 10]}-{up_to_19[n % 10]}"
}
for n in [7, 16, 40, 99] { print(n, in_words(n)) }
```

```out
7 seven
16 sixteen
40 forty
99 ninety-nine
```

</details>

## Summary

- `fn name(parameters) { ... }` creates a function. `return` gives back a value and ends it.
- Parameters can have a default value, and the call can say the names.
- Dividing a problem into small functions is the central skill of anyone who programs.
