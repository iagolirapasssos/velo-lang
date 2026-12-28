# A secure server

This page builds a small web server in VelloScript, with a password, sessions and HTTPS, and says what each part protects.

## A first server

```velo
use http

let server = http.serve(8080, fn(req) {
  return match req.path {
    "/" => "<h1>Hello!</h1>"
    "/time" => {json: {now: Date().toISOString()}}
    _ => {status: 404, body: "Not found"}
  }
})
print("Listening on http://localhost:{server.port}")
```

Run it with `velo run server.velo` and open `http://localhost:8080`. The function gets each request (`method`, `path`, `query`, `headers`, `body` and `json()`) and gives the answer: a text, which goes as HTML, or a map with `status`, `type`, `headers` and `body` or `json`.

## What is already protected

| Protection | How it works |
|---|---|
| Only this computer | the server listens on `127.0.0.1`, so nobody on the network reaches it until you decide |
| Large requests | a body over 10 MB gets the answer 413; `max_body: 20000` sets another limit, in bytes |
| Errors | an error in your function gives the answer 500 without details, and the server goes on |
| Safe headers | every answer has `x-content-type-options`, `referrer-policy` and `x-frame-options` |

## What is up to you

| Do | Why |
|---|---|
| Put `text.escape_html(...)` around everything that a person wrote | otherwise, someone can write a script that runs in the browser of the others |
| Keep passwords only as `crypto.hash_password(...)` | whoever steals the file does not learn the passwords |
| Take secrets from the environment, with `env.get(...)` | the code can be shared without them |
| Limit the number of wrong passwords | guessing takes too long to be worth it |
| Check the `origin` of each `POST` | another site cannot act in the name of who is logged in |
| Limit the size of each field | nobody fills the memory with one message |
| Pass values to `os.run` as a list | a text that a visitor sent never becomes a command |
| Do not build file paths from what the visitor sent | `../` would reach files outside your folder |
| Use HTTPS | nobody on the way reads the password or the session |

## A guest book with a password

The next program does everything in that table that it needs. First, make the hash of your password, in a file called `make_password.velo`:

```velo
use crypto

print(crypto.hash_password(input("New password: ")))
```

```sh
velo run make_password.velo
```

Then save the server as `server.velo`:

```velo
use http
use crypto
use env
use maps
use text
use time
use url

# secrets come from the environment, never from the code
let password_hash = env.get("PASSWORD_HASH") ?? panic("Set PASSWORD_HASH first")
let site = env.get("SITE_URL") ?? "http://localhost:8080"

let hours = 8
let sessions = {}          # token: the moment it ends
let messages = []
var wrong = 0              # wrong passwords in a row
var locked_until = 0

fn page(body, status = 200) = {
  status: status,
  body: "<!doctype html><meta charset='utf-8'><title>Guest book</title>{body}",
  headers: {"content-security-policy": "default-src 'self'; form-action 'self'; frame-ancestors 'none'"}
}

fn go(address, cookie = nil) {
  let headers = {location: address}
  if cookie { headers["set-cookie"] = "{cookie}; HttpOnly; SameSite=Strict; Path=/" + (site.starts_with("https:") ? "; Secure" : "") }
  return {status: 303, body: "", headers: headers}
}

# one field of a form: always text, never longer than the limit
fn field(req, name, limit) = (url.parse("http://form/?" + req.body).query[name] ?? "").strip()[0:limit]

fn session_of(req) {
  for part in (req.headers["cookie"] ?? "").split(";") {
    let [name, token = ""] = part.strip().split("=")
    if name == "session" and (sessions[token] ?? 0) > time.now() { return token }
  }
  return nil
}

fn login(req) {
  if time.now() < locked_until { return page("<p>Too many tries. Wait one minute.</p>", 429) }
  if not crypto.verify_password(field(req, "password", 200), password_hash) {
    wrong += 1
    if wrong >= 5 {
      wrong = 0
      locked_until = time.now() + 60000
    }
    return page("<p>Wrong password. <a href='/login'>Try again</a></p>", 401)
  }
  wrong = 0
  let token = crypto.token(32)
  sessions[token] = time.now() + hours * 3600000
  return go("/", "session={token}; Max-Age={hours * 3600}")
}

fn answer(req) {
  # a form of another site must not act in the name of someone who is logged in here
  if req.method == "POST" and req.headers["origin"] != site { return page("<p>Not allowed</p>", 403) }

  if req.path == "/login" {
    if req.method == "POST" { return login(req) }
    return page("<form method='post'><input type='password' name='password' autofocus> <button>Enter</button></form>")
  }

  let token = session_of(req)
  if token == nil { return go("/login") }

  if req.method == "POST" and req.path == "/add" {
    let message = field(req, "message", 500)
    if message != "" { messages.append(message) }
    return go("/")
  }
  if req.method == "POST" and req.path == "/logout" {
    maps.remove(sessions, token)
    return go("/login", "session=; Max-Age=0")
  }
  if req.path != "/" { return page("<p>Not found</p>", 404) }

  # what people wrote goes through escape_html, so it shows as text and never runs
  let list = messages.map(m => "<li>{text.escape_html(m)}</li>").join("")
  return page("<ul>{list}</ul><form method='post' action='/add'><input name='message' maxlength='500'> <button>Send</button></form><form method='post' action='/logout'><button>Leave</button></form>")
}

# forget the sessions that ended
time.every(600, fn() {
  for token, end in sessions.copy() { if end < time.now() { maps.remove(sessions, token) } }
})

let server = http.serve(8080, answer, max_body: 20000)
print("Listening on http://localhost:{server.port}")
```

