# Pilhas, filas e listas ligadas

Uma **estrutura de dados** é um jeito de arrumar informação para que certas perguntas fiquem baratas. Escolher a arrumação certa costuma valer mais que escrever um algoritmo esperto.

## Pilha: o último a entrar é o primeiro a sair

Uma pilha de pratos. Você põe em cima e tira de cima. Uma lista já serve, com `append` e `pop`:

```velo
var pilha = []
for prato in ["azul", "verde", "branco"] { pilha.append(prato) }
while pilha { print(pilha.pop()) }
```

```out
branco
verde
azul
```

Pilhas aparecem sempre que é preciso **voltar atrás**: o botão desfazer, o botão voltar do navegador, as chamadas de função do capítulo passado.

### Parênteses que fecham certo

Como o compilador sabe que falta um parêntese? Com uma pilha. Abriu, empilha. Fechou, o de cima tem de ser o par:

```velo
fn conferir(texto) {
  let pares = {")": "(", "]": "[", "}": "\{"}
  var pilha = []
  for i, c in texto {
    if c in values(pares) { pilha.append(c) }
    else if c in pares {
      if not pilha or pilha.pop() != pares[c] { return "erro na posição {i}: {c}" }
    }
  }
  return pilha ? "faltou fechar {pilha.last()}" : "certo"
}
for t in ["(a + b) * [c]", "(a + b]", "((a)", "a)"] { print("{t:<16}{conferir(t)}") }
```

```out
(a + b) * [c]   certo
(a + b]         erro na posição 6: ]
((a)            faltou fechar (
a)              erro na posição 1: )
```

### Uma calculadora sem parênteses

Calculadoras antigas usavam uma notação em que a operação vem **depois** dos números: `3 4 + 2 *` quer dizer (3 + 4) × 2. Não há parênteses, e avaliar é simples: número vai para a pilha, operação tira dois e devolve um.

```velo
fn calcular(expressao) {
  var pilha = []
  for parte in expressao.words() {
    if parte in ["+", "-", "*", "/"] {
      let b = pilha.pop()
      let a = pilha.pop()
      pilha.append(match parte { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b })
    } else { pilha.append(float(parte)) }
  }
  return pilha.pop()
}
print(calcular("3 4 + 2 *"), calcular("5 1 2 + 4 * + 3 -"))
```

```out
14 14
```

Muitas linguagens, por dentro, fazem contas assim.

## Fila: o primeiro a entrar é o primeiro a sair

A fila do pão. Quem chega vai para o fim, e quem é atendido sai do começo:

```velo
use queue
let fila = queue.Queue()
for nome in ["Ana", "Beto", "Caio"] { fila.push(nome) }
print("atendendo", fila.pop())
fila.push("Duda")
print("atendendo", fila.pop())
print("esperando:", fila.to_list())
```

```out
atendendo Ana
atendendo Beto
esperando: ["Caio", "Duda"]
```

Por que não usar uma lista com `remove_at(0)`? Porque tirar o primeiro obriga todos os outros a andar uma casa: O(n). Em filas longas, isso pesa. O módulo `queue` faz em O(1).

Filas aparecem onde há **espera justa**: impressoras, mensagens, tarefas de um servidor.

### Simulação: quantos caixas abrir?

Clientes chegam a um banco ao acaso. Quanto esperam, com 1, 2 ou 3 caixas? Difícil de calcular, fácil de simular:

```velo
use random
use queue

fn simular(caixas, minutos = 480) {
  random.seed(11)
  let fila = queue.Queue()
  var livre_em = [0] * caixas
  var esperas = []
  for agora in 0..minutos {
    if random.bool(0.35) { fila.push(agora) }              # chegou alguém?
    for c in 0..caixas {
      if livre_em[c] <= agora and not fila.is_empty() {
        esperas.append(agora - fila.pop())
        livre_em[c] = agora + random.int(2, 7)             # tempo do atendimento
      }
    }
  }
  return {media: esperas.avg(), maior: max(esperas), sobraram: fila.len()}
}

for n in 1..=3 {
  let r = simular(n)
  print("{n} caixa(s): espera média {r.media:.1f} min, maior {r.maior}, na fila ao fechar {r.sobraram}")
}
```

```out
1 caixa(s): espera média 60.5 min, maior 131, na fila ao fechar 53
2 caixa(s): espera média 2.2 min, maior 10, na fila ao fechar 0
3 caixa(s): espera média 0.1 min, maior 3, na fila ao fechar 0
```

Um caixa a mais muda tudo, e o terceiro quase não faz diferença. Simulações assim decidem quantas ambulâncias, semáforos e servidores uma cidade precisa.

## Listas ligadas

Uma lista comum guarda os itens lado a lado na memória. Uma **lista ligada** espalha os itens, e cada um diz onde está o próximo, como em uma caça ao tesouro:

