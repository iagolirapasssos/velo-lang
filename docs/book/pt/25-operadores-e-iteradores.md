# Ensinar operadores aos seus objetos

Com números, você escreve `a + b`. Com listas, usa `for`, `in` e colchetes. Os seus próprios tipos podem aprender tudo isso, e o código que os usa fica tão natural quanto o da própria linguagem.

## Somar, comparar, multiplicar

Um **vetor** é uma seta no plano, com um tanto para o lado e um tanto para cima. Vetores se somam, se multiplicam por números e têm comprimento. Basta definir métodos com nomes especiais:

```velo
class Vetor {
  x = 0.0
  y = 0.0
  fn op_add(o) = Vetor(self.x + o.x, self.y + o.y)
  fn op_sub(o) = Vetor(self.x - o.x, self.y - o.y)
  fn op_mul(k) = Vetor(self.x * k, self.y * k)
  fn op_neg() = Vetor(-self.x, -self.y)
  get tamanho() = sqrt(self.x ** 2 + self.y ** 2)
  fn to_str() = "({self.x}, {self.y})"
}

let posicao = Vetor(10, 5)
let velocidade = Vetor(2, -1)
print(posicao + velocidade * 3)
print(-velocidade, (posicao - velocidade).tamanho.round(2))
```

```out
(16, 2)
(-2, 1) 10
```

`posicao + velocidade * 3` se lê como física no papel. Compare com `posicao.somar(velocidade.multiplicar(3))`.

| Método | Operador |
|---|---|
| `op_add`, `op_sub`, `op_mul`, `op_div` | `+` `-` `*` `/` |
| `op_mod`, `op_pow`, `op_neg` | `%` `**` e o sinal de menos |
| `op_eq` | `==` e `!=` |
| `op_cmp` | `<` `>` `<=` `>=` e ordenação |
| `op_index`, `op_set_index` | `x[i]` e `x[i] = v` |
| `op_in` | `in` |
| `iter` | `for` |

Um aviso: use operadores só quando o sentido for evidente. Somar dois vetores, sim. Somar dois usuários, não.

## Pôr em ordem

`op_cmp` devolve um número negativo se o objeto vem antes, zero se empata e positivo se vem depois. Com um método só, funcionam `<`, `>`, `sorted`, `min` e `max`:

```velo
class Versao {
  partes = []
  fn init(texto) { self.partes = texto.split(".").map(p => int(p)) }
  fn op_cmp(outra) {
    for i in 0..3 {
      if self.partes[i] != outra.partes[i] { return self.partes[i] - outra.partes[i] }
    }
    return 0
  }
  fn to_str() = self.partes.join(".")
}
let versoes = ["1.10.0", "1.9.3", "2.0.0", "1.9.12"].map(v => Versao(v))
print(sorted(versoes).map(v => str(v)))
print(max(versoes), Versao("1.10.0") > Versao("1.9.9"))
print(sorted(["1.10.0", "1.9.3"]))
```

```out
["1.9.3", "1.9.12", "1.10.0", "2.0.0"]
2.0.0 true
["1.10.0", "1.9.3"]
```

A última linha mostra por que isso importa. Como textos, `1.10` viria antes de `1.9`.

## Colchetes e in

```velo
class Matriz {
  linhas = 0
  colunas = 0
  dados = []
  fn init(linhas, colunas) {
    self.linhas = linhas
    self.colunas = colunas
    self.dados = [0] * (linhas * colunas)
  }
  fn op_index(pos) = self.dados[pos[0] * self.colunas + pos[1]]
  fn op_set_index(pos, valor) { self.dados[pos[0] * self.colunas + pos[1]] = valor }
  fn op_in(valor) = valor in self.dados
  fn to_str() = [self.dados[i * self.colunas:(i + 1) * self.colunas].join(" ") for i in 0..self.linhas].join("\n")
}
let m = Matriz(3, 4)
m[[1, 2]] = 7
m[[2, 0]] = 5
print(m)
print(m[[1, 2]], 7 in m, 9 in m)
```

```out
0 0 0 0
0 0 7 0
5 0 0 0
7 true false
```

Por dentro, a tabela é uma fila só, e uma conta acha a posição. Quem usa não precisa saber. Se um dia você mudar a forma de guardar, o resto do programa nem percebe. Esconder o "como" e mostrar só o "o quê" se chama **encapsulamento**.

## Percorrer com for

O método `iter` devolve algo que possa ser percorrido:

