# Waiting without stopping

Making coffee and toast at the same time does not take two people. You switch on the coffee maker, put in the bread, and **while you wait** you do something else. Programs that talk to the internet, to disks or to clocks spend almost all their time waiting. **Asynchronous** programming is the art of making use of that wait.

## async and await

An `async` function can wait without blocking the rest of the program. `await` marks the point of waiting:

```velo
async fn make_toast() {
  print("bread in the toaster")
  await sleep(0.3)
  print("toast ready")
  return "toast"
}
async fn make_coffee() {
  print("coffee maker on")
  await sleep(0.2)
  print("coffee ready")
  return "coffee"
}

print("--- one at a time")
await make_toast()
await make_coffee()

print("--- at the same time")
let table = await Promise.all([make_toast(), make_coffee()])
print(table)
```

```out
--- one at a time
bread in the toaster
toast ready
coffee maker on
coffee ready
--- at the same time
bread in the toaster
coffee maker on
coffee ready
toast ready
["toast", "coffee"]
```

In the second part, the coffee maker went on before the toast was ready. The total time was that of the longest task, and not the sum.

Calling an `async` function without `await` returns a **promise**: something that will have a value in the future. `await` waits for the promise to be kept.

```velo live
use time
async fn task(n) { await sleep(0.2); return n * n }

let a = time.perf()
for n in 1..=4 { await task(n) }
let b = time.perf()
let together = await Promise.all([task(n) for n in 1..=4])
let c = time.perf()
print("in a row: {b - a:.0f} ms, together: {c - b:.0f} ms", together)
```

## It is not parallel

Careful: there is **only one** person in the kitchen. While one task waits, another moves, but two never calculate at the same instant. This helps with waiting and does not help with heavy calculations. To use several cores of the processor, see chapter 48.

## When it goes wrong

Errors in asynchronous tasks appear at the `await`, and `try` works as always:

```velo
use async
async fn unstable(id) {
  await sleep(0.01)
  if id == 2 { throw Error("server {id} is down") }
  return "answer {id}"
}

try {
  print(await Promise.all([unstable(1), unstable(2), unstable(3)]))
} catch e { print("Failed:", e.message) }

# one by one, each with its own result
async fn safely(id) { try { return await unstable(id) } catch e { return nil } }
print(await Promise.all([safely(1), safely(2), safely(3)]))
```

```out
Failed: server 2 is down
["answer 1", nil, "answer 3"]
```

`Promise.all` gives up if one fails. Sometimes that is what you want. Sometimes it is not, and then each task looks after its own error.

## Three tools for the real world

Services freeze, go down and come back. A serious program counts on that:

```velo
use async

# 1. do not wait forever
async fn slow() { await sleep(2); return "finally" }
try { print(await async.timeout(slow(), 0.1)) } catch e { print("I gave up waiting") }

# 2. try again
var tries = 0
async fn stubborn() {
  tries += 1
  if tries < 3 { throw Error("not yet") }
  return "it worked on try {tries}"
}
print(await async.retry(fn() => stubborn(), 5, 0.01))

# 3. keep the first one to answer
async fn server(name, delay) { await sleep(delay); return name }
print(await async.any([server("far", 0.2), server("near", 0.03)]))
```

```out
I gave up waiting
it worked on try 3
near
```

When you try again, wait longer and longer between tries. If a thousand programs insist without pause on a server that has just come back, they bring it down again.

### Limiting how many at a time

Downloading a thousand files at once annoys any server. A group of workers sharing a queue solves it:

```velo
async fn with_limit(tasks, limit) {
  var results = [nil] * len(tasks)
  var next = 0
  var active = 0
  var peak = 0
  async fn worker() {
    while next < len(tasks) {
      let i = next
      next += 1
      active += 1
      peak = max(peak, active)
      results[i] = await tasks[i]()
      active -= 1
    }
  }
  await Promise.all([worker() for _ in 0..limit])
  print("at most {peak} at the same time")
  return results
}
let tasks = list(1..=10).map(n => async fn() { await sleep(0.01); return n * 10 })
print(await with_limit(tasks, 3))
```

```out
at most 3 at the same time
[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
```

## A trap: the race

Between an `await` and the next line, another task may have changed everything:

```velo
var balance = 100
async fn withdraw_wrongly(who, amount) {
  if balance >= amount {
    await sleep(0.01)          # asks the bank... and in the meantime...
    balance -= amount
    print("{who} withdrew {amount}, balance {balance}")
  }
}
await Promise.all([withdraw_wrongly("Ana", 80), withdraw_wrongly("Beto", 80)])
```

```out
Ana withdrew 80, balance 20
Beto withdrew 80, balance -60
```

Both checked the balance before anyone withdrew. This is called a **race condition**, and it has cost a lot of people real money. The rule: do not leave an `await` between the **check** and the **change**.

```velo
var balance = 100
async fn withdraw(who, amount) {
  if balance < amount { print("{who}: not enough balance"); return }
  balance -= amount             # checks and changes without waiting in between
  await sleep(0.01)
  print("{who} withdrew {amount}")
}
await Promise.all([withdraw("Ana", 80), withdraw("Beto", 80)])
print("balance", balance)
```

```out
Beto: not enough balance
Ana withdrew 80
balance 20
```

## Clocks

```velo
use time
var ticks = 0
let clock = time.every(0.2, fn() {
  ticks += 1
  print("tick", ticks)
  if ticks == 3 { clock.stop() }
})
while ticks < 3 { await sleep(0.1) }
print("the clock stopped")
```

```out
tick 1
tick 2
tick 3
the clock stopped
```

## Exercises

**1.** Make a countdown from 3 to 0, with half a second between the numbers.

<details><summary>See the answer</summary>

```velo
for n in 3..=0 step -1 {
  print(n > 0 ? n : "Go!")
  if n > 0 { await sleep(0.5) }
}
```

```out
3
2
1
Go!
```

</details>

**2.** Write `wait_until(condition, seconds)`, which checks the condition from time to time and fails if it takes too long.

<details><summary>See the answer</summary>

```velo
async fn wait_until(condition, seconds) {
  for _ in 0..int(seconds / 0.02) {
    if condition() { return true }
    await sleep(0.02)
  }
  throw Error("it took too long")
}
var ready = false
async fn prepare() { await sleep(0.1); ready = true }
prepare()
print(await wait_until(fn() => ready, 1))
try { await wait_until(fn() => false, 0.1) } catch e { print(e.message) }
```

```out
true
it took too long
```

</details>

**3.** In the coffee example, the table is only ready when everything ends. Show each item as soon as it comes out.

<details><summary>See the answer</summary>

Give each task one more step, before joining them:

```velo
async fn prepare(name, delay) { await sleep(delay); print("served:", name) }
await Promise.all([prepare("eggs", 0.09), prepare("coffee", 0.03), prepare("toast", 0.06)])
print("enjoy your meal")
```

```out
served: coffee
served: toast
served: eggs
enjoy your meal
```

</details>

## Summary

- `async` allows waiting, `await` waits. `Promise.all` waits for several together.
- It helps with waiting, not with calculations.
- Count on failures: a deadline, new tries, a limit.
- No `await` between checking and changing.
