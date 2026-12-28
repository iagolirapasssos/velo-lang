<!-- translated from docs/errors.md, sha256 de2cbbeedd7f6a35 -->

# Errores

## Errores de compilación

El compilador revisa el programa entero antes de ejecutarlo y muestra el archivo, la línea y el punto exacto:

```
error: 'totl' is not defined (did you mean 'total'?)
  --> shop.velo:3:7
   2 | let total = 10
   3 | print(totl)
     |       ^
```

Algunos otros errores de compilación:

- **Un tipo que no existe:** `let x: Nada = 1` o `fn f(x: t.Nada)` (el archivo de `t` no tiene un `Nada` con pub).
- **`extern py` o `extern cpp` en una `fn` común:** esperan a otro programa, así que necesitan una `async fn` o el nivel principal del archivo.
- **Una expresión demasiado larga o profunda:** más de 1 200 niveles, como la suma de miles de términos en una sola línea. Divídela: `var total = 0` y después `total += ...` en varias líneas.

## Problemas de tipo

Antes de ejecutar un programa, VelloScript también busca problemas de tipo: lugares donde un valor nunca puede servir, haga lo que haga el programa. Solo avisa de lo que con seguridad saldrá mal cuando esa línea se ejecute, así que un programa que funciona no recibe avisos. Encuentra:

- un valor que no sirve para un tipo escrito: `var name: str = "Ana"` y después `name = 3`, o `let xs: [int] = ["a"]`
- una función o clase llamada con el tipo equivocado de argumento, con demasiados argumentos o sin uno que es obligatorio
- un resultado que no sirve para el tipo de retorno de la función
- cuentas que no pueden salir bien: `"5" - 2`, `nil + 1`, `-{a: 1}`, `nil < 3`
- una llamada a algo que no es una función, como un número
- un método que la clase no tiene (`p.lenght()` en un `Point`)

```
warning: Argument 'w' of area should be int, but this is str
  --> shop.velo:5:6
   4 | fn area(w: int, h: int) -> int = w * h
   5 | area("2", 3)
     |      ^
```

Donde VelloScript no puede saber el tipo (un parámetro sin tipo, un valor que viene de JavaScript o Python, una clase `pub` que otros archivos pueden extender), no dice nada. Los tipos que escribes hacen que el revisor vea más.

- `velo check app.velo` lista todos los problemas y termina con 1, así que sirve para la CI.
- `velo run` y `velo build` muestran los problemas como avisos y ejecutan igual, así que los programas que funcionaban siguen funcionando.
- `velo run --strict app.velo` se detiene antes de ejecutar cuando hay un problema.

## Lanzar y capturar errores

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

Puedes lanzar cualquier valor: `throw "simple message"` o `throw Error("message", {code: 42})` (el segundo argumento queda disponible en `e.data`).

`Error` también es un tipo y una clase que puedes extender. El mensaje va primero, después los campos de la clase:

```velo
class NotFound extends Error { path: str = "" }

try { throw NotFound("no such file", "a.txt") } catch e {
  if e is NotFound { print(e.path, e.message) }   # a.txt no such file
  print(e is Error, e)                            # true NotFound: no such file
}
```

## Errores durante la ejecución

Los errores que ocurren mientras el programa se ejecuta muestran la línea en VelloScript:

```
Runtime error: IndexError: Index 5 is out of range (size 2)
  --> list.velo:3
   3 |   return xs[a + b]
```

### Errores comunes durante la ejecución

| Error | Cuándo ocurre | Qué hacer |
|---|---|---|
| `Index 5 is out of range (size 2)` | leer o cambiar un elemento de una lista que no existe | revisa el tamaño con `len(xs)` |
| `Cannot do text "5" - int.` | cuentas con texto (`"5" - 2`, `"5" / 2`) | convierte antes el texto en número: `int("5") - 2` |
| `Cannot do nil + int.` | cuentas con un valor que falta (`nil + 1`) | busca dónde debería recibir su valor, o usa `x ?? 0` |
| `'s' should be an exact int, but ... is past 9007199254740991` | una variable, un parámetro o un resultado `int` pasó de 2^53 | usa `bigint()` para números grandes exactos, o `float` |
| `'x' should be float but got str "a"` | un campo, una variable o un parámetro con tipo recibió otro tipo | pasa el tipo correcto, o cambia el tipo que escribiste |
| `Cannot compare text "5" < int.` | comparar texto con un número, o cualquier cosa con `nil` (`nil < 1`, `sorted([3, "10"])`) | compara números con números y texto con texto |
| `sqrt() needs a number, not nil.` | `sqrt`, `abs`, `round`, `floor`, `ceil` y `sign` recibieron texto o `nil` | pasa un número |

`+` con texto sigue uniendo: `"score: " + 10` es `score: 10`, y `"ab" * 3` repite el texto.

## assert y panic

```velo
let items = [3, 1, 2]
assert(len(items) > 0, "items must not be empty")

fn check_age(age) {
  if age < 0 { panic("age can never be negative") }   # detiene el programa
  return age
}
print(check_age(30))
```
