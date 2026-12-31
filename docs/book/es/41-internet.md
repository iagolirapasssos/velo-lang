# Conversar por internet

Cuando abres una página, tu navegador manda un texto a otra computadora, y esa computadora responde con otro texto. Es solo eso. Un **cliente** pregunta, un **servidor** responde. Las reglas de esa conversación se llaman **HTTP**.

## La conversación por dentro

Un pedido y una respuesta, tal como viajan:

```
GET /libros/7 HTTP/1.1
Host: biblioteca.ejemplo.com
Accept: application/json
```

```
HTTP/1.1 200 OK
Content-Type: application/json

{"id": 7, "titulo": "Pedro Páramo"}
```

El pedido tiene un **método**, que dice la intención, y una **ruta**, que dice sobre qué:

| Método | Intención |
|---|---|
| `GET` | leer, sin cambiar nada |
| `POST` | crear |
| `PUT` / `PATCH` | sustituir / cambiar una parte |
| `DELETE` | borrar |

La respuesta tiene un **código**. La primera cifra cuenta la historia: 2 salió bien, 3 ve a otra dirección, 4 el error fue tuyo (404 es "no existe"), 5 el error fue del servidor.

## Preguntar

```velo live
use http
let r = await http.get("https://api.github.com/repos/iagolirapasssos/velo-lang")
print(r.status, r.ok)
if r.ok { print("{r.json.name}, en {r.json.language}, creado el {r.json.created_at[0:10]}") }
```

Aquí en la página, el navegador solo deja leer servidores que lo permiten. En tu computadora, con `velo run`, no existe ese límite.

Un pedido serio se prepara para todo lo que enseñó el capítulo 40:

```velo live
use http
use async

async fn buscar(url) {
  try {
    let r = await async.timeout(http.get(url), 5)
    if not r.ok { return {error: "el servidor respondió {r.status}"} }
    return {datos: r.json}
  } catch e { return {error: "sin respuesta: {e.message}"} }
}
print(await buscar("https://api.github.com/repos/iagolirapasssos/no-existe"))
```

## Responder: tu primer servidor

```velo static
use http

let servidor = http.serve(8080, fn(pedido) => "<h1>¡Hola, {pedido.query.nombre ?? "visitante"}!</h1>")
print("Abre http://localhost:{servidor.port}/?nombre=Ana")
```

Ejecútalo con `velo run servidor.velo` y abre la dirección. Tu computadora acaba de responderle a un navegador. `localhost` es "esta misma computadora", así que por ahora solo tú lo ves.

## Una API de tareas

Una **API** es un servidor hecho para que lo usen otros programas. En vez de páginas, responde datos. Vamos a escribir una y a probarla en el mismo programa, haciendo los dos papeles:

```velo term
use http
use json

var tareas = []
var proximo_id = 1

fn dar(codigo, datos) = {status: codigo, type: "application/json", body: json.stringify(datos)}

fn responder(p) {
  let partes = p.path.split("/").filter(x => x != "")
  if partes == [] or partes[0] != "tareas" { return dar(404, {error: "no existe"}) }

  if len(partes) == 1 {
    if p.method == "GET" { return dar(200, tareas) }
    if p.method == "POST" {
      let texto = p.json()?.texto
      if texto is not str or texto.strip() == "" { return dar(400, {error: "falta el texto"}) }
      let nueva = {id: proximo_id, texto: texto.strip(), hecha: false}
      proximo_id += 1
      tareas.append(nueva)
      return dar(201, nueva)
    }
  }
  if len(partes) == 2 {
    let i = tareas.map(t => str(t.id)).index_of(partes[1])
    if i < 0 { return dar(404, {error: "tarea no encontrada"}) }
    if p.method == "PATCH" { tareas[i].hecha = true; return dar(200, tareas[i]) }
    if p.method == "DELETE" { tareas.remove_at(i); return {status: 204, body: ""} }
  }
  return dar(405, {error: "método no permitido"})
}

let servidor = http.serve(8765, responder)
let base = "http://localhost:8765/tareas"

for cuerpo in [{texto: "estudiar HTTP"}, {texto: "regar las plantas"}, {texto: "  "}] {
  let r = await http.post(base, cuerpo)
  print("POST  ", r.status, r.json)
}
print("PATCH ", (await http.request("PATCH", base + "/1")).json)
print("DELETE", (await http.request("DELETE", base + "/2")).status)
print("GET   ", (await http.get(base)).json)
print("GET   ", (await http.get(base + "/99")).status)
servidor.stop()
```

