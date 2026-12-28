<!-- translated from docs/pattern-matching.md, sha256 86f7d08b54891436 -->

# Coincidencia de patrones

`match` compara un valor con patrones, de arriba abajo, y ejecuta el primero que sirve. Se puede usar como instrucción o como expresión.

```velo
let n = 5
let size = match n {
  0 => "none"
  1 | 2 | 3 => "few"
  4..=9 => "several"
  _ => "many"
}
print(size)
```

## Patrones

| Patrón | Sirve para |
|---|---|
| `42`, `"text"`, `true`, `nil` | exactamente ese valor |
| `1 \| 2 \| 3` | cualquiera de ellos |
| `1..10`, `1..=10` | un número dentro del rango |
| `_` | cualquier cosa |
| `name` | cualquier cosa, y le da un nombre |
| `int`, `str`, `float`, `list`, `map`, `bool`, `fn` | un valor de ese tipo |
| `int n`, `str s` | un valor de ese tipo, con un nombre |
| `Point`, `Point p` | un objeto de una clase |
| `[a, b]` | una lista con exactamente dos elementos |
| `[first, ...rest]` | una lista con al menos un elemento |
| `{name: n}` | un mapa con la clave `name` |
| `Color.Red` | un miembro de un enum |

## Condiciones extra

Pon `if` después de un patrón para exigir una condición más:

```velo
let age = 15
match age {
  n if n < 0 => print("invalid")
  n if n < 18 => print("minor")
  _ => print("adult")
}
```

## Bloques

Usa llaves cuando un caso necesita varias líneas. En una expresión, la última línea es el valor:

```velo
use log
let result = {ok: true, value: 42}
let message = match result {
  {ok: true, value: v} => "got {v}"
  {error: e} => {
    log.error(e)
    "failed"
  }
  _ => "unknown"
}
print(message)
```
