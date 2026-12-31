# Files, JSON and CSV

Everything your programs knew so far disappeared when they ended. Variables live in memory, which is erased. To remember, you have to write to a **file**.

A web page cannot touch the files on your computer, and that is a good thing. So the examples with `fs` in this chapter run on your computer, with `velo run`. The ones that deal only with the format of the data run right here.

## Writing and reading

```velo term
use fs

fs.write("diary.txt", "Monday: I started chapter 37.\n")
fs.append("diary.txt", "Tuesday: I wrote my first file.\n")

print(fs.read("diary.txt"))
print(fs.exists("diary.txt"), fs.size("diary.txt"), "bytes")
for i, line in fs.read_lines("diary.txt") { print(i + 1, line) }
```

```out
Monday: I started chapter 37.
Tuesday: I wrote my first file.

true 62 bytes
1 Monday: I started chapter 37.
2 Tuesday: I wrote my first file.
3
```

- `write` **erases** what was there and writes the new content. `append` adds at the end.
- A path like `diary.txt` is relative to the folder where the program runs. `/home/ana/diary.txt` is absolute.

What can go wrong? The file does not exist, you do not have permission, the disk is full. Files are the outside world, and the outside world fails:

```velo term
use fs
fn read_or(file, default) {
  try { return fs.read(file) } catch e { return default }
}
print(read_or("does_not_exist.txt", "(empty)"))
```

```out
(empty)
```

## Folders and paths

```velo term
use fs
use path

fs.mkdir("photos/2027")
fs.write(path.join("photos", "2027", "beach.txt"), "imagine a beach")
fs.write("photos/cover.txt", "a cover")

for file in fs.walk("photos") { print(file, "|", path.base(file), "|", path.ext(file)) }
```

```out
photos/2027/beach.txt | beach.txt | .txt
photos/cover.txt | cover.txt | .txt
```

Use `path.join` instead of gluing texts with `/`. On Windows, the slash is a different one.

A caution: `fs.remove` deletes a folder with everything in it, without asking and without a recycle bin. Before you write a program that deletes, make a version that only **shows** what it would delete.

## JSON: storing data with a shape

A loose text is fine for a diary. For lists and maps, use **JSON**, the format that almost all the programs in the world understand:

```velo
use json

let card = {name: "Ana", age: 31, languages: ["pt", "en"], active: true, boss: nil}
let text = json.stringify(card)
print(text)
print(json.pretty(card))

let back = json.parse(text)
print(back.languages[1], back == card)
```

```out
{"name":"Ana","age":31,"languages":["pt","en"],"active":true,"boss":null}
{
  "name": "Ana",
  "age": 31,
  "languages": [
    "pt",
    "en"
  ],
  "active": true,
  "boss": null
}
en true
```

`stringify` turns data into text. `parse` goes the other way. Between the two, the text may have traveled through a file, through the internet or through time.

What if the text is damaged?

```velo
use json
for t in ["\{\"a\": 1}", "\{a: 1", ""] {
  try { print("right:", json.parse(t)) } catch e { print("invalid JSON:", repr(t)) }
}
```

```out
right: {a: 1}
invalid JSON: "{a: 1"
invalid JSON: ""
```

JSON has no dates or classes. A date becomes text, and an object becomes a map. On the way back, rebuilding is up to you.

## A program that remembers

The pattern that is repeated in many programs: read at the start, write at every change.

```velo term
use fs
use json

let FILE = "counter.json"

fn load() = fs.exists(FILE) ? json.read(FILE) : {times: 0}
fn save(data) { json.write(FILE, data) }

for _ in 0..3 {               # pretends that the program was opened three times
  let data = load()
  data.times += 1
  save(data)
  print("You have opened this program {data.times} time(s).")
}
```

```out
You have opened this program 1 time(s).
You have opened this program 2 time(s).
You have opened this program 3 time(s).
```

### Not losing everything by bad luck

If the power goes out **in the middle** of a write, you are left with half a file. The classic solution: write to a new file and only then swap the names. The swap is instant, so there is always a whole file.

