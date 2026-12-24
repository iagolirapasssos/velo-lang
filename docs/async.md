# Async programming

Programs often wait: for the network, for files, for a timer. Velo uses `async fn` and `await`, like modern languages.

```velo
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
let fastest = await async.race([task_a(), task_b()])
let safe = await async.timeout(slow_task(), 5)        # give up after 5 seconds
let value = await async.retry(fn() => flaky(), 3)    # try up to 3 times
```

## Timers

```velo
use time
let ticker = time.every(1, fn() { print("tick") })
time.after(5, fn() { ticker.stop() })
```
