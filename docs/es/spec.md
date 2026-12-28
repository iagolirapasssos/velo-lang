<!-- translated from docs/spec.md, sha256 253add3b2370dcb1 -->

# Especificación del lenguaje

Esta página dice qué significa un programa VelloScript. Cuando el compilador hace otra cosa, el error es del compilador. Cuando esta página no dice nada sobre un caso, el comportamiento no está prometido y puede cambiar en una versión menor.

Describe VelloScript 1.7. Las reglas de las versiones están al final.

## 1. Texto del programa

Un programa es texto en UTF-8, en archivos que terminan en `.velo` o `.vello`.

**Líneas.** Una instrucción termina al final de la línea. La línea continúa cuando termina dentro de `(`, `[` o `{`, después de un operador, o con `\` como último carácter.

**Los comentarios** empiezan con `#` y llegan hasta el final de la línea.

**Los nombres** empiezan con una letra de cualquier idioma o `_`, y siguen con letras, dígitos y `_` (las clases Unicode `ID_Start` e `ID_Continue`): `total`, `ação`, `π`. Los emojis y otros símbolos no están permitidos en los nombres. Estas palabras están reservadas:

`and as async await break catch class continue defer else enum extends extern false finally fn for if in is let loop match new nil not or pub return self static super throw true try type use var while yield`

**Números.** `42`, `1_000_000`, `0xff`, `0b1010`, `3.14`, `2.5e-3`. Un número entero escrito en el código por encima de 9007199254740991 (2^53 - 1) es un error de compilación.

**El texto** va entre `"` o `'`, o entre `"""` para varias líneas. `{expr}` dentro del texto se reemplaza por el valor de `expr`, con un formato opcional después de `:` (`{price:.2f}`, `{name:<10}`). Escapes: `\n \t \r \0 \\ \" \' \{ \}`. `r"..."` es texto en bruto, sin escapes y sin `{}`.

## 2. Valores y tipos

| Tipo | Valores |
|---|---|
| `int` | números enteros de -(2^53 - 1) a 2^53 - 1 |
| `float` | números de coma flotante de 64 bits, incluidos `inf` y `nan` |
| `bigint` | números enteros de cualquier tamaño, hechos con `bigint(x)` |
| `str` | texto, una secuencia de caracteres Unicode |
| `bool` | `true`, `false` |
| `nil` | ningún valor |
| `list` | secuencia ordenada que puede cambiar: `[1, 2, 3]` |
| `map` | claves de texto a valores, en el orden en que se añadieron: `{name: "Ana"}` |
| `set` | valores sin repetir: `set([1, 2])` |
| `fn` | funciones y lambdas |
| clases y enums | hechos con `class` y `enum` |

`int` y `float` son números; `type(3)` es `"int"` y `type(3.5)` es `"float"`.

**Verdad.** En `if`, `while`, `not`, `and` y `or`, cuentan como falso: `false`, `nil`, `0`, `""` y las listas, los mapas y los conjuntos vacíos. Todo lo demás cuenta como verdadero. `a or b` da `a` si cuenta como verdadero, si no `b`; `a and b` da `a` si cuenta como falso, si no `b`. El lado derecho solo se calcula cuando hace falta.

## 3. Nombres y ámbito

`let x = v` crea un nombre que no puede recibir otro valor. `var x = v` crea uno que sí puede. Los dos existen hasta el final del bloque (`{ ... }`) que los contiene. Declarar el mismo nombre dos veces en un bloque, usar un nombre que no existe o cambiar un `let` es un error de compilación.

Un tipo después del nombre (`var count: int = 0`) se revisa cuando se da el valor y cada vez que cambia, a menos que el programa se ejecute con `--release`.

`var {a, b} = m` toma las claves `a` y `b` de un mapa; `let [x, y] = xs` toma los elementos de una lista. Estas formas necesitan un valor.

## 4. Expresiones

### 4.1 Orden de cálculo

Una expresión se calcula de izquierda a derecha: en `x + f()`, `x` se lee antes de que `f()` se ejecute, y los argumentos de una llamada se calculan en el orden en que están escritos. En una asignación, el lugar de la izquierda se calcula antes que el valor: en `f()[1] = g()`, `f()` se ejecuta primero. En `x += v`, `x` se lee una vez, antes de calcular `v`.

### 4.2 Operadores

De la menor prioridad a la mayor:

| Prioridad | Operadores |
|---|---|
| 1 | `\|>` (pipe: `x \|> f` es `f(x)`) |
| 2 | `a ? b : c` |
| 3 | `??` (el lado derecho cuando el izquierdo es `nil`) |
| 4 | `or` `\|\|` |
| 5 | `and` `&&` |
| 6 | `==` `!=` |
| 7 | `<` `>` `<=` `>=` `is` `in` `not in` |
| 8 a 11 | `\|`, `^`, `&`, `<<` `>>` `>>>` |
| 12 | `..` `..=` (rangos) |
| 13 | `+` `-` |
| 14 | `*` `/` `//` `%` |
| 15 | `-x` `not x` `~x` |
| 16 | `**` (de derecha a izquierda: `2 ** 3 ** 2` es `2 ** 9`) |
| 17 | llamadas `f()`, `x.name`, `x?.name`, `x[i]`, `x[a:b]` |

