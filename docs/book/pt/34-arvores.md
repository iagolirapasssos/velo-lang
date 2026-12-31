# Árvores

Pastas, famílias, menus, páginas da internet, o próprio código que você escreve: tudo isso tem formato de árvore. Na computação, a árvore cresce de cabeça para baixo, com a **raiz** em cima e as **folhas** embaixo.

## O vocabulário

- Cada item é um **nó**.
- O nó de cima é o **pai**, e os de baixo são os **filhos**.
- Um nó sem filhos é uma **folha**.
- A **altura** é o maior caminho da raiz até uma folha.

O detalhe que muda tudo: **cada filho é, ele mesmo, a raiz de uma árvore menor**. Por isso árvores e recursão nasceram uma para a outra.

```velo
class No {
  nome = ""
  filhos = []
}

fn desenhar(no, recuo = "") {
  print(recuo + no.nome)
  for f in no.filhos { desenhar(f, recuo + "   ") }
}
fn contar(no) = 1 + no.filhos.map(contar).sum()
fn altura(no) = no.filhos ? 1 + max(no.filhos.map(altura)) : 0

let empresa = No("Diretora", [
  No("Vendas", [No("Ana"), No("Beto")]),
  No("Oficina", [No("Caio", [No("Aprendiz")])]),
])
desenhar(empresa)
print(contar(empresa), "pessoas, altura", altura(empresa))
```

```out
Diretora
   Vendas
      Ana
      Beto
   Oficina
      Caio
         Aprendiz
7 pessoas, altura 3
```

Três funções, três vezes a mesma forma: resolva para os filhos e junte com o nó.

## Árvore binária de busca

E se cada nó tiver no máximo dois filhos, com uma regra: **menores à esquerda, maiores à direita**? A cada passo, metade da árvore é descartada. É a busca binária em forma de estrutura, com uma vantagem: dá para inserir sem empurrar ninguém.

```velo
class Busca {
  valor = 0
  esq = nil
  dir = nil

  fn inserir(v) {
    if v == self.valor { return }
    if v < self.valor {
      if self.esq == nil { self.esq = Busca(v) } else { self.esq.inserir(v) }
    } else {
      if self.dir == nil { self.dir = Busca(v) } else { self.dir.inserir(v) }
    }
  }

  fn tem(v) {
    if v == self.valor { return true }
    let lado = v < self.valor ? self.esq : self.dir
    return lado == nil ? false : lado.tem(v)
  }

  fn* iter() {
    if self.esq != nil { for v in self.esq { yield v } }
    yield self.valor
    if self.dir != nil { for v in self.dir { yield v } }
  }

  fn altura() = 1 + max(self.esq?.altura() ?? 0, self.dir?.altura() ?? 0)
}

let a = Busca(50)
for v in [30, 70, 20, 40, 60, 80, 35] { a.inserir(v) }
print(a.tem(60), a.tem(65))
print(list(a))
print("altura", a.altura())
```

```out
true false
[20, 30, 35, 40, 50, 60, 70, 80]
altura 4
```

Percorrer esquerda, nó e direita, nessa ordem, entrega os valores **em ordem crescente**, de graça.

### O perigo do desequilíbrio

O que acontece se os valores chegarem já em ordem?

```velo
use random
random.seed(2)
class Busca {
  valor = 0; esq = nil; dir = nil
  fn inserir(v) {
    if v < self.valor { if self.esq == nil { self.esq = Busca(v) } else { self.esq.inserir(v) } }
    else { if self.dir == nil { self.dir = Busca(v) } else { self.dir.inserir(v) } }
  }
  fn altura() = 1 + max(self.esq?.altura() ?? 0, self.dir?.altura() ?? 0)
}
fn montar(xs) { let a = Busca(xs[0]); for x in xs[1:] { a.inserir(x) }; return a }

let n = 500
print("embaralhados: altura", montar(random.shuffle(list(0..n))).altura())
print("em ordem:     altura", montar(list(0..n)).altura())
```

