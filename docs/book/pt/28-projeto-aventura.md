# Projeto: um jogo de aventura em texto

Antes das placas de vídeo, os jogos eram feitos de palavras. Você lia onde estava, digitava o que queria fazer e imaginava o resto. Vamos construir um, usando classes, enums, mapas, padrões e testes.

## O plano

A pessoa anda por salas ligadas entre si, pega objetos, abre portas trancadas e tenta sair com o tesouro. Antes de programar, listamos as **coisas** do problema:

- uma **sala** tem nome, descrição, saídas e itens;
- um **jogo** tem o mapa das salas, onde a pessoa está, o que carrega e se acabou.

Uma boa pergunta guia o projeto: **o que são dados e o que é código?** O mapa do castelo é dado. As regras de andar e pegar são código. Se os separarmos, criar outra aventura será só trocar os dados.

## O mundo como dados

```velo
class Sala {
  nome: str
  descricao: str
  saidas = {}       # direção -> chave da sala
  itens = []
  trancada = false
}

fn criar_mundo() = {
  portao: Sala("Portão", "Um portão de ferro range ao vento.", {norte: "patio"}),
  patio: Sala("Pátio", "Folhas secas cobrem o chão.", {sul: "portao", leste: "torre", oeste: "cozinha"}, ["lanterna"]),
  cozinha: Sala("Cozinha", "Panelas penduradas e um cheiro antigo de pão.", {leste: "patio"}, ["chave", "maçã"]),
  torre: Sala("Torre", "Uma escada em espiral. No alto, algo brilha.", {oeste: "patio"}, ["tesouro"], true),
}

let mundo = criar_mundo()
for chave, sala in mundo { print("{chave:<8} {keys(sala.saidas).join(", ")}") }
```

```out
portao   norte
patio    sul, leste, oeste
cozinha  leste
torre    oeste
```

`criar_mundo` é uma função para que cada partida comece com um mundo novo, e não com o que a partida anterior bagunçou.

## Testar o mapa

Mapas escritos à mão têm erros. Uma saída que leva a uma sala inexistente só seria descoberta por um jogador azarado. Testamos os dados também:

```velo
use test
let saidas = {
  portao: {norte: "patio"},
  patio: {sul: "portao", leste: "torre", oeste: "cozinha"},
  cozinha: {leste: "patio"},
  torre: {oeste: "patio"},
}
let contrario = {norte: "sul", sul: "norte", leste: "oeste", oeste: "leste"}

test.run("toda saída leva a uma sala que existe", fn() {
  for sala, portas in saidas { for direcao, destino in portas { test.ok(destino in saidas, "{sala} -> {destino}") } }
})
test.run("dá para voltar por onde veio", fn() {
  for sala, portas in saidas {
    for direcao, destino in portas { test.equal(saidas[destino][contrario[direcao]], sala) }
  }
})
test.summary()
```

```out
  PASS toda saída leva a uma sala que existe
  PASS dá para voltar por onde veio

2 passed, 0 failed
```

## O jogo completo

O método `executar` recebe uma linha e **devolve** um texto. Ele não lê nem mostra nada. Assim, o mesmo jogo serve para o terminal, para uma página ou para um teste automático:

```velo in="olhar|norte|pegar lanterna|leste|oeste|pegar chave|inventário|leste|leste|pegar tesouro|oeste|sul"
use text

class Sala {
  nome: str
  descricao: str
  saidas = {}
  itens = []
  trancada = false
}

fn criar_mundo() = {
  portao: Sala("Portão", "Um portão de ferro range ao vento.", {norte: "patio"}),
  patio: Sala("Pátio", "Folhas secas cobrem o chão.", {sul: "portao", leste: "torre", oeste: "cozinha"}, ["lanterna"]),
  cozinha: Sala("Cozinha", "Panelas penduradas e um cheiro antigo de pão.", {leste: "patio"}, ["chave", "maçã"]),
  torre: Sala("Torre", "Uma escada em espiral. No alto, algo brilha.", {oeste: "patio"}, ["tesouro"], true),
}

enum Fase { Jogando, Venceu, Desistiu }

class Jogo {
  mundo = nil
  onde = "portao"
  mochila = []
  passos = 0
  fase = Fase.Jogando

  fn init() { self.mundo = criar_mundo() }

  get sala() = self.mundo[self.onde]

  fn olhar() {
    let s = self.sala
    var linhas = ["== {s.nome} ==", s.descricao]
    if s.itens { linhas.append("Você vê: {s.itens.join(", ")}.") }
    linhas.append("Saídas: {keys(s.saidas).join(", ")}.")
    return linhas.join("\n")
  }

  fn andar(direcao) {
    let destino = self.sala.saidas[direcao]
    if destino == nil { return "Não há caminho para {direcao}." }
    let nova = self.mundo[destino]
    var aviso = ""
    if nova.trancada {
      if "chave" not in self.mochila { return "A porta está trancada." }
      nova.trancada = false
      aviso = "A chave gira com um estalo.\n"
    }
    self.onde = destino
    self.passos += 1
    if destino == "portao" and "tesouro" in self.mochila {
      self.fase = Fase.Venceu
      return "Você saiu com o tesouro em {self.passos} passos!"
    }
    return aviso + self.olhar()
  }

  fn pegar(item) {
    if item not in self.sala.itens { return "Não há {item} aqui." }
    self.sala.itens.remove(item)
    self.mochila.append(item)
    return "Você pegou: {item}."
  }

  fn executar(linha) = match linha.lower().words() {
    [] => "Diga algo. Tente: ajuda"
    [direcao] if direcao in ["norte", "sul", "leste", "oeste"] => self.andar(direcao)
    ["andar", direcao] => self.andar(direcao)
    ["pegar", ...coisa] if coisa => self.pegar(coisa.join(" "))
    ["olhar"] => self.olhar()
    [palavra] if text.remove_accents(palavra) == "inventario" => "Você carrega: {self.mochila.join(", ") or "nada"}."
    ["sair"] => { self.fase = Fase.Desistiu; "Até a próxima." }
    ["ajuda"] => "Comandos: norte, sul, leste, oeste, pegar <item>, olhar, inventário, sair"
    _ => "Não entendi \"{linha}\"."
  }
}

let jogo = Jogo()
print("O CASTELO ESQUECIDO\nAche o tesouro e volte ao portão.\n")
print(jogo.olhar())
while jogo.fase == Fase.Jogando {
  print(jogo.executar(input("\n> ")))
}
```

