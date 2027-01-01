# Going through things: for

Counting from one number to another and going through each item of a list are the most common repetitions. `for` does both without you having to look after the counter.

## From one number to another

```velo
for i in 1..=5 {
  print("Turn", i)
}
```

```out
Turn 1
Turn 2
Turn 3
Turn 4
Turn 5
```

`for` creates the variable `i`, gives it each value of the range and runs the block. There is no way to forget the step, and no way for the loop to be infinite.

| Write | Values |
|---|---|
| `0..5` | 0, 1, 2, 3, 4 |
| `1..=5` | 1, 2, 3, 4, 5 |
| `0..=20 step 5` | 0, 5, 10, 15, 20 |
| `5..0 step -1` | 5, 4, 3, 2, 1 |

```velo
for i in 0..=20 step 5 { print(i, end: " ") }
print()
for i in 5..0 step -1 { print(i, end: " ") }
print("Lift-off!")
```

```out
0 5 10 15 20
5 4 3 2 1 Lift-off!
```

Compare it with the `while` of the last chapter. The sum from 1 to 100 looks like this:

```velo
var sum = 0
for n in 1..=100 { sum += n }
print(sum)
```

```out
5050
```

When you do not use the number, call it `_`, which means "I do not care":

```velo
for _ in 0..3 { print("Hooray!") }
```

```out
Hooray!
Hooray!
Hooray!
```

## The items of a list

A **list** holds several values between square brackets. `for` goes through all of them:

```velo
let fruits = ["apple", "banana", "cashew"]
for fruit in fruits {
  print("I like {fruit}")
}
```

```out
I like apple
I like banana
I like cashew
```

With two names, you also get the position:

```velo
let podium = ["Ana", "Beto", "Caio"]
for position, name in podium {
  print("Place {position + 1}: {name}")
}
```

```out
Place 1: Ana
Place 2: Beto
Place 3: Caio
```

## The letters of a text

You can go through a text too:

```velo
let sentence = "programming is thinking"
var vowels = 0
for letter in sentence {
  if letter in "aeiou" { vowels += 1 }
}
print("{vowels} vowels")
```

```out
6 vowels
```

The operator `in` asks "is it inside?". It works with texts, lists and ranges.

## Recipes with loops

Almost everything you do with a loop is one of these recipes. Learn to recognize them.

**Counting** the ones that pass a test:

```velo
let grades = [7.5, 4, 9, 6, 3.5]
var passed = 0
for grade in grades { if grade >= 6 { passed += 1 } }
print(passed)
```

```out
3
```

**Accumulating** a sum or a product:

```velo
var factorial = 1
for i in 1..=6 { factorial *= i }
print(factorial)
```

```out
720
```

**Finding the best**, keeping the champion so far:

```velo
let words = ["sun", "computer", "river", "algorithm"]
var longest = ""
for word in words {
  if len(word) > len(longest) { longest = word }
}
print(longest)
```

```out
algorithm
```

**Searching**, leaving as soon as you find it:

```velo
var found = nil
for n in 2..100 {
  if n % 7 == 0 and n % 5 == 3 { found = n; break }
}
print("Found:", found)
```

```out
Found: 28
```

**Building** something new, piece by piece:

```velo
var no_vowels = ""
for letter in "language" {
  if letter not in "aeiou" { no_vowels += letter }
}
print(no_vowels)
```

```out
lngg
```

## Secret messages

Julius Caesar sent letters in which he replaced each letter with the one three positions further along the alphabet. A becomes D, B becomes E, and at the end X becomes A. We have everything we need:

```velo
let message = "ATTACK AT DAWN"
let key = 3
var secret = ""
for letter in message {
  if letter in "A"..="Z" {
    let position = ord(letter) - ord("A")        # A is 0, B is 1...
    let moved = (position + key) % 26            # after Z it goes back to A
    secret += chr(ord("A") + moved)
  } else {
    secret += letter                             # spaces stay as they are
  }
}
print(secret)
```

```out
DWWDFN DW GDZQ
```

The `% 26` makes the alphabet go round, like a clock. To decipher, use the key `-3`: the remainder in VelloScript is always positive when the divisor is positive, so going backwards works too.

This cipher is a toy. There are only 25 possible keys, and anyone can try them all. In the chapter about security you will see how a message is really protected.

## Exercises

**1.** Show the numbers from 1 to 30. For multiples of 3 show "Fizz", for multiples of 5 show "Buzz", and for multiples of both show "FizzBuzz". It is the most famous job interview question.

<details><summary>See the answer</summary>

```velo
for n in 1..=30 {
  let text = match [n % 3, n % 5] {
    [0, 0] => "FizzBuzz"
    [0, _] => "Fizz"
    [_, 0] => "Buzz"
    _ => str(n)
  }
  print(text, end: " ")
}
print()
```

```out
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 16 17 Fizz 19 Buzz Fizz 22 23 Fizz Buzz 26 Fizz 28 29 FizzBuzz
```

The case for both has to come first. It works the same way with `if`.

</details>

**2.** Show all the divisors of a number and say whether it is prime.

<details><summary>See the answer</summary>

```velo
let n = 36
var how_many = 0
for d in 1..=n {
  if n % d == 0 { print(d, end: " "); how_many += 1 }
}
print()
print(how_many == 2 ? "It is prime" : "It is not prime")
```

```out
1 2 3 4 6 9 12 18 36
It is not prime
```

</details>

**3.** The Fibonacci numbers start with 0 and 1, and each one is the sum of the two before it. Show the first 15.

<details><summary>See the answer</summary>

```velo
var a = 0
var b = 1
for _ in 0..15 {
  print(a, end: " ")
  [a, b] = [b, a + b]
}
print()
```

```out
0 1 1 2 3 5 8 13 21 34 55 89 144 233 377
```

</details>

**4.** Count how many times each vowel appears in "déjà vu at the café", without caring about accents.

<details><summary>See the answer</summary>

```velo
use text
let sentence = text.remove_accents("déjà vu at the café")
for vowel in "aeiou" { print(vowel, sentence.count(vowel)) }
```

```out
a 3
e 3
i 0
o 0
u 1
```

</details>

## Summary

- `for x in ...` goes through ranges, lists and texts.
- `..` leaves out the end, `..=` includes it, `step` changes the step.
- Counting, accumulating, finding the best, searching and building: almost every loop is one of these.
