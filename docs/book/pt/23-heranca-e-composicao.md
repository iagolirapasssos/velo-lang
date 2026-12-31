# Herança e composição

Um gato é um animal. Um carro tem um motor. As duas frases parecem iguais, mas descrevem as duas formas de construir classes a partir de outras: **é um** e **tem um**.

## Herança: é um

Com `extends`, uma classe começa com tudo o que a outra tem e acrescenta ou muda o que for diferente:

```velo
class Animal {
  nome = ""
  energia = 10
  fn comer() { self.energia += 5 }
  fn som() = "..."
  fn apresentar() = "{self.nome} faz {self.som()} (energia {self.energia})"
}

class Gato extends Animal {
  fn som() = "miau"
}

class Cachorro extends Animal {
  fn som() = "au au"
  fn buscar(coisa) {
    self.energia -= 3
    return "{self.nome} trouxe {coisa}"
  }
}

let mimi = Gato("Mimi")
let rex = Cachorro("Rex")
print(mimi.apresentar())
print(rex.buscar("a bola"))
rex.comer()
print(rex.apresentar())
```

```out
Mimi faz miau (energia 10)
Rex trouxe a bola
Rex faz au au (energia 12)
```

`Animal` é a classe **mãe**, e `Gato` e `Cachorro` são as **filhas**. Elas ganharam `nome`, `energia`, `comer` e `apresentar` sem repetir uma linha. E cada uma **substituiu** `som`.

Repare em algo sutil. `apresentar` foi escrito na classe mãe, mas chamou o `som` da filha. O objeto sabe o que é, e o método certo é escolhido na hora.

## Polimorfismo: tratar diferentes como iguais

Esse nome comprido, do grego "muitas formas", descreve a melhor parte:

```velo
class Forma {
  fn area() { throw Error("cada forma calcula a sua") }
  fn to_str() = "{type(self)} de área {self.area():.2f}"
}
class Circulo extends Forma {
  raio = 1.0
  fn area() = pi * self.raio ** 2
}
class Quadrado extends Forma {
  lado = 1.0
  fn area() = self.lado ** 2
}
class Triangulo extends Forma {
  base = 1.0
  altura = 1.0
  fn area() = self.base * self.altura / 2
}

let formas = [Circulo(2), Quadrado(3), Triangulo(4, 5)]
for f in formas { print(f) }
print("Total: {formas.map(f => f.area()).sum():.2f}")
```

```out
Circulo de área 12.57
Quadrado de área 9.00
Triangulo de área 10.00
Total: 31.57
```

O laço não pergunta de que tipo é cada forma. Ele pede a área, e cada uma sabe responder. Se amanhã você criar `Hexagono`, nada neste laço muda. Compare com a alternativa, um `if` para cada tipo em todos os lugares do programa.

## super: aproveitar o que a mãe faz

Às vezes a filha quer fazer o que a mãe faz **e mais alguma coisa**. `super` chama a versão da mãe:

```velo
class Funcionario {
  nome = ""
  salario = 0.0
  fn init(nome, salario) { self.nome = nome; self.salario = salario }
  fn pagamento() = self.salario
  fn to_str() = "{self.nome}: R$ {self.pagamento():.2f}"
}

class Vendedor extends Funcionario {
  vendas = 0.0
  fn init(nome, salario, vendas) {
    super.init(nome, salario)
    self.vendas = vendas
  }
  fn pagamento() = super.pagamento() + self.vendas * 0.05
}

for f in [Funcionario("Ana", 3000), Vendedor("Beto", 2000, 40000)] { print(f) }
```

```out
Ana: R$ 3000.00
Beto: R$ 4000.00
```

## De que tipo é?

`is` responde se um objeto é daquela classe ou de uma filha dela:

```velo
class Animal { nome = "" }
class Gato extends Animal {}
let mimi = Gato("Mimi")
print(mimi is Gato, mimi is Animal, mimi is str)
print(type(mimi))
```

```out
true true false
Gato
```

Se você se pega escrevendo muitos `is`, talvez o que falte seja um método que cada classe implemente do seu jeito.

## Composição: tem um

Agora a segunda forma. Um carro não **é** um motor. Ele **tem** um motor:

```velo
class Motor {
  potencia = 75
  ligado = false
  fn ligar() { self.ligado = true; return "vrum ({self.potencia} cv)" }
}

class Tanque {
  capacidade = 50.0
  litros = 0.0
  fn abastecer(n) { self.litros = min(self.litros + n, self.capacidade) }
  fn gastar(n) {
    if n > self.litros { throw Error("sem combustível") }
    self.litros -= n
  }
}

class Carro {
  modelo = ""
  motor = nil
  tanque = nil
  km_por_litro = 12
  fn init(modelo, motor) {
    self.modelo = modelo
    self.motor = motor
    self.tanque = Tanque(45)
  }
  fn viajar(km) {
    if not self.motor.ligado { print(self.motor.ligar()) }
    self.tanque.gastar(km / self.km_por_litro)
    return "{self.modelo} andou {km} km, restam {self.tanque.litros:.1f} litros"
  }
}

let fusca = Carro("Fusca", Motor(46))
fusca.tanque.abastecer(20)
print(fusca.viajar(120))
try { fusca.viajar(1000) } catch e { print("Parou:", e.message) }
```

