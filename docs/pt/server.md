<!-- translated from docs/server.md, sha256 946fad5e126956bc -->

# Um servidor seguro

Esta página monta um servidor web pequeno em VelloScript, com senha, sessões e HTTPS, e diz o que cada parte protege.

## Um primeiro servidor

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

Rode com `velo run server.velo` e abra `http://localhost:8080`. A função recebe cada pedido (`method`, `path`, `query`, `headers`, `body` e `json()`) e dá a resposta: um texto, que vai como HTML, ou um mapa com `status`, `type`, `headers` e `body` ou `json`.

## O que já vem protegido

| Proteção | Como funciona |
|---|---|
| Só este computador | o servidor escuta em `127.0.0.1`, então ninguém da rede chega nele até você decidir |
| Pedidos grandes | um corpo com mais de 10 MB recebe a resposta 413; `max_body: 20000` define outro limite, em bytes |
| Erros | um erro na sua função dá a resposta 500 sem detalhes, e o servidor continua |
| Cabeçalhos seguros | toda resposta leva `x-content-type-options`, `referrer-policy` e `x-frame-options` |

## O que fica por sua conta

| Faça | Por quê |
|---|---|
| Passe por `text.escape_html(...)` tudo o que uma pessoa escreveu | sem isso, alguém pode escrever um script que roda no navegador dos outros |
| Guarde as senhas só como `crypto.hash_password(...)` | quem roubar o arquivo não descobre as senhas |
| Pegue os segredos do ambiente, com `env.get(...)` | o código pode ser compartilhado sem eles |
| Limite a quantidade de senhas erradas | adivinhar demora tanto que não vale a pena |
| Confira o `origin` de cada `POST` | outro site não consegue agir em nome de quem entrou |
| Limite o tamanho de cada campo | ninguém enche a memória com uma mensagem só |
| Passe os valores para `os.run` como lista | um texto enviado por um visitante nunca vira um comando |
| Não monte caminhos de arquivos com o que o visitante enviou | `../` alcançaria arquivos fora da sua pasta |
| Use HTTPS | ninguém no caminho lê a senha ou a sessão |

## Um livro de visitas com senha

O próximo programa faz tudo o que ele precisa dessa tabela. Primeiro, crie o hash da sua senha, em um arquivo chamado `make_password.velo`:

```velo
use crypto

print(crypto.hash_password(input("New password: ")))
```

```sh
velo run make_password.velo
```

Depois salve o servidor como `server.velo`:

```velo
use http
use crypto
use env
use maps
use text
use time
use url

# os segredos vêm do ambiente, nunca do código
let password_hash = env.get("PASSWORD_HASH") ?? panic("Set PASSWORD_HASH first")
let site = env.get("SITE_URL") ?? "http://localhost:8080"

let hours = 8
let sessions = {}          # token: o momento em que termina
let messages = []
var wrong = 0              # senhas erradas seguidas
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

# um campo de um formulário: sempre texto, nunca maior que o limite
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
  # um formulário de outro site não pode agir em nome de quem entrou aqui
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

  # o que as pessoas escreveram passa por escape_html, então aparece como texto e nunca roda
  let list = messages.map(m => "<li>{text.escape_html(m)}</li>").join("")
  return page("<ul>{list}</ul><form method='post' action='/add'><input name='message' maxlength='500'> <button>Send</button></form><form method='post' action='/logout'><button>Leave</button></form>")
}

# esquece as sessões que terminaram
time.every(600, fn() {
  for token, end in sessions.copy() { if end < time.now() { maps.remove(sessions, token) } }
})

let server = http.serve(8080, answer, max_body: 20000)
print("Listening on http://localhost:{server.port}")
```

Passe o hash para ele e inicie. Mantenha as aspas simples, porque o hash tem sinais `$`:

```sh
# Linux e macOS
export PASSWORD_HASH='scrypt$16384$8$1$...'
velo run server.velo
```

```powershell
# Windows (PowerShell)
$env:PASSWORD_HASH = 'scrypt$16384$8$1$...'
velo run server.velo
```

O cookie da sessão tem `HttpOnly`, então scripts não conseguem lê-lo, `SameSite=Strict`, então outros sites não conseguem usá-lo, e `Secure` quando o endereço é HTTPS, então ele nunca viaja aberto. O cabeçalho `content-security-policy` diz ao navegador para não carregar nada de outros sites e não rodar nenhum script escrito dentro da página.

Este programa guarda tudo na memória, e tudo se perde quando o servidor para. Para guardar de verdade, salve em um arquivo com `fs` e `json`, em uma pasta que o servidor nunca envia para ninguém.

## HTTPS, na internet

A VelloScript responde em HTTP simples no seu próprio computador. Na frente dela fica um programa que cuida do HTTPS e consegue o certificado sozinho. O mais simples é o [Caddy](https://caddyserver.com). Você precisa de um servidor com endereço público, um domínio que aponta para ele e as portas 80 e 443 abertas.

1. Instale o Caddy no servidor e escreva isto em um arquivo chamado `Caddyfile`, com o seu domínio:

   ```
   example.com {
     reverse_proxy 127.0.0.1:8080
   }
   ```

2. Inicie o seu programa com o endereço do site, para os cookies ficarem `Secure` e a conferência da origem usar esse endereço:

   ```sh
   export SITE_URL='https://example.com'
   velo run --release server.velo
   ```

3. Inicie o Caddy na pasta do `Caddyfile`:

   ```sh
   caddy run
   ```

O seu programa continua escutando só em `127.0.0.1`: a internet chega ao Caddy, e o Caddy chega a ele. Deixe a porta 8080 fechada no firewall.

Atrás do Caddy, o endereço do visitante vem em `req.headers["x-forwarded-for"]`. Confie nesse cabeçalho só quando não houver outro jeito de chegar ao seu programa.

Em um serviço de hospedagem que já cuida do HTTPS, o programa geralmente precisa aceitar conexões de fora e usar a porta que o serviço escolhe:

```velo
use http
use env

http.serve(int(env.get("PORT") ?? "8080"), fn(req) => "<h1>Hello!</h1>", host: "0.0.0.0")
```

Use `host: "0.0.0.0"` só ali, ou em uma rede em que você confia.

## Antes de abrir para as pessoas

- Rode o programa como um usuário comum, nunca como administrador (`root`).
- Mantenha a VelloScript, o Node.js, o Caddy e o sistema atualizados.
- Faça uma cópia dos dados em outro lugar, e teste se ela volta.
- Para pagamentos com cartão e dados médicos, ou muitos usuários, use serviços feitos para isso e peça para alguém revisar o sistema.

## Páginas relacionadas

- [Referência da biblioteca padrão](stdlib.html): `http`, `crypto`, `env` e `text`
- [Criptografia pós-quântica](post-quantum.html): criptografar dados para guardar por muitos anos
- [Páginas web em VelloScript](web.html): a página que conversa com o seu servidor
