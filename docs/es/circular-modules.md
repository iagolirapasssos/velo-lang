<!-- translated from docs/circular-modules.md, sha256 f5a9c1c9ecfc2f7d -->

# Módulos circulares

Dos archivos forman un círculo cuando cada uno usa al otro, directamente o pasando por más archivos. Esta página muestra qué ocurre entonces, cómo VelloScript encuentra el círculo y cuatro maneras de deshacerlo.

## Cómo se carga un archivo

`use "./b" as b` al principio de un archivo quiere decir: carga `b.velo`, ejecútalo hasta su última línea y solo entonces sigue. Cada archivo se ejecuta **una vez**, sin importar cuántos archivos lo usen. El segundo `use` recibe otra vez los mismos nombres:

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

`settings loaded` aparece una sola vez. Dos archivos que usan el mismo tercer archivo no son un círculo: todas las líneas apuntan hacia abajo, y siempre hay un archivo que puede ir primero.

## Qué es un círculo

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

`customer.velo` espera a que `order.velo` termine, y `order.velo` espera a `customer.velo`. Ningún archivo puede ir primero. `velo run` y `velo build` se detienen antes de que el programa empiece, y muestran el círculo entero y la línea que lo cierra:

```
error: Circular use: customer.velo -> order.velo -> customer.velo. Each file waits for the other one, so none of them can start. Put what they share in a third file, or load one of them inside a function with 'await use'
  --> order.velo:2:1
   1 | # order.velo
   2 | use "./customer" as customer
     | ^
   3 | pub fn price(o) = o.price
```

Hasta la versión 1.10.0 ese mensaje no existía: el programa terminaba sin mostrar nada.

## Cómo lo encuentra el compilador

Los archivos son los puntos de un grafo, y cada `use` es una flecha. El compilador sigue las flechas con una búsqueda en profundidad y da a cada archivo uno de tres estados: no visto, **abierto** (la búsqueda sigue dentro de él) o **listo**. Una flecha a un archivo listo no es un problema. Una flecha a un archivo que sigue abierto cierra un círculo, y los archivos abiertos desde él son el círculo.

La misma técnica en pocas líneas, para un grafo tuyo:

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

Cada archivo y cada flecha se visitan una vez, así que sigue siendo rápido en programas grandes.

## Cuatro maneras de deshacer un círculo

### 1. Lleva lo que comparten a un tercer archivo

Es la mejor opción la mayoría de las veces. En el ejemplo, `order.velo` solo quiere el nombre del cliente, así que esa función recibe un archivo que no usa a nadie:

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

También es el camino para las clases, los enums y los tipos que varios archivos necesitan: un archivo como `types.velo`, sin `use` de los otros.

### 2. Recíbelo como argumento

El archivo de abajo no necesita saber quién lo llama. Recibe el valor, o una función:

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

### 3. Cárgalo solo cuando haga falta

`await use` dentro de una función se ejecuta cuando se llama a la función. En ese momento los dos archivos ya están listos, así que no hay círculo al empezar:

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

Deja el `await use` dentro de la función. Al principio de `app.velo` esperaría a `editor.velo` antes de que `app.velo` termine, que es el mismo círculo, y este el compilador no lo busca.

### 4. Junta los dos archivos

Cuando dos archivos no pueden hacer nada el uno sin el otro, quizá sean un solo archivo. Dentro de un archivo, las funciones pueden llamarse en cualquier orden:

```velo
fn is_even(n) = n == 0 or is_odd(n - 1)
fn is_odd(n) = n != 0 and is_even(n - 1)
print(is_even(10))
```

## Cuál elegir

| Qué ocurre | Qué hacer |
|---|---|
| Los dos archivos necesitan la misma función, constante, clase o tipo | un tercer archivo |
| El archivo de abajo necesita una cosa de quien lo llama | un argumento |
| Un archivo es grande, o solo se usa a veces | `await use` dentro de una función |
| Los archivos siempre cambian juntos | un solo archivo |

## Cómo evitar los círculos

- Piensa en tus archivos por capas: la página o los comandos arriba, las reglas del programa en medio, pequeñas herramientas y tipos abajo. Un archivo usa solo las capas que tiene debajo.
- No uses `main.velo` desde otro archivo. Lo que los otros necesitan va en un archivo propio.
- Cuidado con un archivo que reúne a todos los otros. Los archivos que reúne deben usarse directamente, no a través de él.

## En páginas unidas por Vite

[Vite](web.html) carga los archivos como los módulos de JavaScript, y acepta un círculo cuando los nombres solo se usan dentro de funciones que se ejecutan después. Un valor leído mientras los archivos todavía se cargan aún no está listo: puede ser `nil` en la página construida, o detenerse con `Cannot access ... before initialization`. Como un proyecto así puede funcionar, `velo check` no se queja de los círculos; `velo run` y `velo build` sí. Las cuatro maneras de arriba también funcionan en Vite, y un programa sin círculos funciona en todas partes.