```out
vrum (46 cv)
Fusca andou 120 km, restam 10.0 litros
Parou: sem combustível
```

O carro **delega**: quem cuida do combustível é o tanque. Cada peça tem um trabalho e pode ser trocada. Quer um carro elétrico? Entregue outro motor, com o mesmo método `ligar`.

## Qual escolher

A herança parece mais esperta, e por isso é usada demais. Ela amarra as classes: qualquer mudança na mãe atinge todas as filhas. E o mundo raramente cabe em uma árvore. Um pinguim é uma ave, mas não voa. Onde colocar `voar`?

```velo
class Voo { fn mover() = "voa" }
class Nado { fn mover() = "nada" }
class Caminhada { fn mover() = "anda" }

class Ave {
  nome = ""
  movimentos = []
  fn mover() = "{self.nome} {self.movimentos.map(m => m.mover()).join(", ")}"
}

print(Ave("O pato", [Voo(), Nado(), Caminhada()]).mover())
print(Ave("O pinguim", [Nado(), Caminhada()]).mover())
```

```out
O pato voa, nada, anda
O pinguim nada, anda
```

Aqui as habilidades são peças que se encaixam. Não foi preciso criar `AveQueNadaMasNaoVoa`.

Uma boa regra: **use herança quando a frase "é um" for verdade sempre, em todos os detalhes. Na dúvida, use composição.**

## Exercícios

**1.** Crie `Veiculo` com `velocidade_maxima` e `descrever()`, e as filhas `Bicicleta` e `Moto`, cada uma com algo próprio na descrição.

<details><summary>Ver resposta</summary>

```velo
class Veiculo {
  nome = ""
  velocidade_maxima = 0
  fn descrever() = "{self.nome}, até {self.velocidade_maxima} km/h"
}
class Bicicleta extends Veiculo {
  marchas = 21
  fn descrever() = super.descrever() + ", {self.marchas} marchas"
}
class Moto extends Veiculo {
  cilindradas = 150
  fn descrever() = super.descrever() + ", {self.cilindradas} cc"
}
print(Bicicleta("Caloi", 30).descrever())
print(Moto("Titan", 120, 160).descrever())
```

```out
Caloi, até 30 km/h, 21 marchas
Titan, até 120 km/h, 160 cc
```

</details>

**2.** Uma loja tem produtos físicos, com peso e frete, e digitais, sem frete. Faça as classes e calcule o total de um carrinho misto sem perguntar o tipo de cada um.

<details><summary>Ver resposta</summary>

```velo
class Produto {
  nome = ""
  preco = 0.0
  fn frete() = 0
  fn total() = self.preco + self.frete()
}
class Fisico extends Produto {
  peso = 0.0
  fn frete() = 10 + self.peso * 4
}
class Digital extends Produto {}

let carrinho = [Fisico("Livro", 50, 0.5), Digital("Curso", 120), Fisico("Caneca", 30, 0.4)]
for p in carrinho { print("{p.nome:<8} R$ {p.total():>7.2f}") }
print("Total: R$ {carrinho.map(p => p.total()).sum():.2f}")
```

```out
Livro    R$   62.00
Curso    R$  120.00
Caneca   R$   41.60
Total: R$ 223.60
```

</details>

**3.** Personagens de um jogo têm uma arma, que pode ser trocada durante a partida. Herança ou composição? Escreva.

<details><summary>Ver resposta</summary>

Composição: o personagem **tem** uma arma, e ela muda. Com herança, trocar de arma exigiria trocar de classe.

```velo
class Arma { nome = "mãos"; dano = 1 }
class Personagem {
  nome = ""
  arma = nil
  fn atacar() = "{self.nome} ataca com {self.arma.nome}: {self.arma.dano} de dano"
}
let heroi = Personagem("Lia", Arma())
print(heroi.atacar())
heroi.arma = Arma("espada", 12)
print(heroi.atacar())
```

```out
Lia ataca com mãos: 1 de dano
Lia ataca com espada: 12 de dano
```

</details>

## Resumo

- Herança (`extends`) é para "é um". Composição é para "tem um".
- Uma filha substitui métodos e chama os da mãe com `super`.
- Polimorfismo é pedir a mesma coisa a objetos diferentes e deixar cada um responder do seu jeito.
- Na dúvida, prefira composição.
