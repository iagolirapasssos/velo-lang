<!-- translated from docs/server.md, sha256 946fad5e126956bc -->

# Un servidor seguro

Esta página construye un pequeño servidor web en VelloScript, con contraseña, sesiones y HTTPS, y dice qué protege cada parte.

## Un primer servidor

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

Ejecútalo con `velo run server.velo` y abre `http://localhost:8080`. La función recibe cada petición (`method`, `path`, `query`, `headers`, `body` y `json()`) y da la respuesta: un texto, que va como HTML, o un mapa con `status`, `type`, `headers` y `body` o `json`.

## Qué ya viene protegido

| Protección | Cómo funciona |
|---|---|
| Solo esta computadora | el servidor escucha en `127.0.0.1`, así que nadie de la red llega a él hasta que tú lo decidas |
| Peticiones grandes | un cuerpo de más de 10 MB recibe la respuesta 413; `max_body: 20000` pone otro límite, en bytes |
| Errores | un error en tu función da la respuesta 500 sin detalles, y el servidor sigue |
| Cabeceras seguras | toda respuesta lleva `x-content-type-options`, `referrer-policy` y `x-frame-options` |

## Qué te toca a ti

| Haz | Por qué |
|---|---|
| Pasa por `text.escape_html(...)` todo lo que escribió una persona | si no, alguien puede escribir un script que se ejecute en el navegador de los demás |
| Guarda las contraseñas solo como `crypto.hash_password(...)` | quien robe el archivo no descubre las contraseñas |
| Toma los secretos del entorno, con `env.get(...)` | el código se puede compartir sin ellos |
| Limita la cantidad de contraseñas equivocadas | adivinar tarda tanto que no vale la pena |
| Revisa el `origin` de cada `POST` | otro sitio no puede actuar en nombre de quien entró |
| Limita el tamaño de cada campo | nadie llena la memoria con un solo mensaje |
| Pasa los valores a `os.run` como lista | un texto que envió un visitante nunca se vuelve un comando |
| No armes rutas de archivos con lo que envió el visitante | `../` alcanzaría archivos fuera de tu carpeta |
| Usa HTTPS | nadie en el camino lee la contraseña ni la sesión |

## Un libro de visitas con contraseña

El siguiente programa hace todo lo que necesita de esa tabla. Primero, crea el hash de tu contraseña, en un archivo llamado `make_password.velo`:

```velo
use crypto

print(crypto.hash_password(input("New password: ")))
```

```sh
velo run make_password.velo
```

Después guarda el servidor como `server.velo`:

```velo
use http
use crypto
use env
use maps
use text
use time
use url

# los secretos vienen del entorno, nunca del código
let password_hash = env.get("PASSWORD_HASH") ?? panic("Set PASSWORD_HASH first")
let site = env.get("SITE_URL") ?? "http://localhost:8080"

let hours = 8
let sessions = {}          # token: el momento en que termina
let messages = []
var wrong = 0              # contraseñas equivocadas seguidas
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

# un campo de un formulario: siempre texto, nunca más largo que el límite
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
  # un formulario de otro sitio no debe actuar en nombre de quien entró aquí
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

  # lo que escribió la gente pasa por escape_html, así que se ve como texto y nunca se ejecuta
  let list = messages.map(m => "<li>{text.escape_html(m)}</li>").join("")
  return page("<ul>{list}</ul><form method='post' action='/add'><input name='message' maxlength='500'> <button>Send</button></form><form method='post' action='/logout'><button>Leave</button></form>")
}

# olvida las sesiones que terminaron
time.every(600, fn() {
  for token, end in sessions.copy() { if end < time.now() { maps.remove(sessions, token) } }
})

let server = http.serve(8080, answer, max_body: 20000)
print("Listening on http://localhost:{server.port}")
```

Dale el hash e inícialo. Mantén las comillas simples, porque el hash tiene signos `$`:

```sh
# Linux y macOS
export PASSWORD_HASH='scrypt$16384$8$1$...'
velo run server.velo
```

```powershell
# Windows (PowerShell)
$env:PASSWORD_HASH = 'scrypt$16384$8$1$...'
velo run server.velo
```

La cookie de la sesión tiene `HttpOnly`, así que los scripts no pueden leerla, `SameSite=Strict`, así que otros sitios no pueden usarla, y `Secure` cuando la dirección es HTTPS, así que nunca viaja abierta. La cabecera `content-security-policy` le dice al navegador que no cargue nada de otros sitios y que no ejecute ningún script escrito dentro de la página.

Este programa guarda todo en la memoria, y se pierde cuando el servidor se detiene. Para conservarlo, guárdalo en un archivo con `fs` y `json`, en una carpeta que el servidor nunca envíe a nadie.

## HTTPS, en internet

VelloScript responde en HTTP simple en tu propia computadora. Delante va un programa que se ocupa de HTTPS y consigue el certificado por sí solo. El más sencillo es [Caddy](https://caddyserver.com). Necesitas un servidor con dirección pública, un dominio que apunte a él y los puertos 80 y 443 abiertos.

1. Instala Caddy en el servidor y escribe esto en un archivo llamado `Caddyfile`, con tu dominio:

   ```
   example.com {
     reverse_proxy 127.0.0.1:8080
   }
   ```

2. Inicia tu programa con la dirección del sitio, para que las cookies sean `Secure` y la revisión del origen use esa dirección:

   ```sh
   export SITE_URL='https://example.com'
   velo run --release server.velo
   ```

3. Inicia Caddy en la carpeta del `Caddyfile`:

   ```sh
   caddy run
   ```

Tu programa sigue escuchando solo en `127.0.0.1`: internet llega a Caddy, y Caddy llega a él. Deja el puerto 8080 cerrado en el firewall.

Detrás de Caddy, la dirección del visitante viene en `req.headers["x-forwarded-for"]`. Confía en esa cabecera solo cuando no haya otra forma de llegar a tu programa.

En un servicio de alojamiento que ya se ocupa de HTTPS, el programa normalmente debe aceptar conexiones de fuera y usar el puerto que elige el servicio:

```velo
use http
use env

http.serve(int(env.get("PORT") ?? "8080"), fn(req) => "<h1>Hello!</h1>", host: "0.0.0.0")
```

Usa `host: "0.0.0.0"` solo ahí, o en una red en la que confíes.

## Antes de abrirlo a la gente

- Ejecuta el programa como un usuario común, nunca como administrador (`root`).
- Mantén actualizados VelloScript, Node.js, Caddy y el sistema.
- Haz una copia de los datos en otro lugar, y prueba si se puede restaurar.
- Para pagos con tarjeta y datos médicos, o muchos usuarios, usa servicios hechos para eso y pide que alguien revise el sistema.

## Páginas relacionadas

- [Referencia de la biblioteca estándar](stdlib.html): `http`, `crypto`, `env` y `text`
- [Criptografía poscuántica](post-quantum.html): cifrar datos para guardarlos muchos años
- [Páginas web en VelloScript](web.html): la página que habla con tu servidor
