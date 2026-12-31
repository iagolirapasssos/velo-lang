# Splitting the program into files

A program of a hundred lines fits in one file. One of ten thousand does not. Splitting well is what allows a project to grow and several people to work on it without tripping over one another.

The examples in this chapter have several files, so run them in [Studio](../../../studio/index.html) or on your computer.

## A module is a file

Create a file `measures.velo`. Whatever is marked with `pub`, for public, can be used by others. The rest is an internal matter:

```velo file="measures.velo"
# measures.velo
let KM_PER_MILE = 1.609344

fn tidy(v) = v.round(2)

pub fn miles_to_km(m) = tidy(m * KM_PER_MILE)
pub fn km_to_miles(k) = tidy(k / KM_PER_MILE)
```

In another file, in the same folder:

```velo term
# main.velo
use "./measures" as measures

print(measures.miles_to_km(26.2))
print(measures.km_to_miles(100))
```

```out
42.16
62.14
```

The `./` means "in this folder". You can also bring in just some names:

```velo term
use "./measures" { miles_to_km }
print(miles_to_km(1))
```

```out
1.61
```

Prefer the first form in large files: `measures.miles_to_km` tells you where it came from.

## Why hide things

`tidy` has no `pub`. Whoever uses the module does not even know that it exists. That gives you freedom: you can change, rename or delete everything internal without breaking anybody's program. What is `pub` is a promise, and promises should be few.

## How to split

Put together what changes for the same reason. The expense tracker from chapter 21 would look good like this:

```
expenses/
  main.velo           talks to the person
  expenses.velo       the calculations: total, by_category, read_expense
  report.velo         builds the text of the report
  expenses_test.velo  the tests
```

Notice the arrows of who uses whom. `main` uses the other two, `report` uses `expenses`, and `expenses` uses nobody. The arrows always point down, like the floors of a building.

### When the arrows close a circle

If `a.velo` uses `b.velo` and `b.velo` uses `a.velo`, neither can be loaded first. VelloScript notices and shows the whole circle. The most common way out is to move what the two share to a third file. The subject has [a guide of its own](../circular-modules.html).

## Creating a project

The command `velo new` prepares a folder with the essentials:

```sh
velo new my-project
cd my-project
velo run main.velo
velo test
```

## The standard library

You have already used `math`, `text`, `random`, `date`, `regex` and `collections`. There are 52 modules that come with the language. Before you write something common, look in the [reference](../stdlib.html). Some that surprise people:

```velo
use money
use format
use units

print(money.format(1234.5, "USD", "en-US"))
print(money.split(100, 3))
print(format.bytes(5_368_709_120), format.roman(2027), format.duration(3_725_000))
print(units.convert(100, "km", "mi").round(1), units.convert(37, "c", "f"))
```

```out
$1,234.50
[33.34, 33.33, 33.33]
5.0 GB MMXXVII 1h 2m 5s
62.1 98.6
```

`money.split` divides the bill without losing a single cent, something everybody gets wrong the first time.

There are also libraries written in VelloScript, used in the same way: charts, spreadsheets, QR codes, LaTeX, PDF, games and much more. The list is in [Libraries written in VelloScript](../velo-libs.html).

```velo
use qrcode
let q = qrcode.create("VelloScript")
print(q.to_text())
```

```out
█████████████████████████
██ ▄▄▄▄▄ █████ █ ▄▄▄▄▄ ██
██ █   █ █ ▀  ▄█ █   █ ██
██ █▄▄▄█ █ ▄▀▀▄█ █▄▄▄█ ██
██▄▄▄▄▄▄▄█ █ █▄█▄▄▄▄▄▄▄██
██▄█   ▄▄▀▀▀  ▀█▄▄   █▀██
██▄▀ ▀▄▀▄ ▄▀▄▀ ▀▄█▀  ▄▀██
██▄▄█▄▄▄▄▄▀█ █ █  ▀▀█ ███
██ ▄▄▄▄▄ █▀▄▀▄█ ██▀▀  ▀██
██ █   █ █ ▄▄▄▀▄▄▄█▀██▄██
██ █▄▄▄█ █▄▄▀█ ▀██▀▀ ████
██▄▄▄▄▄▄▄█▄██▄▄▄▄█▄██▄███
█████████████████████████
```

## Using what others have made

Programming today is, to a large extent, joining ready-made pieces. But each piece comes with a cost: someone has to maintain it, and your program comes to depend on it. Before you adopt a library, ask:

- Does it solve something difficult, or would I write it in twenty lines?
- Is it looked after? When was the last change?
- Does the license allow my use?

## Exercises

**1.** Move Caesar's cipher to a module `cipher.velo`, with `encipher` and `decipher` public and the function that turns a letter hidden.

<details><summary>See the answer</summary>

```velo file="cipher.velo"
# cipher.velo
fn turn(letter, key, base) = chr((ord(letter) - ord(base) + key) % 26 + ord(base))

pub fn encipher(text, key) = text.chars().map(l => match l {
  "a"..="z" => turn(l, key, "a")
  "A"..="Z" => turn(l, key, "A")
  _ => l
}).join("")

pub fn decipher(text, key) = encipher(text, -key)
```

```velo term
use "./cipher" as cipher
let s = cipher.encipher("See you at the lighthouse", 7)
print(s, "|", cipher.decipher(s, 7))
```

```out
Zll fvb ha aol spnoaovbzl | See you at the lighthouse
```

</details>

**2.** Take one of your programs with more than 60 lines and draw on paper which files it would have and who would use whom. Does any arrow point up?

## Summary

- A file is a module. `pub` marks what others can use.
- Show little: everything public is a promise.
- Dependencies should point in a single direction.
- Look in the standard library before you write from scratch.
