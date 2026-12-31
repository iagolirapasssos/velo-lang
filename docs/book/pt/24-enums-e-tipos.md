# Enums e tipos

Quanto mais cedo um erro aparece, mais barato ele é. O melhor momento é antes de o programa rodar. Este capítulo mostra como descrever os seus dados com tanta clareza que certos erros se tornam impossíveis.

## Enums: uma lista fechada de opções

Imagine guardar a situação de um pedido em um texto: `"pago"`, `"enviado"`. Um dia alguém escreve `"Pago"`, outro escreve `"pg"`, e os `if` param de funcionar em silêncio. Um **enum** declara todas as opções possíveis:

```velo
enum Situacao { Novo, Pago, Enviado, Entregue }

let pedido = Situacao.Pago
print(pedido)
print(pedido.name, pedido.value)
print(pedido == Situacao.Pago)
for s in Situacao.values() { print(s.name, end: " ") }
print()
```

```out
Situacao.Pago
Pago 1
true
Novo Pago Enviado Entregue
```

Errar o nome agora é um erro que aparece:

```velo fail
enum Situacao { Novo, Pago, Enviado, Entregue }
fn mostrar(s: Situacao) = "Pedido {s.name}"
print(mostrar(Situacao.Pago))
print(mostrar("pago"))
```

```out
Pedido Pago
Runtime error: 's' deveria ser Situacao mas recebeu str "pago"
  --> main.velo:2
```

Enums e `match` formam uma dupla natural:

```velo
enum Situacao { Novo, Pago, Enviado, Entregue }

fn proxima(s: Situacao) = match s {
  Situacao.Novo => Situacao.Pago
  Situacao.Pago => Situacao.Enviado
  Situacao.Enviado => Situacao.Entregue
  Situacao.Entregue => nil
}

var s: Situacao? = Situacao.Novo
while s != nil {
  print(s.name)
  s = proxima(s)
}
```

```out
Novo
Pago
Enviado
Entregue
```

### Máquinas de estados

O programa acima é uma **máquina de estados**: algo que está sempre em uma situação, de um conjunto conhecido, e só muda por caminhos permitidos. Semáforos, elevadores, inimigos de jogos e formulários são máquinas de estados. Desenhar os estados e as setas em um papel antes de programar evita a maior parte dos defeitos desses programas.

```velo
enum Porta { Aberta, Fechada, Trancada }

let caminhos = {
  "Fechada abrir": Porta.Aberta,
  "Aberta fechar": Porta.Fechada,
  "Fechada trancar": Porta.Trancada,
  "Trancada destrancar": Porta.Fechada,
}

fn agir(estado, acao) = caminhos["{estado.name} {acao}"] ?? estado

var porta = Porta.Fechada
for acao in ["trancar", "abrir", "destrancar", "abrir", "trancar"] {
  let antes = porta
  porta = agir(porta, acao)
  print("{acao:<11} {antes.name:<9} -> {porta.name}{antes == porta ? "  (nada acontece)" : ""}")
}
```

```out
trancar     Fechada   -> Trancada
abrir       Trancada  -> Trancada  (nada acontece)
destrancar  Trancada  -> Fechada
abrir       Fechada   -> Aberta
trancar     Aberta    -> Aberta  (nada acontece)
```

Trancar uma porta aberta não faz nada, porque não há seta para isso.

## Tipos que descrevem

Você já escreveu `n: int`. O vocabulário dos tipos vai além:

| Escreva | Quer dizer |
|---|---|
| `[str]` | uma lista de textos |
| `int?` | um inteiro ou `nil` |
| `int \| str` | um inteiro ou um texto |
| `Conta` | um objeto da classe `Conta` |
| `type Nome = ...` | um apelido para um tipo |

```velo
type Codigo = int | str

fn procurar(nomes: [str], alvo: str) -> int? {
  let i = nomes.index_of(alvo)
  return i < 0 ? nil : i
}
fn etiqueta(c: Codigo) -> str = "#{c}"

print(procurar(["Ana", "Beto"], "Beto"))
print(procurar(["Ana", "Beto"], "Zeca"))
print(etiqueta(42), etiqueta("A7"))
```

```out
1
nil
#42 #A7
```

