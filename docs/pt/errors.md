<!-- translated from docs/errors.md, sha256 de2cbbeedd7f6a35 -->

# Erros

## Erros de compilação

O compilador confere o programa inteiro antes de rodar e mostra o arquivo, a linha e o ponto exato:

```
error: 'totl' is not defined (did you mean 'total'?)
  --> shop.velo:3:7
   2 | let total = 10
   3 | print(totl)
     |       ^
```

Alguns outros erros de compilação:

- **Um tipo que não existe:** `let x: Nada = 1` ou `fn f(x: t.Nada)` (o arquivo de `t` não tem um `Nada` com pub).
- **`extern py` ou `extern cpp` em uma `fn` comum:** eles esperam outro programa, então precisam de uma `async fn` ou do nível principal do arquivo.
- **Uma expressão longa ou profunda demais:** mais de 1 200 níveis, como a soma de milhares de termos em uma linha só. Divida: `var total = 0` e depois `total += ...` em várias linhas.

## Problemas de tipo

Antes de um programa rodar, a VelloScript também procura problemas de tipo: lugares onde um valor nunca vai servir, faça o programa o que fizer. Ela só avisa do que com certeza vai dar errado quando aquela linha rodar, então um programa que funciona não recebe avisos. Ela encontra:

- um valor que não serve para um tipo escrito: `var name: str = "Ana"` e depois `name = 3`, ou `let xs: [int] = ["a"]`
- uma função ou classe chamada com o tipo errado de argumento, com argumentos demais ou sem um que é obrigatório
- um resultado que não serve para o tipo de retorno da função
- contas que não podem dar certo: `"5" - 2`, `nil + 1`, `-{a: 1}`, `nil < 3`
- uma chamada a algo que não é função, como um número
- um método que a classe não tem (`p.lenght()` em um `Point`)

```
warning: Argument 'w' of area should be int, but this is str
  --> shop.velo:5:6
   4 | fn area(w: int, h: int) -> int = w * h
   5 | area("2", 3)
     |      ^
```

Onde a VelloScript não consegue saber o tipo (um parâmetro sem tipo, um valor que vem de JavaScript ou Python, uma classe `pub` que outros arquivos podem estender), ela não diz nada. Os tipos que você escreve fazem o verificador enxergar mais.

- `velo check app.velo` lista todos os problemas e termina com 1, então serve para o CI.
- `velo run` e `velo build` mostram os problemas como avisos e rodam assim mesmo, então os programas que funcionavam continuam funcionando.
- `velo run --strict app.velo` para antes de rodar quando há um problema.

## Lançar e capturar erros

```velo
fn parse_age(text) {
  let n = int(text)
  if n < 0 { throw Error("Age cannot be negative") }
  return n
}

try {
  parse_age("-5")
} catch e {
  print("Problem:", e.message)
} finally {
  print("always runs")
}
```

Você pode lançar qualquer valor: `throw "simple message"` ou `throw Error("message", {code: 42})` (o segundo argumento fica disponível em `e.data`).

`Error` também é um tipo e uma classe que você pode estender. A mensagem vem primeiro, depois os campos da classe:

```velo
class NotFound extends Error { path: str = "" }

try { throw NotFound("no such file", "a.txt") } catch e {
  if e is NotFound { print(e.path, e.message) }   # a.txt no such file
  print(e is Error, e)                            # true NotFound: no such file
}
```

## Erros durante a execução

Erros que acontecem enquanto o programa roda mostram a linha em VelloScript:

```
Runtime error: IndexError: Index 5 is out of range (size 2)
  --> list.velo:3
   3 |   return xs[a + b]
```

### Erros comuns durante a execução

| Erro | Quando acontece | O que fazer |
|---|---|---|
| `Index 5 is out of range (size 2)` | ler ou mudar um item de lista que não existe | confira o tamanho com `len(xs)` |
| `Cannot do text "5" - int.` | conta com texto (`"5" - 2`, `"5" / 2`) | transforme o texto em número antes: `int("5") - 2` |
| `Cannot do nil + int.` | conta com um valor que falta (`nil + 1`) | descubra onde ele deveria receber o valor, ou use `x ?? 0` |
| `'s' should be an exact int, but ... is past 9007199254740991` | uma variável, um parâmetro ou um resultado `int` passou de 2^53 | use `bigint()` para números grandes exatos, ou `float` |
| `'x' should be float but got str "a"` | um campo, uma variável ou um parâmetro com tipo recebeu outro tipo | passe o tipo certo, ou mude o tipo que você escreveu |
| `Cannot compare text "5" < int.` | comparar texto com número, ou qualquer coisa com `nil` (`nil < 1`, `sorted([3, "10"])`) | compare número com número e texto com texto |
| `sqrt() needs a number, not nil.` | `sqrt`, `abs`, `round`, `floor`, `ceil` e `sign` receberam texto ou `nil` | passe um número |

`+` com texto continua juntando: `"score: " + 10` é `score: 10`, e `"ab" * 3` repete o texto.

## assert e panic

```velo
let items = [3, 1, 2]
assert(len(items) > 0, "items must not be empty")

fn check_age(age) {
  if age < 0 { panic("age can never be negative") }   # para o programa
  return age
}
print(check_age(30))
```
