# Stacks, queues and linked lists

A **data structure** is a way of arranging information so that certain questions become cheap. Choosing the right arrangement is often worth more than writing a clever algorithm.

## Stack: the last one in is the first one out

A pile of plates. You put them on top and take them from the top. A list already does it, with `append` and `pop`:

```velo
var stack = []
for plate in ["blue", "green", "white"] { stack.append(plate) }
while stack { print(stack.pop()) }
```

```out
white
green
blue
```

Stacks appear whenever you need to **go back**: the undo button, the browser's back button, the function calls of the last chapter.

### Brackets that close correctly

How does the compiler know that a parenthesis is missing? With a stack. One opens, push it. One closes, the one on top has to be its pair:

```velo
fn check(text) {
  let pairs = {")": "(", "]": "[", "}": "\{"}
  var stack = []
  for i, c in text {
    if c in values(pairs) { stack.append(c) }
    else if c in pairs {
      if not stack or stack.pop() != pairs[c] { return "error at position {i}: {c}" }
    }
  }
  return stack ? "{stack.last()} was never closed" : "right"
}
for t in ["(a + b) * [c]", "(a + b]", "((a)", "a)"] { print("{t:<16}{check(t)}") }
```

```out
(a + b) * [c]   right
(a + b]         error at position 6: ]
((a)            ( was never closed
a)              error at position 1: )
```

### A calculator without parentheses

Old calculators used a notation in which the operation comes **after** the numbers: `3 4 + 2 *` means (3 + 4) × 2. There are no parentheses, and evaluating is simple: a number goes on the stack, an operation takes two and gives one back.

```velo
fn calculate(expression) {
  var stack = []
  for part in expression.words() {
    if part in ["+", "-", "*", "/"] {
      let b = stack.pop()
      let a = stack.pop()
      stack.append(match part { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b })
    } else { stack.append(float(part)) }
  }
  return stack.pop()
}
print(calculate("3 4 + 2 *"), calculate("5 1 2 + 4 * + 3 -"))
```

```out
14 14
```

Many languages, inside, do their sums this way.

## Queue: the first one in is the first one out

The queue at the bakery. Whoever arrives goes to the end, and whoever is served leaves from the front:

```velo
use queue
let line = queue.Queue()
for name in ["Ana", "Beto", "Caio"] { line.push(name) }
print("serving", line.pop())
line.push("Duda")
print("serving", line.pop())
print("waiting:", line.to_list())
```

```out
serving Ana
serving Beto
waiting: ["Caio", "Duda"]
```

Why not use a list with `remove_at(0)`? Because taking out the first one forces all the others to move one place: O(n). In long queues, that is heavy. The `queue` module does it in O(1).

Queues appear wherever there is **fair waiting**: printers, messages, the tasks of a server.

### Simulation: how many tills to open?

Customers arrive at a bank at random. How long do they wait, with 1, 2 or 3 tills? Difficult to calculate, easy to simulate:

```velo
use random
use queue

fn simulate(tills, minutes = 480) {
  random.seed(11)
  let line = queue.Queue()
  var free_at = [0] * tills
  var waits = []
  for now in 0..minutes {
    if random.bool(0.35) { line.push(now) }                # did someone arrive?
    for t in 0..tills {
      if free_at[t] <= now and not line.is_empty() {
        waits.append(now - line.pop())
        free_at[t] = now + random.int(2, 7)                # time to serve
      }
    }
  }
  return {average: waits.avg(), longest: max(waits), left: line.len()}
}

for n in 1..=3 {
  let r = simulate(n)
  print("{n} till(s): average wait {r.average:.1f} min, longest {r.longest}, in line at closing time {r.left}")
}
```

```out
1 till(s): average wait 60.5 min, longest 131, in line at closing time 53
2 till(s): average wait 2.2 min, longest 10, in line at closing time 0
3 till(s): average wait 0.1 min, longest 3, in line at closing time 0
```

One more till changes everything, and the third makes almost no difference. Simulations like this decide how many ambulances, traffic lights and servers a city needs.

## Linked lists

