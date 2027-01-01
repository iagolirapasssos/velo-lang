# Pilas, colas y listas enlazadas

Una **estructura de datos** es una manera de acomodar información para que ciertas preguntas salgan baratas. Elegir el acomodo correcto suele valer más que escribir un algoritmo listo.

## Pila: el último en entrar es el primero en salir

Una pila de platos. Pones arriba y sacas de arriba. Una lista ya sirve, con `append` y `pop`:

```velo
var pila = []
for plato in ["azul", "verde", "blanco"] { pila.append(plato) }
while pila { print(pila.pop()) }
```

```out
blanco
verde
azul
```

Las pilas aparecen siempre que hace falta **volver atrás**: el botón deshacer, el botón atrás del navegador, las llamadas de función del capítulo pasado.

### Paréntesis que cierran bien

¿Cómo sabe el compilador que falta un paréntesis? Con una pila. Si abre, apila. Si cierra, el de arriba tiene que ser su pareja:

```velo
fn revisar(texto) {
  let parejas = {")": "(", "]": "[", "}": "\{"}
  var pila = []
  for i, c in texto {
    if c in values(parejas) { pila.append(c) }
    else if c in parejas {
      if not pila or pila.pop() != parejas[c] { return "error en la posición {i}: {c}" }
    }
  }
  return pila ? "faltó cerrar {pila.last()}" : "bien"
}
for t in ["(a + b) * [c]", "(a + b]", "((a)", "a)"] { print("{t:<16}{revisar(t)}") }
```

```out
(a + b) * [c]   bien
(a + b]         error en la posición 6: ]
((a)            faltó cerrar (
a)              error en la posición 1: )
```

### Una calculadora sin paréntesis

Las calculadoras antiguas usaban una notación en la que la operación va **después** de los números: `3 4 + 2 *` quiere decir (3 + 4) × 2. No hay paréntesis, y evaluar es simple: el número va a la pila, la operación saca dos y devuelve uno.

```velo
fn calcular(expresion) {
  var pila = []
  for parte in expresion.words() {
    if parte in ["+", "-", "*", "/"] {
      let b = pila.pop()
      let a = pila.pop()
      pila.append(match parte { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b })
    } else { pila.append(float(parte)) }
  }
  return pila.pop()
}
print(calcular("3 4 + 2 *"), calcular("5 1 2 + 4 * + 3 -"))
```

```out
14 14
```

Muchos lenguajes, por dentro, hacen las cuentas así.

## Cola: el primero en entrar es el primero en salir

La fila del pan. Quien llega va al final, y quien es atendido sale del comienzo:

```velo
use queue
let cola = queue.Queue()
for nombre in ["Ana", "Beto", "Caio"] { cola.push(nombre) }
print("atendiendo a", cola.pop())
cola.push("Duda")
print("atendiendo a", cola.pop())
print("esperando:", cola.to_list())
```

```out
atendiendo a Ana
atendiendo a Beto
esperando: ["Caio", "Duda"]
```

¿Por qué no usar una lista con `remove_at(0)`? Porque quitar el primero obliga a todos los demás a avanzar un lugar: O(n). En colas largas, eso pesa. El módulo `queue` lo hace en O(1).

Las colas aparecen donde hay **espera justa**: impresoras, mensajes, tareas de un servidor.

### Simulación: ¿cuántas cajas abrir?

Los clientes llegan a un banco al azar. ¿Cuánto esperan, con 1, 2 o 3 cajas? Difícil de calcular, fácil de simular:

```velo
use random
use queue

fn simular(cajas, minutos = 480) {
  random.seed(11)
  let cola = queue.Queue()
  var libre_en = [0] * cajas
  var esperas = []
  for ahora in 0..minutos {
    if random.bool(0.35) { cola.push(ahora) }              # ¿llegó alguien?
    for c in 0..cajas {
      if libre_en[c] <= ahora and not cola.is_empty() {
        esperas.append(ahora - cola.pop())
        libre_en[c] = ahora + random.int(2, 7)             # tiempo de atención
      }
    }
  }
  return {promedio: esperas.avg(), mayor: max(esperas), quedaron: cola.len()}
}

for n in 1..=3 {
  let r = simular(n)
  print("{n} caja(s): espera promedio {r.promedio:.1f} min, mayor {r.mayor}, en la fila al cerrar {r.quedaron}")
}
```

```out
1 caja(s): espera promedio 60.5 min, mayor 131, en la fila al cerrar 53
2 caja(s): espera promedio 2.2 min, mayor 10, en la fila al cerrar 0
3 caja(s): espera promedio 0.1 min, mayor 3, en la fila al cerrar 0
```

Una caja más lo cambia todo, y la tercera casi no se nota. Simulaciones así deciden cuántas ambulancias, semáforos y servidores necesita una ciudad.

## Listas enlazadas

Una lista común guarda los elementos uno al lado del otro en la memoria. Una **lista enlazada** los esparce, y cada uno dice dónde está el siguiente, como en una búsqueda del tesoro:

```velo
class Nodo {
  valor = nil
  siguiente = nil
}

class ListaEnlazada {
  primero = nil
  tamano = 0

  fn poner_al_comienzo(valor) {
    self.primero = Nodo(valor, self.primero)
    self.tamano += 1
    return self
  }

  fn* iter() {
    var nodo = self.primero
    while nodo != nil { yield nodo.valor; nodo = nodo.siguiente }
  }

  fn invertir() {
    var anterior = nil
    var nodo = self.primero
    while nodo != nil {
      let despues = nodo.siguiente
      nodo.siguiente = anterior
      anterior = nodo
      nodo = despues
    }
    self.primero = anterior
  }
}

let l = ListaEnlazada().poner_al_comienzo("c").poner_al_comienzo("b").poner_al_comienzo("a")
print(list(l), l.tamano)
l.invertir()
print(list(l))
```

```out
["a", "b", "c"] 3
["c", "b", "a"]
```

Dibuja la inversión en papel, con flechas, un paso a la vez. Es uno de los mejores ejercicios que existen para entender las referencias.

| Operación | Lista común | Lista enlazada |
|---|---|---|
| leer el elemento de la posición i | O(1) | O(n) |
| poner o quitar al comienzo | O(n) | O(1) |
| poner al final | O(1) | O(1), guardando el último |
| quitar del medio, estando ya ahí | O(n) | O(1) |

En el día a día, las listas comunes ganan casi siempre, porque a la memoria de la computadora le encantan los elementos uno al lado del otro. La lista enlazada importa por otro motivo: es la semilla de estructuras mayores. Dale a cada nodo **dos** siguientes y tendrás un árbol.

## Un ejemplo que lo junta todo: deshacer y rehacer

```velo
class Editor {
  texto = ""
  pasado = []
  futuro = []

  fn escribir(s) {
    self.pasado.append(self.texto)
    self.futuro.clear()                # escribir algo nuevo borra el futuro
    self.texto += s
  }
  fn deshacer() {
    if not self.pasado { return }
    self.futuro.append(self.texto)
    self.texto = self.pasado.pop()
  }
  fn rehacer() {
    if not self.futuro { return }
    self.pasado.append(self.texto)
    self.texto = self.futuro.pop()
  }
}

let e = Editor()
e.escribir("Hola")
e.escribir(", mundo")
e.escribir("!!!")
print(e.texto)
e.deshacer()
e.deshacer()
print(e.texto)
e.rehacer()
print(e.texto)
```

```out
Hola, mundo!!!
Hola
Hola, mundo
```

Dos pilas, una para cada dirección. Así funciona el Ctrl+Z de tu editor.

## Ejercicios

**1.** Usa una pila para mostrar un número en base 2.

<details><summary>Ver la respuesta</summary>

```velo
fn en_binario(numero) {
  var n = numero
  var pila = []
  while n > 0 { pila.append(n % 2); n //= 2 }
  return pila.reversed().join("") or "0"
}
print(en_binario(10), en_binario(255), en_binario(0))
```

```out
1010 11111111 0
```

Los restos salen en el orden inverso. La pila los devuelve en el orden correcto.

</details>

**2.** En la papa caliente, personas en ronda pasan la papa k veces, y quien se queda con ella sale. ¿Quién queda?

<details><summary>Ver la respuesta</summary>

```velo
use queue
fn papa_caliente(nombres, k) {
  let ronda = queue.Queue(nombres)
  while ronda.len() > 1 {
    for _ in 0..k { ronda.push(ronda.pop()) }
    print("salió", ronda.pop())
  }
  return ronda.pop()
}
print("quedó", papa_caliente(["Ana", "Beto", "Caio", "Duda", "Eva"], 3))
```

```out
salió Duda
salió Caio
salió Eva
salió Beto
quedó Ana
```

</details>

**3.** ¿Cómo descubrir si una lista enlazada tiene un ciclo, es decir, si siguiendo los siguientes nunca se llega al final?

<details><summary>Ver la respuesta</summary>

Dos corredores: uno avanza de uno en uno, el otro de dos en dos. En una pista circular, el rápido alcanza al lento. En una pista recta, llega al final.

```velo
class Nodo { valor = nil; siguiente = nil }
fn tiene_ciclo(primero) {
  var lento = primero
  var rapido = primero
  while rapido != nil and rapido.siguiente != nil {
    lento = lento.siguiente
    rapido = rapido.siguiente.siguiente
    if same(lento, rapido) { return true }
  }
  return false
}
let c = Nodo("c")
let a = Nodo("a", Nodo("b", c))
print(tiene_ciclo(a))
c.siguiente = a
print(tiene_ciclo(a))
```

```out
false
true
```

</details>

## Resumen

- Pila para volver atrás, cola para esperar el turno.
- La lista enlazada cambia el acceso directo por inserciones baratas.
- Simular es, muchas veces, la forma más simple de responder a una pregunta difícil.
