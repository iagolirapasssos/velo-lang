# Rendimiento y memoria

Tu programa es correcto, claro y está probado. Pero es lento. Este capítulo es un método para resolverlo sin estropear lo que está bien.

## El método

1. **Define qué es suficiente.** "Abrir en un segundo" es una meta. "Más rápido" no lo es.
2. **Mide** y descubre adónde se va el tiempo.
3. **Cambia una cosa.**
4. **Mide de nuevo.** ¿No mejoró? Deshazlo.
5. Detente cuando llegues a la meta.

Casi siempre, el 90% del tiempo está en el 10% del código. Tocar el otro 90% solo trae defectos.

## Medir

```velo live
use time

fn medir(nombre, f, veces = 5) {
  let tiempos = [time.measure(f).ms for _ in 0..veces]
  print("{nombre:<16} {min(tiempos):>8.2f} ms")
}

let xs = list(0..200000)
medir("bucle", fn() { var s = 0; for x in xs { s += x }; return s })
medir("sum", fn() => sum(xs))
medir("map y sum", fn() => xs.map(x => x).sum())
```

Repetimos y nos quedamos con el **menor** tiempo, porque la computadora hace otras cosas al mismo tiempo, y esas solo estorban, nunca ayudan. El comando `velo bench` compara programas enteros, incluso de lenguajes diferentes.

## Los sospechosos de siempre

### 1. El algoritmo

Es el primer lugar donde mirar y el que más rinde. Un `in` en una lista dentro de un bucle, una lista ordenada de nuevo en cada vuelta, la misma cuenta rehecha mil veces.

```velo
var cuentas = 0
fn cara(x) { cuentas += 1; return x * x }

let pedidos = [3, 7, 3, 3, 7, 5, 3]
cuentas = 0
pedidos.map(cara)
print("sin guardar:", cuentas)

cuentas = 0
var guardado = {}
pedidos.map(fn(x) { guardado[x] ??= cara(x); return guardado[x] })
print("guardando:", cuentas)
```

```out
sin guardar: 7
guardando: 3
```

### 2. Trabajo dentro del bucle que cabría fuera

```velo static
for linea in lineas {
  let patron = regex.compile(r"\d+")     # preparado de nuevo en cada vuelta
  ...
}
```

### 3. Hacer antes lo que quizá ni haga falta

Generadores, lectura de a poco, imágenes cargadas solo cuando aparecen. El trabajo más rápido es el que no se hace.

### 4. Esperar en fila

Diez pedidos a internet, uno después del otro. El capítulo 40 lo resuelve.

## Memoria

Cada valor ocupa espacio. Quien devuelve el espacio de lo que ya no se usa es el **recolector de basura**: de vez en cuando, busca los valores que nadie alcanza y los recoge. Casi nunca piensas en eso. Casi.

### Fugas

Si algo todavía es alcanzable, el recolector no lo toca, aunque nunca más vayas a usarlo. Es el caso de la memoria que solo crece:

```velo
var historial = []
fn atender(pedido) {
  historial.append(pedido)            # crece para siempre
  return "ok"
}
for i in 0..10000 { atender({id: i}) }
print(len(historial), "pedidos todavía en la memoria")

var recientes = []
fn atender_bien(pedido) {
  recientes.append(pedido)
  if len(recientes) > 100 { recientes.remove_at(0) }     # guarda solo los últimos
  return "ok"
}
for i in 0..10000 { atender_bien({id: i}) }
print(len(recientes), "en la memoria")
```

```out
10000 pedidos todavía en la memoria
100 en la memoria
```

Los culpables comunes: listas globales que solo crecen, memorización sin límite, relojes que nadie detiene y eventos atados a elementos que ya salieron de la pantalla.

### Una memoria con límite

Una **caché LRU** guarda los últimos usados y descarta lo que lleva más tiempo quieto:

```velo
class Cache {
  limite = 3
  datos = nil
  fn init(limite) { self.limite = limite; self.datos = Map() }
  fn tomar(clave, calcular) {
    if self.datos.has(clave) {
      let v = self.datos.get(clave)
      self.datos.delete(clave)              # sale y vuelve al final: se acaba de usar
      self.datos.set(clave, v)
      return v
    }
    let v = calcular(clave)
    self.datos.set(clave, v)
    if self.datos.size > self.limite { self.datos.delete(list(self.datos.keys())[0]) }
    return v
  }
}
let c = Cache(2)
let f = fn(x) { print("calculando", x); return x * 10 }
for x in [1, 2, 1, 3, 2] { c.tomar(x, f) }
```

```out
calculando 1
calculando 2
calculando 3
calculando 2
```

El 2 se calculó dos veces, porque salió para dejarle lugar al 3. El 1, usado hacía poco, se quedó.

### Números uno al lado del otro

Una lista común acepta cualquier cosa, y por eso gasta espacio diciendo qué es cada elemento. Para millones de números, un bloque compacto es menor y más rápido:

```velo
use mem
let alturas = mem.floats(1_000_000)
alturas[10] = 1.75
print(len(alturas), alturas[10], mem.size_of(alturas) // 1_000_000, "bytes por número")
```

```out
1000000 1.75 10 bytes por número
```

## Ayudar al compilador

Los tipos escritos en los parámetros de funciones muy usadas permiten un código más directo. Y `velo build --release` prepara la versión final, menor y más rápida. La [guía de optimización](../optimizing.html) explica cada opción.

Si aun así una cuenta es demasiado pesada, escribe **solo esa** en C++, como en el capítulo 51.

## Ejercicios

**1.** ¿Qué está mal aquí, y cómo se arregla?

```velo static
fn repetidos(xs) = [x for x in xs if xs.count(x) > 1].unique()
```

<details><summary>Ver la respuesta</summary>

`count` recorre la lista entera, para cada elemento: O(n²). Cuenta todo una sola vez:

```velo
fn repetidos(xs) {
  var n = {}
  for x in xs { n[x] = (n[x] ?? 0) + 1 }
  return keys(n).filter(x => n[x] > 1)
}
print(repetidos(["a", "b", "a", "c", "b"]))
```

```out
["a", "b"]
```

</details>

**2.** Un programa muestra una lista de 50 mil elementos y la pantalla se atasca. Di dos salidas que no tocan la velocidad del código.

<details><summary>Ver la respuesta</summary>

Mostrar solo los que caben en la pantalla e ir cambiándolos al desplazarse. O mostrar páginas de 50, con una búsqueda. Nadie lee 50 mil elementos.

</details>

**3.** Mide, en tu computadora, la diferencia entre unir 20 mil textos con `+=` y con `join`.

<details><summary>Ver la respuesta</summary>

```velo live
use time
let partes = ["línea {i}" for i in 0..20000]
print("+=:   {time.measure(fn() { var t = ""; for p in partes { t += p + "\n" }; return len(t) }).ms:.2f} ms")
print("join: {time.measure(fn() => len(partes.join("\n"))).ms:.2f} ms")
```

El resultado puede sorprender: los motores modernos tienen un truco para `+=`. Por eso se mide.

</details>

## Resumen

- Meta, medida, un cambio, medida.
- El algoritmo rinde más que los trucos.
- La memoria que solo crece es una fuga: ponle límites.
- El trabajo más rápido es el que no se hace.
