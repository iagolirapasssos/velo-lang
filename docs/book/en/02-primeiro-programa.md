# Your first program

It is a tradition that the first program in a new language shows a greeting. Let us respect the tradition and, along the way, get your computer ready.

## Hello, world

```velo
print("Hello, world!")
```

```out
Hello, world!
```

One line, and there is already a lot to see:

- `print` is a **function**: a ready-made command that does a job. The job of this one is to show something on the screen.
- The parentheses `( )` go around what we hand to the function. That is called an **argument**.
- The quotes `" "` say that this is a **text**, to be shown as it is, and not an instruction.

Without the quotes, VelloScript would look for something called `Hello` and would not find it:

```velo fail
print(Hello)
```

```out
error: 'Hello' is not defined
  --> main.velo:1:7
   1 | print(Hello)
     |       ^
```

## Several instructions

A program runs from top to bottom, one line at a time:

```velo
print("First line")
print("Second line")
print("Third line")
```

```out
First line
Second line
Third line
```

Change the order of the lines and the output changes too. It seems obvious now, but half of the bugs in a program come from doing the right thing at the wrong time.

A call to `print` can take several values, separated by commas. It shows them with a space in between:

```velo
print("I am", 12, "years old")
print("Two plus two is", 2 + 2)
```

```out
I am 12 years old
Two plus two is 4
```

Notice that `12` and `2 + 2` have no quotes: they are numbers, and the computer does the sum before showing it. With quotes, `"2 + 2"` would be just a text:

```velo
print(2 + 2)
print("2 + 2")
```

```out
4
2 + 2
```

## Comments

Everything that comes after `#` is ignored by the compiler. It is there to leave notes for whoever reads the code, including you a month from now.

```velo
# This program shows a simple card
print("+------------------+")
print("|  Happy birthday  |")   # two spaces on each side
print("+------------------+")

#[ A comment can also
   take up several lines. ]#
```

```out
+------------------+
|  Happy birthday  |
+------------------+
```

Good comments explain **why** something was done. What the code does, the code itself already says.

## Where to write your programs

You can read the whole book using only the **Run** button. But at some point you will want to keep your programs. There are three ways:

**In the browser, installing nothing.** Open [VelloScript Studio](../../../studio/index.html), an editor made for the language, with colors, suggestions and a run button.

**On your computer, with the executable.** The [home page](../../../index.html#install) has a command for Windows, Linux and Mac that downloads and installs everything.

**On your computer, with Node.js.** If you already use Node.js, type this in the terminal:

```sh
npm install -g velo-lang
```

After installing, create a text file called `hello.velo` with the `print` line, open the terminal in the same folder and type:

```sh
velo run hello.velo
```

### What the terminal is

The **terminal** is a window where you talk to the computer in writing: you type a command, press Enter and read the answer. On Windows, look for "PowerShell" or "Terminal". On Mac and Linux, look for "Terminal".

Three commands are enough to start:

| Command | What it does |
|---|---|
| `cd folder-name` | goes into a folder |
| `cd ..` | goes back to the folder above |
| `dir` (Windows) or `ls` (Mac and Linux) | shows what is in the folder |

### Interactive mode

Type just `velo` and press Enter. A prompt appears where you write a line and see the result at once:

```
velo> 7 * 6
42
velo> "Vello" + "Script"
VelloScript
velo> exit
```

It is the best place to settle small doubts. "Will this work?" Type it and see.

## When something goes wrong

Let us make mistakes on purpose, so that you recognize the messages when they come uninvited. Here the closing quote is missing:

```velo fail
print("Hello)
```

```out
error: Unterminated string
  --> main.velo:1:7
   1 | print("Hello)
     |       ^
```

And here the closing parenthesis is missing:

```velo fail
print("Hello"
```

```out
error: Expected ')' but found end of file
  --> main.velo:1:14
   1 | print("Hello"
     |              ^
```

Every message has the same shape. The first line says what happened. The second gives the file, the line and the column. Below comes the piece of code, with a `^` pointing at the place.

Sometimes the `^` points a little **after** the mistake. The compiler only notices that a parenthesis is missing when it reaches the end and the parenthesis has not appeared. If the line it points at looks right, check the one above.

## Exercises

**1.** Show your name, your city and one thing you like, each on its own line.

**2.** Use `print` with symbols to draw a house.

<details><summary>See one answer to 2</summary>

```velo
print("    /\\")
print("   /  \\")
print("  /____\\")
print("  | [] |")
print("  |____|")
```

```out
    /\
   /  \
  /____\
  | [] |
  |____|
```

The backslash `\` has a special use inside texts, so to show one you have to write two. You will see its other uses in the chapter about texts.

</details>

**3.** This program has two mistakes. Find out what they are before you run it.

```velo fail
prnt("I like programming")
print("One more mistake here")
```

```out
error: 'prnt' is not defined (did you mean 'print'?)
  --> main.velo:1:1
   1 | prnt("I like programming")
     | ^
   2 | print("One more mistake here")
```

<details><summary>See the answer to 3</summary>

The name of the function is misspelled: it is `print`, not `prnt`. And the second mistake is the text of the exercise itself: there is only one. Always be suspicious of what people tell you about a program, and check for yourself.

</details>

## Summary

- `print(...)` shows values. Texts go in quotes, numbers do not.
- The program runs from top to bottom.
- `#` starts a comment.
- Error messages say what happened and where. Read before you change anything.
