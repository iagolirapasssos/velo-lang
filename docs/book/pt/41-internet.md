# Conversar pela internet

Quando você abre uma página, o seu navegador manda um texto a outro computador, e esse computador responde com outro texto. É só isso. Um **cliente** pergunta, um **servidor** responde. As regras dessa conversa se chamam **HTTP**.

## A conversa por dentro

Um pedido e uma resposta, como de fato viajam:

```
GET /livros/7 HTTP/1.1
Host: biblioteca.exemplo.com
Accept: application/json
```

```
HTTP/1.1 200 OK
Content-Type: application/json

{"id": 7, "titulo": "Dom Casmurro"}
```

O pedido tem um **método**, que diz a intenção, e um **caminho**, que diz sobre o quê:

| Método | Intenção |
|---|---|
| `GET` | ler, sem mudar nada |
| `POST` | criar |
| `PUT` / `PATCH` | trocar / mudar uma parte |
| `DELETE` | apagar |

A resposta tem um **código**. O primeiro algarismo conta a história: 2 deu certo, 3 vá a outro endereço, 4 o erro foi seu (404 é "não existe"), 5 o erro foi do servidor.

## Perguntar

```velo live
use http
let r = await http.get("https://api.github.com/repos/iagolirapasssos/velo-lang")
print(r.status, r.ok)
if r.ok { print("{r.json.name}, em {r.json.language}, criada em {r.json.created_at[0:10]}") }
```

Aqui na página, o navegador só deixa ler servidores que permitem isso. No seu computador, com `velo run`, não há esse limite.

Um pedido sério se prepara para tudo o que o capítulo 40 ensinou:

```velo live
use http
use async

async fn buscar(url) {
  try {
    let r = await async.timeout(http.get(url), 5)
    if not r.ok { return {erro: "o servidor respondeu {r.status}"} }
    return {dados: r.json}
  } catch e { return {erro: "sem resposta: {e.message}"} }
}
print(await buscar("https://api.github.com/repos/iagolirapasssos/nao-existe"))
```

## Responder: o seu primeiro servidor

```velo static
use http

let servidor = http.serve(8080, fn(pedido) => "<h1>Olá, {pedido.query.nome ?? "visitante"}!</h1>")
print("Abra http://localhost:{servidor.port}/?nome=Ana")
```

Rode com `velo run servidor.velo` e abra o endereço. O seu computador acabou de responder a um navegador. `localhost` é "este computador mesmo", então por enquanto só você o vê.

## Uma API de tarefas

Uma **API** é um servidor feito para ser usado por outros programas. Em vez de páginas, ele responde dados. Vamos escrever uma e testá-la no mesmo programa, fazendo os dois papéis:

```velo term
use http
use json

var tarefas = []
var proximo_id = 1

fn dar(codigo, dados) = {status: codigo, type: "application/json", body: json.stringify(dados)}

fn responder(p) {
  let partes = p.path.split("/").filter(x => x != "")
  if partes == [] or partes[0] != "tarefas" { return dar(404, {erro: "não existe"}) }

  if len(partes) == 1 {
    if p.method == "GET" { return dar(200, tarefas) }
    if p.method == "POST" {
      let texto = p.json()?.texto
      if texto is not str or texto.strip() == "" { return dar(400, {erro: "falta o texto"}) }
      let nova = {id: proximo_id, texto: texto.strip(), feita: false}
      proximo_id += 1
      tarefas.append(nova)
      return dar(201, nova)
    }
  }
  if len(partes) == 2 {
    let i = tarefas.map(t => str(t.id)).index_of(partes[1])
    if i < 0 { return dar(404, {erro: "tarefa não encontrada"}) }
    if p.method == "PATCH" { tarefas[i].feita = true; return dar(200, tarefas[i]) }
    if p.method == "DELETE" { tarefas.remove_at(i); return {status: 204, body: ""} }
  }
  return dar(405, {erro: "método não permitido"})
}

let servidor = http.serve(8765, responder)
let base = "http://localhost:8765/tarefas"

for corpo in [{texto: "estudar HTTP"}, {texto: "regar as plantas"}, {texto: "  "}] {
  let r = await http.post(base, corpo)
  print("POST  ", r.status, r.json)
}
print("PATCH ", (await http.request("PATCH", base + "/1")).json)
print("DELETE", (await http.request("DELETE", base + "/2")).status)
print("GET   ", (await http.get(base)).json)
print("GET   ", (await http.get(base + "/99")).status)
servidor.stop()
```

