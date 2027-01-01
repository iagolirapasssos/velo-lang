# Graphs

Cities connected by roads, people connected by friendships, pages connected by links, tasks that depend on others. All of these are a **graph**: points and connections between them. If trees already appeared everywhere, graphs are **everywhere**.

## Representing

A map does it: for each point, the list of its neighbors.

```velo
let friends = {
  Ana: ["Beto", "Caio"],
  Beto: ["Ana", "Duda"],
  Caio: ["Ana", "Duda"],
  Duda: ["Beto", "Caio", "Eva"],
  Eva: ["Duda"],
  Zeca: [],
}
print(friends["Duda"])
print("Most popular:", max(keys(friends), key: p => len(friends[p])))
```

```out
["Beto", "Caio", "Eva"]
Most popular: Duda
```

The connections can have a **direction** (following someone on a network does not force that person to follow you back) and a **weight** (the distance between two cities).

## Breadth-first search: by layers

How many handshakes separate Ana from Eva? Spread like a wave on the water: first the neighbors, then the neighbors of the neighbors. The tool is a **queue**:

```velo
use queue

fn shortest_path(graph, start, end) {
  let line = queue.Queue([start])
  var came_from = {[start]: nil}
  while not line.is_empty() {
    let current = line.pop()
    if current == end {
      var path = []
      var p = end
      while p != nil { path.insert(0, p); p = came_from[p] }
      return path
    }
    for v in graph[current] {
      if v not in came_from { came_from[v] = current; line.push(v) }
    }
  }
  return nil
}

let friends = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio", "Eva"], Eva: ["Duda"], Zeca: []}
print(shortest_path(friends, "Ana", "Eva"))
print(shortest_path(friends, "Ana", "Zeca"))
```

```out
["Ana", "Beto", "Duda", "Eva"]
nil
```

`came_from` does two jobs: it remembers who has already been visited, so as not to walk in circles, and it keeps the way back. Since the wave advances evenly, the first time it arrives is by the path with the fewest steps.

## Getting out of a maze

A maze is a graph in disguise: each free space is a point, connected to its four neighbors.

```velo
use queue
let maze = """
#########
#S..#...#
##.##.#.#
#.....#.#
#.###.#.#
#...#..E#
#########
""".strip().lines()

fn find(symbol) {
  for y, line in maze { for x, c in line { if c == symbol { return [x, y] } } }
}

let start = find("S")
let exit = find("E")
let line = queue.Queue([start])
var came_from = {[str(start)]: nil}
while not line.is_empty() {
  let [x, y] = line.pop()
  for [dx, dy] in [[1, 0], [-1, 0], [0, 1], [0, -1]] {
    let v = [x + dx, y + dy]
    if maze[v[1]][v[0]] != "#" and str(v) not in came_from {
      came_from[str(v)] = [x, y]
      line.push(v)
    }
  }
}

var path = set([])
var p = exit
while p != nil { path.add(str(p)); p = came_from[str(p)] }
for y, row in maze {
  print([str([x, y]) in path and c == "." ? "o" : c for x, c in row.chars()].join(""))
}
print(len(path) - 1, "steps")
```

```out
#########
#So.#...#
##o##.#.#
#.oooo#.#
#.###o#.#
#...#ooE#
#########
10 steps
```

## Depth-first search: to the bottom

If you replace the queue with a stack, or with recursion, the exploration changes its way: it follows one path as far as it goes and only then comes back. It suits questions such as "can I get there?", "how many separate groups are there?" and "is there a cycle?".

```velo
fn visit(graph, point, seen) {
  if point in seen { return }
  seen.add(point)
  for v in graph[point] { visit(graph, v, seen) }
}

fn groups(graph) {
  var seen = set([])
  var result = []
  for point in keys(graph) {
    if point in seen { continue }
    var group = set([])
    visit(graph, point, group)
    for p in group { seen.add(p) }
    result.append(sorted(list(group)))
  }
  return result
}
print(groups({a: ["b"], b: ["a", "c"], c: ["b"], d: ["e"], e: ["d"], f: []}))
```

```out
[["a", "b", "c"], ["d", "e"], ["f"]]
```

## In what order should things be done?

Put the sock on before the shoe. Learn addition before multiplication. When tasks depend on others, **topological sorting** finds a sequence that respects everything, or discovers that it is impossible:

```velo
fn order(depends) {
  var state = {}
  var result = []
  fn do_it(t) {
    if state[t] == "done" { return }
    if state[t] == "open" { throw Error("a circle around {t}") }
    state[t] = "open"
    for before in depends[t] ?? [] { do_it(before) }
    state[t] = "done"
    result.append(t)
  }
  for t in keys(depends) { do_it(t) }
  return result
}

print(order({shoes: ["socks", "trousers"], coat: ["shirt"], trousers: ["underwear"], shirt: [], socks: [], underwear: []}))
try { order({egg: ["chicken"], chicken: ["egg"]}) } catch e { print("Impossible:", e.message) }
```

```out
["socks", "underwear", "trousers", "shoes", "shirt", "coat"]
Impossible: a circle around egg
```

