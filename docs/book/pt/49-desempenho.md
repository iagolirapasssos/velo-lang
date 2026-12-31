# Desempenho e memória

O seu programa está certo, claro e testado. Mas está lento. Este capítulo é um método para resolver isso sem estragar o que está bom.

## O método

1. **Defina o que é bom o bastante.** "Abrir em um segundo" é uma meta. "Mais rápido" não é.
2. **Meça** e descubra onde o tempo vai.
3. **Mude uma coisa.**
4. **Meça de novo.** Não melhorou? Desfaça.
5. Pare quando chegar à meta.

Quase sempre, 90% do tempo está em 10% do código. Mexer nos outros 90% só traz defeitos.

## Medir

```velo live
use time

fn medir(nome, f, vezes = 5) {
  let tempos = [time.measure(f).ms for _ in 0..vezes]
  print("{nome:<16} {min(tempos):>8.2f} ms")
}

let xs = list(0..200000)
medir("laço", fn() { var s = 0; for x in xs { s += x }; return s })
medir("sum", fn() => sum(xs))
medir("map e sum", fn() => xs.map(x => x).sum())
```

Repetimos e ficamos com o **menor** tempo, porque o computador faz outras coisas ao mesmo tempo, e elas só atrapalham, nunca ajudam. O comando `velo bench` compara programas inteiros, até de linguagens diferentes.

## Os suspeitos de sempre

### 1. O algoritmo

É o primeiro lugar a olhar e o que mais rende. Um `in` em uma lista dentro de um laço, uma lista ordenada de novo a cada volta, a mesma conta refeita mil vezes.

```velo
var contas = 0
fn cara(x) { contas += 1; return x * x }

let pedidos = [3, 7, 3, 3, 7, 5, 3]
contas = 0
pedidos.map(cara)
print("sem guardar:", contas)

contas = 0
var guardado = {}
pedidos.map(fn(x) { guardado[x] ??= cara(x); return guardado[x] })
print("guardando:", contas)
```

```out
sem guardar: 7
guardando: 3
```

### 2. Trabalho dentro do laço que caberia fora

```velo static
for linha in linhas {
  let padrao = regex.compile(r"\d+")     # preparado de novo a cada volta
  ...
}
```

### 3. Fazer antes o que talvez nem seja preciso

Geradores, leitura aos poucos, imagens carregadas só quando aparecem. O trabalho mais rápido é o que não se faz.

### 4. Esperar em fila

Dez pedidos à internet, um depois do outro. O capítulo 40 resolve.

## Memória

Cada valor ocupa espaço. Quem devolve o espaço do que não se usa mais é o **coletor de lixo**: de tempos em tempos, ele procura os valores que ninguém alcança e os recolhe. Você quase nunca pensa nisso. Quase.

### Vazamentos

Se algo ainda é alcançável, o coletor não mexe, mesmo que você nunca mais vá usar. É o caso da memória que só cresce:

```velo
var historico = []
fn atender(pedido) {
  historico.append(pedido)            # cresce para sempre
  return "ok"
}
for i in 0..10000 { atender({id: i}) }
print(len(historico), "pedidos ainda na memória")

var recentes = []
fn atender_bem(pedido) {
  recentes.append(pedido)
  if len(recentes) > 100 { recentes.remove_at(0) }     # guarda só os últimos
  return "ok"
}
for i in 0..10000 { atender_bem({id: i}) }
print(len(recentes), "na memória")
```

```out
10000 pedidos ainda na memória
100 na memória
```

Os culpados comuns: listas globais que só crescem, memorização sem limite, relógios que ninguém para e eventos ligados a elementos que já saíram da tela.

### Uma memória com limite

Uma **cache LRU** guarda os últimos usados e descarta o que está parado há mais tempo:

```velo
class Cache {
  limite = 3
  dados = nil
  fn init(limite) { self.limite = limite; self.dados = Map() }
  fn pegar(chave, calcular) {
    if self.dados.has(chave) {
      let v = self.dados.get(chave)
      self.dados.delete(chave)              # sai e volta para o fim: foi usado agora
      self.dados.set(chave, v)
      return v
    }
    let v = calcular(chave)
    self.dados.set(chave, v)
    if self.dados.size > self.limite { self.dados.delete(list(self.dados.keys())[0]) }
    return v
  }
}
let c = Cache(2)
let f = fn(x) { print("calculando", x); return x * 10 }
for x in [1, 2, 1, 3, 2] { c.pegar(x, f) }
```

```out
calculando 1
calculando 2
calculando 3
calculando 2
```

O 2 foi calculado duas vezes, porque saiu para dar lugar ao 3. O 1, usado há pouco, ficou.

### Números lado a lado

Uma lista comum aceita qualquer coisa, e por isso gasta espaço dizendo o que cada item é. Para milhões de números, um bloco compacto é menor e mais rápido:

```velo
use mem
let alturas = mem.floats(1_000_000)
alturas[10] = 1.75
print(len(alturas), alturas[10], mem.size_of(alturas) // 1_000_000, "bytes por número")
```

```out
1000000 1.75 10 bytes por número
```

## Ajudar o compilador

Tipos escritos nos parâmetros de funções muito usadas permitem código mais direto. E `velo build --release` prepara a versão final, menor e mais rápida. O [guia de otimização](../optimizing.html) explica cada opção.

Se ainda assim uma conta for pesada demais, escreva **só ela** em C++, como no capítulo 51.

## Exercícios

**1.** O que está errado aqui, e como consertar?

```velo static
fn repetidos(xs) = [x for x in xs if xs.count(x) > 1].unique()
```

<details><summary>Ver resposta</summary>

`count` percorre a lista inteira, para cada item: O(n²). Conte tudo uma vez só:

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

**2.** Um programa mostra uma lista de 50 mil itens e a tela engasga. Cite duas saídas que não mexem na velocidade do código.

<details><summary>Ver resposta</summary>

Mostrar só os que cabem na tela e trocar conforme se rola. Ou mostrar páginas de 50, com uma busca. Ninguém lê 50 mil itens.

</details>

**3.** Meça, no seu computador, a diferença entre juntar 20 mil textos com `+=` e com `join`.

<details><summary>Ver resposta</summary>

```velo live
use time
let partes = ["linha {i}" for i in 0..20000]
print("+=:   {time.measure(fn() { var t = ""; for p in partes { t += p + "\n" }; return len(t) }).ms:.2f} ms")
print("join: {time.measure(fn() => len(partes.join("\n"))).ms:.2f} ms")
```

O resultado pode surpreender: os motores modernos têm um truque para o `+=`. É por isso que se mede.

</details>

## Resumo

- Meta, medida, uma mudança, medida.
- O algoritmo rende mais que os truques.
- Memória que só cresce é vazamento: ponha limites.
- O trabalho mais rápido é o que não se faz.