### 4.3 Cuentas

Las cuentas funcionan con números, bigints y booleanos (`true` es 1). Con cualquier otra cosa es un error, con una excepción para cada operador de abajo:

| Expresión | Resultado |
|---|---|
| `a + b` con texto en uno de los lados | los dos unidos como texto: `"n = " + 3` es `"n = 3"` |
| `a + b` con dos listas, dos conjuntos o dos mapas | los dos unidos (en los mapas, el lado derecho gana en claves iguales) |
| `a * n` con texto o una lista y un número entero | repetido: `"ab" * 2` es `"abab"` |
| `a - b` con dos conjuntos o dos listas | los elementos de `a` que no están en `b` |
| objetos con métodos de operador | `op_add`, `op_sub`, `op_mul`, `op_div`, `op_mod`, `op_pow`, `op_neg` |

Así, `"5" - 2`, `"5" / 2`, `nil + 1` y `-nil` son errores de ejecución con una pista.

- `/` da el cociente exacto: `7 / 2` es `3.5`, `bigint(7) / 2` es `3.5`. La división por cero da `inf`, `-inf` o `nan`.
- `//` da la parte entera hacia menos infinito: `-7 // 2` es `-4`.
- `%` tiene el signo del lado derecho: `-7 % 3` es `2`.
- `**` con un bigint y una potencia negativa da un float: `bigint(2) ** -1` es `0.5`.
- Las operaciones con bits (`& | ^ << >> >>> ~`) funcionan con números enteros de 32 bits; `>>>` rellena con ceros.
- Un valor que un tipo llama `int` (una variable, un parámetro, un campo o un resultado con tipo) debe seguir siendo un número entero dentro de ±(2^53 - 1); más allá es un `OverflowError`.

### 4.4 Comparación

`==` y `!=` comparan por contenido: las listas elemento por elemento, los mapas clave por clave, `1 == 1.0` es verdadero, `bigint(3) == 3` es verdadero, y los valores de tipos distintos simplemente no son iguales (sin error).

`<`, `>`, `<=`, `>=` y la ordenación comparan números con números (también bigints), texto con texto (por el orden de los códigos Unicode), listas elemento por elemento, fechas por su tiempo y objetos con `op_cmp`. Cualquier otra cosa, como `nil < 1` o `"5" < 6`, es un error.

`x in c` pregunta si `x` es un elemento de una lista o un conjunto, una clave de un mapa o un trozo de un texto.

`x is T` pregunta si `x` es del tipo `T`: `int`, `float`, `num`, `str`, `bool`, `list`, `map`, `set`, `fn`, `nil`, una clase o un enum.

### 4.5 Índices

`xs[i]` con un número entero lee un elemento; un `i` negativo cuenta desde el final. Un índice fuera de la lista es un `IndexError`. `m[key]` en un mapa da `nil` para una clave que no existe. `xs[a:b]` y `xs[a:b:step]` dan una parte. Escribir `xs[i] = v` con `i` igual al tamaño añade un elemento; más lejos es un `IndexError`.

## 5. Instrucciones

- `if cond { } else if cond { } else { }`; `while cond { }`; `loop { }` (hasta `break`).
- `for x in iterable { }` recorre una lista, un texto (caracteres), un conjunto, un rango, un mapa (claves) o un generador. `for i, x in xs` da el índice y el elemento. Cuando lo que se recorre es una lista de pares hecha por `zip`, `enumerate`, `items` o `to_pairs` (también después de `sorted`, `filter`, `reversed`, `list`, `copy`, trozos y `+`), `for a, b in` separa cada par. `for k, v in m` da las claves y los valores de un mapa.
- `break` y `continue` solo dentro de un bucle; `return` solo dentro de una función. En otro lugar son errores de compilación.
- Un patrón después de `let`, `var`, `for` o en un parámetro separa un valor: `[a, b = 1, ...rest]`, `{a, b as c, d = 1, ...rest}`, uno dentro de otro. El valor por defecto solo reemplaza un nombre que no está. En un patrón de lista, `_` más de una vez salta posiciones. `for [k, v] in m` recorre las claves de un mapa con sus valores.
- `x ??= v` calcula `v` y se lo da a `x` solo cuando `x` es nil.
- `use "./file"` y `use js "pkg"` como expresión dan una promesa con los nombres del archivo, que se carga cuando se ejecuta la expresión.
- `match x { pattern => result }` toma la primera rama cuyo patrón coincide: un valor literal (un número entero también coincide con el mismo bigint), un tipo (`int`, `Point(x, y)`), la forma de una lista o de un mapa, `_`, o `a | b`, con una condición `if` opcional. Si ninguna rama coincide, el resultado es `nil`.
- `try { } catch e { } finally { }` y `throw value`. `defer expr` ejecuta `expr` cuando termina la función (o el programa), el último `defer` primero.

## 6. Funciones

