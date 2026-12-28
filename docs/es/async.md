<!-- translated from docs/async.md, sha256 b1335ef4d5d3f774 -->

# Programación asíncrona

Los programas esperan a menudo: a la red, a los archivos, a un temporizador. VelloScript usa `async fn` y `await`, como los lenguajes modernos.

```velo
use http

async fn fetch_user(id) {
  let r = await http.get("https://jsonplaceholder.typicode.com/users/{id}")
  return r.json
}

let user = await fetch_user(1)
print(user.name)
```

- `await` funciona en el nivel principal de un archivo y dentro de `async fn`.
- Usar `await` dentro de una `fn` común es un error de compilación que te dice que pongas `async`.
- `sleep(seconds)`, `fetch_json(url)` y `fetch_text(url)` esperan solos en el nivel principal y dentro de `async fn`.

## Hacer varias cosas al mismo tiempo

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
let safe = await async.timeout(slow_task(), 5)        # se rinde después de 5 segundos
let value = await async.retry(fn() => flaky(), 3)    # intenta hasta 3 veces
print(fastest, safe, value)
```

## Temporizadores

```velo
use time
let ticker = time.every(1, fn() { print("tick") })
time.after(5, fn() { ticker.stop() })
```
