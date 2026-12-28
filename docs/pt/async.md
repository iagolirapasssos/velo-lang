<!-- translated from docs/async.md, sha256 b1335ef4d5d3f774 -->

# Programação assíncrona

Os programas esperam com frequência: pela rede, por arquivos, por um cronômetro. A VelloScript usa `async fn` e `await`, como as linguagens modernas.

```velo
use http

async fn fetch_user(id) {
  let r = await http.get("https://jsonplaceholder.typicode.com/users/{id}")
  return r.json
}

let user = await fetch_user(1)
print(user.name)
```

- `await` funciona no nível principal de um arquivo e dentro de `async fn`.
- Usar `await` dentro de uma `fn` comum é um erro de compilação que manda você colocar `async`.
- `sleep(seconds)`, `fetch_json(url)` e `fetch_text(url)` esperam sozinhos no nível principal e dentro de `async fn`.

## Fazer várias coisas ao mesmo tempo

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
let safe = await async.timeout(slow_task(), 5)        # desiste depois de 5 segundos
let value = await async.retry(fn() => flaky(), 3)    # tenta até 3 vezes
print(fastest, safe, value)
```

## Cronômetros

```velo
use time
let ticker = time.every(1, fn() { print("tick") })
time.after(5, fn() { ticker.stop() })
```
