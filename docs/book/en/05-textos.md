# Texts

Names, messages, addresses, whole books: a good part of what programs deal with is text. In programming, a text is called a **string**, because it is a row of letters hanging on a thread.

## Writing texts

Double or single quotes, either will do, as long as the closing one matches the opening one. Having both is useful when the text itself has quotes:

```velo
print("Hello")
print('She said "yes"')
print("It's raining")
```

```out
Hello
She said "yes"
It's raining
```

Texts with several lines use three quotes:

```velo
let poem = """
The program is running,
the screen gives a sign.
Who knows what is coming
in the very next line?
"""
print(poem)
```

```out
The program is running,
the screen gives a sign.
Who knows what is coming
in the very next line?
```

## Special characters

Inside a text, the backslash `\` changes the meaning of the next letter:

| Write | To get |
|---|---|
| `\n` | a new line |
| `\t` | a tab, to line up columns |
| `\"` | quotes inside quotes |
| `\\` | the backslash itself |
| `\{` | a real brace |

```velo
print("First\nSecond")
print("Name\tAge\nAna\t30\nBeto\t8")
```

```out
First
Second
Name	Age
Ana	30
Beto	8
```

## Joining and repeating

The sign `+` glues texts together, and `*` repeats them:

```velo
let name = "Ana"
let surname = "Souza"
print(name + " " + surname)
print("-" * 20)
print("ha" * 3 + "!")
```

```out
Ana Souza
--------------------
hahaha!
```

Gluing many pieces with `+` is tiring. There is a better way.

## Putting values inside the text

Write whatever you want between braces `{ }` and VelloScript replaces it with the value. This is called **interpolation**:

```velo
let name = "Ana"
let age = 30
print("{name} is {age} years old.")
print("Next year she will be {age + 1}.")
```

```out
Ana is 30 years old.
Next year she will be 31.
```

Any calculation fits inside the braces. After a colon, you say **how** to show the value:

```velo
let price = 1234.5
print("[{price:.2f}]")     # two decimal places
print("[{42:>8}]")         # 8 spaces, against the right
print("[{42:<8}]")         # against the left
print("[{42:^8}]")         # in the center
print("[{7:03d}]")         # zeros in front
print("[{0.256:.1%}]")     # percentage
```

```out
[1234.50]
[      42]
[42      ]
[   42   ]
[007]
[25.6%]
```

With this you can make a neatly aligned receipt:

```velo
print("{"Item":<12}{"Price":>10}")
print("{"Notebook":<12}{18.5:>10.2f}")
print("{"Pencil":<12}{2:>10.2f}")
print("{"Backpack":<12}{149.9:>10.2f}")
```

```out
Item             Price
Notebook         18.50
Pencil            2.00
Backpack        149.90
```

## A row of characters

Each character takes up a position, and the counting starts at **zero**:

```
 V  e  l  l  o
 0  1  2  3  4
-5 -4 -3 -2 -1
```

With square brackets, you take one position. Negative numbers count from the end:

```velo
let word = "Vello"
print(word[0])
print(word[4])
print(word[-1])
print(len(word))
```

```out
V
o
o
5
```

Why start at zero? Because the index says **how many steps to walk** from the beginning. The first letter is zero steps away. With time this feels natural.

The consequence is that the last position is the length minus one. Asking for position 5 of a 5-letter word is one of the most famous mistakes in programming. It even has a name: the off-by-one error.

## Slices

Two numbers separated by `:` take a piece. The first is included, the second is not:

```velo
let word = "programmer"
print(word[0:4])
print(word[4:10])
print(word[:3])    # from the beginning
print(word[3:])    # to the end
print(word[::-1])  # backwards
```

```out
prog
rammer
pro
grammer
remmargorp
```

Leaving the second number out has an advantage: `word[:3]` and `word[3:]` fit together without repeating or losing a letter. And the length of the slice is the difference between the two numbers.

