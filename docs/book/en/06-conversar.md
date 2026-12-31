# Talking to the person

So far the values were written in the code. Real programs receive information from outside: from the keyboard, from a file, from the internet. Let us start with the keyboard.

## Asking

The function `input` shows a question, waits for the person to type and press Enter, and returns what was typed:

```velo in="Ana"
let name = input("What is your name? ")
print("Nice to meet you, {name}!")
```

```out
What is your name? Ana
Nice to meet you, Ana!
```

When you run it in the book, the question appears in the window itself, with a place to answer. Below each program you see an example of the conversation.

## Everything typed is text

`input` always returns text, even when the person types a number. This program gets the sum wrong in a classic way:

```velo in="5|3"
let a = input("First number: ")
let b = input("Second number: ")
print("Sum:", a + b)
```

```out
First number: 5
Second number: 3
Sum: 53
```

The `+` joined two texts. Convert before doing sums:

```velo in="5|3"
let a = int(input("First number: "))
let b = int(input("Second number: "))
print("Sum:", a + b)
```

```out
First number: 5
Second number: 3
Sum: 8
```

`int(input(...))` works from the inside out: first it asks, then it converts the answer.

Use `int` for whole numbers and `float` for numbers that may have decimal places. In many countries people type a comma instead of a point, so it is worth replacing it before converting:

```velo in="1,75"
let answer = input("How tall are you, in meters? ")
let height = float(answer.replace_all(",", "."))
print("You are {height * 100:.0f} centimeters tall.")
```

```out
How tall are you, in meters? 1,75
You are 175 centimeters tall.
```

## What if the person types something wrong?

People type "twenty" where the program expects 20. See what happens:

```velo fail in="twenty"
let age = int(input("Your age: "))
print("Next year:", age + 1)
```

```out
Your age: twenty
Runtime error: int("twenty"): not a number
  --> main.velo:1
```

The program stops. In the chapter about errors you will learn to ask again politely. For now, keep the lesson: **anything that comes from outside may come wrong.**

## Showing things better

`print` accepts two adjustments. `sep` changes what goes between the values, and `end` changes what goes at the end, which is normally a new line:

```velo
print(2026, 12, 31, sep: "/")
print("Loading", end: "")
print("...", end: "")
print(" ready!")
```

```out
2026/12/31
Loading... ready!
```

## Input, processing, output

Almost every program has three parts: it receives data, works with it and shows a result. Keeping the three apart makes the code easy to read. Compare it with a kitchen: first you gather the ingredients, then you cook, and only then you serve.

```velo in="70|1.75"
# input
let weight = float(input("Weight in kg: "))
let height = float(input("Height in m: "))

# processing
let bmi = weight / height ** 2

# output
print("The body mass index is {bmi:.1f}")
```

```out
Weight in kg: 70
Height in m: 1.75
The body mass index is 22.9
```

If tomorrow the weight comes from a scale connected to the computer, only the first part changes. If the result goes to a beautiful screen, only the last one does. The calculation stays untouched.

## Project: the budget of a trip

Let us put together what we have seen. The program asks for the distance, the car's fuel consumption and the price of fuel, and works out the cost of a round trip shared among the people:

```velo in="180|12|1.89|4"
print("=== Trip budget ===")
let distance = float(input("One-way distance (km): "))
let consumption = float(input("Km per liter of the car: "))
let price = float(input("Price per liter ($): "))
let people = int(input("How many people? "))

let liters = distance * 2 / consumption
let cost = liters * price

print()
print("Fuel:       {liters:.1f} liters")
print("Total cost: $ {cost:.2f}")
print("Per person: $ {cost / people:.2f}")
```

```out
=== Trip budget ===
One-way distance (km): 180
Km per liter of the car: 12
Price per liter ($): 1.89
How many people? 4

Fuel:       30.0 liters
Total cost: $ 56.70
Per person: $ 14.17
```

Read the program calmly and look for the three parts. Then think: what else goes into a trip? Tolls, food. Add a question and include the value in the calculation.

## Exercises

**1.** Ask for the year of birth and show the age the person reaches in 2027.

<details><summary>See the answer</summary>

```velo in="2012"
let year = int(input("What year were you born? "))
print("In 2027 you turn {2027 - year}.")
```

```out
What year were you born? 2012
In 2027 you turn 15.
```

</details>

**2.** Ask for a word and show how many letters it has, the first, the last, and the word backwards.

<details><summary>See the answer</summary>

```velo in="sunflower"
let word = input("Type a word: ")
print("Letters:", len(word))
print("First:", word[0], " Last:", word[-1])
print("Backwards:", word[::-1])
```

```out
Type a word: sunflower
Letters: 9
First: s  Last: r
Backwards: rewolfnus
```

</details>

**3.** Make a story generator: ask for a name, a place, an animal and a number, and fit everything into a funny text.

<details><summary>See one answer</summary>

```velo in="Caio|the library|duck|37"
let name = input("A name: ")
let place = input("A place: ")
let animal = input("An animal: ")
let number = input("A number: ")

print("""
{name} walked into {place} without making a sound.
Inside, {number} {animal}s were wearing sunglasses.
"Close the door", said the biggest one. "We are in a meeting."
""")
```

```out
A name: Caio
A place: the library
An animal: duck
A number: 37
Caio walked into the library without making a sound.
Inside, 37 ducks were wearing sunglasses.
"Close the door", said the biggest one. "We are in a meeting."
```

</details>

## Summary

- `input` always returns text. Convert with `int` or `float`.
- `sep` and `end` adjust `print`.
- Separate the program into input, processing and output.

This ends the first part. You already know how to store values, do sums, build texts and talk. What is missing is what makes a program clever: **choosing** what to do.
