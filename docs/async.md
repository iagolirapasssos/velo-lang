# Async programming

Programs often wait: for the network, for files, for a timer. VelloScript uses `async fn` and `await`, like modern languages.

```velo
use http

async fn fetch_user(id) {
  let r = await http.get("https://jsonplaceholder.typicode.com/users/{id}")
  return r.json
}

let user = await fetch_user(1)
print(user.name)
```

- `await` works at the top level of a file and inside `async fn`.
- Using `await` inside a normal `fn` is a compile error that tells you to add `async`.
- `sleep(seconds)`, `fetch_json(url)` and `fetch_text(url)` wait automatically at the top level and inside `async fn`.

## Running things at the same time

```velo
use async

let pages = await Promise.all([
  fetch_text("https://example.com"),
  fetch_text("https://example.org"),
])
print(len(pages), "pages")

async fn task_a() { await sleep(0.2); return "a" }
async fn task_b() { await sleep(0.1); return "b" }
async fn slow_task() { await sleep(1); return "done" }
var tries = 0
async fn flaky() {
  tries += 1
  if tries < 2 { throw Error("try again") }
  return "worked after {tries} tries"
}

let fastest = await async.race([task_a(), task_b()])
let safe = await async.timeout(slow_task(), 5)        # give up after 5 seconds
let value = await async.retry(fn() => flaky(), 3)    # try up to 3 times
print(fastest, safe, value)
```

## Timers

```velo
use time
let ticker = time.every(1, fn() { print("tick") })
time.after(5, fn() { ticker.stop() })
```
