<!-- translated from docs/circular-modules.md, sha256 f5a9c1c9ecfc2f7d -->

# Módulos circulares

Dois arquivos formam um círculo quando cada um usa o outro, direto ou passando por mais arquivos. Esta página mostra o que acontece então, como a VelloScript acha o círculo e quatro jeitos de desfazê-lo.

## Como um arquivo é carregado

`use "./b" as b` no topo de um arquivo quer dizer: carregue `b.velo`, rode até a última linha e só então continue. Cada arquivo roda **uma vez**, não importa quantos arquivos o usem. O segundo `use` recebe os mesmos nomes de novo:

```velo
# settings.velo
print("settings loaded")
pub let NAME = "Shop"
```

```velo
# header.velo
use "./settings" as settings
pub fn header() = "== " + settings.NAME + " =="
```

```velo
# main.velo
use "./settings" as settings
use "./header" as h
print(h.header(), settings.NAME)
```

`settings loaded` aparece uma vez só. Dois arquivos que usam o mesmo terceiro arquivo não são um círculo: todas as linhas apontam para baixo, e sempre há um arquivo que pode ir primeiro.

## O que é um círculo

```velo
# customer.velo
use "./order" as order
pub fn name_of(c) = c.name
pub fn total(c) = sum([order.price(o) for o in c.orders])
```

```velo
# order.velo
use "./customer" as customer
pub fn price(o) = o.price
pub fn label(o) = customer.name_of(o.customer) + ": " + str(o.price)
```

`customer.velo` espera `order.velo` terminar, e `order.velo` espera `customer.velo`. Nenhum arquivo pode ir primeiro. `velo run` e `velo build` param antes de o programa começar, e mostram o círculo inteiro e a linha que o fecha:

```
error: Circular use: customer.velo -> order.velo -> customer.velo. Each file waits for the other one, so none of them can start. Put what they share in a third file, or load one of them inside a function with 'await use'
  --> order.velo:2:1
   1 | # order.velo
   2 | use "./customer" as customer
     | ^
   3 | pub fn price(o) = o.price
```

Até a versão 1.10.0 essa mensagem não existia: o programa terminava sem mostrar nada.

## Como o compilador acha o círculo

Os arquivos são os pontos de um grafo, e cada `use` é uma seta. O compilador segue as setas com uma busca em profundidade e dá a cada arquivo um de três estados: não visto, **aberto** (a busca ainda está dentro dele) ou **pronto**. Uma seta para um arquivo pronto não tem problema. Uma seta para um arquivo ainda aberto fecha um círculo, e os arquivos abertos desde ele são o círculo.

A mesma técnica em poucas linhas, para um grafo seu:

```velo
fn find_circle(uses) {
  let state = {}
  var path = []
  fn visit(file) {
    state[file] = "open"
    path.push(file)
    for other in uses[file] ?? [] {
      if state[other] == "open" { return path[path.indexOf(other):] + [other] }
      if state[other] == nil {
        let found = visit(other)
        if found != nil { return found }
      }
    }
    path.pop()
    state[file] = "done"
    return nil
  }
  for file in keys(uses) {
    if state[file] == nil {
      let found = visit(file)
      if found != nil { return found }
    }
  }
  return nil
}

print(find_circle({main: ["a", "b"], a: ["c"], b: ["c"], c: []}))   # nil
print(find_circle({main: ["a"], a: ["b"], b: ["c"], c: ["a"]}))     # ["a", "b", "c", "a"]
```

Cada arquivo e cada seta são visitados uma vez, então continua rápido em programas grandes.

## Quatro jeitos de desfazer um círculo

### 1. Leve o que eles dividem para um terceiro arquivo

É a melhor escolha na maioria das vezes. No exemplo, `order.velo` só quer o nome do cliente, então essa função ganha um arquivo que não usa ninguém:

```velo
# names.velo
pub fn name_of(c) = c.name
```

```velo
# order.velo
use "./names" { name_of }
pub fn price(o) = o.price
pub fn label(o) = name_of(o.customer) + ": " + str(o.price)
```

```velo
# customer.velo
use "./order" as order
pub fn total(c) = sum([order.price(o) for o in c.orders])
```

É também o caminho para classes, enums e tipos de que vários arquivos precisam: um arquivo como `types.velo`, sem `use` dos outros.

### 2. Receba como argumento

O arquivo de baixo não precisa saber quem o chama. Ele recebe o valor, ou uma função:

```velo
# order.velo
pub fn price(o) = o.price
pub fn label(o, name_of) = name_of(o.customer) + ": " + str(o.price)
```

```velo
# customer.velo
use "./order" as order
pub fn name_of(c) = c.name
pub fn labels(c) = [order.label(o, name_of) for o in c.orders]
```

### 3. Carregue só quando precisar

`await use` dentro de uma função roda quando a função é chamada. A essa altura os dois arquivos já estão prontos, então não há círculo no começo:

```velo
# app.velo
pub fn title() = "Notes"
pub async fn edit(text) {
  let editor = await use "./editor"
  return editor.open(text)
}
```

```velo
# editor.velo
use "./app" as app
pub fn open(text) = app.title() + ": " + text
```

```velo
# main.velo
use "./app" as app
print(await app.edit("hello"))
```

Deixe o `await use` dentro da função. No topo de `app.velo` ele esperaria `editor.velo` antes de `app.velo` terminar, o que é o mesmo círculo, e este o compilador não procura.

### 4. Junte os dois arquivos

Quando dois arquivos não fazem nada um sem o outro, talvez sejam um arquivo só. Dentro de um arquivo, as funções podem se chamar em qualquer ordem:

```velo
fn is_even(n) = n == 0 or is_odd(n - 1)
fn is_odd(n) = n != 0 and is_even(n - 1)
print(is_even(10))
```

## Qual escolher

| O que acontece | O que fazer |
|---|---|
| Os dois arquivos precisam da mesma função, constante, classe ou tipo | um terceiro arquivo |
| O arquivo de baixo precisa de uma coisa de quem o chama | um argumento |
| Um arquivo é grande, ou só é usado às vezes | `await use` dentro de uma função |
| Os arquivos sempre mudam juntos | um arquivo só |

## Como evitar círculos

- Pense nos seus arquivos em camadas: a página ou os comandos em cima, as regras do programa no meio, pequenas ferramentas e tipos embaixo. Um arquivo usa só as camadas abaixo dele.
- Não use `main.velo` em outro arquivo. O que os outros precisam vai para um arquivo próprio.
- Cuidado com um arquivo que reúne todos os outros. Os arquivos que ele reúne devem se usar diretamente, não por meio dele.

## Em páginas montadas pelo Vite

O [Vite](web.html) carrega os arquivos como os módulos do JavaScript, e aceita um círculo quando os nomes só são usados dentro de funções que rodam depois. Um valor lido enquanto os arquivos ainda carregam não está pronto: pode vir `nil` na página montada, ou parar com `Cannot access ... before initialization`. Como um projeto assim pode funcionar, `velo check` não reclama de círculos; `velo run` e `velo build` reclamam. Os quatro jeitos acima também funcionam no Vite, e um programa sem círculos funciona em qualquer lugar.
