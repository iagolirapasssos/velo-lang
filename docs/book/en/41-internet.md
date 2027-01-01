# Talking over the internet

When you open a page, your browser sends a text to another computer, and that computer answers with another text. That is all. A **client** asks, a **server** answers. The rules of this conversation are called **HTTP**.

## The conversation from the inside

A request and a response, as they actually travel:

```
GET /books/7 HTTP/1.1
Host: library.example.com
Accept: application/json
```

```
HTTP/1.1 200 OK
Content-Type: application/json

{"id": 7, "title": "Dom Casmurro"}
```

The request has a **method**, which states the intention, and a **path**, which says about what:

| Method | Intention |
|---|---|
| `GET` | read, without changing anything |
| `POST` | create |
| `PUT` / `PATCH` | replace / change a part |
| `DELETE` | delete |

The response has a **code**. The first digit tells the story: 2 it worked, 3 go to another address, 4 the mistake was yours (404 is "does not exist"), 5 the mistake was the server's.

## Asking

```velo live
use http
let r = await http.get("https://api.github.com/repos/iagolirapasssos/velo-lang")
print(r.status, r.ok)
if r.ok { print("{r.json.name}, in {r.json.language}, created on {r.json.created_at[0:10]}") }
```

Here on the page, the browser only lets you read servers that allow it. On your computer, with `velo run`, there is no such limit.

A serious request prepares for everything chapter 40 taught:

```velo live
use http
use async

async fn fetch_data(url) {
  try {
    let r = await async.timeout(http.get(url), 5)
    if not r.ok { return {error: "the server answered {r.status}"} }
    return {data: r.json}
  } catch e { return {error: "no answer: {e.message}"} }
}
print(await fetch_data("https://api.github.com/repos/iagolirapasssos/does-not-exist"))
```

## Answering: your first server

```velo static
use http

let server = http.serve(8080, fn(request) => "<h1>Hello, {request.query.name ?? "visitor"}!</h1>")
print("Open http://localhost:{server.port}/?name=Ana")
```

Run it with `velo run server.velo` and open the address. Your computer has just answered a browser. `localhost` is "this very computer", so for now only you can see it.

## An API for tasks

An **API** is a server made to be used by other programs. Instead of pages, it answers with data. Let us write one and test it in the same program, playing both roles:

```velo term
use http
use json

var tasks = []
var next_id = 1

fn give(code, data) = {status: code, type: "application/json", body: json.stringify(data)}

fn answer(r) {
  let parts = r.path.split("/").filter(x => x != "")
  if parts == [] or parts[0] != "tasks" { return give(404, {error: "does not exist"}) }

  if len(parts) == 1 {
    if r.method == "GET" { return give(200, tasks) }
    if r.method == "POST" {
      let text = r.json()?.text
      if text is not str or text.strip() == "" { return give(400, {error: "the text is missing"}) }
      let task = {id: next_id, text: text.strip(), done: false}
      next_id += 1
      tasks.append(task)
      return give(201, task)
    }
  }
  if len(parts) == 2 {
    let i = tasks.map(t => str(t.id)).index_of(parts[1])
    if i < 0 { return give(404, {error: "task not found"}) }
    if r.method == "PATCH" { tasks[i].done = true; return give(200, tasks[i]) }
    if r.method == "DELETE" { tasks.remove_at(i); return {status: 204, body: ""} }
  }
  return give(405, {error: "method not allowed"})
}

let server = http.serve(8765, answer)
let base = "http://localhost:8765/tasks"

for body in [{text: "study HTTP"}, {text: "water the plants"}, {text: "  "}] {
  let r = await http.post(base, body)
  print("POST  ", r.status, r.json)
}
print("PATCH ", (await http.request("PATCH", base + "/1")).json)
print("DELETE", (await http.request("DELETE", base + "/2")).status)
print("GET   ", (await http.get(base)).json)
print("GET   ", (await http.get(base + "/99")).status)
server.stop()
```

```out
POST   201 {id: 1, text: "study HTTP", done: false}
POST   201 {id: 2, text: "water the plants", done: false}
POST   400 {error: "the text is missing"}
PATCH  {id: 1, text: "study HTTP", done: true}
DELETE 204
GET    [{id: 1, text: "study HTTP", done: true}]
GET    404
```

Notice what makes it a polite API:

- The **path** says the thing (`/tasks/1`), and the **method** says the action.
- The **code** tells the truth: 201 created, 400 bad request, 404 does not exist.
- Nothing that comes from outside is accepted without checking.

This function `answer` receives a request and returns a response. It is a pure function, or almost, and so it is easy to test even without a network.

## Keeping things between one run and the next

Our API forgets everything when it stops. Add chapter 37: load `tasks.json` at the start and write it at each change. When there is a lot of data, or many people changing it at the same time, it is time for a **database**, a program specialized in storing, searching and losing nothing.

## Pages that show what others wrote

Beware of this message board:

```velo
let message = "Hi! <script>steal()</script>"
print("<li>{message}</li>")
```

```out
<li>Hi! <script>steal()</script></li>
```

If that goes to the page, the browser of **every** visitor runs what the visitor wrote. Text from outside has to be shown as text:

```velo
use text
let message = "Hi! <script>steal()</script>"
print("<li>{text.escape_html(message)}</li>")
```

```out
<li>Hi! &lt;script&gt;steal()&lt;/script&gt;</li>
```

This attack is called XSS and it is among the most common in the world. Chapter 50 is entirely about defenses.

## Putting it online

A server needs a computer that is on all the time, with a public address and an encrypted connection (`https`). There are services that take care of that. The [guide to servers](../server.html) shows the complete path, with passwords and sessions.

And remember: if your site only **shows** things, it does not need a server of its own. A finished page, published for free on GitHub Pages, is enough. This book is like that.

## Exercises

**1.** Which method and which code would you use to: (a) read profile 5; (b) create a comment; (c) ask for something without being identified; (d) when the server had a bug?

<details><summary>See the answer</summary>

(a) `GET /profiles/5`, 200. (b) `POST /comments`, 201. (c) 401. (d) 500.

</details>

**2.** Write `read_address(url)`, which separates the path and the parameters of an address, without using modules.

<details><summary>See the answer</summary>

```velo
fn read_address(url) {
  let [path, query = ""] = url.split("?")
  var parameters = {}
  for pair in query.split("&").filter(x => x != "") {
    let [key, value = ""] = pair.split("=")
    parameters[key] = value
  }
  return {path, parameters}
}
print(read_address("/search?q=velo&page=2"), read_address("/home"))
```

```out
{path: "/search", parameters: {q: "velo", page: "2"}} {path: "/home", parameters: {}}
```

In real work, use the `url` module, which also deals with spaces and accents.

</details>

**3.** Add to the API a path `GET /tasks?done=yes`, which returns only the finished ones.

<details><summary>See the answer</summary>

In the `GET` of the list:

```velo static
if r.method == "GET" {
  return give(200, r.query.done == "yes" ? tasks.filter(t => t.done) : tasks)
}
```

</details>

## Summary

- A client asks, a server answers: method, path, code and body.
- An API uses the path for the thing and the method for the action.
- Check everything that comes from outside, and escape everything that goes to a page.
