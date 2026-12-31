# Moving on

You started by showing "Hello, world" and ended up creating a language. In between, you counted, repeated, sorted, drew, tested and taught a program to learn. This last chapter is about what does not fit in any of the others: the craft.

## Code is for people

The computer accepts anything that is right. People do not. And the person who will read your code the most is you, six months from now, remembering nothing.

Compare:

```velo
fn p(l) { var r = 0; for i in l { if i[1] > 0 { r += i[0] * i[1] } }; return r }
print(p([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

```velo
# items with quantity zero were removed from the cart by the customer
fn cart_total(items) = items.filter(([_price, quantity]) => quantity > 0).map(([price, quantity]) => price * quantity).sum()
print(cart_total([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

- **Names** say what the thing is. If it is hard to give it a name, perhaps it does too many things.
- **Functions** do a single thing.
- **Comments** explain the **why**. The code already says what.
- **Delete** what is not used. The history keeps it.
- **Follow the style** of the place you are in, even if you prefer another.

## Git: the time machine

`final_work_v2_this_time_for_real.velo`. Everybody has done this. **Git** keeps each version of the project, with its date, author and reason:

```sh
git init                          # start tracking the folder
git add .                         # choose what goes in
git commit -m "Add the expenses by category"
git log --oneline                 # the history
git diff                          # what have I changed since the last version?
```

And it lets you experiment without fear:

```sh
git switch -c crazy-idea          # a branch, to try things
git switch main                   # go back: the good version is untouched
git merge crazy-idea              # did it work? join it
```

Save **little and often**, with messages that complete the sentence "this change will...". With a service such as GitHub, the copy is also kept outside your computer, and other people can propose improvements.

## Reading other people's code

Writers read. Musicians listen. Programmers, strangely, read little. Open a project you like and look for where it starts, follow a single path, change something and see what breaks. VelloScript itself is open, and many of its libraries [are written in VelloScript](https://github.com/iagolirapasssos/velo-lang/tree/main/libs).

## Working with AI assistants

They write code fast, and that does not reduce the value of what you have learned. It increases it. Someone has to know **what to ask for**, notice when the answer is wrong and understand what goes online with their name on it.

- Ask for explanations, and not only answers. "Why is this O(n²)?" teaches more than "make it fast".
- Read each line before accepting it. If you did not understand it, it is not yours yet.
- Run the tests. A confident text is not a proof.
- While you are learning, try **before** you ask. The effort is what makes it stick.

## Getting stuck is part of it

Every programmer, with any amount of experience, spends a good part of the day not knowing why something does not work. The difference is in what they do about it:

1. Read the message. Again, slowly.
2. Say out loud what the program **should** do, line by line. Many people explain it to a rubber duck. It works.
3. Split it in half: up to where is it right?
4. Leave. Drink some water, go for a walk. It is amazing how many bugs are solved away from the screen.
5. Ask for help, telling what you have tried.

## What to do now

Choose **one** project that matters to you. Not the most impressive one: the one you would use. A tracker for your team, a site for the family shop, a game for your brother or sister. Projects with a real owner teach what no book teaches.

Some directions, if you want to go deep into one:

| If you liked | Continue with |
|---|---|
| algorithms (Part 5) | olympiads and programming challenges |
| data (Part 6) | statistics, databases, visualization |
| screens and games (Part 7) | design, physics, [3D](../3d.html), sound |
| the hood (Part 8) | operating systems, networks, compilers |
| machines | robotics and electronics, with the `robotics` library |
| science | the libraries for [physics, chemistry and biology](../velo-libs.html) |

And teach. Explaining a loop to someone who has never seen one is the best proof that you understood loops.

## One last program

```velo
let path = ["variables", "decisions", "loops", "functions", "structures", "algorithms", "screens", "security", "languages"]
for i, step_name in path { print("  " * i + "└ " + step_name) }
print("\nAnd now, what will you create?")
```

```out
└ variables
  └ decisions
    └ loops
      └ functions
        └ structures
          └ algorithms
            └ screens
              └ security
                └ languages

And now, what will you create?
```

It has been a pleasure to walk with you. Happy programming.
