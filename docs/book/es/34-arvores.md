# Árboles

Carpetas, familias, menús, páginas de internet, el propio código que escribes: todo eso tiene forma de árbol. En la computación, el árbol crece cabeza abajo, con la **raíz** arriba y las **hojas** abajo.

## El vocabulario

- Cada elemento es un **nodo**.
- El nodo de arriba es el **padre**, y los de abajo son los **hijos**.
- Un nodo sin hijos es una **hoja**.
- La **altura** es el camino más largo de la raíz a una hoja.

El detalle que lo cambia todo: **cada hijo es, él mismo, la raíz de un árbol menor**. Por eso los árboles y la recursión nacieron el uno para la otra.

```velo
class Nodo {
  nombre = ""
  hijos = []
}

fn dibujar(nodo, sangria = "") {
  print(sangria + nodo.nombre)
  for h in nodo.hijos { dibujar(h, sangria + "   ") }
}
fn contar(nodo) = 1 + nodo.hijos.map(contar).sum()
fn altura(nodo) = nodo.hijos ? 1 + max(nodo.hijos.map(altura)) : 0

let empresa = Nodo("Directora", [
  Nodo("Ventas", [Nodo("Ana"), Nodo("Beto")]),
  Nodo("Taller", [Nodo("Caio", [Nodo("Aprendiz")])]),
])
dibujar(empresa)
print(contar(empresa), "personas, altura", altura(empresa))
```

```out
Directora
   Ventas
      Ana
      Beto
   Taller
      Caio
         Aprendiz
7 personas, altura 3
```

Tres funciones, tres veces la misma forma: resuelve para los hijos y júntalo con el nodo.

## Árbol binario de búsqueda

¿Y si cada nodo tiene como máximo dos hijos, con una regla: **menores a la izquierda, mayores a la derecha**? En cada paso se descarta la mitad del árbol. Es la búsqueda binaria en forma de estructura, con una ventaja: se puede insertar sin empujar a nadie.

```velo
class Busqueda {
  valor = 0
  izq = nil
  der = nil

  fn insertar(v) {
    if v == self.valor { return }
    if v < self.valor {
      if self.izq == nil { self.izq = Busqueda(v) } else { self.izq.insertar(v) }
    } else {
      if self.der == nil { self.der = Busqueda(v) } else { self.der.insertar(v) }
    }
  }

  fn tiene(v) {
    if v == self.valor { return true }
    let lado = v < self.valor ? self.izq : self.der
    return lado == nil ? false : lado.tiene(v)
  }

  fn* iter() {
    if self.izq != nil { for v in self.izq { yield v } }
    yield self.valor
    if self.der != nil { for v in self.der { yield v } }
  }

  fn altura() = 1 + max(self.izq?.altura() ?? 0, self.der?.altura() ?? 0)
}

let a = Busqueda(50)
for v in [30, 70, 20, 40, 60, 80, 35] { a.insertar(v) }
print(a.tiene(60), a.tiene(65))
print(list(a))
print("altura", a.altura())
```

```out
true false
[20, 30, 35, 40, 50, 60, 70, 80]
altura 4
```

Recorrer izquierda, nodo y derecha, en ese orden, entrega los valores **en orden creciente**, gratis.

### El peligro del desequilibrio

¿Qué pasa si los valores llegan ya en orden?

```velo
use random
random.seed(2)
class Busqueda {
  valor = 0; izq = nil; der = nil
  fn insertar(v) {
    if v < self.valor { if self.izq == nil { self.izq = Busqueda(v) } else { self.izq.insertar(v) } }
    else { if self.der == nil { self.der = Busqueda(v) } else { self.der.insertar(v) } }
  }
  fn altura() = 1 + max(self.izq?.altura() ?? 0, self.der?.altura() ?? 0)
}
fn armar(xs) { let a = Busqueda(xs[0]); for x in xs[1:] { a.insertar(x) }; return a }

let n = 500
print("mezclados: altura", armar(random.shuffle(list(0..n))).altura())
print("en orden:  altura", armar(list(0..n)).altura())
```