O `int?` avisa quem usa a função: "pode não achar, prepare-se". Essa informação ficaria escondida sem o tipo.

## O verificador de tipos

Antes de rodar, a VelloScript procura combinações que nunca dariam certo e avisa:

```velo static
fn area(l: int, a: int) -> int = l * a
let nome = "Ana"
print(area(nome, 3))
```

Ao rodar `velo check programa.velo`, a resposta é um aviso com a linha, o argumento `l`, o tipo esperado `int` e o recebido `str`. O programa nem precisou chegar àquele ponto. Em um projeto grande, isso equivale a ter alguém revisando cada chamada de função.

### Quando escrever os tipos

- Em **funções que outros vão usar**: sim. O tipo é a documentação que nunca fica velha.
- Em **campos de classes**: quase sempre.
- Em **variáveis locais**: raramente. `let total = 0` já diz tudo.
- Em **experimentos rápidos**: deixe para depois.

## Tornar o errado impossível

O melhor uso dos tipos é escolher uma forma de dados em que o estado absurdo **não caiba**. Compare:

```velo static
# Pode dizer que está carregando e também que deu erro. O que fazer nesse caso?
class Tela { carregando = false; erro = ""; dados = nil }
```

```velo
class Carregando {}
class Falhou { motivo: str }
class Pronto { dados: [str] }
type Tela = Carregando | Falhou | Pronto

fn desenhar(t: Tela) = match t {
  Carregando => "Aguarde..."
  Falhou f => "Algo deu errado: {f.motivo}"
  Pronto p => "Chegaram {len(p.dados)} itens"
}

print(desenhar(Carregando()))
print(desenhar(Falhou("sem internet")))
print(desenhar(Pronto(["a", "b"])))
```

```out
Aguarde...
Algo deu errado: sem internet
Chegaram 2 itens
```

Agora uma tela é **uma** das três coisas, e cada uma só tem os campos que fazem sentido para ela.

## Exercícios

**1.** Crie um enum `Naipe` e uma função que diz se o naipe é vermelho.

<details><summary>Ver resposta</summary>

```velo
enum Naipe { Copas, Ouros, Paus, Espadas }
fn vermelho(n: Naipe) -> bool = n in [Naipe.Copas, Naipe.Ouros]
for n in Naipe.values() { print(n.name, vermelho(n)) }
```

```out
Copas true
Ouros true
Paus false
Espadas false
```

</details>

**2.** Faça um semáforo com enum e a função `proximo`. Simule sete trocas.

<details><summary>Ver resposta</summary>

```velo
enum Luz { Verde, Amarela, Vermelha }
fn proximo(l: Luz) -> Luz = Luz.values()[(l.value + 1) % 3]
var luz = Luz.Vermelha
for _ in 0..7 { print(luz.name, end: " "); luz = proximo(luz) }
print()
```

```out
Vermelha Verde Amarela Vermelha Verde Amarela Vermelha
```

</details>

**3.** Uma forma de pagamento pode ser dinheiro (com troco para quanto), cartão (com número de parcelas) ou Pix (sem mais nada). Descreva com classes e um `type`, e escreva `descrever(p)`.

<details><summary>Ver resposta</summary>

```velo
class Dinheiro { troco_para = 0.0 }
class Cartao { parcelas = 1 }
class Pix {}
type Pagamento = Dinheiro | Cartao | Pix

fn descrever(p: Pagamento, valor: float) = match p {
  Dinheiro d => "Dinheiro, levar R$ {d.troco_para - valor:.2f} de troco"
  Cartao c => "Cartão em {c.parcelas}x de R$ {valor / c.parcelas:.2f}"
  Pix => "Pix de R$ {valor:.2f}"
}
for p in [Dinheiro(100), Cartao(3), Pix()] { print(descrever(p, 87.6)) }
```

```out
Dinheiro, levar R$ 12.40 de troco
Cartão em 3x de R$ 29.20
Pix de R$ 87.60
```

</details>

## Resumo

- Um enum é uma lista fechada de opções. Com `match`, forma máquinas de estados claras.
- `?` marca o que pode faltar, `|` junta tipos, `type` dá apelidos.
- Escolha formas de dados em que o absurdo não caiba.