An ordinary list keeps the items side by side in memory. A **linked list** scatters the items, and each one says where the next is, as in a treasure hunt:

```velo
class Node {
  value = nil
  next = nil
}

class LinkedList {
  first = nil
  size = 0

  fn put_first(value) {
    self.first = Node(value, self.first)
    self.size += 1
    return self
  }

  fn* iter() {
    var node = self.first
    while node != nil { yield node.value; node = node.next }
  }

  fn reverse() {
    var previous = nil
    var node = self.first
    while node != nil {
      let after = node.next
      node.next = previous
      previous = node
      node = after
    }
    self.first = previous
  }
}

let l = LinkedList().put_first("c").put_first("b").put_first("a")
print(list(l), l.size)
l.reverse()
print(list(l))
```

```out
["a", "b", "c"] 3
["c", "b", "a"]
```

Draw the reversal on paper, with arrows, one step at a time. It is one of the best exercises there is for understanding references.

| Operation | Ordinary list | Linked list |
|---|---|---|
| read the item at position i | O(1) | O(n) |
| add or remove at the beginning | O(n) | O(1) |
| add at the end | O(1) | O(1), keeping the last one |
| remove from the middle, once you are there | O(n) | O(1) |

In everyday work, ordinary lists almost always win, because the computer's memory loves items side by side. The linked list matters for another reason: it is the seed of larger structures. Give each node **two** next ones and you have a tree.

## An example that joins everything: undo and redo

```velo
class Editor {
  text = ""
  past = []
  future = []

  fn write(s) {
    self.past.append(self.text)
    self.future.clear()                # writing something new erases the future
    self.text += s
  }
  fn undo() {
    if not self.past { return }
    self.future.append(self.text)
    self.text = self.past.pop()
  }
  fn redo() {
    if not self.future { return }
    self.past.append(self.text)
    self.text = self.future.pop()
  }
}

let e = Editor()
e.write("Hello")
e.write(", world")
e.write("!!!")
print(e.text)
e.undo()
e.undo()
print(e.text)
e.redo()
print(e.text)
```

```out
Hello, world!!!
Hello
Hello, world
```

Two stacks, one for each direction. That is how Ctrl+Z works in your editor.

## Exercises

**1.** Use a stack to show a number in base 2.

<details><summary>See the answer</summary>

```velo
fn in_binary(number) {
  var n = number
  var stack = []
  while n > 0 { stack.append(n % 2); n //= 2 }
  return stack.reversed().join("") or "0"
}
print(in_binary(10), in_binary(255), in_binary(0))
```

```out
1010 11111111 0
```

The remainders come out in the opposite order. The stack gives them back in the right one.

</details>

**2.** In hot potato, people in a circle pass the potato k times, and whoever ends up with it is out. Who is left?

<details><summary>See the answer</summary>

```velo
use queue
fn hot_potato(names, k) {
  let circle = queue.Queue(names)
  while circle.len() > 1 {
    for _ in 0..k { circle.push(circle.pop()) }
    print("out:", circle.pop())
  }
  return circle.pop()
}
print("left:", hot_potato(["Ana", "Beto", "Caio", "Duda", "Eva"], 3))
```

```out
out: Duda
out: Caio
out: Eva
out: Beto
left: Ana
```

</details>

**3.** How can you find out whether a linked list has a cycle, that is, whether following the next ones never reaches the end?

<details><summary>See the answer</summary>

Two runners: one moves one by one, the other two by two. On a circular track, the fast one catches up with the slow one. On a straight track, it reaches the end.

```velo
class Node { value = nil; next = nil }
fn has_cycle(first) {
  var slow = first
  var fast = first
  while fast != nil and fast.next != nil {
    slow = slow.next
    fast = fast.next.next
    if same(slow, fast) { return true }
  }
  return false
}
let c = Node("c")
let a = Node("a", Node("b", c))
print(has_cycle(a))
c.next = a
print(has_cycle(a))
```

```out
false
true
```

</details>

## Summary

- A stack for going back, a queue for waiting your turn.
- A linked list trades direct access for cheap insertions.
- Simulating is often the simplest way to answer a difficult question.