## Methods: questions and requests to a text

A **method** is a function that belongs to a value. You call it with a point:

```velo
let sentence = "  Learning is fun  "
print("[{sentence.strip()}]")          # removes the spaces at the ends
print(sentence.strip().upper())        # capitals
print(sentence.strip().lower())
print(sentence.contains("fun"))        # is that piece in there?
print(sentence.strip().find("is"))     # at which position?
print(sentence.strip().replace_all("fun", "powerful"))
```

```out
[Learning is fun]
LEARNING IS FUN
learning is fun
true
9
Learning is powerful
```

Methods can be chained, as in `sentence.strip().upper()`: the result of one becomes the input of the next.

A text never changes. The methods return a **new** text and leave the original as it was:

```velo
let name = "ana"
name.upper()
print(name)

let loud = name.upper()
print(loud)
```

```out
ana
ANA
```

Some that you will use a lot:

| Method | What it does |
|---|---|
| `s.split(",")` | cuts into pieces, at each comma |
| `s.words()` | separates the words |
| `s.lines()` | separates the lines |
| `s.starts_with("a")` | does it start with "a"? |
| `s.ends_with("z")` | does it end with "z"? |
| `s.count("a")` | how many times it appears |
| `s.is_digit()` | does it have only digits? |
| `s.capitalize()` | first letter in capital |

## Text that looks like a number

`"5"` and `5` are different things. The first is a drawing of the digit, the second is a quantity. Mixing the two gives an error:

```velo fail
print("5" - 2)
```

```out
Runtime error: Cannot do text "5" - int. Text is not a number: turn it into one first with int(x) or float(x).
  --> main.velo:1
```

To convert, use `int`, `float` and `str`:

```velo
print(int("5") - 2)
print(float("2.5") * 2)
print(str(100).len())    # how many digits does 100 have?
```

```out
3
5
3
```

Only `+` accepts the mixture, because with text it means "join":

```velo
print("5" + 2)
print(5 + 2)
```

```out
52
7
```

## Letters are numbers too

Inside, each character has a number, defined by a worldwide standard called **Unicode**. `ord` shows the number and `chr` goes the other way:

```velo
print(ord("A"), ord("B"), ord("a"))
print(chr(65), chr(231), chr(937))
```

```out
65 66 97
A ç Ω
```

Since `A` is 65, `B` is 66 and so on, you can do sums with letters. Here, the third letter after C:

```velo
print(chr(ord("C") + 3))
```

```out
F
```

Keep this idea. In the chapter about loops it becomes a machine for secret messages.

## Exercises

**1.** Given a full name, show only the first name, in capitals.

<details><summary>See the answer</summary>

```velo
let full = "maria clara silva"
let first = full.words()[0]
print(first.upper())
```

```out
MARIA
```

</details>

**2.** A palindrome is a word that stays the same backwards, like "level". Show `true` or `false` for a word.

<details><summary>See the answer</summary>

```velo
let word = "level"
print(word == word[::-1])
```

```out
true
```

The sign `==` asks whether two values are equal. It is the subject of the next part of the book.

</details>

**3.** Show a phone number stored as `"5551234567"` in the format `(555) 123-4567`.

<details><summary>See the answer</summary>

```velo
let phone = "5551234567"
print("({phone[0:3]}) {phone[3:6]}-{phone[6:]}")
```

```out
(555) 123-4567
```

</details>

**4.** Hide an e-mail address, showing only the first letter and what comes after the `@`.

<details><summary>See the answer</summary>

```velo
let email = "caroline@example.com"
let at = email.find("@")
print(email[0] + "*" * (at - 1) + email[at:])
```

```out
c*******@example.com
```

</details>

## Summary

- `{ }` puts values inside a text, and `:` chooses the format.
- Positions start at zero. Slices include the beginning and leave out the end.
- Methods return new texts. The original does not change.
- Convert with `int`, `float` and `str`.
