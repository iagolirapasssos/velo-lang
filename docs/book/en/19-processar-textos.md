# Processing texts

With lists, maps and functions at hand, we return to texts with new strength. Cleaning, counting, searching and transforming text is the work of search engines, spell checkers, translators and a good part of office programs.

## Breaking and joining

`split` cuts a text into a list. `join` does the opposite:

```velo
let line = "Ana;15;Natal"
let parts = line.split(";")
print(parts)
let [name, age, city] = parts
print("{name}, from {city}, is {age} years old")
print(["2027", "01", "15"].join("-"))
```

```out
["Ana", "15", "Natal"]
Ana, from Natal, is 15 years old
2027-01-15
```

`words()` separates at any number of spaces, and `lines()` separates the lines. The three together deal with almost any organized text:

```velo
let data = """
Ana;8;9
Beto;5;6
Caio;10;7
"""
for line in data.strip().lines() {
  let [name, g1, g2] = line.split(";")
  let average = (float(g1) + float(g2)) / 2
  print("{name:<6}{average:.1f}")
}
```

```out
Ana   8.5
Beto  5.5
Caio  8.5
```

This format, with values separated by a sign, is what spreadsheets export. In chapter 37 you will see the `csv` module, which takes care of the difficult cases.

## Cleaning before comparing

For a person, "São Paulo", "sao paulo" and " SÃO  PAULO " are the same city. For the computer, they are three texts. The way out is to **normalize**: bring everything to a single form before comparing.

```velo
use text
fn normalize(s) = text.remove_accents(s).lower().words().join(" ")

print(normalize(" SÃO  PAULO ") == normalize("sao paulo"))

let cities = ["Natal", "natal ", "Recife", "RECIFE", "São Luís", "sao luis"]
print(cities.unique().len(), cities.map(normalize).unique().len())
```

```out
true
6 3
```

## Counting words

```velo
let passage = """
Time asked time how much time time has.
Time told time that time has as much time
as time wants time to have.
"""

fn words_of(s) {
  var clean = ""
  for letter in s.lower() { clean += letter in ".,;:!?\n\"" ? " " : letter }
  return clean.words()
}

var count = {}
for w in words_of(passage) { count[w] = (count[w] ?? 0) + 1 }

for [word, times] in sorted(items(count), key: pair => -pair[1]).take(5) {
  print("{word:<10} {"█" * times} {times}")
}
```

```out
time       ██████████ 10
much       ██ 2
has        ██ 2
as         ██ 2
asked      █ 1
```

With this program and a whole book in place of the tongue-twister, you could already make a word cloud.

## Searching with patterns

How do you find every phone number on a page? We do not know the numbers, but we know the **shape**: three digits in parentheses, a space, three digits, a dash and four more.

To describe shapes there is a small language called **regular expressions**, or regex. It is used in almost every programming language.

| Write | Matches |
|---|---|
| `\d` | a digit |
| `\w` | a letter, a digit or `_` |
| `\s` | a space |
| `.` | any character |
| `[abc]` | one of these |
| `[^abc]` | none of these |
| `x*` | x zero or more times |
| `x+` | one or more times |
| `x?` | zero or one time |
| `x{2,5}` | from two to five times |
| `^` and `$` | the beginning and the end of the text |
| `( )` | a group, to separate a part |

Since the backslash has a special meaning in texts, write the patterns with `r"..."`. The `r` says "leave it as it is":

```velo
use regex
let page = "Call (555) 322-1000 or (555) 988-7777. Order 12345."
print(regex.find_all(r"\(\d{3}\) \d{3}-\d{4}", page))
print(regex.find_all(r"\d+", page))
```

```out
["(555) 322-1000", "(555) 988-7777"]
["555", "322", "1000", "555", "988", "7777", "12345"]
```

With parentheses, you take only the parts that matter:

```velo
use regex
let text = "Exam on 12/03/2027 and delivery on 05/04/2027"
for [day, month, year] in regex.find_all(r"(\d{2})/(\d{2})/(\d{4})", text) {
  print("{year}-{month}-{day}")
}
print(regex.replace(r"\d{4}", text, "****"))
```

