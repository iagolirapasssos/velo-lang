# Trees

Folders, families, menus, web pages, the very code you write: all of these have the shape of a tree. In computing, the tree grows upside down, with the **root** at the top and the **leaves** at the bottom.

## The vocabulary

- Each item is a **node**.
- The node above is the **parent**, and the ones below are the **children**.
- A node without children is a **leaf**.
- The **height** is the longest path from the root to a leaf.

The detail that changes everything: **each child is itself the root of a smaller tree**. That is why trees and recursion were born for each other.

```velo
class Node {
  name = ""
  children = []
}

fn draw(node, indent = "") {
  print(indent + node.name)
  for c in node.children { draw(c, indent + "   ") }
}
fn count(node) = 1 + node.children.map(count).sum()
fn height(node) = node.children ? 1 + max(node.children.map(height)) : 0

let company = Node("Director", [
  Node("Sales", [Node("Ana"), Node("Beto")]),
  Node("Workshop", [Node("Caio", [Node("Apprentice")])]),
])
draw(company)
print(count(company), "people, height", height(company))
```

```out
Director
   Sales
      Ana
      Beto
   Workshop
      Caio
         Apprentice
7 people, height 3
```

Three functions, three times the same shape: solve it for the children and join it with the node.

## Binary search tree

What if each node has at most two children, with one rule: **smaller to the left, larger to the right**? At each step, half of the tree is thrown away. It is binary search in the form of a structure, with an advantage: you can insert without pushing anyone.

```velo
class Search {
  value = 0
  left = nil
  right = nil

  fn insert(v) {
    if v == self.value { return }
    if v < self.value {
      if self.left == nil { self.left = Search(v) } else { self.left.insert(v) }
    } else {
      if self.right == nil { self.right = Search(v) } else { self.right.insert(v) }
    }
  }

  fn has(v) {
    if v == self.value { return true }
    let side = v < self.value ? self.left : self.right
    return side == nil ? false : side.has(v)
  }

  fn* iter() {
    if self.left != nil { for v in self.left { yield v } }
    yield self.value
    if self.right != nil { for v in self.right { yield v } }
  }

  fn height() = 1 + max(self.left?.height() ?? 0, self.right?.height() ?? 0)
}

let t = Search(50)
for v in [30, 70, 20, 40, 60, 80, 35] { t.insert(v) }
print(t.has(60), t.has(65))
print(list(t))
print("height", t.height())
```

```out
true false
[20, 30, 35, 40, 50, 60, 70, 80]
height 4
```

Going through left, node and right, in that order, delivers the values **in increasing order**, for free.

### The danger of losing balance

What happens if the values arrive already in order?

```velo
use random
random.seed(2)
class Search {
  value = 0; left = nil; right = nil
  fn insert(v) {
    if v < self.value { if self.left == nil { self.left = Search(v) } else { self.left.insert(v) } }
    else { if self.right == nil { self.right = Search(v) } else { self.right.insert(v) } }
  }
  fn height() = 1 + max(self.left?.height() ?? 0, self.right?.height() ?? 0)
}
fn build(xs) { let t = Search(xs[0]); for x in xs[1:] { t.insert(x) }; return t }

let n = 500
print("shuffled: height", build(random.shuffle(list(0..n))).height())
print("in order: height", build(list(0..n)).height())
```

```out
shuffled: height 20
in order: height 500
```

In order, the tree becomes a long row, and the search goes back to O(n). The trees used in practice rebalance themselves at each insertion. Databases use a variant with many children per node, the B-tree, so as to read the disk only a few times.

## Heap: the most urgent first

In an emergency room, it does not matter who arrived first. It matters who is worse. A **priority queue** always delivers the most urgent one, and the structure behind it is a tree called a **heap**, in which each parent is smaller than its children:

```velo
use heap
let patients = heap.Heap(p => p.level)
patients.push({name: "sprain", level: 4})
patients.push({name: "heart attack", level: 1})
patients.push({name: "cold", level: 5})
patients.push({name: "fracture", level: 2})
while not patients.is_empty() { print(patients.pop().name) }
```

```out
heart attack
fracture
sprain
cold
```

Adding and removing cost O(log n). To find the 3 largest of a million items, a small heap saves you from sorting everything.

The curious thing is that a heap fits in an ordinary list. The children of position `i` are at `2i + 1` and `2i + 2`:

```velo
class MyHeap {
  xs = []
  fn put(v) {
    self.xs.append(v)
    var i = len(self.xs) - 1
    while i > 0 and self.xs[(i - 1) // 2] > self.xs[i] {      # climbs while the parent is larger
      let parent = (i - 1) // 2
      [self.xs[i], self.xs[parent]] = [self.xs[parent], self.xs[i]]
      i = parent
    }
  }
  fn take() {
    let smallest = self.xs[0]
    let last = self.xs.pop()
    if not self.xs { return smallest }
    self.xs[0] = last
    var i = 0
    loop {                                                     # goes down, swapping with the smaller child
      var m = i
      for c in [2 * i + 1, 2 * i + 2] { if c < len(self.xs) and self.xs[c] < self.xs[m] { m = c } }
      if m == i { break }
      [self.xs[i], self.xs[m]] = [self.xs[m], self.xs[i]]
      i = m
    }
    return smallest
  }
}
let h = MyHeap()
for v in [8, 3, 9, 1, 7] { h.put(v) }
print(h.xs)
print([h.take() for _ in 0..5])
```