```velo
class No {
  valor = nil
  proximo = nil
}

class ListaLigada {
  primeiro = nil
  tamanho = 0

  fn por_no_comeco(valor) {
    self.primeiro = No(valor, self.primeiro)
    self.tamanho += 1
    return self
  }

  fn* iter() {
    var no = self.primeiro
    while no != nil { yield no.valor; no = no.proximo }
  }

  fn inverter() {
    var anterior = nil
    var no = self.primeiro
    while no != nil {
      let depois = no.proximo
      no.proximo = anterior
      anterior = no
      no = depois
    }
    self.primeiro = anterior
  }
}

let l = ListaLigada().por_no_comeco("c").por_no_comeco("b").por_no_comeco("a")
print(list(l), l.tamanho)
l.inverter()
print(list(l))
```

```out
["a", "b", "c"] 3
["c", "b", "a"]
```

Desenhe a inversão no papel, com setas, um passo de cada vez. É um dos melhores exercícios que existem para entender referências.

| Operação | Lista comum | Lista ligada |
|---|---|---|
| ler o item da posição i | O(1) | O(n) |
| pôr ou tirar no começo | O(n) | O(1) |
| pôr no fim | O(1) | O(1), guardando o último |
| tirar do meio, já estando lá | O(n) | O(1) |

No dia a dia, listas comuns ganham quase sempre, porque a memória do computador adora itens lado a lado. A lista ligada importa por outro motivo: ela é a semente de estruturas maiores. Dê a cada nó **dois** próximos e você terá uma árvore.

## Um exemplo que junta tudo: desfazer e refazer

```velo
class Editor {
  texto = ""
  passado = []
  futuro = []

  fn escrever(s) {
    self.passado.append(self.texto)
    self.futuro.clear()                # escrever algo novo apaga o futuro
    self.texto += s
  }
  fn desfazer() {
    if not self.passado { return }
    self.futuro.append(self.texto)
    self.texto = self.passado.pop()
  }
  fn refazer() {
    if not self.futuro { return }
    self.passado.append(self.texto)
    self.texto = self.futuro.pop()
  }
}

let e = Editor()
e.escrever("Olá")
e.escrever(", mundo")
e.escrever("!!!")
print(e.texto)
e.desfazer()
e.desfazer()
print(e.texto)
e.refazer()
print(e.texto)
```

```out
Olá, mundo!!!
Olá
Olá, mundo
```

Duas pilhas, uma para cada direção. É assim que o Ctrl+Z do seu editor funciona.

## Exercícios

**1.** Use uma pilha para mostrar um número em base 2.

<details><summary>Ver resposta</summary>

```velo
fn em_binario(numero) {
  var n = numero
  var pilha = []
  while n > 0 { pilha.append(n % 2); n //= 2 }
  return pilha.reversed().join("") or "0"
}
print(em_binario(10), em_binario(255), em_binario(0))
```

```out
1010 11111111 0
```

Os restos saem na ordem inversa. A pilha os devolve na ordem certa.

</details>

**2.** Na batata quente, pessoas em roda passam a batata k vezes, e quem fica com ela sai. Quem sobra?

<details><summary>Ver resposta</summary>

```velo
use queue
fn batata_quente(nomes, k) {
  let roda = queue.Queue(nomes)
  while roda.len() > 1 {
    for _ in 0..k { roda.push(roda.pop()) }
    print("saiu", roda.pop())
  }
  return roda.pop()
}
print("sobrou", batata_quente(["Ana", "Beto", "Caio", "Duda", "Eva"], 3))
```

```out
saiu Duda
saiu Caio
saiu Eva
saiu Beto
sobrou Ana
```

</details>

**3.** Como descobrir se uma lista ligada tem um ciclo, ou seja, se seguindo os próximos nunca se chega ao fim?

<details><summary>Ver resposta</summary>

Dois corredores: um anda de um em um, o outro de dois em dois. Em uma pista circular, o rápido alcança o lento. Em uma pista reta, ele chega ao fim.

```velo
class No { valor = nil; proximo = nil }
fn tem_ciclo(primeiro) {
  var lento = primeiro
  var rapido = primeiro
  while rapido != nil and rapido.proximo != nil {
    lento = lento.proximo
    rapido = rapido.proximo.proximo
    if same(lento, rapido) { return true }
  }
  return false
}
let c = No("c")
let a = No("a", No("b", c))
print(tem_ciclo(a))
c.proximo = a
print(tem_ciclo(a))
```

```out
false
true
```

</details>

## Resumo

- Pilha para voltar atrás, fila para esperar a vez.
- Lista ligada troca o acesso direto por inserções baratas.
- Simular é, muitas vezes, a forma mais simples de responder a uma pergunta difícil.