`fn name(a, b = 1, ...rest) { }` o `fn name(a) = expr`. Una llamada puede nombrar sus argumentos: `f(b: 2, a: 1)`. Un parámetro repetido, o dos funciones con el mismo nombre en el mismo bloque, es un error de compilación. Lambdas: `fn(x) => x * 2` y `x => x * 2`. Una función ve los nombres que rodean el lugar donde fue escrita (closures).

Un parámetro o resultado con tipo (`fn f(n: int) -> int`) se revisa cuando la función se llama o devuelve, a menos que haya `--release`. Una función con tipo de resultado que llega a su final sin `return`, o tiene un `return` vacío, devuelve `nil`, que también se revisa: `-> int` ahí es un error, `-> int?` no lo es.

`fn*` y `yield` hacen generadores; `async fn` y `await` trabajan con promesas.

## 7. Clases y enums

```velo
class Point {
  x: float = 0.0
  y: float = 0.0
  fn length() = (self.x ** 2 + self.y ** 2) ** 0.5
}
```

`Point(1.0, 2.0)` da los campos en orden (o por nombre: `Point(y: 2.0)`), a menos que la clase tenga un método `init`, que entonces recibe los argumentos. Cada objeto recibe su propia copia de los valores de los campos, calculada cuando se crea el objeto. Un campo con tipo se revisa cuando se crea el objeto y cada vez que recibe un valor nuevo (`p.x = "a"` en un campo `float` es un error), a menos que haya `--release`. `class B extends A` hereda campos y métodos; `super.name()` llama al método de la clase padre. `get name() { }` y `set name(v) { }` hacen un campo que ejecuta código cuando se lee o se escribe. Un campo o método llamado `constructor`, `prototype` o `__proto__` es un error de compilación.

`enum Color { Red, Green }` crea `Color.Red`, con `name`, `value`, `Color.values()` y `Color.from(v)`.

## 8. Módulos

`use name` carga un módulo estándar o una biblioteca de VelloScript (`use math`, `use learn`). `use "./file.velo" as f` carga uno de tus archivos; desde fuera solo se pueden usar sus nombres marcados con `pub`. `use js "pkg"`, `use py "module"` y `use cpp "./file.cpp"` cargan código de otros lenguajes (mira [interoperabilidad](interop.html)).

## 9. Errores

Los errores de compilación detienen el programa antes de que empiece y muestran el archivo, la línea y el motivo. Los errores de ejecución lo detienen donde ocurren, a menos que un `try` los capture, y muestran la línea de VelloScript. Los mensajes salen en inglés, portugués o español (`--lang`).

## 10. `--release`

`--release` desactiva la revisión de los tipos escritos en el código (variables, parámetros, campos y resultados con tipo) y confía en ellos. Un programa que es correcto con las revisiones da los mismos resultados con `--release`. Un programa que no respeta un tipo escrito puede dar resultados equivocados con `--release`.

## 11. Problemas de tipo encontrados antes de ejecutar

Además de las revisiones durante la ejecución, el compilador busca problemas de tipo: una expresión cuyo valor nunca puede servir para el tipo escrito, una cuenta o comparación que no funciona con ningún valor que puedan tener sus operandos, una llamada a una función o clase conocida con un argumento que nunca sirve, con más argumentos de los que acepta o sin uno que necesita, una llamada a un valor que no es una función, y un método que una clase (que no es `pub` y cuyos padres se conocen todos) no tiene. Los tipos de los elementos de las listas (`[int]`) se revisan aquí, no mientras el programa se ejecuta. Como los elementos de una lista pueden cambiar, el compilador solo los conoce donde una lista escrita en el código se encuentra con un tipo escrito (`let xs: [int] = ["a"]`) o donde la lista viene de algo con tipo.

Un nombre cuyo tipo el compilador no puede saber tiene el tipo `any`, que nunca causa un problema. `velo check` muestra los problemas como errores. `velo run` y `velo build` los muestran como avisos, o como errores con `--strict`. Los problemas que se encuentran pueden aumentar en versiones menores; un problema solo se muestra cuando la línea con seguridad fallaría o no respetaría un tipo escrito al ejecutarse.

## 12. Versiones y estabilidad

VelloScript usa tres números, `major.minor.patch`:

- **patch** (1.5.0 a 1.5.1): correcciones. Un programa que sigue esta página da siempre los mismos resultados. Solo pueden cambiar los programas que dependen de un error del compilador.
- **minor** (1.4 a 1.5): funciones nuevas, y cambios en casos que esta página no prometía o que decidimos convertir en errores (como `"5" - 2` en la 1.5.0). Cada uno aparece al principio del [registro de cambios](https://github.com/iagolirapasssos/velo-lang/blob/main/CHANGELOG.md), en "A change that can stop old programs".
- **major** (1.x a 2.0): un cambio en una regla de esta página.

Antes de cada versión se ejecutan todas las pruebas del proyecto, con una comparación de miles de expresiones al azar con JavaScript, y las pruebas de programas escritos en VelloScript (Cordel y VeloGPT) deben pasar con el compilador nuevo. Para quedarte en una versión, instálala por su número: `npm install -g velo-lang@1.5.1`, o `VELO_VERSION=v1.5.1` con el script de instalación.
