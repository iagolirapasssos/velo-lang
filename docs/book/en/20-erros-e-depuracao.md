# Errors and the art of finding them

Every program has bugs at some moment of its life. The difference between a beginner and someone with experience is not making fewer mistakes: it is finding the mistake faster. This chapter deals with the two halves of the subject, the errors that the program should **handle** and the ones that you should **hunt**.

## Three kinds of error

**Compile errors.** The text is not right: a parenthesis is missing, a name does not exist. The program does not even start. It is the easiest kind, because the compiler points at it.

**Run-time errors.** The text is right, but something impossible was asked along the way: reading position 10 of a list of 3, converting "twenty" into a number.

**Logic errors.** The program runs to the end, without complaining, and gives the wrong answer. It is the most dangerous kind, because nobody warns you.

## Handling run-time errors

When something can fail for reasons beyond your control, try it and prepare for the worst:

```velo in="twenty"
try {
  let age = int(input("Your age: "))
  print("Next year you turn", age + 1)
} catch e {
  print("That is not a number. The program said:", e.message)
}
print("And life goes on.")
```

```out
Your age: twenty
That is not a number. The program said: int("twenty"): not a number
And life goes on.
```

The `try` block is attempted. If any line in it fails, the program jumps to the `catch`, with the error stored in `e`, and continues after it. Without a failure, the `catch` is ignored.

Combined with a loop, you get questions that do not break:

```velo in="twenty|-3|20"
fn ask_integer(question, minimum = -inf) {
  loop {
    try {
      let n = int(input(question))
      if n >= minimum { return n }
      print("It has to be at least {minimum}.")
    } catch {
      print("Type a whole number.")
    }
  }
}
let age = ask_integer("Your age: ", minimum: 0)
print("Noted: {age}")
```

```out
Your age: twenty
Type a whole number.
Your age: -3
It has to be at least 0.
Your age: 20
Noted: 20
```

Keep this function. It is useful in almost every program that talks to someone.

## Creating your own errors

A function that receives something impossible should warn you instead of returning nonsense. Use `throw`:

```velo
fn average(xs) {
  if len(xs) == 0 { throw Error("an empty list has no average") }
  return sum(xs) / len(xs)
}

for grades in [[8, 6], []] {
  try { print(average(grades)) }
  catch e { print("Problem:", e.message) }
}
```

```out
7
Problem: an empty list has no average
```

The error climbs from function to function until it finds a `try`. If it finds none, the program stops and shows the message. That is good: a program that stops at the moment of the problem is easier to fix than one that carries on with damaged data.

### finally: whatever happens

```velo
fn use_resource(should_fail) {
  print("opened")
  try {
    if should_fail { throw Error("something broke halfway") }
    print("used")
  } catch e {
    print("error:", e.message)
  } finally {
    print("closed")
  }
}
use_resource(false)
use_resource(true)
```

```out
opened
used
closed
opened
error: something broke halfway
closed
```

`defer` does the same with less ceremony: it schedules an action for the end of the function, whatever happens.

```velo
fn task() {
  print("opened")
  defer print("closed")
  print("working")
}
task()
```

```out
opened
working
closed
```

## nil or an error?

There are two ways of saying "it did not work". A rule that serves well:

- If **not finding** is a normal result, return `nil`. Looking up a contact in the address book is like that.
- If it **was not supposed to happen**, throw an error. Withdrawing more than there is in the account is like that.

## Hunting logic errors

This program should give the average of the grades. Run it:

```velo
fn average(grades) {
  var sum = 0
  for i in 1..len(grades) {
    sum += grades[i]
  }
  return sum / len(grades)
}
print(average([10, 8, 6]))
```

```out
4.66666666666667
```

The average of 10, 8 and 6 is 8, and we got 4.67. What now?

**1. Find the smallest case that fails.** With a single grade, what does `average([10])` give? The smaller the case, the fewer places to look.

**2. Look at the values along the way.** Put `print` at the important points. Show the name of each value too, so that you do not get lost:

```velo
fn average(grades) {
  var sum = 0
  for i in 1..len(grades) {
    sum += grades[i]
    print("i = {i}, grade = {grades[i]}, sum = {sum}")
  }
  return sum / len(grades)
}
print(average([10, 8, 6]))
```