```velo
class Playlist {
  nome = ""
  musicas = []
  fn iter() = self.musicas
}
for m in Playlist("Estudar", ["Chuva", "Piano", "Mar"]) { print("♪", m) }
```

```out
♪ Chuva
♪ Piano
♪ Mar
```

## Geradores: valores sob demanda

E se a sequência for enorme, ou infinita? Não dá para montar a lista toda. Um **gerador**, marcado com `fn*`, entrega um valor por vez, com `yield`, e fica parado até pedirem o próximo:

```velo
fn* contagem(de) {
  var n = de
  loop {
    yield n
    n += 1
  }
}

for n in contagem(10) {
  if n > 13 { break }
  print(n)
}
```

```out
10
11
12
13
```

O laço dentro do gerador é infinito, e o programa não trava. O gerador só trabalha quando alguém pede.

Geradores se encaixam em linha, cada um pegando do anterior:

```velo
use iter

fn* naturais() { var n = 1; loop { yield n; n += 1 } }
fn* so_pares(it) { for n in it { if n % 2 == 0 { yield n } } }
fn* quadrados(it) { for n in it { yield n * n } }

print(iter.take(quadrados(so_pares(naturais())), 6))
```

```out
[4, 16, 36, 64, 100, 144]
```

Nenhuma lista intermediária foi criada. Para processar um arquivo de muitos gigabytes linha por linha, essa é a técnica.

Uma classe pode usar um gerador no `iter`:

```velo
class Arvore {
  valor = 0
  esquerda = nil
  direita = nil
  fn* iter() {
    if self.esquerda != nil { for v in self.esquerda { yield v } }
    yield self.valor
    if self.direita != nil { for v in self.direita { yield v } }
  }
}
let a = Arvore(5, Arvore(2, Arvore(1), Arvore(3)), Arvore(8))
print(list(a))
```

```out
[1, 2, 3, 5, 8]
```

Não se preocupe se esta última parecer mágica. Ela usa recursão e árvores, que chegam nos capítulos 32 e 34.

## Exercícios

**1.** Complete a classe `Fracao` do capítulo 22 com soma, multiplicação, igualdade e ordem.

<details><summary>Ver resposta</summary>

```velo
use math
class Fracao {
  n = 0
  d = 1
  fn init(n, d = 1) {
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn op_add(o) = Fracao(self.n * o.d + o.n * self.d, self.d * o.d)
  fn op_mul(o) = Fracao(self.n * o.n, self.d * o.d)
  fn op_eq(o) = self.n == o.n and self.d == o.d
  fn op_cmp(o) = self.n * o.d - o.n * self.d
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
let meio = Fracao(1, 2)
let terco = Fracao(1, 3)
print(meio + terco, meio * terco, meio > terco, Fracao(2, 4) == meio)
print(Fracao(1, 10) + Fracao(2, 10) == Fracao(3, 10))
```

```out
5/6 1/6 true true
true
```

A última linha dá `true`, ao contrário de `0.1 + 0.2 == 0.3`. Frações são exatas.

</details>

**2.** Escreva um gerador de números primos, sem limite, e mostre os 12 primeiros.

<details><summary>Ver resposta</summary>

```velo
use iter
fn* primos() {
  var achados = []
  var n = 2
  loop {
    if all(achados.filter(p => p * p <= n), p => n % p != 0) { achados.append(n); yield n }
    n += 1
  }
}
print(iter.take(primos(), 12))
```

```out
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
```

</details>

**3.** Crie a classe `Polinomio([1, 0, 2])`, que representa 1 + 0x + 2x², com um método `em(x)` que calcula o valor, e a soma.

<details><summary>Ver resposta</summary>

```velo
class Polinomio {
  c = []
  fn em(x) {
    var total = 0
    for a in self.c.reversed() { total = total * x + a }
    return total
  }
  fn op_add(o) {
    let n = max(len(self.c), len(o.c))
    return Polinomio([(i < len(self.c) ? self.c[i] : 0) + (i < len(o.c) ? o.c[i] : 0) for i in 0..n])
  }
}
let p = Polinomio([1, 0, 2])
print(p.em(3), (p + Polinomio([0, 5])).c)
```

```out
19 [1, 5, 2]
```

O jeito de calcular em `em` se chama método de Horner: evita as potências e faz menos contas.

</details>

## Resumo

- Métodos como `op_add`, `op_cmp` e `op_index` ensinam operadores aos seus tipos.
- `iter` permite usar o objeto em um `for`.
- Geradores (`fn*` e `yield`) produzem valores só quando são pedidos, até de sequências infinitas.