```out
mezclados: altura 20
en orden:  altura 500
```

En orden, el árbol se convierte en una fila larga, y la búsqueda vuelve a ser O(n). Los árboles que se usan de verdad se reequilibran solos en cada inserción. Las bases de datos usan una variante con muchos hijos por nodo, el árbol B, para leer el disco pocas veces.

## Heap: lo más urgente primero

En urgencias, no importa quién llegó antes. Importa quién está peor. Una **cola de prioridad** entrega siempre lo más urgente, y la estructura que hay detrás es un árbol llamado **heap**, en el que cada padre es menor que sus hijos:

```velo
use heap
let pacientes = heap.Heap(p => p.gravedad)
pacientes.push({nombre: "esguince", gravedad: 4})
pacientes.push({nombre: "infarto", gravedad: 1})
pacientes.push({nombre: "resfriado", gravedad: 5})
pacientes.push({nombre: "fractura", gravedad: 2})
while not pacientes.is_empty() { print(pacientes.pop().nombre) }
```

```out
infarto
fractura
esguince
resfriado
```

Poner y sacar cuestan O(log n). Para encontrar los 3 mayores de un millón de elementos, un heap pequeño evita ordenarlo todo.

Lo curioso es que un heap cabe en una lista común. Los hijos de la posición `i` están en `2i + 1` y `2i + 2`:

```velo
class MiHeap {
  xs = []
  fn poner(v) {
    self.xs.append(v)
    var i = len(self.xs) - 1
    while i > 0 and self.xs[(i - 1) // 2] > self.xs[i] {      # sube mientras el padre sea mayor
      let padre = (i - 1) // 2
      [self.xs[i], self.xs[padre]] = [self.xs[padre], self.xs[i]]
      i = padre
    }
  }
  fn sacar() {
    let menor = self.xs[0]
    let ultimo = self.xs.pop()
    if not self.xs { return menor }
    self.xs[0] = ultimo
    var i = 0
    loop {                                                     # baja cambiando con el hijo menor
      var m = i
      for h in [2 * i + 1, 2 * i + 2] { if h < len(self.xs) and self.xs[h] < self.xs[m] { m = h } }
      if m == i { break }
      [self.xs[i], self.xs[m]] = [self.xs[m], self.xs[i]]
      i = m
    }
    return menor
  }
}
let h = MiHeap()
for v in [8, 3, 9, 1, 7] { h.poner(v) }
print(h.xs)
print([h.sacar() for _ in 0..5])
```

```out
[1, 3, 9, 8, 7]
[1, 3, 7, 8, 9]
```

## Trie: un árbol de palabras

¿Cómo completa el celular lo que escribes? Con un árbol en el que cada rama es una letra. Las palabras con el mismo comienzo comparten el camino:

```velo
class Trie {
  hijos = {}
  fin = false

  fn insertar(palabra) {
    var nodo = self
    for letra in palabra {
      nodo.hijos[letra] ??= Trie()
      nodo = nodo.hijos[letra]
    }
    nodo.fin = true
  }

  fn* palabras(prefijo = "") {
    if self.fin { yield prefijo }
    for letra, hijo in self.hijos { for p in hijo.palabras(prefijo + letra) { yield p } }
  }

  fn completar(comienzo) {
    var nodo = self
    for letra in comienzo {
      nodo = nodo.hijos[letra]
      if nodo == nil { return [] }
    }
    return list(nodo.palabras(comienzo))
  }
}

let t = Trie()
for p in ["casa", "casaca", "caso", "carro", "sol", "soldado"] { t.insertar(p) }
print(t.completar("cas"))
print(t.completar("sol"))
print(t.completar("x"))
```

```out
["casa", "casaca", "caso"]
["sol", "soldado"]
[]
```

El costo depende del tamaño de la palabra, y no de cuántas palabras tiene el diccionario.

## Árboles de decisión

Un juego de preguntas de sí o no también es un árbol. Este aprende: cuando se equivoca, pregunta y crece.

