# Grafos

Ciudades unidas por carreteras, personas unidas por amistades, páginas unidas por enlaces, tareas que dependen de otras. Todo eso es un **grafo**: puntos y uniones entre ellos. Si los árboles ya aparecían en muchos lugares, los grafos están en **todos**.

## Representar

Un mapa lo resuelve: para cada punto, la lista de los vecinos.

```velo
let amigos = {
  Ana: ["Beto", "Caio"],
  Beto: ["Ana", "Duda"],
  Caio: ["Ana", "Duda"],
  Duda: ["Beto", "Caio", "Eva"],
  Eva: ["Duda"],
  Zeca: [],
}
print(amigos["Duda"])
print("Quien tiene más amigos:", max(keys(amigos), key: p => len(amigos[p])))
```

```out
["Beto", "Caio", "Eva"]
Quien tiene más amigos: Duda
```

Las uniones pueden tener **dirección** (seguir a alguien en una red no obliga a esa persona a seguirte) y **peso** (la distancia entre dos ciudades).

## Búsqueda en anchura: por capas

¿Cuántos apretones de mano separan a Ana de Eva? Extiéndete como una onda en el agua: primero los vecinos, después los vecinos de los vecinos. La herramienta es una **cola**:

```velo
use queue

fn menor_camino(grafo, inicio, fin) {
  let cola = queue.Queue([inicio])
  var vino_de = {[inicio]: nil}
  while not cola.is_empty() {
    let actual = cola.pop()
    if actual == fin {
      var camino = []
      var p = fin
      while p != nil { camino.insert(0, p); p = vino_de[p] }
      return camino
    }
    for v in grafo[actual] {
      if v not in vino_de { vino_de[v] = actual; cola.push(v) }
    }
  }
  return nil
}

let amigos = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio", "Eva"], Eva: ["Duda"], Zeca: []}
print(menor_camino(amigos, "Ana", "Eva"))
print(menor_camino(amigos, "Ana", "Zeca"))
```

```out
["Ana", "Beto", "Duda", "Eva"]
nil
```

`vino_de` hace dos trabajos: recuerda a quién ya se visitó, para no andar en círculos, y guarda el camino de vuelta. Como la onda avanza por igual, la primera vez que llega es por el camino con menos pasos.

## Salir de un laberinto

Un laberinto es un grafo disfrazado: cada espacio libre es un punto, unido a sus cuatro vecinos.

```velo
use queue
let mapa = """
#########
#E..#...#
##.##.#.#
#.....#.#
#.###.#.#
#...#..S#
#########
""".strip().lines()

fn encontrar(simbolo) {
  for y, linea in mapa { for x, c in linea { if c == simbolo { return [x, y] } } }
}

let inicio = encontrar("E")
let salida = encontrar("S")
let cola = queue.Queue([inicio])
var vino_de = {[str(inicio)]: nil}
while not cola.is_empty() {
  let [x, y] = cola.pop()
  for [dx, dy] in [[1, 0], [-1, 0], [0, 1], [0, -1]] {
    let v = [x + dx, y + dy]
    if mapa[v[1]][v[0]] != "#" and str(v) not in vino_de {
      vino_de[str(v)] = [x, y]
      cola.push(v)
    }
  }
}

var camino = set([])
var p = salida
while p != nil { camino.add(str(p)); p = vino_de[str(p)] }
for y, linea in mapa {
  print([str([x, y]) in camino and c == "." ? "o" : c for x, c in linea.chars()].join(""))
}
print(len(camino) - 1, "pasos")
```

```out
#########
#Eo.#...#
##o##.#.#
#.oooo#.#
#.###o#.#
#...#ooS#
#########
10 pasos
```

## Búsqueda en profundidad: hasta el fondo

Cambiando la cola por una pila, o por recursión, la exploración cambia de estilo: sigue un camino hasta donde pueda y solo entonces vuelve. Sirve para preguntas como "¿se puede llegar?", "¿cuántos grupos separados existen?" y "¿hay un ciclo?".

