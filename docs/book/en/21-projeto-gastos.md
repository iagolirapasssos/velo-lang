# Project: expense tracker

Let us join functions, lists, maps, texts and errors in a useful program: writing down expenses, seeing totals by category and comparing them with a limit.

What will make this project work is not any line in particular. It is the **order** in which things are done. Pay attention to it.

## Step 1: thinking about the data

Before any code, ask: **what information does the program keep, and in what shape?** Choosing well here makes everything else simpler.

An expense has a description, an amount and a category. Several expenses form a list:

```velo
let expenses = [
  {description: "Lunch", amount: 28.5, category: "food"},
  {description: "Bus", amount: 9.0, category: "transport"},
]
print(len(expenses), "expenses")
```

```out
2 expenses
```

## Step 2: the calculations, without conversation

Now the functions that work with this data. None of them asks or shows anything. That way, you can test each one on its own:

```velo
fn total(expenses) = expenses.map(e => e.amount).sum()

fn by_category(expenses) {
  var sums = {}
  for {category, amount} in expenses { sums[category] = (sums[category] ?? 0) + amount }
  return sums
}

let example = [
  {description: "Lunch", amount: 28.5, category: "food"},
  {description: "Bus", amount: 9.0, category: "transport"},
  {description: "Coffee", amount: 6.5, category: "food"},
]
print(total(example))
print(by_category(example))
print(total([]), by_category([]))
```

```out
44
{food: 35, transport: 9}
0 {}
```

We also test the empty list. The extreme cases, such as empty, a single one and repeated values, are where bugs live.

## Step 3: understanding what the person types

We want something quick to type, like `28.50 food Lunch downtown`. Turning a text into organized data has a name: **parsing**.

```velo
fn read_expense(line) {
  let parts = line.words()
  if len(parts) < 2 { throw Error("write: amount category description") }
  let [amount_text, category, ...description] = parts
  let amount = float(amount_text.replace_all(",", "."))
  if amount <= 0 { throw Error("the amount has to be greater than zero") }
  return {amount, category: category.lower(), description: description.join(" ") or category}
}

print(read_expense("28.50 food Lunch downtown"))
print(read_expense("9 Transport"))
for bad in ["", "abc food", "-5 food"] {
  try { print(read_expense(bad)) } catch e { print("refused:", e.message) }
}
```

```out
{amount: 28.5, category: "food", description: "Lunch downtown"}
{amount: 9, category: "transport", description: "Transport"}
refused: write: amount category description
refused: float("abc"): not a number
refused: the amount has to be greater than zero
```

## Step 4: showing

```velo
fn dollars(v) = "$ {v:.2f}"

fn report(sums, limit) {
  let all = sum(values(sums))
  var lines = []
  for category, amount in sorted(items(sums), key: pair => -pair[1]) {
    let share = amount / all
    lines.append("{category:<12}{dollars(amount):>12}  {"█" * round(share * 20)} {share:.0%}")
  }
  lines.append("-" * 24)
  lines.append("{"total":<12}{dollars(all):>12}")
  let left = limit - all
  lines.append(left >= 0 ? "You still have {dollars(left)}" : "Over the limit by {dollars(-left)}")
  return lines.join("\n")
}

print(report({food: 135, transport: 45.5, leisure: 80}, 300))
```

```out
food            $ 135.00  ██████████ 52%
leisure          $ 80.00  ██████ 31%
transport        $ 45.50  ███ 17%
------------------------
total           $ 260.50
You still have $ 39.50
```

The function returns the report as text, instead of showing it. If one day it goes to an e-mail or a page, it is already prepared.

## Step 5: putting it all together

The main program only coordinates. Compare its size with what it does:

