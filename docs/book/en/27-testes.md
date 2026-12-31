# Tests: the safety net

You change a line to improve one thing. How do you know that you did not break ten others? By testing them all, at every change. Nobody has the patience for that. The computer does.

## The first test

An **automatic test** is a program that uses your program and checks the answer:

```velo
use test

fn discount(price, percent) = price * (1 - percent / 100)

test.run("takes the percentage off the price", fn() {
  test.equal(discount(200, 10), 180)
})
test.run("zero percent changes nothing", fn() {
  test.equal(discount(50, 0), 50)
})
test.summary()
```

```out
  PASS takes the percentage off the price
  PASS zero percent changes nothing

2 passed, 0 failed
```

Each `test.run` has a name that says what is expected, and a body that checks it. Let us see a test fail, to recognize what it looks like:

```velo
use test
fn larger(a, b) = a < b ? a : b     # a bug on purpose
test.run("larger of two numbers", fn() {
  test.equal(larger(3, 8), 8)
})
test.summary()
```

```out
  FAIL larger of two numbers - expected 8 but got 3

0 passed, 1 failed
```

The message says what came and what was expected. The fix becomes obvious.

The checks available:

| Function | Passes when |
|---|---|
| `test.equal(got, expected)` | the two are equal |
| `test.not_equal(a, b)` | they are different |
| `test.ok(x)` | it counts as true |
| `test.close(a, b)` | they are almost equal, for decimal places |
| `test.throws(f)` | `f` throws an error |

## What to test

You cannot test everything. Choose well:

1. **The common case.** Normal, everyday use.
2. **The extremes.** Empty, a single one, zero, negative, the largest possible.
3. **The borders.** If the rule changes at 18, test 17, 18 and 19.
4. **What should fail.** Checking that the error happens is testing too.
5. **Every bug already found.** First write the test that fails because of it, then fix it. It never comes back without warning.

```velo
use test

fn ticket_price(age) {
  if age < 0 { throw Error("negative age") }
  if age < 6 { return 0 }
  if age < 18 or age >= 60 { return 20 }
  return 40
}

test.run("an adult pays the full price", fn() { test.equal(ticket_price(30), 40) })
test.run("borders of the age groups", fn() {
  test.equal([5, 6, 17, 18, 59, 60].map(ticket_price), [0, 20, 20, 40, 40, 20])
})
test.run("a negative age is refused", fn() { test.throws(fn() { ticket_price(-1) }) })
test.summary()
```

```out
  PASS an adult pays the full price
  PASS borders of the age groups
  PASS a negative age is refused

3 passed, 0 failed
```

The test of the borders is worth ten. Most bugs in rules like these are a `<` where there should be a `<=`.

## Testing first

Some people write the test **before** the code. It seems strange, and it works, because it forces you to decide what the function should do before thinking about how. The cycle has three short steps:

1. **Red:** write a test for something that does not exist yet. It fails.
2. **Green:** write the simplest code that makes it pass.
3. **Cleaning:** improve the code, with the tests making sure that nothing broke.

Let us make a converter to Roman numerals this way. First, what we want:

```velo
use test

fn roman(n) {
  let table = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
               [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
  var rest = n
  var result = ""
  for [value, letters] in table {
    while rest >= value { result += letters; rest -= value }
  }
  return result
}

test.run("single numerals", fn() { test.equal([1, 5, 10, 50].map(roman), ["I", "V", "X", "L"]) })
test.run("repetition", fn() { test.equal(roman(3), "III") })
test.run("subtraction", fn() { test.equal([4, 9, 40, 90].map(roman), ["IV", "IX", "XL", "XC"]) })
test.run("all together", fn() { test.equal([1994, 2027].map(roman), ["MCMXCIV", "MMXXVII"]) })
test.summary()
```

```out
  PASS single numerals
  PASS repetition
  PASS subtraction
  PASS all together

4 passed, 0 failed
```

The first version of this function had only the single letters, and the subtraction test failed. Including `CM`, `XC` and company in the table, in the right order, solved it without a single extra `if`. The tests showed the way.