```velo
fn visitar(grafo, punto, vistos) {
  if punto in vistos { return }
  vistos.add(punto)
  for v in grafo[punto] { visitar(grafo, v, vistos) }
}

fn grupos(grafo) {
  var vistos = set([])
  var salida = []
  for punto in keys(grafo) {
    if punto in vistos { continue }
    var grupo = set([])
    visitar(grafo, punto, grupo)
    for p in grupo { vistos.add(p) }
    salida.append(sorted(list(grupo)))
  }
  return salida
}
print(grupos({a: ["b"], b: ["a", "c"], c: ["b"], d: ["e"], e: ["d"], f: []}))
```

```out
[["a", "b", "c"], ["d", "e"], ["f"]]
```

## ¿En qué orden hacerlo?

Ponerse el calcetín antes que el zapato. Aprender la suma antes que la multiplicación. Cuando unas tareas dependen de otras, el **orden topológico** encuentra una secuencia que lo respeta todo, o descubre que es imposible:

```velo
fn orden(depende) {
  var estado = {}
  var salida = []
  fn hacer(t) {
    if estado[t] == "lista" { return }
    if estado[t] == "abierta" { throw Error("círculo alrededor de {t}") }
    estado[t] = "abierta"
    for antes in depende[t] ?? [] { hacer(antes) }
    estado[t] = "lista"
    salida.append(t)
  }
  for t in keys(depende) { hacer(t) }
  return salida
}

print(orden({zapato: ["calcetín", "pantalón"], abrigo: ["camisa"], "pantalón": ["calzoncillo"], camisa: [], "calcetín": [], calzoncillo: []}))
try { orden({huevo: ["gallina"], gallina: ["huevo"]}) } catch e { print("Imposible:", e.message) }
```

```out
["calcetín", "calzoncillo", "pantalón", "zapato", "camisa", "abrigo"]
Imposible: círculo alrededor de huevo
```

Así descubre VelloScript los módulos circulares, así deciden las hojas de cálculo qué celda calcular primero y así ordenan los instaladores los paquetes.

## El camino más corto con pesos

Con distancias diferentes, menos paradas no quiere decir menos kilómetros. El algoritmo de **Dijkstra**, de 1959, lo resuelve con una cola de prioridad: explora siempre el punto más cercano al comienzo entre los que todavía no cerró.

```velo
use heap

fn dijkstra(mapa, inicio, fin) {
  let cola = heap.Heap(p => p[0])
  cola.push([0, inicio, [inicio]])
  var cerrados = set([])
  while not cola.is_empty() {
    let [distancia, ciudad, camino] = cola.pop()
    if ciudad == fin { return {distancia, camino} }
    if ciudad in cerrados { continue }
    cerrados.add(ciudad)
    for vecina, km in mapa[ciudad] {
      if vecina not in cerrados { cola.push([distancia + km, vecina, [...camino, vecina]]) }
    }
  }
  return nil
}

let carreteras = {
  A: {B: 7, C: 3},
  B: {A: 7, C: 1, D: 2},
  C: {A: 3, B: 1, D: 8},
  D: {B: 2, C: 8, E: 4},
  E: {D: 4},
}
print(dijkstra(carreteras, "A", "E"))
```

```out
{distancia: 10, camino: ["A", "C", "B", "D", "E"]}
```

De A a B, pasar por C da 4, e ir directo da 7. La aplicación de mapas de tu celular usa un descendiente de esa idea, con millones de puntos.

## La biblioteca ya hecha

```velo
use graph
let g = graph.Graph()
g.add_edge("casa", "escuela", 5)
g.add_edge("casa", "plaza", 2)
g.add_edge("plaza", "escuela", 1)
print(g.bfs("casa"))
print(g.shortest_path("casa", "escuela"))
```

```out
["casa", "escuela", "plaza"]
{path: ["casa", "plaza", "escuela"], cost: 3}
```

## La importancia de una página

