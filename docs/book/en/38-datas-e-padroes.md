# Dates and text patterns

Two subjects that seem simple and fool everybody: the calendar and texts with a format. This chapter shows the tools and, above all, the traps.

## Dates

```velo
use date

let christmas = date.of(2027, 12, 25)
print(date.format(christmas), date.format(christmas, "DD/MM/YYYY"))
print(date.year(christmas), date.month(christmas), date.day(christmas), date.weekday(christmas))
print(date.format(date.add_days(christmas, 10)))
print(date.diff_days("2027-01-01", "2027-12-25"), "days")
print(date.is_leap(2028), date.days_in_month(2028, 2))
```

```out
2027-12-25 25/12/2027
2027 12 25 6
2028-01-04
358 days
true 29
```

The format `YYYY-MM-DD` is not a whim. In alphabetical order, it is in order of time. Store dates that way, and only change the format when you **show** them.

```velo
use date
let days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
let months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
fn in_full(d) = "{days[date.weekday(d)]}, {months[date.month(d) - 1]} {date.day(d)}, {date.year(d)}"
print(in_full("2027-09-07"))
```

```out
Tuesday, September 7, 2027
```

### How old are you?

Subtracting the years is not enough: what if the birthday has not come yet?

```velo
use date
fn age(birth, today) {
  var years = date.year(today) - date.year(birth)
  let had_birthday = [date.month(today), date.day(today)] >= [date.month(birth), date.day(birth)]
  return had_birthday ? years : years - 1
}
print(age("2010-08-20", "2027-08-19"), age("2010-08-20", "2027-08-20"))
```

```out
16 17
```

The function receives `today` instead of asking the clock. That way it can be tested on any day.

### A calendar

```velo
use date
fn calendar(year, month) {
  print("Sun Mon Tue Wed Thu Fri Sat")
  let start = date.weekday(date.of(year, month, 1))
  var line = "    " * start
  for day in 1..=date.days_in_month(year, month) {
    line += "{day:>3} "
    if (start + day) % 7 == 0 { print(line.rstrip()); line = "" }
  }
  if line { print(line.rstrip()) }
}
calendar(2027, 2)
```

```out
Sun Mon Tue Wed Thu Fri Sat
      1   2   3   4   5   6
  7   8   9  10  11  12  13
 14  15  16  17  18  19  20
 21  22  23  24  25  26  27
 28
```

### The traps of time

- **Time zones.** The same instant is Tuesday in Tokyo and Monday in New York. To record *when something happened*, store `time.now()`, which is the same all over the world, and convert only when showing.
- **A month has no fixed length.** What is "a month from now" on January 31? Decide the rule and write it down.
- **A day can have 23 or 25 hours**, where there is daylight saving time. Add days with `add_days`, and not by multiplying hours.

## Regular expressions

In chapter 19 you met regular expressions. Now let us go deeper. A **regular expression** describes the *format* of a text:

| Piece | Matches |
|---|---|
| `\d` `\w` `\s` | a digit, a letter or digit, a space |
| `.` | any character |
| `[aeiou]` `[^0-9]` | one of the group, one outside the group |
| `a+` `a*` `a?` | one or more, zero or more, zero or one |
| `a{3}` `a{2,4}` | exactly 3, from 2 to 4 |
| `^` `$` | the beginning, the end |
| `(...)` | a group, which can be read afterwards |
| `a\|b` | one or the other |

Write them with `r"..."`, so that the backslash and the braces have no other meaning:

```velo
use regex

let text = "Call (555) 999-1234 or (555) 333-4444, from 08:30 to 17:45."
print(regex.find_all(r"\(\d{3}\) \d{3}-\d{4}", text))
print(regex.find_all(r"\d{2}:\d{2}", text))
print(regex.replace(r"\d{3}-", text, "***-"))
```

```out
["(555) 999-1234", "(555) 333-4444"]
["08:30", "17:45"]
Call (555) ***-1234 or (555) ***-4444, from 08:30 to 17:45.
```

### Groups

Parentheses separate the parts that matter:

```velo
use regex
let line = "2027-03-05 14:02:11 ERROR server: disk full"
let r = regex.match(r"^(\S+) (\S+) (\w+) (\w+): (.*)$", line)
print(r[1:])
```

```out
["2027-03-05", "14:02:11", "ERROR", "server", "disk full"]
```

Item 0 is the whole text that matched. The groups come after it, starting at 1.

### Checking or searching?

Without `^` and `$`, the expression accepts the format **anywhere** in the text. That is the cause of half of the bugs:

```velo
use regex
print(regex.test(r"\d{5}-\d{4}", "my zip code is 94103-1234 ok"))
print(regex.test(r"^\d{5}-\d{4}$", "my zip code is 94103-1234 ok"))
print(regex.test(r"^\d{5}-\d{4}$", "94103-1234"))
```

```out
true
false
true
```

### How much is too much

`".*"` takes **as much** as it can. With `?` after it, it takes as little as it can:

```velo
use regex
let html = "<b>one</b> and <b>two</b>"
print(regex.find_all(r"<b>.*</b>", html))
print(regex.find_all(r"<b>.*?</b>", html))
```

```out
["<b>one</b> and <b>two</b>"]
["<b>one</b>", "<b>two</b>"]
```

And know when to stop. Regular expressions do not understand things inside things, such as HTML or calculations with parentheses. For that there are parsers, and in chapter 53 you will write one.

## Quick project: reading a server's log

```velo
use regex

let log = """
2027-03-05 14:02:11 INFO login ana 120ms
2027-03-05 14:02:15 ERROR payment beto 3050ms
2027-03-05 14:03:02 INFO login caio 98ms
2027-03-05 15:10:44 ERROR payment ana 2990ms
2027-03-05 15:12:01 INFO logout ana 15ms
damaged line
""".strip()

var by_level = {}
var slow = []
var bad = 0
for line in log.lines() {
  let r = regex.match(r"^(\S+) (\d\d):\d\d:\d\d (\w+) (\w+) (\w+) (\d+)ms$", line)
  if r == nil { bad += 1; continue }
  let [_all, _day, hour, level, action, who, ms] = r
  by_level[level] = (by_level[level] ?? 0) + 1
  if int(ms) > 1000 { slow.append("{action} by {who} at {hour}h: {int(ms) / 1000:.1f} s") }
}
print(by_level, "| bad lines:", bad)
for s in slow { print("SLOW", s) }
```

```out
{INFO: 3, ERROR: 2} | bad lines: 1
SLOW payment by beto at 14h: 3.0 s
SLOW payment by ana at 15h: 3.0 s
```

Notice that the damaged lines are **counted**, and not silently ignored. If one day they are half of the file, you will want to know.

## Exercises

**1.** How many Friday the 13ths are there in 2027?

<details><summary>See the answer</summary>

```velo
use date
print([m for m in 1..=12 if date.weekday(date.of(2027, m, 13)) == 5])
```

```out
[8]
```

</details>

**2.** Find all the e-mail addresses in a text. Do not look for perfection.

<details><summary>See the answer</summary>

```velo
use regex
print(regex.find_all(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "Write to ana@example.com or sales@shop.co.uk."))
```

```out
["ana@example.com", "sales@shop.co.uk"]
```

The `(?:...)` groups without keeping: with an ordinary group, `find_all` would return only the groups. The complete expression for e-mails takes pages. To know whether an address really exists, the only way is to send a message.

</details>

**3.** Change dates from the format `05/03/2027` to `2027-03-05` inside a text.

<details><summary>See the answer</summary>

```velo
use regex
print(regex.replace(r"(\d{2})/(\d{2})/(\d{4})", "From 05/03/2027 to 20/12/2027.", "$3-$2-$1"))
```

```out
From 2027-03-05 to 2027-12-20.
```

</details>

## Summary

- Store dates as `YYYY-MM-DD` and format them only when showing.
- Pass "today" as a parameter, so that you can test.
- Regular expressions describe formats. Use `^` and `$` to check the whole text.
