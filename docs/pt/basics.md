<!-- translated from docs/basics.md, sha256 05bca43cee595eee -->

# Básico

## Comentários

```velo
# Um comentário vai até o fim da linha
#[ Um comentário em bloco
   pode ocupar várias linhas ]#
```

## Variáveis

Use `let` para valores que nunca mudam e `var` para valores que mudam.

```velo
let name = "Ana"       # constante
var score = 0          # variável
score += 10
```

Mudar um `let` é erro de compilação, então os enganos aparecem antes de o programa rodar:

```
error: Cannot change 'name' because it was declared with 'let'. Use 'var' for values that change.
```

Anotar o tipo é opcional. Quando há um tipo, o compilador confere os valores literais e o programa confere os valores enquanto roda:

```velo
let age: int = 30
var price: float = 9.99
let tags: [str] = ["new", "sale"]
let maybe: int? = nil
```

## Tipos

| Tipo | Exemplos |
|---|---|
| `int` | `42`, `-7`, `1_000_000`, `0xff`, `0b1010` |
| `float` | `3.14`, `2.5e-3` |
| `str` | `"hello"`, `'single'`, `"""multi line"""`, `r"raw\n"` |
| `bool` | `true`, `false` |
| `nil` | `nil` (sem valor) |
| `list` | `[1, 2, 3]` |
| `map` | `{name: "Ana", age: 30}` |
| `set` | `set([1, 2, 3])` |
| `fn` | `fn(x) => x * 2` |

Use `type(x)` para saber o nome do tipo e `x is int` para testar.

## Textos

Coloque qualquer expressão entre `{}` para inserir o valor dela em um texto. Ponha um formato depois de `:`.

```velo
let item = "coffee"
let price = 4.5
print("One {item} costs ${price:.2f}")      # One coffee costs $4.50
print("[{42:>6}] [{7:03d}] [{0.25:%}]")     # [    42] [007] [25%]
print("Use \{ and \} for literal braces")
```

Formatos: `.2f` casas decimais, `d` inteiro, `x`/`X` hexadecimal, `b` binário, `o` octal, `e` científico, `%` porcentagem, `>10` / `<10` / `^10` alinhamento, `010` zeros à esquerda.

O código dentro de `{...}` pode ter textos próprios, com os seus próprios `{...}`: `"<ul>{names.map(n => "<li>{n}</li>").join("")}</ul>"`.

Métodos úteis de texto: `upper()`, `lower()`, `strip()`, `title()`, `capitalize()`, `split(",")`, `words()`, `lines()`, `chars()`, `contains(x)`, `starts_with(x)`, `ends_with(x)`, `replace_all(a, b)`, `find(x)`, `count(x)`, `reverse()`, `is_digit()`, `center(n)`.

Dá para pegar uma letra ou um pedaço do texto pelo índice: `s[0]`, `s[-1]`, `s[1:4]`, `s[::-1]`.

## Números e operadores

| Operador | Significado | Exemplo |
|---|---|---|
| `+ - *` | soma, subtração, multiplicação | `2 + 3 * 4` é `14` |
| `/` | divisão (sempre exata) | `7 / 2` é `3.5` |
| `//` | divisão inteira | `7 // 2` é `3` |
| `%` | resto (sempre positivo quando o divisor é positivo) | `-7 % 3` é `2` |
| `**` | potência | `2 ** 10` é `1024` |
| `== !=` | igual, diferente (compara listas e mapas pelo conteúdo) | `[1, 2] == [1, 2]` |
| `< > <= >=` | comparação | |
| `and or not` | lógica (também `&&`, `\|\|`, `!`) | |
| `??` | valor padrão quando é nil | `name ?? "anonymous"` |
| `?.` | acesso seguro | `user?.address?.city` |
| `in`, `not in` | se está dentro | `"a" in "cat"` |
| `is` | teste de tipo | `x is str`, `f is fn`, `m is map` |
| `\|>` | passa um valor para uma função | `x \|> double \|> print` |
| `..` `..=` | intervalos | `1..5` (1 a 4), `1..=5` (1 a 5) |
| `& \| ^ ~ << >> >>>` | operações com bits (`>>>` preenche com zeros) | `-1 >>> 28` é `15` |
| `= += -= *= /= //= %= **=` | dá um valor, ou muda o que já existe | `n += 1` |
| `&= \|= ^= <<= >>= >>>=` | o mesmo, com operações de bits | `flags \|= 4` |
| `??=` | dá um valor só quando não há nenhum (nil) | `cache[k] ??= work(k)` |
| `a ? b : c` | ternário | |

`==` olha dentro de listas e mapas. `same(a, b)` diz se são exatamente a mesma lista ou o mesmo mapa: `[1] == [1]` é verdadeiro e `same([1], [1])` é falso.

`+` junta textos e listas, e `*` repete: `"ab" * 3`, `[0] * 5`.

Conta precisa de número. Texto e `nil` não são números, então `"5" - 2` e `nil + 1` param o programa com uma mensagem clara em vez de adivinhar uma resposta. Transforme texto em número com `int("5")` ou `float("2.5")`, e dê um valor padrão ao que faltar com `x ?? 0`. (Antes da VelloScript 1.5, `"5" - 2` dava 3 e `nil + 1` dava 1.)

O mesmo vale para comparações: número se compara com número e texto com texto, então `nil < 1`, `"5" < 6` e `sorted([3, "10", 2])` também são erros. `/` sempre dá o quociente exato, também para bigints (`bigint(7) / 2` é `3.5`); `//` dá a parte inteira.

Números têm alguns métodos: `5.abs()`, `3.7.round()`, `4.is_even()`, `3.times(f)`, `n.to_str()`.

### Ordem das contas

A VelloScript calcula uma expressão da esquerda para a direita, como JavaScript e Python: em `x + f()`, `x` é lido antes de `f()` rodar. Em uma atribuição, o lugar à esquerda vem primeiro: em `f()[1] = g()`, `f()` roda antes de `g()`, como em JavaScript (Python roda `g()` primeiro).

### Números inteiros muito grandes

Números comuns são exatos até 9007199254740991 (2^53 - 1). Depois disso perdem dígitos. Um valor que uma função ou variável declara como `int` é conferido: quando passa do limite, o programa para com uma mensagem clara em vez de seguir com um número errado. Para números exatos de qualquer tamanho, use `bigint`:

```velo
let big = bigint(2) ** bigint(100)
print(big + bigint(1))                       # 1267650600228229401496703205377
print(bigint("123456789012345678901234567890") * bigint(3))
```

### Verdadeiro e falso

Em `if`, `while`, `not`, `and` e `or`, estes valores contam como falso: `false`, `nil`, `0`, texto vazio `""`, e listas, mapas e conjuntos vazios. Todo o resto conta como verdadeiro. `bool(x)` dá a mesma resposta.

`a or b` dá `a` quando ele conta como verdadeiro e `b` caso contrário, o que serve bem para valores padrão; `a and b` dá `a` quando ele conta como falso e `b` caso contrário:

```velo
let items = []
print(items or ["nothing yet"])   # ["nothing yet"]
print("" or "anonymous")          # anonymous
```

## Mostrar e ler

```velo
print("a", "b", sep: "-")   # a-b
print("no newline", end: "")
let answer = input("Your answer: ")
let n = int(input("A number: "))
```

## Converter valores

`int("42")`, `float("2.5")`, `str(10)`, `bool([])` (falso), `list("abc")`, `set([1, 1, 2])`, `round(3.14159, 2)`.
