# Project: the guessing game

The time has come to make a game from beginning to end. The computer thinks of a number from 1 to 100, and you try to find it with hints of "higher" and "lower".

More important than the game is the **way of building it**. Nobody writes a whole program in one go. We make a tiny version that works, test it and add one thing at a time.

## Version 1: one guess

```velo live
use random
let secret = random.int(1, 100)
let guess = int(input("Your guess (1 to 100): "))
if guess == secret { print("You got it!") }
else { print("Wrong. It was {secret}.") }
```

It is already a game, although a very unfair one. Run it and see that it works before you go on.

## Version 2: hints

```velo live
use random
let secret = random.int(1, 100)
let guess = int(input("Your guess (1 to 100): "))
if guess == secret { print("You got it!") }
else if guess < secret { print("The number is higher.") }
else { print("The number is lower.") }
```

## Version 3: until you get it

We do not know how many tries there will be, so `loop` with `break` fits well. While we are at it, we count them:

```velo live
use random
let secret = random.int(1, 100)
var tries = 0

print("I am thinking of a number from 1 to 100.")
loop {
  let guess = int(input("Your guess: "))
  tries += 1
  if guess == secret { break }
  print(guess < secret ? "Higher!" : "Lower!")
}
print("You got it in {tries} tries!")
```

## Version 4: polish

Now the details that separate an exercise from a program: a limit of tries, a hint of how close you are and a final message that depends on how you did.

```velo live
use random
let MAXIMUM = 100
let LIMIT = 7
let secret = random.int(1, MAXIMUM)
var tries = 0
var won = false

print("I am thinking of a number from 1 to {MAXIMUM}. You have {LIMIT} tries.")

while tries < LIMIT and not won {
  let text = input("Try {tries + 1}: ")
  if not text.is_digit() {
    print("Type just a number.")
    continue                          # does not use up the try
  }
  let guess = int(text)
  tries += 1
  let distance = abs(guess - secret)
  if distance == 0 { won = true }
  else {
    let direction = guess < secret ? "higher" : "lower"
    let heat = distance <= 5 ? "You are burning!" : distance <= 15 ? "You are warm." : "You are cold."
    print("It is {direction}. {heat}")
  }
}

if won {
  let praise = match tries {
    1 => "Did you read my mind?"
    2..=4 => "What a nose for it!"
    _ => "Well done!"
  }
  print("You got it in {tries}. {praise}")
} else {
  print("No more tries. It was {secret}.")
}
```

`MAXIMUM` and `LIMIT` are at the top, with names. To change the difficulty, that is the only place to touch. Loose numbers in the middle of the code, with no explanation, even have a nickname among programmers: magic numbers. Give them names.

## Is there a perfect strategy?

There is. Always guess the **middle**. If the number is between 1 and 100, say 50. If it is higher, 51 to 100 are left: say 75. Each answer cuts the possibilities in half.

Let us make the computer play against itself and see:

```velo
let secret = 73
var low = 1
var high = 100
var tries = 0
loop {
  let guess = (low + high) // 2
  tries += 1
  print("Between {low} and {high}: I guess {guess}")
  if guess == secret { break }
  if guess < secret { low = guess + 1 }
  else { high = guess - 1 }
}
print("Found it in {tries}")
```

```out
Between 1 and 100: I guess 50
Between 51 and 100: I guess 75
Between 51 and 74: I guess 62
Between 63 and 74: I guess 68
Between 69 and 74: I guess 71
Between 72 and 74: I guess 73
Found it in 6
```

And in the worst case, how many are needed? Instead of guessing, we test all one hundred possible secrets:

```velo
var worst = 0
for secret in 1..=100 {
  var low = 1
  var high = 100
  var tries = 0
  loop {
    let guess = (low + high) // 2
    tries += 1
    if guess == secret { break }
    if guess < secret { low = guess + 1 } else { high = guess - 1 }
  }
  worst = max(worst, tries)
}
print("In the worst case:", worst)
```

```out
In the worst case: 7
```

Seven, and that is why the limit in our game is 7: whoever plays well always wins. This technique is called **binary search**, and it comes back in Part 5. With it, finding a number among a **billion** takes at most 30 tries.

## Go further

Ideas for you to continue on your own:

1. Ask for the difficulty: easy (1 to 50), medium (1 to 100) or hard (1 to 500).
2. Swap the roles: the person thinks of the number and the computer guesses.
3. Let the person play again and keep the record.

<details><summary>See one answer to 2</summary>

```velo in="higher|lower|higher|yes"
print("Think of a number from 1 to 100.")
var low = 1
var high = 100
loop {
  let guess = (low + high) // 2
  let answer = input("Is it {guess}? (yes, higher, lower) ")
  match answer {
    "yes" => { print("I knew it!"); break }
    "higher" => { low = guess + 1 }
    "lower" => { high = guess - 1 }
    _ => print("Answer yes, higher or lower.")
  }
  if low > high { print("Hey, you got your answers mixed up!"); break }
}
```

```out
Think of a number from 1 to 100.
Is it 50? (yes, higher, lower) higher
Is it 75? (yes, higher, lower) lower
Is it 62? (yes, higher, lower) higher
Is it 68? (yes, higher, lower) yes
I knew it!
```

</details>

## What you have learned to do

- Build little by little, always with something that works.
- Give names to the important numbers.
- Check what the person types.
- Use the computer to **test an idea** in every case, instead of trusting a hunch.

You have finished Part 2. With values, decisions and repetition it is already possible, in theory, to write any program. The rest of the book shows how to do it without getting lost.