¿Cómo ordenar las páginas de internet por importancia? La idea que dio origen a Google: una página es importante si páginas importantes apuntan a ella. Parece circular, y lo es. La salida es empezar con todas iguales y repetir hasta que se estabilice:

```velo
let enlaces = {inicio: ["sobre", "blog"], sobre: ["inicio"], blog: ["inicio", "sobre"], perdida: ["inicio"]}
let nombres = keys(enlaces)
var nota = {}
for n in nombres { nota[n] = 1 / len(nombres) }

for _ in 0..50 {
  var nueva = {}
  for n in nombres { nueva[n] = 0.15 / len(nombres) }
  for desde, destinos in enlaces {
    for hacia in destinos { nueva[hacia] += 0.85 * nota[desde] / len(destinos) }
  }
  nota = nueva
}
for [n, v] in sorted(items(nota), key: p => -p[1]) { print("{n:<8} {v:.3f} {"█" * round(v * 40)}") }
```

```out
inicio   0.429 █████████████████
sobre    0.313 █████████████
blog     0.220 █████████
perdida  0.037 ██
```

## Ejercicios

**1.** En una red de amigos, sugiérele a una persona los amigos de sus amigos que todavía no tiene, empezando por los que tienen más amigos en común.

<details><summary>Ver la respuesta</summary>

```velo
let amigos = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda", "Eva"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio"], Eva: ["Beto"]}
fn sugerir(quien) {
  var comunes = {}
  for a in amigos[quien] { for b in amigos[a] {
    if b != quien and b not in amigos[quien] { comunes[b] = (comunes[b] ?? 0) + 1 }
  } }
  return sorted(items(comunes), key: p => -p[1])
}
print(sugerir("Ana"))
```

```out
[["Duda", 2], ["Eva", 1]]
```

</details>

**2.** Cuenta las islas de un mapa, en el que `#` es tierra y `.` es agua. Dos tierras vecinas en horizontal o vertical son de la misma isla.

<details><summary>Ver la respuesta</summary>

```velo
let mapa = ["##..#", "#...#", "..#..", ".##.#"].map(l => l.chars())
fn hundir(x, y) {
  if y < 0 or y >= len(mapa) or x < 0 or x >= len(mapa[0]) or mapa[y][x] != "#" { return }
  mapa[y][x] = "."
  hundir(x + 1, y); hundir(x - 1, y); hundir(x, y + 1); hundir(x, y - 1)
}
var islas = 0
for y in 0..len(mapa) { for x in 0..len(mapa[0]) {
  if mapa[y][x] == "#" { islas += 1; hundir(x, y) }
} }
print(islas)
```

```out
4
```

Con cada tierra nueva, contamos una isla y la hundimos entera. El balde de pintura de los programas de dibujo funciona igual.

</details>

**3.** Transforma "gato" en "pato" y después en otra palabra, cambiando una letra a la vez y pasando solo por palabras de un diccionario. Encuentra el menor camino de "gato" a "pera".

<details><summary>Ver la respuesta</summary>

```velo
use queue
let diccionario = ["gato", "pato", "pata", "para", "pera", "rato", "rata", "rara", "pala", "mala"]
fn vecinas(p) = diccionario.filter(q => [i for i in 0..len(p) if p[i] != q[i]].len() == 1)
let cola = queue.Queue([["gato"]])
var vistas = set(["gato"])
while not cola.is_empty() {
  let camino = cola.pop()
  if camino.last() == "pera" { print(camino.join(" > ")); break }
  for v in vecinas(camino.last()) { if v not in vistas { vistas.add(v); cola.push([...camino, v]) } }
}
```

```out
gato > pato > pata > para > pera
```

Las palabras son los puntos, y dos se unen cuando difieren en una letra. Reconocer el grafo escondido es la mitad de la solución.

</details>

## Resumen

- Un grafo son puntos y uniones, y cabe en un mapa de listas.
- La anchura (cola) encuentra el camino con menos pasos. La profundidad (recursión) explora y agrupa.
- Dijkstra encuentra el camino más corto con pesos.
- Muchos problemas son grafos disfrazados.