```out
POST   201 {id: 1, texto: "estudiar HTTP", hecha: false}
POST   201 {id: 2, texto: "regar las plantas", hecha: false}
POST   400 {error: "falta el texto"}
PATCH  {id: 1, texto: "estudiar HTTP", hecha: true}
DELETE 204
GET    [{id: 1, texto: "estudiar HTTP", hecha: true}]
GET    404
```

Observa qué la hace una API educada:

- La **ruta** dice la cosa (`/tareas/1`), y el **método**, la acción.
- El **código** dice la verdad: 201 creó, 400 pedido malo, 404 no existe.
- Nada que viene de fuera se acepta sin comprobar.

Esa función `responder` recibe un pedido y devuelve una respuesta. Es una función pura, o casi, y por eso es fácil de probar incluso sin red.

## Guardar entre una ejecución y otra

Nuestra API lo olvida todo al detenerse. Súmale el capítulo 37: carga `tareas.json` al empezar y guarda en cada cambio. Cuando haya muchos datos, o mucha gente cambiándolos al mismo tiempo, es hora de una **base de datos**, un programa especializado en guardar, buscar y no perder nada.

## Páginas que muestran lo que escribieron otros

Cuidado con este servidor de mensajes:

```velo
let mensaje = "¡Hola! <script>robar()</script>"
print("<li>{mensaje}</li>")
```

```out
<li>¡Hola! <script>robar()</script></li>
```

Si eso va a la página, el navegador de **todas** las visitas ejecuta lo que escribió el visitante. El texto de fuera tiene que mostrarse como texto:

```velo
use text
let mensaje = "¡Hola! <script>robar()</script>"
print("<li>{text.escape_html(mensaje)}</li>")
```

```out
<li>¡Hola! &lt;script&gt;robar()&lt;/script&gt;</li>
```

Ese ataque se llama XSS y está entre los más comunes del mundo. El capítulo 50 entero trata de defensas.

## Ponerlo en línea

Un servidor necesita una computadora encendida todo el tiempo, con dirección pública y conexión cifrada (el `https`). Hay servicios que se ocupan de eso. La [guía de servidores](../server.html) muestra el camino completo, con contraseñas y sesiones.

Y recuerda: si tu sitio solo **muestra** cosas, no necesita servidor propio. Una página ya hecha, publicada gratis en GitHub Pages, lo resuelve. Este libro es así.

## Ejercicios

**1.** ¿Qué método y qué código usarías para: (a) leer el perfil 5; (b) crear un comentario; (c) pedir algo sin haberse identificado; (d) cuando el servidor tuvo un defecto?

<details><summary>Ver la respuesta</summary>

(a) `GET /perfiles/5`, 200. (b) `POST /comentarios`, 201. (c) 401. (d) 500.

</details>

**2.** Escribe `leer_direccion(url)`, que separa la ruta y los parámetros de una dirección, sin usar módulos.

<details><summary>Ver la respuesta</summary>

```velo
fn leer_direccion(url) {
  let [ruta, consulta = ""] = url.split("?")
  var parametros = {}
  for par in consulta.split("&").filter(x => x != "") {
    let [clave, valor = ""] = par.split("=")
    parametros[clave] = valor
  }
  return {ruta, parametros}
}
print(leer_direccion("/buscar?q=velo&pagina=2"), leer_direccion("/inicio"))
```

```out
{ruta: "/buscar", parametros: {q: "velo", pagina: "2"}} {ruta: "/inicio", parametros: {}}
```

De verdad, usa el módulo `url`, que también trata espacios y acentos.

</details>

**3.** Agrega a la API una ruta `GET /tareas?hechas=si`, que devuelve solo las hechas.

<details><summary>Ver la respuesta</summary>

En el `GET` de la lista:

```velo static
if p.method == "GET" {
  return dar(200, p.query.hechas == "si" ? tareas.filter(t => t.hecha) : tareas)
}
```

</details>

## Resumen

- Un cliente pregunta, un servidor responde: método, ruta, código y cuerpo.
- Una API usa la ruta para la cosa y el método para la acción.
- Comprueba todo lo que viene de fuera, y escapa todo lo que va a una página.