```velo in="28.50 food Lunch|9 transport Bus|60 leisure Cinema|potato|12 food Snack|undo|total|quit"
fn total(expenses) = expenses.map(e => e.amount).sum()

fn by_category(expenses) {
  var sums = {}
  for {category, amount} in expenses { sums[category] = (sums[category] ?? 0) + amount }
  return sums
}

fn read_expense(line) {
  let parts = line.words()
  if len(parts) < 2 { throw Error("write: amount category description") }
  let [amount_text, category, ...description] = parts
  let amount = float(amount_text.replace_all(",", "."))
  if amount <= 0 { throw Error("the amount has to be greater than zero") }
  return {amount, category: category.lower(), description: description.join(" ") or category}
}

fn dollars(v) = "$ {v:.2f}"

fn report(sums, limit) {
  let all = sum(values(sums))
  if all == 0 { return "No expenses yet." }
  var lines = []
  for category, amount in sorted(items(sums), key: pair => -pair[1]) {
    lines.append("{category:<12}{dollars(amount):>12}  {"█" * round(amount / all * 20)}")
  }
  let left = limit - all
  lines.append("{"total":<12}{dollars(all):>12}")
  lines.append(left >= 0 ? "You still have {dollars(left)}" : "Over the limit by {dollars(-left)}")
  return lines.join("\n")
}

let LIMIT = 100
var expenses = []
print("Type: amount category description. Or: total, undo, quit.")

loop {
  let line = input("> ").strip()
  match line.lower() {
    "" => { continue }
    "quit" => { break }
    "total" => print(report(by_category(expenses), LIMIT))
    "undo" => {
      let last = expenses.pop()
      print(last ? "Removed {last.description}." : "There is nothing to undo.")
    }
    _ => {
      try {
        let expense = read_expense(line)
        expenses.append(expense)
        print("Noted: {expense.description}, {dollars(expense.amount)}. Total: {dollars(total(expenses))}")
      } catch e { print("I did not understand. {e.message}") }
    }
  }
}
print("Goodbye! There were {len(expenses)} expenses.")
```

```out
Type: amount category description. Or: total, undo, quit.
> 28.50 food Lunch
Noted: Lunch, $ 28.50. Total: $ 28.50
> 9 transport Bus
Noted: Bus, $ 9.00. Total: $ 37.50
> 60 leisure Cinema
Noted: Cinema, $ 60.00. Total: $ 97.50
> potato
I did not understand. write: amount category description
> 12 food Snack
Noted: Snack, $ 12.00. Total: $ 109.50
> undo
Removed Snack.
> total
leisure          $ 60.00  ████████████
food             $ 28.50  ██████
transport         $ 9.00  ██
total            $ 97.50
You still have $ 2.50
> quit
Goodbye! There were 3 expenses.
```

## What is good about this organization

- **Data** at the center, in a simple shape.
- **Calculations** in pure functions, easy to test.
- **Conversation** with the person in a single place.

When these three roles are mixed, each change touches everything. Kept apart, each one changes on its own. Almost all the large programs in the world, underneath, follow some version of this idea.

## Go further

1. Allow a limit per category, with a warning when it is passed.
2. Add the date of each expense and a report by week.
3. Create the command `delete 2`, which takes the second expense off the list.

<details><summary>Hint for 3</summary>

Separate the command into words and use the list form in `match`:

```velo
var expenses = ["Lunch", "Bus", "Cinema"]
fn execute(line) = match line.words() {
  ["delete", n] if n.is_digit() and int(n) in 1..=len(expenses) => "Removed {expenses.remove_at(int(n) - 1)}"
  ["delete", ..._] => "Say a number from 1 to {len(expenses)}"
  _ => "I did not understand"
}
print(execute("delete 2"), expenses)
print(execute("delete 9"))
```

```out
Removed Bus ["Lunch", "Cinema"]
Say a number from 1 to 2
```

</details>

When the program ends, the expenses disappear, because they were only in memory. In chapter 37 you will keep them in a file.

Part 3 ends here. You already write real programs. The next part teaches you to keep the house in order when they grow.
