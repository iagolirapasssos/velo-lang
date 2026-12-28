<!-- translated from docs/basics.md, sha256 05bca43cee595eee -->

# Lo básico

## Comentarios

```velo
# Un comentario llega hasta el final de la línea
#[ Un comentario en bloque
   puede ocupar varias líneas ]#
```

## Variables

Usa `let` para valores que nunca cambian y `var` para valores que cambian.

```velo
let name = "Ana"       # constante
var score = 0          # variable
score += 10
```

Cambiar un `let` es un error de compilación, así que los descuidos aparecen antes de que el programa se ejecute:

```
error: Cannot change 'name' because it was declared with 'let'. Use 'var' for values that change.
```

Anotar el tipo es opcional. Cuando hay un tipo, el compilador revisa los valores literales y el programa revisa los valores mientras se ejecuta:

```velo
let age: int = 30
var price: float = 9.99
let tags: [str] = ["new", "sale"]
let maybe: int? = nil
```

## Tipos

| Tipo | Ejemplos |
|---|---|
| `int` | `42`, `-7`, `1_000_000`, `0xff`, `0b1010` |
| `float` | `3.14`, `2.5e-3` |
| `str` | `"hello"`, `'single'`, `"""multi line"""`, `r"raw\n"` |
| `bool` | `true`, `false` |
| `nil` | `nil` (sin valor) |
| `list` | `[1, 2, 3]` |
| `map` | `{name: "Ana", age: 30}` |
| `set` | `set([1, 2, 3])` |
| `fn` | `fn(x) => x * 2` |

Usa `type(x)` para saber el nombre del tipo y `x is int` para comprobarlo.

## Textos

Pon cualquier expresión entre `{}` para insertar su valor en un texto. Pon un formato después de `:`.

```velo
let item = "coffee"
let price = 4.5
print("One {item} costs ${price:.2f}")      # One coffee costs $4.50
print("[{42:>6}] [{7:03d}] [{0.25:%}]")     # [    42] [007] [25%]
print("Use \{ and \} for literal braces")
```

Formatos: `.2f` decimales, `d` entero, `x`/`X` hexadecimal, `b` binario, `o` octal, `e` científico, `%` porcentaje, `>10` / `<10` / `^10` alineación, `010` ceros a la izquierda.

El código dentro de `{...}` puede tener textos propios, con sus propios `{...}`: `"<ul>{names.map(n => "<li>{n}</li>").join("")}</ul>"`.

Métodos útiles de texto: `upper()`, `lower()`, `strip()`, `title()`, `capitalize()`, `split(",")`, `words()`, `lines()`, `chars()`, `contains(x)`, `starts_with(x)`, `ends_with(x)`, `replace_all(a, b)`, `find(x)`, `count(x)`, `reverse()`, `is_digit()`, `center(n)`.

Puedes tomar una letra o un trozo del texto por su índice: `s[0]`, `s[-1]`, `s[1:4]`, `s[::-1]`.

## Números y operadores

| Operador | Significado | Ejemplo |
|---|---|---|
| `+ - *` | suma, resta, multiplicación | `2 + 3 * 4` es `14` |
| `/` | división (siempre exacta) | `7 / 2` es `3.5` |
| `//` | división entera | `7 // 2` es `3` |
| `%` | resto (siempre positivo cuando el divisor es positivo) | `-7 % 3` es `2` |
| `**` | potencia | `2 ** 10` es `1024` |
| `== !=` | igual, distinto (compara listas y mapas por su contenido) | `[1, 2] == [1, 2]` |
| `< > <= >=` | comparación | |
| `and or not` | lógica (también `&&`, `\|\|`, `!`) | |
| `??` | valor por defecto cuando es nil | `name ?? "anonymous"` |
| `?.` | acceso seguro | `user?.address?.city` |
| `in`, `not in` | si está dentro | `"a" in "cat"` |
| `is` | comprobación de tipo | `x is str`, `f is fn`, `m is map` |
| `\|>` | pasa un valor a una función | `x \|> double \|> print` |
| `..` `..=` | rangos | `1..5` (1 a 4), `1..=5` (1 a 5) |
| `& \| ^ ~ << >> >>>` | operaciones con bits (`>>>` rellena con ceros) | `-1 >>> 28` es `15` |
| `= += -= *= /= //= %= **=` | da un valor, o cambia el que ya hay | `n += 1` |
| `&= \|= ^= <<= >>= >>>=` | lo mismo, con operaciones de bits | `flags \|= 4` |
| `??=` | da un valor solo cuando no hay ninguno (nil) | `cache[k] ??= work(k)` |
| `a ? b : c` | ternario | |

`==` mira dentro de listas y mapas. `same(a, b)` dice si son exactamente la misma lista o el mismo mapa: `[1] == [1]` es verdadero y `same([1], [1])` es falso.

`+` une textos y listas, y `*` repite: `"ab" * 3`, `[0] * 5`.

Las cuentas necesitan números. Los textos y `nil` no son números, así que `"5" - 2` y `nil + 1` detienen el programa con un mensaje claro en lugar de adivinar una respuesta. Convierte texto en número con `int("5")` o `float("2.5")`, y da un valor por defecto a lo que falte con `x ?? 0`. (Antes de VelloScript 1.5, `"5" - 2` daba 3 y `nil + 1` daba 1.)

Lo mismo vale para las comparaciones: un número se compara con un número y un texto con un texto, así que `nil < 1`, `"5" < 6` y `sorted([3, "10", 2])` también son errores. `/` siempre da el cociente exacto, también para bigints (`bigint(7) / 2` es `3.5`); `//` da la parte entera.

Los números tienen algunos métodos: `5.abs()`, `3.7.round()`, `4.is_even()`, `3.times(f)`, `n.to_str()`.

### Orden de las cuentas

VelloScript calcula una expresión de izquierda a derecha, como JavaScript y Python: en `x + f()`, `x` se lee antes de que `f()` se ejecute. En una asignación, el lugar de la izquierda va primero: en `f()[1] = g()`, `f()` se ejecuta antes que `g()`, como en JavaScript (Python ejecuta `g()` primero).

### Números enteros muy grandes

Los números comunes son exactos hasta 9007199254740991 (2^53 - 1). Después pierden dígitos. Un valor que una función o variable declara como `int` se revisa: cuando pasa del límite, el programa se detiene con un mensaje claro en lugar de seguir con un número equivocado. Para números exactos de cualquier tamaño, usa `bigint`:

```velo
let big = bigint(2) ** bigint(100)
print(big + bigint(1))                       # 1267650600228229401496703205377
print(bigint("123456789012345678901234567890") * bigint(3))
```

### Verdadero y falso

En `if`, `while`, `not`, `and` y `or`, estos valores cuentan como falso: `false`, `nil`, `0`, el texto vacío `""`, y las listas, los mapas y los conjuntos vacíos. Todo lo demás cuenta como verdadero. `bool(x)` da la misma respuesta.

`a or b` da `a` cuando cuenta como verdadero y `b` en caso contrario, lo que sirve bien para valores por defecto; `a and b` da `a` cuando cuenta como falso y `b` en caso contrario:

```velo
let items = []
print(items or ["nothing yet"])   # ["nothing yet"]
print("" or "anonymous")          # anonymous
```

## Mostrar y leer

```velo
print("a", "b", sep: "-")   # a-b
print("no newline", end: "")
let answer = input("Your answer: ")
let n = int(input("A number: "))
```

## Convertir valores

`int("42")`, `float("2.5")`, `str(10)`, `bool([])` (falso), `list("abc")`, `set([1, 1, 2])`, `round(3.14159, 2)`.