```velo in="sí|no|búho|¿Está activo de noche?|sí|no"
class Pregunta { texto: str; si = nil; no = nil }

var raiz = Pregunta("¿Es un animal que vuela?", "paloma", "gato")

fn dice_si(pregunta) = input(pregunta + " ") in ["sí", "si"]

fn jugar(nodo) {
  if nodo is str {
    if dice_si("¿Es: {nodo}?") { print("¡Acerté!"); return nodo }
    let correcto = input("Me rindo. ¿Qué era? ")
    let pregunta = input("¿Qué pregunta separa {correcto} de {nodo}? ")
    return dice_si("Para {correcto}, ¿la respuesta es sí?") ? Pregunta(pregunta, correcto, nodo) : Pregunta(pregunta, nodo, correcto)
  }
  if dice_si(nodo.texto) { nodo.si = jugar(nodo.si) } else { nodo.no = jugar(nodo.no) }
  return nodo
}
raiz = jugar(raiz)
print(raiz.si)
```

```out
¿Es un animal que vuela? sí
¿Es: paloma? no
Me rindo. ¿Qué era? búho
¿Qué pregunta separa búho de paloma? ¿Está activo de noche?
Para búho, ¿la respuesta es sí? sí
Pregunta(texto: "¿Está activo de noche?", si: "búho", no: "paloma")
```

Los datos cambiaron el comportamiento del programa, sin que nadie tocara el código. Es una forma simple de **aprendizaje**, y volveremos a ella en el capítulo 52.

## Ejercicios

**1.** Escribe `buscar(nodo, nombre)` para el árbol de la empresa, que devuelve el camino de la raíz a la persona.

<details><summary>Ver la respuesta</summary>

```velo
class Nodo { nombre = ""; hijos = [] }
fn buscar(nodo, nombre) {
  if nodo.nombre == nombre { return [nodo.nombre] }
  for h in nodo.hijos {
    let camino = buscar(h, nombre)
    if camino != nil { return [nodo.nombre, ...camino] }
  }
  return nil
}
let empresa = Nodo("Directora", [Nodo("Ventas", [Nodo("Ana")]), Nodo("Taller", [Nodo("Caio")])])
print(buscar(empresa, "Caio"), buscar(empresa, "Zeca"))
```

```out
["Directora", "Taller", "Caio"] nil
```

</details>

**2.** Comprueba si un árbol binario respeta la regla de la búsqueda. Cuidado: no basta mirar cada padre con sus hijos.

<details><summary>Ver la respuesta</summary>

```velo
class N { v = 0; i = nil; d = nil }
fn valido(n, minimo = -inf, maximo = inf) {
  if n == nil { return true }
  if n.v <= minimo or n.v >= maximo { return false }
  return valido(n.i, minimo, n.v) and valido(n.d, n.v, maximo)
}
print(valido(N(5, N(3), N(8))), valido(N(5, N(3, nil, N(6)), N(8))))
```

```out
true false
```

En el segundo, el 6 es mayor que su padre 3, todo bien. Pero está a la izquierda del 5, donde no podría estar.

</details>

**3.** Recorre un árbol por niveles: primero la raíz, después todos los hijos, después todos los nietos.

<details><summary>Ver la respuesta</summary>

```velo
use queue
class Nodo { nombre = ""; hijos = [] }
fn por_niveles(raiz) {
  let cola = queue.Queue([raiz])
  var nombres = []
  while not cola.is_empty() {
    let nodo = cola.pop()
    nombres.append(nodo.nombre)
    for h in nodo.hijos { cola.push(h) }
  }
  return nombres
}
print(por_niveles(Nodo("1", [Nodo("2", [Nodo("4")]), Nodo("3", [Nodo("5")])])))
```

```out
["1", "2", "3", "4", "5"]
```

La recursión va primero al fondo. La cola va por capas. Esa diferencia es el corazón del próximo capítulo.

</details>

## Resumen

- En un árbol, cada hijo es la raíz de un árbol menor. La recursión le queda como un guante.
- Los árboles de búsqueda encuentran e insertan en O(log n), si están equilibrados.
- El heap entrega siempre lo más urgente. El trie completa palabras.