```out
POST   201 {id: 1, texto: "estudar HTTP", feita: false}
POST   201 {id: 2, texto: "regar as plantas", feita: false}
POST   400 {erro: "falta o texto"}
PATCH  {id: 1, texto: "estudar HTTP", feita: true}
DELETE 204
GET    [{id: 1, texto: "estudar HTTP", feita: true}]
GET    404
```

Observe o que faz dela uma API educada:

- O **caminho** diz a coisa (`/tarefas/1`), e o **método**, a ação.
- O **código** diz a verdade: 201 criou, 400 pedido ruim, 404 não existe.
- Nada que vem de fora é aceito sem conferir.

Essa função `responder` recebe um pedido e devolve uma resposta. É uma função pura, ou quase, e por isso fácil de testar mesmo sem rede.

## Guardar entre uma execução e outra

Nossa API esquece tudo ao parar. Junte o capítulo 37: carregue `tarefas.json` ao começar e grave a cada mudança. Quando houver muitos dados, ou muita gente mudando ao mesmo tempo, é hora de um **banco de dados**, um programa especializado em guardar, procurar e não perder nada.

## Páginas que mostram o que os outros escreveram

Cuidado com este servidor de recados:

```velo
let recado = "Oi! <script>roubar()</script>"
print("<li>{recado}</li>")
```

```out
<li>Oi! <script>roubar()</script></li>
```

Se isso for para a página, o navegador de **todas** as visitas roda o que o visitante escreveu. Texto de fora precisa ser mostrado como texto:

```velo
use text
let recado = "Oi! <script>roubar()</script>"
print("<li>{text.escape_html(recado)}</li>")
```

```out
<li>Oi! &lt;script&gt;roubar()&lt;/script&gt;</li>
```

Esse ataque se chama XSS e está entre os mais comuns do mundo. O capítulo 50 é inteiro sobre defesas.

## Pôr no ar

Um servidor precisa de um computador ligado o tempo todo, com endereço público e conexão criptografada (o `https`). Há serviços que cuidam disso. O [guia de servidores](../server.html) mostra o caminho completo, com senhas e sessões.

E lembre-se: se o seu site só **mostra** coisas, não precisa de servidor próprio. Uma página pronta, publicada de graça no GitHub Pages, resolve. Este livro é assim.

## Exercícios

**1.** Que método e que código você usaria para: (a) ler o perfil 5; (b) criar um comentário; (c) pedir algo sem estar identificado; (d) quando o servidor teve um defeito?

<details><summary>Ver resposta</summary>

(a) `GET /perfis/5`, 200. (b) `POST /comentarios`, 201. (c) 401. (d) 500.

</details>

**2.** Escreva `ler_endereco(url)`, que separa o caminho e os parâmetros de um endereço, sem usar módulos.

<details><summary>Ver resposta</summary>

```velo
fn ler_endereco(url) {
  let [caminho, consulta = ""] = url.split("?")
  var parametros = {}
  for par in consulta.split("&").filter(x => x != "") {
    let [chave, valor = ""] = par.split("=")
    parametros[chave] = valor
  }
  return {caminho, parametros}
}
print(ler_endereco("/busca?q=velo&pagina=2"), ler_endereco("/inicio"))
```

```out
{caminho: "/busca", parametros: {q: "velo", pagina: "2"}} {caminho: "/inicio", parametros: {}}
```

De verdade, use o módulo `url`, que também trata espaços e acentos.

</details>

**3.** Acrescente à API um caminho `GET /tarefas?feitas=sim`, que devolve só as feitas.

<details><summary>Ver resposta</summary>

No `GET` da lista:

```velo static
if p.method == "GET" {
  return dar(200, p.query.feitas == "sim" ? tarefas.filter(t => t.feita) : tarefas)
}
```

</details>

## Resumo

- Um cliente pergunta, um servidor responde: método, caminho, código e corpo.
- Uma API usa o caminho para a coisa e o método para a ação.
- Confira tudo o que vem de fora, e escape tudo o que vai para uma página.
