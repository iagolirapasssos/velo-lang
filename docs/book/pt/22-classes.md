# Classes: criar os seus próprios tipos

Números sabem se somar, textos sabem virar maiúsculas. E se você pudesse criar um tipo novo, como Conta, Jogador ou Receita, com os seus próprios dados e habilidades? É isso que uma **classe** faz.

## Dados e funções que andam juntos

Até aqui, uma conta bancária seria um mapa, e as funções ficariam soltas:

```velo
var conta = {dono: "Ana", saldo: 100}
fn depositar(c, valor) { c.saldo += valor }
depositar(conta, 50)
conta.saldo = -9999      # ninguém impede
print(conta)
```

```out
{dono: "Ana", saldo: -9999}
```

Dois problemas. Nada diz que `depositar` pertence às contas. E qualquer um pode deixar os dados em um estado absurdo. Com uma classe:

```velo
class Conta {
  dono: str
  saldo = 0.0

  fn init(dono, inicial = 0) {
    self.dono = dono
    self.saldo = inicial
  }

  fn depositar(valor) {
    if valor <= 0 { throw Error("depósito precisa ser positivo") }
    self.saldo += valor
  }

  fn sacar(valor) {
    if valor > self.saldo { throw Error("saldo insuficiente") }
    self.saldo -= valor
  }

  fn to_str() = "{self.dono}: R$ {self.saldo:.2f}"
}

let ana = Conta("Ana", 100)
let beto = Conta("Beto")
ana.depositar(50)
beto.depositar(20)
ana.sacar(30)
print(ana)
print(beto)
try { beto.sacar(500) } catch e { print("Banco:", e.message) }
```

```out
Ana: R$ 120.00
Beto: R$ 20.00
Banco: saldo insuficiente
```

Vamos por partes:

- **`class Conta`** é a planta da casa. Ela diz o que toda conta tem e sabe fazer.
- **`Conta("Ana", 100)`** constrói uma casa a partir da planta. Cada casa construída é um **objeto**.
- **`dono` e `saldo`** são os **campos**, os dados de cada objeto.
- **`init`** roda na construção e prepara os campos.
- **`self`** é "este objeto". Quando você chama `ana.sacar(30)`, dentro do método `self` é a `ana`.
- **`to_str`** diz como o objeto aparece no `print`.

Cada objeto tem os seus próprios dados. O saque da Ana não mexe no saldo do Beto.

## Classes de dados

Muitas classes só guardam informação. Se você não escrever o `init`, os campos viram os parâmetros, em ordem ou pelo nome:

```velo
class Livro {
  titulo: str
  autor: str
  paginas = 0
}

let a = Livro("Dom Casmurro", "Machado de Assis", 256)
let b = Livro(autor: "Clarice Lispector", titulo: "A Hora da Estrela")
print(a)
print(b.titulo, b.paginas)
print(a == Livro("Dom Casmurro", "Machado de Assis", 256))
```

```out
Livro(titulo: "Dom Casmurro", autor: "Machado de Assis", paginas: 256)
A Hora da Estrela 0
true
```

Um objeto assim se mostra e se compara sozinho.

**Mapa ou classe?** Para dados passageiros, um mapa é ótimo. Quando a mesma forma aparece em muitos lugares, ou tem regras a respeitar, crie uma classe. Um campo escrito errado em um mapa vira `nil` em silêncio. Em uma classe, o compilador avisa.

## Valores calculados

Nem tudo precisa ser guardado. A área de um retângulo depende dos lados. Se você guardar os três, um dia eles vão discordar. Com `get`, o valor é calculado a cada leitura e usado como se fosse um campo:

```velo
class Retangulo {
  largura = 1.0
  altura = 1.0
  get area() = self.largura * self.altura
  get e_quadrado() = self.largura == self.altura
}
let r = Retangulo(3, 4)
print(r.area, r.e_quadrado)
r.largura = 4
print(r.area, r.e_quadrado)
```

```out
12 false
16 true
```

A regra geral: **guarde cada informação em um lugar só** e calcule o resto.

## O que é da classe, e não de cada objeto

`static` marca o que pertence à classe inteira. Serve bem para outras formas de construir:

```velo
class Cor {
  r = 0
  g = 0
  b = 0
  fn to_str() = "rgb({self.r}, {self.g}, {self.b})"
  fn clarear(n) = Cor(min(self.r + n, 255), min(self.g + n, 255), min(self.b + n, 255))
  static fn cinza(n) = Cor(n, n, n)
  static fn de_hex(h) = Cor(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))
}
print(Cor.cinza(40))
print(Cor.de_hex("#7c5cff"))
print(Cor.de_hex("#7c5cff").clarear(30))
```