```out
O CASTELO ESQUECIDO
Ache o tesouro e volte ao portão.

== Portão ==
Um portão de ferro range ao vento.
Saídas: norte.

> olhar
== Portão ==
Um portão de ferro range ao vento.
Saídas: norte.

> norte
== Pátio ==
Folhas secas cobrem o chão.
Você vê: lanterna.
Saídas: sul, leste, oeste.

> pegar lanterna
Você pegou: lanterna.

> leste
A porta está trancada.

> oeste
== Cozinha ==
Panelas penduradas e um cheiro antigo de pão.
Você vê: chave, maçã.
Saídas: leste.

> pegar chave
Você pegou: chave.

> inventário
Você carrega: lanterna, chave.

> leste
== Pátio ==
Folhas secas cobrem o chão.
Saídas: sul, leste, oeste.

> leste
A chave gira com um estalo.
== Torre ==
Uma escada em espiral. No alto, algo brilha.
Você vê: tesouro.
Saídas: oeste.

> pegar tesouro
Você pegou: tesouro.

> oeste
== Pátio ==
Folhas secas cobrem o chão.
Saídas: sul, leste, oeste.

> sul
Você saiu com o tesouro em 6 passos!
```

Rode e jogue. Depois releia o código e procure o que você já conhece: a máquina de estados em `Fase`, o `get` em `sala`, os padrões em `executar`, a composição entre `Jogo` e `Sala`.

## Um jogador automático

Como `executar` recebe e devolve texto, dá para jogar uma partida inteira sem ninguém no teclado. É assim que se testa um jogo:

```velo static
use test
use "./jogo" { Jogo, Fase }

test.run("o caminho certo vence", fn() {
  let jogo = Jogo()
  for comando in ["norte", "oeste", "pegar chave", "leste", "leste", "pegar tesouro", "oeste", "sul"] {
    jogo.executar(comando)
  }
  test.equal(jogo.fase, Fase.Venceu)
})
test.run("sem a chave, a torre não abre", fn() {
  let jogo = Jogo()
  jogo.executar("norte")
  jogo.executar("leste")
  test.equal(jogo.onde, "patio")
})
```

Para rodar esse teste, separe o jogo no arquivo `jogo.velo`, com `pub` na frente de `Jogo` e `Fase`.

## Vá além

1. Faça a torre escura: sem a lanterna, a pessoa não vê o tesouro.
2. Acrescente o comando `largar`, que deixa um item na sala.
3. Crie um personagem que faz uma pergunta e só deixa passar com a resposta certa.
4. Escreva outra aventura inteira mudando **apenas** `criar_mundo`. Se precisar mexer nas regras, o que isso diz sobre a separação entre dados e código?

<details><summary>Dica para o 1</summary>

Dê à sala um campo `escura = false`. Em `olhar`, se a sala for escura e a lanterna não estiver na mochila, devolva só "Está escuro demais". E lembre de `pegar`: quem não enxerga também não pega.

</details>

## O que você aprendeu a fazer

- Listar as coisas do problema antes de programar.
- Separar os dados do mundo das regras do jogo.
- Escrever o miolo sem entrada nem saída, para que ele possa ser testado e reaproveitado.

Fim da Parte 4. Você sabe organizar um programa. Agora vamos olhar para dentro dos problemas e aprender a resolvê-los **depressa**.