## Testing with chance

A powerful idea: instead of choosing examples, draw hundreds of them at random and check a **property** that should always hold. For example, enciphering and deciphering gives back the original:

```velo
use test
use random
random.seed(1)

fn encipher(text, key) = text.chars().map(l =>
  l in "a"..="z" ? chr((ord(l) - 97 + key) % 26 + 97) : l).join("")

test.run("deciphering undoes enciphering", fn() {
  for _ in 0..500 {
    let original = random.string(random.int(0, 30))
    let key = random.int(-100, 100)
    test.equal(encipher(encipher(original, key), -key), original)
  }
})
test.summary()
```

```out
  PASS deciphering undoes enciphering

1 passed, 0 failed
```

Five hundred tests in three lines, with cases you would never think of writing.

## Tests in a project

Put the tests in files ending in `_test.velo`, next to what they test:

```velo file="measures.velo"
# measures.velo
pub fn celsius(f) = (f - 32) * 5 / 9
```

```velo term
# measures_test.velo
use test
use "./measures" as measures
test.run("known points", fn() {
  test.equal(measures.celsius(32), 0)
  test.equal(measures.celsius(212), 100)
})
```

```out
  PASS known points
```

The command `velo test` finds and runs them all. If any fails, it ends with an error code, and services such as GitHub Actions use that to prevent a faulty change from entering the project. VelloScript itself is made this way: thousands of tests run at every change, and all the programs in this book are run and checked before each publication.

## What tests do not do

Tests show the presence of bugs, never their absence. If they pass, you know that those cases work. If the very understanding of the problem is wrong, the test and the code will be wrong together, in perfect harmony. Talking to the people who will use the program remains irreplaceable.

## Exercises

**1.** Write tests for `is_palindrome(text)`, which ignores spaces, accents and capitals. Then write the function.

<details><summary>See the answer</summary>

```velo
use test
use text

fn is_palindrome(s) {
  let clean = [c for c in text.remove_accents(s).lower() if c in "a"..="z" or c.is_digit()].join("")
  return clean == clean.reverse()
}

test.run("words", fn() { test.ok(is_palindrome("level")); test.ok(not is_palindrome("house")) })
test.run("a sentence with punctuation", fn() { test.ok(is_palindrome("A man, a plan, a canal: Panama!")) })
test.run("empty and a single letter", fn() { test.ok(is_palindrome("")); test.ok(is_palindrome("x")) })
test.summary()
```

```out
  PASS words
  PASS a sentence with punctuation
  PASS empty and a single letter

3 passed, 0 failed
```

</details>

**2.** The function below passes the tests, but it has a bug. Write a test that reveals it.

```velo
use test
fn median(xs) = sorted(xs)[len(xs) // 2]
test.run("odd", fn() { test.equal(median([3, 1, 2]), 2) })
test.run("a single one", fn() { test.equal(median([9]), 9) })
test.summary()
```

```out
  PASS odd
  PASS a single one

2 passed, 0 failed
```

<details><summary>See the answer</summary>

With an even quantity, the median is the average of the two in the middle: `median([1, 2, 3, 4])` should give 2.5 and gives 3. The empty list breaks too.

```velo
use test
fn median(xs) {
  if len(xs) == 0 { throw Error("an empty list has no median") }
  let o = sorted(xs)
  let m = len(o) // 2
  return len(o) % 2 == 1 ? o[m] : (o[m - 1] + o[m]) / 2
}
test.run("odd", fn() { test.equal(median([3, 1, 2]), 2) })
test.run("even", fn() { test.equal(median([4, 1, 3, 2]), 2.5) })
test.run("empty", fn() { test.throws(fn() { median([]) }) })
test.summary()
```

```out
  PASS odd
  PASS even
  PASS empty

3 passed, 0 failed
```

</details>

## Summary

- A test uses your code and checks the answer. The computer repeats it as many times as you want.
- Test the common case, the extremes, the borders, the errors and every bug already seen.
- `velo test` runs all the `_test.velo` files.
