# What programming is

Programming is writing instructions so that a computer does something for you. That is all. The rest of this book teaches you to write good instructions, very small ones at first, and then whole programs: games, data analysis, pages, apps and even a small programming language.

You do not need to know anything before you start. You do not need to be good at mathematics either: if you can add, subtract and be patient, you already have what it takes. Whatever is missing shows up along the way, at the moment it becomes useful.

## A computer does only three things

Inside, a computer stores numbers, does sums with them and compares one with another. It does this billions of times a second and never gets tired, but it understands nothing of what it is doing. A photo, a song and a message are, to a computer, long rows of numbers.

The intelligence belongs to whoever writes the instructions. When a game seems clever, it is because somebody thought about each situation and wrote down what to do in each one.

## Algorithm: the recipe

An **algorithm** is a sequence of steps that solves a problem. A cake recipe is an algorithm. So is the way from your home to school.

Here is an algorithm to find the largest number in a list written on paper:

1. Look at the first number and keep it in mind as "the largest so far".
2. Look at the next number.
3. If it is larger than the one you kept, keep it in place of the old one.
4. If there are still numbers left, go back to step 2.
5. Done: the number you kept is the largest.

Notice three things. Each step is simple. The order matters. And the steps work for any list, not just for one. A good algorithm has these three qualities.

Now look at the same recipe in VelloScript. Do not worry about understanding every sign: read it the way you read a street sign in another language and try to recognize the steps. Then press **Run**.

```velo
let numbers = [12, 45, 7, 89, 23]
var largest = numbers[0]

for number in numbers {
  if number > largest {
    largest = number
  }
}

print("The largest is", largest)
```

```out
The largest is 89
```

You have just run your first program. In the window that opened, change the numbers in the first line and run it again. Playing with the code is the best way to learn, and nothing you do there can damage the book.

## A very short history

Knowing where things came from helps you understand why they are the way they are.

**Before machines.** The word algorithm comes from the name of Al-Khwarizmi, a mathematician who lived in Baghdad in the 9th century and wrote about doing sums step by step.

**1843.** Ada Lovelace published notes on the Analytical Engine, a mechanical computer that Charles Babbage designed and that was never finished. In the notes there was a sequence of steps for the machine to calculate the Bernoulli numbers. Many people consider it the first published program.

**1936.** Alan Turing described, on paper, an imaginary machine able to carry out any algorithm. Today's computers, from the watch to the server, follow that same idea.

**The 1940s.** The first electronic computers appeared, and they filled whole rooms. Programming meant connecting cables or writing numbers, one for each instruction.

**1952.** Grace Hopper made a program that translated instructions written in a more human way into the numbers of the machine. That family of programs was given the name **compiler**.

**From 1957 on.** Programming languages arrived: Fortran, for calculations, then COBOL, C, Python, JavaScript and hundreds of others. Each generation left people farther from the cables and closer to the ideas.

VelloScript, which you will use here, is part of that history. It is a compiled language, with simple rules for beginners and modern features for those who go further.

## What happens when you run a program

The text you write is called **source code**. The computer does not understand that text directly. So there is a path to follow:

1. You write the code.
2. The VelloScript **compiler** reads everything and looks for mistakes. If it finds one, it shows the line and explains.
3. If everything is right, it translates the code into a form that the machine can execute.
4. The program runs and shows the result.

This takes a few thousandths of a second. See step 2 in action: in this program, a letter is missing from the name of the variable.

```velo fail
let message = "Good morning"
print(mesage)
```

```out
error: 'mesage' is not defined (did you mean 'message'?)
  --> main.velo:2:7
   1 | let message = "Good morning"
   2 | print(mesage)
     |       ^
```

The compiler not only refused, it also suggested the fix. Error messages are help, not a telling-off. People who program every day see dozens of them. The secret is to read them calmly: **what** happened, **on which line** and **what** it suggests.

## How to study with this book

The chapters follow an order. Each one uses only what the earlier ones taught, so it is worth not skipping. This is the path:

- **Parts 1 to 3:** values, decisions, repetition, functions and collections. With them you can already solve many problems.
- **Parts 4 and 5:** objects, organizing programs, algorithms and data structures.
- **Parts 6 and 7:** files, the internet, data, screens and games.
- **Part 8:** advanced subjects, such as performance, parallelism, artificial intelligence and creating languages.

Three pieces of advice from someone who has taught a lot of people:

- **Type the programs.** Copying and pasting is fast, but the fingers teach the head.
- **Change something in every example.** Ask "what if?" and test the answer.
- **Try the exercises before you open the answer.** Making mistakes and fixing them is the part where you learn.

## Exercises

**1.** Write on paper, in English, the algorithm for changing a burnt-out light bulb. Then ask someone to follow exactly what is written, without guessing anything. What was missing?

**2.** Write an algorithm to find the **smallest** number in a list. Compare it with the one for the largest: how many words changed?

**3.** Change the program at the beginning of the chapter to show the smallest number.

<details><summary>See the answer to 3</summary>

```velo
let numbers = [12, 45, 7, 89, 23]
var smallest = numbers[0]

for number in numbers {
  if number < smallest {
    smallest = number
  }
}

print("The smallest is", smallest)
```

```out
The smallest is 7
```

Only the comparison had to change, from `>` to `<`. Changing the name of the variable as well keeps the program honest: `largest` holding the smallest number would confuse anyone who read it.

</details>

## Summary

- Programming is writing precise instructions.
- An algorithm is a sequence of simple steps, in order, that solves a kind of problem.
- The compiler translates your code and warns you about mistakes before the program runs.
