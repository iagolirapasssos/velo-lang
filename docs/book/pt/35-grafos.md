# Grafos

Cidades ligadas por estradas, pessoas ligadas por amizades, páginas ligadas por links, tarefas que dependem de outras. Tudo isso é um **grafo**: pontos e ligações entre eles. Se árvores já apareciam em todo lugar, grafos estão em **todo** lugar.

## Representar

Um mapa resolve: para cada ponto, a lista dos vizinhos.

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
print("Mais popular:", max(keys(amigos), key: p => len(amigos[p])))
```

```out
["Beto", "Caio", "Eva"]
Mais popular: Duda
```

As ligações podem ter **direção** (seguir alguém em uma rede não obriga a pessoa a seguir de volta) e **peso** (a distância entre duas cidades).

## Busca em largura: por camadas

Quantos apertos de mão separam Ana de Eva? Espalhe como uma onda na água: primeiro os vizinhos, depois os vizinhos dos vizinhos. A ferramenta é uma **fila**:

```velo
use queue

fn menor_caminho(grafo, inicio, fim) {
  let fila = queue.Queue([inicio])
  var veio_de = {[inicio]: nil}
  while not fila.is_empty() {
    let atual = fila.pop()
    if atual == fim {
      var caminho = []
      var p = fim
      while p != nil { caminho.insert(0, p); p = veio_de[p] }
      return caminho
    }
    for v in grafo[atual] {
      if v not in veio_de { veio_de[v] = atual; fila.push(v) }
    }
  }
  return nil
}

let amigos = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio", "Eva"], Eva: ["Duda"], Zeca: []}
print(menor_caminho(amigos, "Ana", "Eva"))
print(menor_caminho(amigos, "Ana", "Zeca"))
```

```out
["Ana", "Beto", "Duda", "Eva"]
nil
```

`veio_de` faz dois trabalhos: lembra quem já foi visitado, para não andar em círculos, e guarda o caminho de volta. Como a onda avança por igual, a primeira vez que ela chega é pelo caminho com menos passos.

## Sair de um labirinto

Um labirinto é um grafo disfarçado: cada espaço livre é um ponto, ligado aos quatro vizinhos.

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

fn achar(simbolo) {
  for y, linha in mapa { for x, c in linha { if c == simbolo { return [x, y] } } }
}

let inicio = achar("E")
let saida = achar("S")
let fila = queue.Queue([inicio])
var veio_de = {[str(inicio)]: nil}
while not fila.is_empty() {
  let [x, y] = fila.pop()
  for [dx, dy] in [[1, 0], [-1, 0], [0, 1], [0, -1]] {
    let v = [x + dx, y + dy]
    if mapa[v[1]][v[0]] != "#" and str(v) not in veio_de {
      veio_de[str(v)] = [x, y]
      fila.push(v)
    }
  }
}

var caminho = set([])
var p = saida
while p != nil { caminho.add(str(p)); p = veio_de[str(p)] }
for y, linha in mapa {
  print([str([x, y]) in caminho and c == "." ? "o" : c for x, c in linha.chars()].join(""))
}
print(len(caminho) - 1, "passos")
```

```out
#########
#Eo.#...#
##o##.#.#
#.oooo#.#
#.###o#.#
#...#ooS#
#########
10 passos
```

## Busca em profundidade: até o fundo

Trocando a fila por uma pilha, ou por recursão, a exploração muda de jeito: segue um caminho até onde der e só então volta. Serve para perguntas como "dá para chegar?", "quantos grupos separados existem?" e "há um ciclo?".

```velo
fn visitar(grafo, ponto, vistos) {
  if ponto in vistos { return }
  vistos.add(ponto)
  for v in grafo[ponto] { visitar(grafo, v, vistos) }
}

fn grupos(grafo) {
  var vistos = set([])
  var saida = []
  for ponto in keys(grafo) {
    if ponto in vistos { continue }
    var grupo = set([])
    visitar(grafo, ponto, grupo)
    for p in grupo { vistos.add(p) }
    saida.append(sorted(list(grupo)))
  }
  return saida
}
print(grupos({a: ["b"], b: ["a", "c"], c: ["b"], d: ["e"], e: ["d"], f: []}))
```

```out
[["a", "b", "c"], ["d", "e"], ["f"]]
```

## Em que ordem fazer?

Vestir a meia antes do sapato. Aprender soma antes de multiplicação. Quando tarefas dependem de outras, a **ordenação topológica** acha uma sequência que respeita tudo, ou descobre que é impossível:

```velo
fn ordem(depende) {
  var estado = {}
  var saida = []
  fn fazer(t) {
    if estado[t] == "pronta" { return }
    if estado[t] == "aberta" { throw Error("círculo em volta de {t}") }
    estado[t] = "aberta"
    for antes in depende[t] ?? [] { fazer(antes) }
    estado[t] = "pronta"
    saida.append(t)
  }
  for t in keys(depende) { fazer(t) }
  return saida
}

print(ordem({sapato: ["meia", "calça"], casaco: ["camisa"], "calça": ["cueca"], camisa: [], meia: [], cueca: []}))
try { ordem({ovo: ["galinha"], galinha: ["ovo"]}) } catch e { print("Impossível:", e.message) }
```

```out
["meia", "cueca", "calça", "sapato", "camisa", "casaco"]
Impossível: círculo em volta de ovo
```

É assim que a VelloScript descobre módulos circulares, que as planilhas decidem que célula calcular primeiro e que os instaladores ordenam os pacotes.

## O caminho mais curto com pesos

Com distâncias diferentes, menos paradas não quer dizer menos quilômetros. O algoritmo de **Dijkstra**, de 1959, resolve com uma fila de prioridade: explore sempre o ponto mais perto do começo entre os que ainda não fechou.

