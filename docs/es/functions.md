<!-- translated from docs/functions.md, sha256 ad2a2654209eb963 -->

# Funciones

```velo
fn add(a, b) {
  return a + b
}

fn square(x) = x * x          # función de una línea

fn greet(name: str, greeting: str = "Hello") -> str {
  return "{greeting}, {name}!"
}

print(greet("Ana"))
print(greet("Bo", greeting: "Hi"))    # argumento con nombre
```

## Argumentos con nombre y con valor por defecto

Los parámetros pueden tener valores por defecto. Al llamar a la función, puedes dar nombre a cualquier argumento: `area(width: 3, height: 4)`.

Un parámetro puede separar las partes de la lista o del mapa que recibe, con los mismos patrones de `let` (mira [Desestructuración](collections.html#destructuring)):

```velo
fn move({x = 0, y = 0} = {}, by: int = 1) = [x + by, y + by]
print(move({x: 5}), move())
print([["a", 1], ["b", 2]].map(([letter, n]) => letter * n))
```

## Cualquier cantidad de argumentos

```velo
fn total(...nums) = sum(nums)   # ...nums es siempre el último parámetro
total(1, 2, 3)
total(...[4, 5])     # reparte una lista en los argumentos
```

## Lambdas (funciones anónimas)

```velo
let double = x => x * 2
let add = (a, b) => a + b
let shout = fn(text) { return text.upper() + "!" }
[1, 2, 3].map(fn(x) => x * 10)
```

## Closures

Las funciones recuerdan las variables que las rodean:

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

`x |> f` es `f(x)`, y `x |> f(a)` es `f(x, a)`:

```velo
use text
" VelloScript " |> text.strip |> text.upper |> print
```

## Generadores

Una función marcada con `*` produce valores uno a la vez con `yield`:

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

Un decorador envuelve una función:

```velo
fn logged(f) = fn(...args) {
  print("calling with {args}")
  return f(...args)
}

@logged
fn add(a, b) = a + b
```

Un decorador del propio lenguaje, `@native`, compila una función de números a WebAssembly: mira [Funciones nativas](native.html).

## Revisión de tipos

Cuando un parámetro tiene tipo, VelloScript revisa el valor al llamar a la función y muestra un error claro:

```
Runtime error: TypeError: 'x' should be int but got str "a"
```

Un tipo puede ser básico (`int`, `str`, `[float]`...), una clase, un enum, `Error`, una clase de JavaScript como `Date`, un nombre creado con `type`, o una clase o un enum de un módulo importado con un apodo:

```velo
enum Color { Red, Green }
type Id = int | str
fn paint(c: Color, id: Id) = "{id}: {c.name}"
print(paint(Color.Green, 7))   # 7: Green
```

Con `use "./shapes" as s`, escribe `fn area(b: s.Box)`. Un `pub type` también se puede usar en otros archivos: `use "./shapes" { Size }` o `s.Size`. `velo check`, `velo run` y `velo build` leen esos archivos, así que `area(5)`, `area(s.Color.Red)` y una llamada equivocada a una de sus funciones son problemas de tipo antes de que el programa se ejecute.

Usa `velo build --release` para quitar estas revisiones en la versión final.