Give it the hash and start it. Keep the single quotes, because the hash has `$` signs:

```sh
# Linux and macOS
export PASSWORD_HASH='scrypt$16384$8$1$...'
velo run server.velo
```

```powershell
# Windows (PowerShell)
$env:PASSWORD_HASH = 'scrypt$16384$8$1$...'
velo run server.velo
```

The session cookie has `HttpOnly`, so scripts cannot read it, `SameSite=Strict`, so other sites cannot use it, and `Secure` when the address is HTTPS, so it never travels in the open. The header `content-security-policy` tells the browser to load nothing from other sites and to run no script written inside the page.

This program keeps everything in memory, and it is lost when the server stops. To keep it, save it in a file with `fs` and `json`, in a folder that the server never sends to anyone.

## HTTPS, on the internet

VelloScript answers in plain HTTP on your own computer. In front of it goes a program that takes care of HTTPS and gets the certificate by itself. The simplest is [Caddy](https://caddyserver.com). You need a server with a public address, a domain that points to it, and ports 80 and 443 open.

1. Install Caddy on the server and write this in a file called `Caddyfile`, with your domain:

   ```
   example.com {
     reverse_proxy 127.0.0.1:8080
   }
   ```

2. Start your program with the address of the site, so that cookies become `Secure` and the origin check uses it:

   ```sh
   export SITE_URL='https://example.com'
   velo run --release server.velo
   ```

3. Start Caddy in the folder of the `Caddyfile`:

   ```sh
   caddy run
   ```

Your program goes on listening only on `127.0.0.1`: the internet reaches Caddy, and Caddy reaches it. Leave port 8080 closed in the firewall.

Behind Caddy, the address of the visitor comes in `req.headers["x-forwarded-for"]`. Trust this header only when your program cannot be reached any other way.

On a hosting service that already takes care of HTTPS, the program usually has to accept connections from outside and use the port that the service chooses:

```velo
use http
use env

http.serve(int(env.get("PORT") ?? "8080"), fn(req) => "<h1>Hello!</h1>", host: "0.0.0.0")
```

Use `host: "0.0.0.0"` only there, or in a network that you trust.

## Before you open it to people

- Run the program as an ordinary user, never as administrator (`root`).
- Keep VelloScript, Node.js, Caddy and the system up to date.
- Make a copy of the data somewhere else, and try to restore it.
- For card payments and medical data, or many users, use services made for that and have someone review the system.

## Related pages

- [Standard library reference](stdlib.html): `http`, `crypto`, `env` and `text`
- [Post-quantum cryptography](post-quantum.html): encrypt data to store for many years
- [Web pages in VelloScript](web.html): the page that talks to your server
