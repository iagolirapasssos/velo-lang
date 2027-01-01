<!-- translated from docs/functions.md, sha256 ad2a2654209eb963 -->

# Funções

```velo
fn add(a, b) {
  return a + b
}

fn square(x) = x * x          # função de uma linha

fn greet(name: str, greeting: str = "Hello") -> str {
  return "{greeting}, {name}!"
}

print(greet("Ana"))
print(greet("Bo", greeting: "Hi"))    # argumento com nome
```

## Argumentos nomeados e com valor padrão

Os parâmetros podem ter valores padrão. Ao chamar a função, você pode dar nome a qualquer argumento: `area(width: 3, height: 4)`.

Um parâmetro pode separar as partes da lista ou do mapa que recebe, com os mesmos padrões do `let` (veja [Desestruturação](collections.html#destructuring)):

```velo
fn move({x = 0, y = 0} = {}, by: int = 1) = [x + by, y + by]
print(move({x: 5}), move())
print([["a", 1], ["b", 2]].map(([letter, n]) => letter * n))
```

## Qualquer quantidade de argumentos

```velo
fn total(...nums) = sum(nums)   # ...nums é sempre o último parâmetro
total(1, 2, 3)
total(...[4, 5])     # espalha uma lista nos argumentos
```

## Lambdas (funções anônimas)

```velo
let double = x => x * 2
let add = (a, b) => a + b
let shout = fn(text) { return text.upper() + "!" }
[1, 2, 3].map(fn(x) => x * 10)
```

## Closures

As funções se lembram das variáveis em volta delas:

```velo
fn counter() {
  var n = 0
  return fn() {
    n += 1
    return n
  }
}
let next = counter()
next()   # 1
next()   # 2
```

## Pipes

`x |> f` é `f(x)`, e `x |> f(a)` é `f(x, a)`:

```velo
use text
" VelloScript " |> text.strip |> text.upper |> print
```

## Geradores

Uma função marcada com `*` produz valores um de cada vez com `yield`:

```velo
fn* countdown(n) {
  while n > 0 {
    yield n
    n -= 1
  }
}
for x in countdown(3) { print(x) }
```

## Decoradores

Um decorador envolve uma função:

```velo
fn logged(f) = fn(...args) {
  print("calling with {args}")
  return f(...args)
}

@logged
fn add(a, b) = a + b
```

Um decorador da própria linguagem, `@native`, compila uma função de números para WebAssembly: veja [Funções nativas](native.html).

## Verificação de tipos

Quando um parâmetro tem tipo, a VelloScript confere o valor na hora da chamada e mostra um erro claro:

```
Runtime error: TypeError: 'x' should be int but got str "a"
```

Um tipo pode ser básico (`int`, `str`, `[float]`...), uma classe, um enum, `Error`, uma classe do JavaScript como `Date`, um nome criado com `type`, ou uma classe ou enum de um módulo importado com apelido:

```velo
enum Color { Red, Green }
type Id = int | str
fn paint(c: Color, id: Id) = "{id}: {c.name}"
print(paint(Color.Green, 7))   # 7: Green
```

Com `use "./shapes" as s`, escreva `fn area(b: s.Box)`. Um `pub type` também pode ser usado em outros arquivos: `use "./shapes" { Size }` ou `s.Size`. `velo check`, `velo run` e `velo build` leem esses arquivos, então `area(5)`, `area(s.Color.Red)` e uma chamada errada a uma função deles são problemas de tipo antes de o programa rodar.

Use `velo build --release` para tirar essas verificações na versão final.