```out
i = 1, grade = 8, sum = 8
i = 2, grade = 6, sum = 14
4.66666666666667
```

Now it jumps out at you: the first grade never appears. The loop started at 1, and the positions start at 0.

**3. Understand before you change.** Changing things at random until it works hides the bug instead of removing it. Say the cause out loud: "the loop skips position 0". If you can explain it, you can fix it.

**4. Fix it and test again, including the cases that already worked.**

```velo
fn average(grades) {
  var sum = 0
  for grade in grades { sum += grade }
  return sum / len(grades)
}
print(average([10, 8, 6]), average([10]))
```

```out
8 10
```

The best fix got rid of the position altogether. Without an index, there is no wrong index.

### Splitting in half

In a long program, do not read everything. Put a `print` in the **middle**. If the values are right there, the bug comes later. If they are wrong, it comes earlier. In a few rounds you reach the line. It is the binary search from the guessing game, applied to bugs.

### The rubber duck

Many programmers keep a rubber duck on the desk. When they are stuck, they explain the code to the duck, line by line. Halfway through the explanation, there is almost always a "wait a minute...". It can be a duck, a colleague or a sheet of paper. What solves it is being forced to explain.

## assert: being suspicious of yourself

`assert` checks something that **you** believe to be true. If it is not, the program stops right there, close to the cause:

```velo fail
fn apply_discount(price, percent) {
  assert(percent >= 0 and percent <= 100, "strange discount: {percent}")
  return price * (1 - percent / 100)
}
print(apply_discount(200, 10))
print(apply_discount(200, 110))
```

```out
180
Runtime error: strange discount: 110
  --> main.velo:2
```

Without the `assert`, the second calculation would give a negative price, and the shop would be paying to sell.

## The most common mistakes

| Symptom | Likely cause |
|---|---|
| index out of range | a loop up to `len(xs)` including the end, or an empty list |
| one item missing or one too many | `..` in place of `..=`, or the opposite |
| `"53"` where you expected 8 | the text from `input` was not converted |
| something changed and nobody touched it | two names for the same list |
| the program does not finish | nothing in the loop leads to the end |
| the right `if` does not run | an earlier, wider condition came first |

## Exercises

**1.** Find and fix the bug. The function should say whether all the numbers are positive.

```velo
fn all_positive(xs) {
  for x in xs {
    if x > 0 { return true }
    else { return false }
  }
}
print(all_positive([3, 5, -2]))
```

```out
true
```

<details><summary>See the answer</summary>

The function decides by looking only at the first number. One negative is enough to say "no", but only after seeing **all** of them can you say "yes":

```velo
fn all_positive(xs) {
  for x in xs {
    if x <= 0 { return false }
  }
  return true
}
print(all_positive([3, 5, -2]), all_positive([3, 5]))
```

```out
false true
```

</details>

**2.** Write `divide(a, b)`, which throws a clear error when `b` is zero, and a program that handles that error.

<details><summary>See the answer</summary>

```velo
fn divide(a, b) {
  if b == 0 { throw Error("{a} cannot be divided by zero") }
  return a / b
}
for pair in [[10, 4], [1, 0]] {
  try { print(divide(...pair)) } catch e { print("Oops:", e.message) }
}
```

```out
2.5
Oops: 1 cannot be divided by zero
```

</details>

**3.** This program should count the words, but sometimes it counts too many. When? Why?

```velo
fn count(s) = s.split(" ").len()
print(count("good morning"), count("good  morning"), count(""))
```

```out
2 3 1
```

<details><summary>See the answer</summary>

With two spaces in a row, `split(" ")` finds an empty text between them and counts it as a word. The empty text also gives 1. The method `words()` ignores repeated spaces:

```velo
fn count(s) = s.words().len()
print(count("good morning"), count("good  morning"), count(""))
```

```out
2 2 0
```

</details>

## Summary

- `try` and `catch` handle what can fail. `throw` warns that something impossible was asked.
- To hunt a bug: smallest case that fails, look at the values, understand, fix, test everything again.
- `assert` makes the program stop close to the cause, not far from it.