```out
rgb(40, 40, 40)
rgb(124, 92, 255)
rgb(154, 122, 255)
```

Note que `clarear` não muda a cor: devolve uma nova. Objetos que nunca mudam são mais fáceis de confiar, pelo mesmo motivo das funções puras.

## Um exemplo maior: cronômetro de treinos

```velo
class Treino {
  nome: str
  minutos = 0
  calorias_por_minuto = 5
  get calorias() = self.minutos * self.calorias_por_minuto
}

class Diario {
  treinos = []

  fn registrar(treino) {
    self.treinos.append(treino)
    return self                     # permite emendar chamadas
  }
  get total_minutos() = self.treinos.map(t => t.minutos).sum()
  get total_calorias() = self.treinos.map(t => t.calorias).sum()
  fn melhor() = max(self.treinos, key: t => t.calorias)

  fn to_str() {
    let linhas = ["{t.nome:<10}{t.minutos:>4} min {t.calorias:>5} kcal" for t in self.treinos]
    return linhas.join("\n") + "\n{"total":<10}{self.total_minutos:>4} min {self.total_calorias:>5} kcal"
  }
}

let diario = Diario()
diario.registrar(Treino("corrida", 30, 10))
  .registrar(Treino("bicicleta", 45, 7))
  .registrar(Treino("alongar", 15, 2))
print(diario)
print("Melhor:", diario.melhor().nome)
```

```out
corrida     30 min   300 kcal
bicicleta   45 min   315 kcal
alongar     15 min    30 kcal
total       90 min   645 kcal
Melhor: bicicleta
```

`Diario` é feito de objetos `Treino`. Classes que contêm outras classes são o jeito normal de montar programas grandes: peças pequenas dentro de peças maiores.

## Exercícios

**1.** Crie a classe `Lampada`, com `ligar()`, `desligar()`, `alternar()` e um contador de quantas vezes foi ligada.

<details><summary>Ver resposta</summary>

```velo
class Lampada {
  acesa = false
  vezes = 0
  fn ligar() {
    if not self.acesa { self.acesa = true; self.vezes += 1 }
  }
  fn desligar() { self.acesa = false }
  fn alternar() { if self.acesa { self.desligar() } else { self.ligar() } }
}
let l = Lampada()
l.ligar()
l.ligar()
l.alternar()
l.alternar()
print(l.acesa, l.vezes)
```

```out
true 2
```

Ligar uma lâmpada já acesa não conta de novo. A regra mora dentro da classe, e quem usa não precisa se lembrar dela.

</details>

**2.** Crie a classe `Baralho` com as 52 cartas, os métodos `embaralhar()` e `comprar(n)`, e um `get` que diz quantas restam.

<details><summary>Ver resposta</summary>

```velo
use random
random.seed(7)

class Baralho {
  cartas = []
  fn init() {
    for naipe in ["copas", "ouros", "paus", "espadas"] {
      for valor in ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] {
        self.cartas.append("{valor} de {naipe}")
      }
    }
  }
  fn embaralhar() { self.cartas = random.shuffle(self.cartas); return self }
  fn comprar(n = 1) = [self.cartas.pop() for _ in 0..min(n, self.restam)]
  get restam() = len(self.cartas)
}
let b = Baralho().embaralhar()
print(b.comprar(3))
print(b.restam)
```

```out
["A de copas", "4 de copas", "10 de espadas"]
49
```

</details>

**3.** Crie `Fracao(numerador, denominador)` que se simplifica na construção e se mostra como `3/4`.

<details><summary>Ver resposta</summary>

```velo
use math
class Fracao {
  n = 0
  d = 1
  fn init(n, d = 1) {
    if d == 0 { throw Error("denominador zero") }
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
print(Fracao(6, 8), Fracao(10, 5), Fracao(3, -9))
```

```out
3/4 2 -1/3
```

No capítulo 25 estas frações vão aprender a somar.

</details>

## Resumo

- Uma classe junta dados (campos) e habilidades (métodos). Um objeto é uma unidade criada a partir dela.
- `init` prepara, `self` é o próprio objeto, `to_str` o apresenta.
- `get` calcula em vez de guardar. `static` pertence à classe.
- As regras sobre os dados ficam junto dos dados.