```velo
use heap

fn dijkstra(mapa, inicio, fim) {
  let fila = heap.Heap(p => p[0])
  fila.push([0, inicio, [inicio]])
  var fechados = set([])
  while not fila.is_empty() {
    let [distancia, cidade, caminho] = fila.pop()
    if cidade == fim { return {distancia, caminho} }
    if cidade in fechados { continue }
    fechados.add(cidade)
    for vizinha, km in mapa[cidade] {
      if vizinha not in fechados { fila.push([distancia + km, vizinha, [...caminho, vizinha]]) }
    }
  }
  return nil
}

let estradas = {
  A: {B: 7, C: 3},
  B: {A: 7, C: 1, D: 2},
  C: {A: 3, B: 1, D: 8},
  D: {B: 2, C: 8, E: 4},
  E: {D: 4},
}
print(dijkstra(estradas, "A", "E"))
```

```out
{distancia: 10, caminho: ["A", "C", "B", "D", "E"]}
```

De A até B, passar por C dá 4, e ir direto dá 7. O aplicativo de mapas do seu celular usa um descendente dessa ideia, com milhões de pontos.

## A biblioteca pronta

```velo
use graph
let g = graph.Graph()
g.add_edge("casa", "escola", 5)
g.add_edge("casa", "praça", 2)
g.add_edge("praça", "escola", 1)
print(g.bfs("casa"))
print(g.shortest_path("casa", "escola"))
```

```out
["casa", "escola", "praça"]
{path: ["casa", "praça", "escola"], cost: 3}
```

## A importância de uma página

Como ordenar as páginas da internet por importância? A ideia que deu origem ao Google: uma página é importante se páginas importantes apontam para ela. Parece circular, e é. A saída é começar com todas iguais e repetir até estabilizar:

```velo
let links = {inicio: ["sobre", "blog"], sobre: ["inicio"], blog: ["inicio", "sobre"], perdida: ["inicio"]}
let nomes = keys(links)
var nota = {}
for n in nomes { nota[n] = 1 / len(nomes) }

for _ in 0..50 {
  var nova = {}
  for n in nomes { nova[n] = 0.15 / len(nomes) }
  for de, destinos in links {
    for para in destinos { nova[para] += 0.85 * nota[de] / len(destinos) }
  }
  nota = nova
}
for [n, v] in sorted(items(nota), key: p => -p[1]) { print("{n:<8} {v:.3f} {"█" * round(v * 40)}") }
```

```out
inicio   0.429 █████████████████
sobre    0.313 █████████████
blog     0.220 █████████
perdida  0.037 ██
```

## Exercícios

**1.** Em uma rede de amigos, sugira para uma pessoa os amigos dos amigos que ela ainda não tem, começando pelos que têm mais amigos em comum.

<details><summary>Ver resposta</summary>

```velo
let amigos = {Ana: ["Beto", "Caio"], Beto: ["Ana", "Duda", "Eva"], Caio: ["Ana", "Duda"], Duda: ["Beto", "Caio"], Eva: ["Beto"]}
fn sugerir(quem) {
  var comuns = {}
  for a in amigos[quem] { for b in amigos[a] {
    if b != quem and b not in amigos[quem] { comuns[b] = (comuns[b] ?? 0) + 1 }
  } }
  return sorted(items(comuns), key: p => -p[1])
}
print(sugerir("Ana"))
```

```out
[["Duda", 2], ["Eva", 1]]
```

</details>

**2.** Conte as ilhas de um mapa, em que `#` é terra e `.` é água. Duas terras vizinhas na horizontal ou vertical são da mesma ilha.

<details><summary>Ver resposta</summary>

```velo
let mapa = ["##..#", "#...#", "..#..", ".##.#"].map(l => l.chars())
fn afundar(x, y) {
  if y < 0 or y >= len(mapa) or x < 0 or x >= len(mapa[0]) or mapa[y][x] != "#" { return }
  mapa[y][x] = "."
  afundar(x + 1, y); afundar(x - 1, y); afundar(x, y + 1); afundar(x, y - 1)
}
var ilhas = 0
for y in 0..len(mapa) { for x in 0..len(mapa[0]) {
  if mapa[y][x] == "#" { ilhas += 1; afundar(x, y) }
} }
print(ilhas)
```

```out
4
```

A cada terra nova, contamos uma ilha e a afundamos inteira. O balde de tinta dos programas de desenho funciona igual.

</details>

**3.** Transforme "gato" em "pato" e depois em outra palavra, mudando uma letra por vez e passando só por palavras de um dicionário. Ache o menor caminho de "gato" a "pote".

<details><summary>Ver resposta</summary>

```velo
use queue
let dicionario = ["gato", "pato", "pata", "pote", "pate", "mato", "rato", "rota", "pota"]
fn vizinhas(p) = dicionario.filter(q => [i for i in 0..len(p) if p[i] != q[i]].len() == 1)
let fila = queue.Queue([["gato"]])
var vistas = set(["gato"])
while not fila.is_empty() {
  let caminho = fila.pop()
  if caminho.last() == "pote" { print(caminho.join(" > ")); break }
  for v in vizinhas(caminho.last()) { if v not in vistas { vistas.add(v); fila.push([...caminho, v]) } }
}
```

```out
gato > pato > pate > pote
```

As palavras são os pontos, e duas se ligam quando diferem em uma letra. Reconhecer o grafo escondido é metade da solução.

</details>

## Resumo

- Um grafo são pontos e ligações, e cabe em um mapa de listas.
- Largura (fila) acha o caminho com menos passos. Profundidade (recursão) explora e agrupa.
- Dijkstra acha o caminho mais curto com pesos.
- Muitos problemas são grafos disfarçados.