```out
2027-03-12
2027-04-05
Exam on 12/03/**** and delivery on 05/04/****
```

And to check whether a text has **exactly** the shape you want, use `^` and `$`:

```velo
use regex
fn valid_plate(p) = regex.test(r"^[A-Z]{3}\d[A-Z0-9]\d{2}$", p)
print(valid_plate("ABC1D23"), valid_plate("ABC1234"), valid_plate("AB1234"))
```

```out
true true false
```

A warning from someone who has suffered: regex is great for simple shapes and terrible for nested ones, such as HTML pages. When the pattern takes up two lines, there is probably a better way.

## Similar, but not equal

How does a search engine know that "progamming" was "programming"? It measures the **distance** between the words: how many letters have to be changed, added or removed to go from one to the other. In chapter 36 you will build this algorithm. For now, use the ready-made one:

```velo
use text
print(text.levenshtein("progamming", "programming"))

let dictionary = ["program", "programming", "problem", "progress", "computer"]
fn correct(word) = min(dictionary, key: d => text.levenshtein(word, d))
print(correct("progamming"), correct("conputre"))
```

```out
1
programming computer
```

In three lines, a spell checker.

## Compressing a text

Texts with many repetitions can be made shorter: instead of `AAAAAABBB`, write `6A3B`.

```velo
fn compress(s) {
  var result = ""
  var i = 0
  while i < len(s) {
    var j = i
    while j < len(s) and s[j] == s[i] { j += 1 }
    result += "{j - i}{s[i]}"
    i = j
  }
  return result
}

fn decompress(s) {
  var result = ""
  var number = ""
  for c in s {
    if c.is_digit() { number += c }
    else { result += c * int(number); number = "" }
  }
  return result
}

let drawing = "AAAAAABBBCCCCCCCCCCD"
let shorter = compress(drawing)
print(shorter, decompress(shorter) == drawing)
print(compress("abcdef"))
```

```out
6A3B10C1D true
1a1b1c1d1e1f
```

In the last case the "compressed" text got longer. No method shortens every text: each one bets on a kind of repetition. Images with large areas of one color love this one.

## Exercises

**1.** Count how many words, sentences and letters a text has, and which word is the longest.

<details><summary>See the answer</summary>

```velo
use regex
let t = "Learning takes time. But every line counts! Shall we continue?"
let words = regex.find_all(r"[\p{L}]+", t, "gu")
print("Words:", len(words))
print("Sentences:", len(regex.find_all(r"[.!?]", t)))
print("Letters:", words.map(w => w.len()).sum())
print("Longest:", max(words, key: w => w.len()))
```

```out
Words: 10
Sentences: 3
Letters: 50
Longest: Learning
```

`\p{L}` matches any letter, including accented ones, when you use the option `u`.

</details>

**2.** Write `valid_email(e)`: something before the `@`, something after it, and at least one point after the `@`.

<details><summary>See the answer</summary>

```velo
use regex
fn valid_email(e) = regex.test(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", e)
for e in ["ana@example.com", "ana.example.com", "ana@example", "a b@c.com"] { print(e, valid_email(e)) }
```

```out
ana@example.com true
ana.example.com false
ana@example false
a b@c.com false
```

Only by sending a message do you find out whether the address exists. The test is there to catch typing mistakes.

</details>

**3.** In Brazil, children play with the "P language": after each vowel, put "p" and repeat the vowel, so "casa" becomes "capasapa". Write the translator.

<details><summary>See the answer</summary>

```velo
fn p_language(s) = s.chars().map(c => c.lower() in "aeiou" ? "{c}p{c.lower()}" : c).join("")
print(p_language("casa bonita"))
```

```out
capasapa boponipitapa
```

</details>

## Summary

- `split`, `lines` and `words` break. `join` joins.
- Normalize before comparing texts typed by people.
- Regular expressions describe the shape of what you are looking for.