That is how VelloScript discovers circular modules, how spreadsheets decide which cell to calculate first and how installers put packages in order.

## The shortest path with weights

With different distances, fewer stops does not mean fewer kilometers. **Dijkstra's** algorithm, from 1959, solves it with a priority queue: always explore the point closest to the start among those not yet closed.

```velo
use heap

fn dijkstra(map, start, end) {
  let line = heap.Heap(p => p[0])
  line.push([0, start, [start]])
  var closed = set([])
  while not line.is_empty() {
    let [distance, city, path] = line.pop()
    if city == end { return {distance, path} }
    if city in closed { continue }
    closed.add(city)
    for neighbor, km in map[city] {
      if neighbor not in closed { line.push([distance + km, neighbor, [...path, neighbor]]) }
    }
  }
  return nil
}

let roads = {
  A: {B: 7, C: 3},
  B: {A: 7, C: 1, D: 2},
  C: {A: 3, B: 1, D: 8},
  D: {B: 2, C: 8, E: 4},
  E: {D: 4},
}
print(dijkstra(roads, "A", "E"))
```

```out
{distance: 10, path: ["A", "C", "B", "D", "E"]}
```

From A to B, going through C gives 4, and going straight gives 7. The map app on your phone uses a descendant of this idea, with millions of points.

## The ready-made library

```velo
use graph
let g = graph.Graph()
g.add_edge("home", "school", 5)
g.add_edge("home", "square", 2)
g.add_edge("square", "school", 1)
print(g.bfs("home"))
print(g.shortest_path("home", "school"))
```

```out
["home", "school", "square"]
{path: ["home", "square", "school"], cost: 3}
```

## The importance of a page

How do you order the pages of the internet by importance? The idea that gave rise to Google: a page is important if important pages point to it. It seems circular, and it is. The way out is to start with all of them equal and repeat until it settles:

```velo
let links = {home: ["about", "blog"], about: ["home"], blog: ["home", "about"], lost: ["home"]}
let names = keys(links)
var score = {}
for n in names { score[n] = 1 / len(names) }

for _ in 0..50 {
  var next = {}
  for n in names { next[n] = 0.15 / len(names) }
  for from, targets in links {
    for to in targets { next[to] += 0.85 * score[from] / len(targets) }
  }
  score = next
}
for [n, v] in sorted(items(score), key: p => -p[1]) { print("{n:<8} {v:.3f} {"█" * round(v * 40)}") }
```

```out
home     0.429 █████████████████
about    0.313 █████████████
blog     0.220 █████████
lost     0.037 ██
```

## Exercises

**1.** In a network of friends, suggest to a person the friends of friends that they do not have yet, starting with those who have the most friends in common.

<details><summary>See the answer</summary>

```velo
let friends = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda", "Eva"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio"], Eva: ["Beto"]}
fn suggest(who) {
  var in_common = {}
  for a in friends[who] { for b in friends[a] {
    if b != who and b not in friends[who] { in_common[b] = (in_common[b] ?? 0) + 1 }
  } }
  return sorted(items(in_common), key: p => -p[1])
}
print(suggest("Ana"))
```

```out
[["Duda", 2], ["Eva", 1]]
```

</details>

**2.** Count the islands on a map, in which `#` is land and `.` is water. Two neighboring pieces of land, horizontally or vertically, belong to the same island.

<details><summary>See the answer</summary>

```velo
let map = ["##..#", "#...#", "..#..", ".##.#"].map(l => l.chars())
fn sink(x, y) {
  if y < 0 or y >= len(map) or x < 0 or x >= len(map[0]) or map[y][x] != "#" { return }
  map[y][x] = "."
  sink(x + 1, y); sink(x - 1, y); sink(x, y + 1); sink(x, y - 1)
}
var islands = 0
for y in 0..len(map) { for x in 0..len(map[0]) {
  if map[y][x] == "#" { islands += 1; sink(x, y) }
} }
print(islands)
```

```out
4
```

At each new piece of land, we count an island and sink all of it. The paint bucket in drawing programs works the same way.

</details>

**3.** Turn "cold" into "warm", changing one letter at a time and going only through words in a dictionary. Find the shortest path.

<details><summary>See the answer</summary>

```velo
use queue
let dictionary = ["cold", "cord", "card", "ward", "warm", "word", "worm", "wool", "gold", "core"]
fn neighbors(w) = dictionary.filter(q => [i for i in 0..len(w) if w[i] != q[i]].len() == 1)
let line = queue.Queue([["cold"]])
var seen = set(["cold"])
while not line.is_empty() {
  let path = line.pop()
  if path.last() == "warm" { print(path.join(" > ")); break }
  for v in neighbors(path.last()) { if v not in seen { seen.add(v); line.push([...path, v]) } }
}
```

```out
cold > cord > card > ward > warm
```

The words are the points, and two are connected when they differ in one letter. Recognizing the hidden graph is half of the solution.

</details>

## Summary

- A graph is points and connections, and it fits in a map of lists.
- Breadth (queue) finds the path with the fewest steps. Depth (recursion) explores and groups.
- Dijkstra finds the shortest path with weights.
- Many problems are graphs in disguise.