```velo term
use fs
use json
fn save_carefully(file, data) {
  fs.write(file + ".new", json.pretty(data))
  fs.rename(file + ".new", file)
}
save_carefully("data.json", {points: 120})
print(fs.read("data.json"))
```

```out
{
  "points": 120
}
```

## CSV: tables

Spreadsheets export **CSV**: one line per record, values separated by commas. It is simple enough to open anywhere:

```velo
use csv

let text = """
name,group,grade
Ana,A,9.5
Beto,B,7
"Silva, Caio",A,8.2
""".strip()

let students = csv.parse(text)
print(students[0])
print(students[2].name)
print("Average:", students.map(s => s.grade).avg().round(2))
print(csv.stringify([{product: "pen", price: 2.5}, {product: "paper, A4", price: 30}]))
```

```out
{name: "Ana", group: "A", grade: 9.5}
Silva, Caio
Average: 8.23
product,price
pen,2.5
"paper, A4",30
```

Notice the quotes in `"Silva, Caio"`: the comma is part of the name. That is why `line.split(",")` is not enough and there is a module.

In countries where the comma separates the cents, many spreadsheets use a semicolon: `csv.parse(text, {sep: ";"})`.

## The expenses, now for real

The expense tracker from chapter 21 forgot everything. With two functions, it starts to remember:

```velo term
use fs
use csv

let FILE = "expenses.csv"
fn load() = fs.exists(FILE) ? csv.read(FILE) : []
fn save(expenses) { csv.write(FILE, expenses) }

var expenses = load()
expenses.append({description: "supermarket", amount: 182.4, category: "home"})
expenses.append({description: "bus", amount: 9.6, category: "transport"})
save(expenses)

print(fs.read(FILE))
print("Total: $ {load().map(e => e.amount).sum():.2f}")
```

```out
description,amount,category
supermarket,182.4,home
bus,9.6,transport
Total: $ 192.00
```

And the file opens directly in your favorite spreadsheet.

## Remembering inside a page

On a page or in an app, `storage` keeps small values in the browser itself:

```velo app
use storage
let times = (storage.get("book_times") ?? 0) + 1
storage.set("book_times", times)
print("You have run this example {times} time(s).")
```

## Exercises

**1.** Write a program that counts the lines, words and letters of a file.

<details><summary>See the answer</summary>

```velo term
use fs
fs.write("poem.txt", "In the middle of the night\na lighted window\n")
let t = fs.read("poem.txt")
print("{len(t.strip().lines())} lines, {len(t.words())} words, {t.replace_all("\n", "").len()} characters")
```

```out
2 lines, 9 words, 42 characters
```

</details>

**2.** Read the CSV below and show the total sold by city, from highest to lowest.

```velo static
city;product;amount
Recife;book;40
Natal;book;35
Recife;game;120
```

<details><summary>See the answer</summary>

```velo
use csv
let sales = csv.parse("city;product;amount\nRecife;book;40\nNatal;book;35\nRecife;game;120", {sep: ";"})
let totals = sales.reduce(fn(t, s) { t[s.city] = (t[s.city] ?? 0) + s.amount; return t }, {})
for [city, total] in sorted(items(totals), key: p => -p[1]) { print("{city:<8} {total}") }
```

```out
Recife   160
Natal    35
```

</details>

**3.** Look for a word in all the `.txt` files of a folder and show the file and the line.

<details><summary>See the answer</summary>

```velo term
use fs
use path
fs.mkdir("notes/old")
fs.write("notes/today.txt", "buy bread\ncall Ana")
fs.write("notes/old/june.txt", "Ana's party")
for file in sorted(fs.walk("notes")) {
  if path.ext(file) != ".txt" { continue }
  for i, line in fs.read_lines(file) { if "Ana" in line { print("{file}:{i + 1}: {line}") } }
}
```

```out
notes/old/june.txt:1: Ana's party
notes/today.txt:2: call Ana
```

</details>

## Summary

- `fs` reads and writes. Handle the errors: the disk is not your friend.
- JSON for data with a shape, CSV for tables.
- Read at the start, write at every change, and write carefully.