```out
[1, 3, 9, 8, 7]
[1, 3, 7, 8, 9]
```

## Trie: a tree of words

How does your phone complete what you type? With a tree in which each branch is a letter. Words with the same beginning share the path:

```velo
class Trie {
  children = {}
  end = false

  fn insert(word) {
    var node = self
    for letter in word {
      node.children[letter] ??= Trie()
      node = node.children[letter]
    }
    node.end = true
  }

  fn* words(prefix = "") {
    if self.end { yield prefix }
    for letter, child in self.children { for w in child.words(prefix + letter) { yield w } }
  }

  fn complete(start) {
    var node = self
    for letter in start {
      node = node.children[letter]
      if node == nil { return [] }
    }
    return list(node.words(start))
  }
}

let t = Trie()
for w in ["car", "cart", "carpet", "cat", "sun", "sunday"] { t.insert(w) }
print(t.complete("car"))
print(t.complete("sun"))
print(t.complete("x"))
```

```out
["car", "cart", "carpet"]
["sun", "sunday"]
[]
```

The cost depends on the length of the word, and not on how many words the dictionary has.

## Decision trees

A game of yes or no questions is a tree too. This one learns: when it gets it wrong, it asks and grows.

```velo in="yes|no|an owl|Is it active at night?|yes|no"
class Question { text: str; yes = nil; no = nil }

var root = Question("Is it an animal that flies?", "a pigeon", "a cat")

fn play(node) {
  if node is str {
    if input("Is it {node}? ") == "yes" { print("Got it!"); return node }
    let right = input("I give up. What was it? ")
    let question = input("What question separates {right} from {node}? ")
    return input("For {right}, the answer is? ") == "yes" ? Question(question, right, node) : Question(question, node, right)
  }
  if input(node.text + " ") == "yes" { node.yes = play(node.yes) } else { node.no = play(node.no) }
  return node
}
root = play(root)
print(root.yes)
```

```out
Is it an animal that flies? yes
Is it a pigeon? no
I give up. What was it? an owl
What question separates an owl from a pigeon? Is it active at night?
For an owl, the answer is? yes
Question(text: "Is it active at night?", yes: "an owl", no: "a pigeon")
```

The data changed the behavior of the program, without anyone touching the code. It is a simple form of **learning**, and we will come back to it in chapter 52.

## Exercises

**1.** Write `find(node, name)` for the company tree, which returns the path from the root to the person.

<details><summary>See the answer</summary>

```velo
class Node { name = ""; children = [] }
fn find(node, name) {
  if node.name == name { return [node.name] }
  for c in node.children {
    let path = find(c, name)
    if path != nil { return [node.name, ...path] }
  }
  return nil
}
let company = Node("Director", [Node("Sales", [Node("Ana")]), Node("Workshop", [Node("Caio")])])
print(find(company, "Caio"), find(company, "Zeca"))
```

```out
["Director", "Workshop", "Caio"] nil
```

</details>

**2.** Check whether a binary tree respects the search rule. Careful: looking at each parent with its children is not enough.

<details><summary>See the answer</summary>

```velo
class N { v = 0; l = nil; r = nil }
fn valid(n, minimum = -inf, maximum = inf) {
  if n == nil { return true }
  if n.v <= minimum or n.v >= maximum { return false }
  return valid(n.l, minimum, n.v) and valid(n.r, n.v, maximum)
}
print(valid(N(5, N(3), N(8))), valid(N(5, N(3, nil, N(6)), N(8))))
```

```out
true false
```

In the second one, 6 is larger than its parent 3, which is fine. But it is to the left of 5, where it could not be.

</details>

**3.** Go through a tree by levels: first the root, then all the children, then all the grandchildren.

<details><summary>See the answer</summary>

```velo
use queue
class Node { name = ""; children = [] }
fn by_levels(root) {
  let line = queue.Queue([root])
  var names = []
  while not line.is_empty() {
    let node = line.pop()
    names.append(node.name)
    for c in node.children { line.push(c) }
  }
  return names
}
print(by_levels(Node("1", [Node("2", [Node("4")]), Node("3", [Node("5")])])))
```

```out
["1", "2", "3", "4", "5"]
```

Recursion goes deep first. The queue goes by layers. This difference is the heart of the next chapter.

</details>

## Summary

- In a tree, each child is the root of a smaller tree. Recursion fits like a glove.
- Search trees find and insert in O(log n), if they are balanced.
- The heap always delivers the most urgent one. The trie completes words.
