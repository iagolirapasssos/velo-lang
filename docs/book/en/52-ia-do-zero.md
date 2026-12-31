# Artificial intelligence from scratch

Recognizing a face, translating, separating unwanted messages: nobody knows how to write the rules for that. The way out was to change strategy. Instead of writing the rules, we show **examples** and let the program find them. This is called **machine learning**, and you will build it, piece by piece.

## Learning by similarity

The simplest method that works: to classify something new, look at the most similar examples and hold a vote.

```velo
# [weight in grams, smooth skin from 0 to 1] -> fruit
let examples = [
  [[150, 0.9], "apple"], [[170, 0.95], "apple"], [[140, 0.85], "apple"],
  [[130, 0.2], "kiwi"], [[90, 0.1], "kiwi"], [[100, 0.15], "kiwi"],
]

fn distance(a, b) = sqrt((a[0] / 100 - b[0] / 100) ** 2 + (a[1] - b[1]) ** 2)

fn classify(item, k = 3) {
  let nearest = sorted(examples, key: e => distance(e[0], item)).take(k).map(e => e[1])
  return max(nearest.unique(), key: f => nearest.count(f))
}
print(classify([145, 0.8]), classify([110, 0.3]))
```

```out
apple kiwi
```

These are the **k nearest neighbors**. Notice the `/ 100`: without it, the weight, with its large numbers, would dominate the calculation, and the skin would count for nothing. Putting the measures on the same scale is half of the work.

## Learning by adjusting

Now the central idea of almost all of today's artificial intelligence. We want the line `y = a * x + b` that best passes through the points. We start with any line, measure the **error** and move the numbers a tiny bit, in the direction in which the error gets smaller. We repeat many times.

```velo
let xs = [1, 2, 3, 4, 5]
let ys = [3.1, 4.9, 7.2, 8.8, 11.1]      # close to 2x + 1

var a = 0.0
var b = 0.0
let rate = 0.02
for turn in 0..=2000 {
  var error = 0.0
  var da = 0.0
  var db = 0.0
  for i, x in xs {
    let d = a * x + b - ys[i]            # how wrong we are at this point
    error += d ** 2 / 5
    da += 2 * d * x / 5                  # which way the error grows, moving a
    db += 2 * d / 5                      # and moving b
  }
  a -= rate * da                         # we walk in the opposite direction
  b -= rate * db
  if turn in [0, 10, 100, 2000] { print("turn {turn:>4}: error {error:.4f}, line {a:.2f}x + {b:.2f}") }
}
```

```out
turn    0: error 57.2220, line 1.00x + 0.28
turn   10: error 0.0557, line 2.11x + 0.62
turn  100: error 0.0315, line 2.05x + 0.82
turn 2000: error 0.0214, line 1.99x + 1.05
```

It is like going down a mountain in the fog: feel with your foot which way is down and take a step. The name is **gradient descent**. The largest models in the world are trained this way, only with billions of numbers instead of two.

Change `rate` to 0.2 and watch the error explode: steps that are too large jump from one slope to the other.

## A neuron

An artificial neuron does a weighted sum and passes the result through a curve that squeezes everything between 0 and 1. Let us teach one to do the "or":

```velo
fn squeeze(x) = 1 / (1 + 2.718281828 ** -x)

class Neuron {
  weights = []
  bias = 0.0
  fn answer(xs) = squeeze(xs.zip(self.weights).map(([x, w]) => x * w).sum() + self.bias)
  fn learn(xs, right, rate = 1.0) {
    let r = self.answer(xs)
    let adjustment = (right - r) * rate
    self.weights = self.weights.map((w, i) => w + adjustment * xs[i])
    self.bias += adjustment
  }
}

fn train(table, turns = 2000) {
  let n = Neuron([0.0, 0.0])
  for _ in 0..turns { for [xs, right] in table { n.learn(xs, right) } }
  return n
}

let or_table = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 1]]
let n = train(or_table)
for [xs, right] in or_table { print(xs, "->", n.answer(xs).round(2), "right:", right) }

let xor_table = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 0]]
let m = train(xor_table)
print("exclusive or:", xor_table.map(([xs, _r]) => m.answer(xs).round(2)))
```

```out
[0, 0] -> 0 right: 0
[0, 1] -> 1 right: 1
[1, 0] -> 1 right: 1
[1, 1] -> 1 right: 1
exclusive or: [0.66, 0.5, 0.34, 0.21]
```

The "or" was learned. The "exclusive or", which is one **or** the other but not both, stays stuck at lukewarm answers. It is not a lack of training: a single neuron only draws **one straight line** between the answers, and here no line will do. In 1969, a book showed this, and the field almost stopped for years.

## A network

The solution: layers. The first learns pieces, and the second combines them. Writing the calculation by hand is instructive and long. The `ai` module already has it:

```velo
use ai
ai.seed(7)

let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let network = ai.model([
  ai.dense(8, "tanh"),
  ai.dense(1, "sigmoid"),
], loss: "binary_crossentropy", optimizer: "adam", lr: 0.05)

network.fit(x, y, epochs: 500, batch: 4)
print(network.classify(x))
```

```out
[0, 1, 1, 0]
```

Eight neurons in the middle, one at the output, and the problem that stopped the field fits in ten lines.

## The most important mistake: memorizing