```out
embaralhados: altura 20
em ordem:     altura 500
```

Em ordem, a árvore vira uma fila comprida, e a busca volta a ser O(n). Árvores usadas de verdade se reequilibram sozinhas a cada inserção. Os bancos de dados usam uma variante com muitos filhos por nó, a árvore B, para ler o disco poucas vezes.

## Heap: o mais urgente primeiro

Em um pronto-socorro, não importa quem chegou antes. Importa quem está pior. Uma **fila de prioridade** entrega sempre o mais urgente, e a estrutura por trás dela é uma árvore chamada **heap**, em que cada pai é menor que os filhos:

```velo
use heap
let pacientes = heap.Heap(p => p.gravidade)
pacientes.push({nome: "torção", gravidade: 4})
pacientes.push({nome: "infarto", gravidade: 1})
pacientes.push({nome: "resfriado", gravidade: 5})
pacientes.push({nome: "fratura", gravidade: 2})
while not pacientes.is_empty() { print(pacientes.pop().nome) }
```

```out
infarto
fratura
torção
resfriado
```

Pôr e tirar custam O(log n). Para achar os 3 maiores de um milhão de itens, um heap pequeno evita ordenar tudo.

O curioso é que um heap cabe em uma lista comum. Os filhos da posição `i` ficam em `2i + 1` e `2i + 2`:

```velo
class MeuHeap {
  xs = []
  fn por(v) {
    self.xs.append(v)
    var i = len(self.xs) - 1
    while i > 0 and self.xs[(i - 1) // 2] > self.xs[i] {      # sobe enquanto o pai for maior
      let pai = (i - 1) // 2
      [self.xs[i], self.xs[pai]] = [self.xs[pai], self.xs[i]]
      i = pai
    }
  }
  fn tirar() {
    let menor = self.xs[0]
    let ultimo = self.xs.pop()
    if not self.xs { return menor }
    self.xs[0] = ultimo
    var i = 0
    loop {                                                     # desce trocando com o menor filho
      var m = i
      for f in [2 * i + 1, 2 * i + 2] { if f < len(self.xs) and self.xs[f] < self.xs[m] { m = f } }
      if m == i { break }
      [self.xs[i], self.xs[m]] = [self.xs[m], self.xs[i]]
      i = m
    }
    return menor
  }
}
let h = MeuHeap()
for v in [8, 3, 9, 1, 7] { h.por(v) }
print(h.xs)
print([h.tirar() for _ in 0..5])
```

```out
[1, 3, 9, 8, 7]
[1, 3, 7, 8, 9]
```

## Trie: árvore de palavras

Como o celular completa o que você digita? Com uma árvore em que cada galho é uma letra. Palavras com o mesmo começo dividem o caminho:

```velo
class Trie {
  filhos = {}
  fim = false

  fn inserir(palavra) {
    var no = self
    for letra in palavra {
      no.filhos[letra] ??= Trie()
      no = no.filhos[letra]
    }
    no.fim = true
  }

  fn* palavras(prefixo = "") {
    if self.fim { yield prefixo }
    for letra, filho in self.filhos { for p in filho.palavras(prefixo + letra) { yield p } }
  }

  fn completar(comeco) {
    var no = self
    for letra in comeco {
      no = no.filhos[letra]
      if no == nil { return [] }
    }
    return list(no.palavras(comeco))
  }
}

let t = Trie()
for p in ["casa", "casaco", "caso", "carro", "sol", "soldado"] { t.inserir(p) }
print(t.completar("cas"))
print(t.completar("sol"))
print(t.completar("x"))
```

```out
["casa", "casaco", "caso"]
["sol", "soldado"]
[]
```

O custo depende do tamanho da palavra, e não de quantas palavras o dicionário tem.

## Árvores de decisão

Um jogo de perguntas de sim ou não também é uma árvore. Este aprende: quando erra, pergunta e cresce.

```velo in="sim|não|coruja|Ele é ativo à noite?|sim|não"
class Pergunta { texto: str; sim = nil; nao = nil }

var raiz = Pergunta("É um animal que voa?", "pombo", "gato")

fn jogar(no) {
  if no is str {
    if input("É um(a) {no}? ") == "sim" { print("Acertei!"); return no }
    let certo = input("Desisto. O que era? ")
    let pergunta = input("Que pergunta separa {certo} de {no}? ")
    return input("Para {certo}, a resposta é? ") == "sim" ? Pergunta(pergunta, certo, no) : Pergunta(pergunta, no, certo)
  }
  if input(no.texto + " ") == "sim" { no.sim = jogar(no.sim) } else { no.nao = jogar(no.nao) }
  return no
}
raiz = jogar(raiz)
print(raiz.sim)
```

```out
É um animal que voa? sim
É um(a) pombo? não
Desisto. O que era? coruja
Que pergunta separa coruja de pombo? Ele é ativo à noite?
Para coruja, a resposta é? sim
Pergunta(texto: "Ele é ativo à noite?", sim: "coruja", nao: "pombo")
```

Os dados mudaram o comportamento do programa, sem ninguém mexer no código. É uma forma simples de **aprendizado**, e voltaremos a ela no capítulo 52.

## Exercícios

**1.** Escreva `procurar(no, nome)` para a árvore da empresa, que devolve o caminho da raiz até a pessoa.

<details><summary>Ver resposta</summary>

```velo
class No { nome = ""; filhos = [] }
fn procurar(no, nome) {
  if no.nome == nome { return [no.nome] }
  for f in no.filhos {
    let caminho = procurar(f, nome)
    if caminho != nil { return [no.nome, ...caminho] }
  }
  return nil
}
let empresa = No("Diretora", [No("Vendas", [No("Ana")]), No("Oficina", [No("Caio")])])
print(procurar(empresa, "Caio"), procurar(empresa, "Zeca"))
```

```out
["Diretora", "Oficina", "Caio"] nil
```

</details>

**2.** Verifique se uma árvore binária respeita a regra da busca. Cuidado: não basta olhar cada pai com os seus filhos.

<details><summary>Ver resposta</summary>

```velo
class N { v = 0; e = nil; d = nil }
fn valida(n, minimo = -inf, maximo = inf) {
  if n == nil { return true }
  if n.v <= minimo or n.v >= maximo { return false }
  return valida(n.e, minimo, n.v) and valida(n.d, n.v, maximo)
}
print(valida(N(5, N(3), N(8))), valida(N(5, N(3, nil, N(6)), N(8))))
```

```out
true false
```

Na segunda, o 6 é maior que o pai 3, tudo bem. Mas está à esquerda do 5, onde não poderia estar.

</details>

**3.** Percorra uma árvore por níveis: primeiro a raiz, depois todos os filhos, depois todos os netos.

<details><summary>Ver resposta</summary>

```velo
use queue
class No { nome = ""; filhos = [] }
fn por_niveis(raiz) {
  let fila = queue.Queue([raiz])
  var nomes = []
  while not fila.is_empty() {
    let no = fila.pop()
    nomes.append(no.nome)
    for f in no.filhos { fila.push(f) }
  }
  return nomes
}
print(por_niveis(No("1", [No("2", [No("4")]), No("3", [No("5")])])))
```

```out
["1", "2", "3", "4", "5"]
```

A recursão vai fundo primeiro. A fila vai por camadas. Essa diferença é o coração do próximo capítulo.

</details>

## Resumo

- Em uma árvore, cada filho é a raiz de uma árvore menor. A recursão cai como uma luva.
- Árvores de busca acham e inserem em O(log n), se estiverem equilibradas.
- O heap entrega sempre o mais urgente. A trie completa palavras.