Whoever learns by heart the answers to last year's exam gets a 10 on it and a zero on the new one. Models do the same. That is why you **never** evaluate with the training examples. Set some aside and hide them:

```velo
use random
use ai
random.seed(3)
ai.seed(3)

# points inside a circle are "inside", with 10% of the answers wrong on purpose
fn point() {
  let p = [random.float(-1, 1), random.float(-1, 1)]
  let right = p[0] ** 2 + p[1] ** 2 < 0.5
  return [p, random.bool(0.1) ? not right : right]
}
let data = [point() for _ in 0..400]
let training = data[:300]
let exam = data[300:]

for k in [1, 5, 15] {
  let model = ai.knn(k).fit(training.map(d => d[0]), training.map(d => str(d[1])))
  fn score(part) = part.filter(d => model.predict(d[0]) == str(d[1])).len() / len(part) * 100
  print("k = {k:>2}: training {score(training):>5.1f}%, exam {score(exam):.0f}%")
}
```

```out
k =  1: training 100.0%, exam 80%
k =  5: training  89.7%, exam 83%
k = 15: training  87.3%, exam 83%
```

With k = 1, it gets **everything** right in training, because it memorized even the mistakes. In the exam, it loses to the ones that memorized less. The name for this is **overfitting**.

## Teaching it to read messages

A filter for unwanted messages counts which words appear in each type. Let us do it without any module for learning:

```velo
use math
use text

let training = [
  ["earn easy money now", "bad"], ["click and win a prize", "bad"], ["amazing offer win now", "bad"],
  ["meeting tomorrow at nine", "good"], ["here are the notes of the meeting", "good"], ["shall we have lunch tomorrow", "good"],
]
var count = {bad: {}, good: {}}
var totals = {bad: 0, good: 0}
for [sentence, kind] in training {
  for w in sentence.words() { count[kind][w] = (count[kind][w] ?? 0) + 1; totals[kind] += 1 }
}

fn points(sentence, kind) {
  var total = 0.0
  for w in text.remove_accents(sentence).lower().words() {
    total += math.log(((count[kind][w] ?? 0) + 1) / (totals[kind] + 25))
  }
  return total
}
fn classify(sentence) = max(["bad", "good"], key: k => points(sentence, k))

for s in ["Win a prize now", "The meeting is tomorrow"] { print(s, "->", classify(s)) }
```

```out
Win a prize now -> bad
The meeting is tomorrow -> good
```

The `+ 1` prevents a word never seen before from turning everything into zero. Adding logarithms instead of multiplying avoids tiny numbers that the computer would round to zero.

## Generating text

And the programs that write? The seed of the idea is old: given what came before, what is the most likely next word?

```velo
use random
random.seed(5)
let text = "the cat saw the rat and the rat saw the cheese and the cat ran and the rat ran to the hole"
var followers = {}
let ws = text.words()
for i in 0..len(ws) - 1 {
  followers[ws[i]] ??= []
  followers[ws[i]].append(ws[i + 1])
}
var word = "the"
var result = [word]
for _ in 0..12 {
  if word not in followers { break }
  word = random.choice(followers[word])
  result.append(word)
}
print(result.join(" "))
```

```out
the cat ran and the cat ran to the hole
```

Sentences that almost make sense, from a single line of text. The large language models look back thousands of words, and not one, with networks of billions of weights. But the question they answer is still the same: what comes next?

This also explains their greatest weakness. They produce what is **likely**, and what is likely is not always **true**. Check whatever matters.

## Using it responsibly

- A model learns the **prejudices** in the examples. If in the past only men were hired, it learns that hiring women is strange.
- Ask who gets hurt when it is wrong. Suggesting a song is one thing, refusing a loan is another.
- Prefer the simplest method that solves the problem. A clear rule beats a mysterious network when both get the same results.

## Exercises

**1.** Change the `distance` of the fruits, taking out the division by 100, and see what happens with `[110, 0.3]` and with `[140, 0.1]`.

**2.** Train a network to add two numbers between 0 and 1. Test it with values outside that range. What does it learn?

<details><summary>See the answer</summary>

```velo
use ai
use random
ai.seed(1)
random.seed(1)
let x = [[random.float(), random.float()] for _ in 0..200]
let network = ai.model([ai.dense(8, "tanh"), ai.dense(1)], lr: 0.02)
network.fit(x, x.map(p => p[0] + p[1]), epochs: 200, batch: 20)
for p in [[0.2, 0.5], [0.9, 0.9], [5, 5]] { print("{p} -> {network.predict([p])[0]:.2f}") }
```

```out
[0.2, 0.5] -> 0.70
[0.9, 0.9] -> 1.80
[5, 5] -> 3.95
```

Inside the range, almost perfect. With [5, 5], a disaster. The network did not discover **addition**. It discovered a curve that looks like it where there were examples.

</details>

**3.** In the text generator, use the **two** previous words as the key and a longer text, written by you. What gets better and what gets worse?

<details><summary>Hint</summary>

The key can be `"{a} {b}"`. The sentences become more correct but, with little text, they start to copy whole stretches of the original: it is overfitting, in different clothes.

</details>

## Summary

- Learning is adjusting numbers to reduce an error, with examples.
- One neuron draws a straight line. Layers make shapes.
- Always evaluate with examples the model has never seen.
- Models imitate what they have seen, flaws included.
