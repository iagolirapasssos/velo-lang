# Projeto: um jogo completo

Vamos fazer um jogo do começo ao fim: **Chuva de Estrelas**. Você controla uma cesta, pega estrelas, foge de pedras, e tudo vai ficando mais rápido. O projeto usa quase tudo que você aprendeu: classes, listas, tempo, desenho e estados.

## O laço do jogo

Todo jogo, do mais simples ao mais caro, é um laço que repete três passos dezenas de vezes por segundo:

1. **Ler** o que o jogador fez.
2. **Atualizar** o mundo.
3. **Desenhar** tudo de novo.

A biblioteca `vellogame` cuida do relógio, das teclas e da tela. Comece com algo que se mexe:

```velo app
use vellogame

vellogame.init()
let tela = vellogame.display.set_mode([420, 320])
var x = 200.0

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() { if e.kind == vellogame.QUIT { return false } }

  if vellogame.key.is_down(vellogame.K_LEFT) { x -= 260 * dt }
  if vellogame.key.is_down(vellogame.K_RIGHT) { x += 260 * dt }
  x = clamp(x, 0, 380)

  tela.fill([18, 18, 26])
  vellogame.draw.rect(tela, [124, 92, 255], vellogame.Rect(int(x), 280, 40, 16), 0, 6)
  return true
})
```

Clique no jogo e use as setas. Lembre de multiplicar por `dt`, o tempo do quadro.

## O miolo, separado da tela

Um conselho que vale para jogos grandes: escreva as **regras** sem nenhum desenho. Assim elas podem ser testadas:

```velo
class Coisa {
  x = 0.0
  y = 0.0
  velocidade = 100.0
  tipo = "estrela"
}

class Partida {
  largura = 420
  altura = 320
  cesta = 190.0
  coisas = []
  pontos = 0
  vidas = 3
  tempo = 0.0

  get acabou() = self.vidas <= 0
  get nivel() = 1 + int(self.tempo // 10)

  fn mover(direcao, dt) { self.cesta = clamp(self.cesta + direcao * 280 * dt, 0, self.largura - 60) }

  fn pegou(c) = c.y >= self.altura - 34 and c.y <= self.altura - 10 and c.x >= self.cesta - 8 and c.x <= self.cesta + 68

  fn passo(dt) {
    self.tempo += dt
    var ficam = []
    for c in self.coisas {
      c.y += c.velocidade * dt
      if self.pegou(c) {
        if c.tipo == "estrela" { self.pontos += 10 } else { self.vidas -= 1 }
      } else if c.y < self.altura { ficam.append(c) }
    }
    self.coisas = ficam
  }
}

use test
test.run("pegar uma estrela dá pontos", fn() {
  let p = Partida()
  p.coisas = [Coisa(200, 280, 100)]
  for _ in 0..30 { p.passo(1 / 60) }
  test.equal([p.pontos, p.vidas, len(p.coisas)], [10, 3, 0])
})
test.run("três pedras acabam o jogo", fn() {
  let p = Partida()
  p.coisas = [Coisa(200, 290, 10, "pedra") for _ in 0..3]
  p.passo(1 / 60)
  test.ok(p.acabou)
})
test.run("a cesta não sai da tela", fn() {
  let p = Partida()
  for _ in 0..200 { p.mover(-1, 1 / 60) }
  test.equal(p.cesta, 0)
})
test.summary()
```

```out
  PASS pegar uma estrela dá pontos
  PASS três pedras acabam o jogo
  PASS a cesta não sai da tela

3 passed, 0 failed
```

Testamos o jogo sem abrir nenhuma janela.

## O jogo inteiro

```velo app
use vellogame
use random
use math
use storage

let L = 420
let A = 320

class Coisa { x = 0.0; y = 0.0; velocidade = 100.0; tipo = "estrela" }

class Partida {
  cesta = 180.0
  coisas = []
  brilhos = []
  pontos = 0
  vidas = 3
  tempo = 0.0
  tremor = 0.0
  proxima = 0.0

  get acabou() = self.vidas <= 0
  get nivel() = 1 + int(self.tempo // 10)

  fn mover(direcao, dt) { self.cesta = clamp(self.cesta + direcao * 300 * dt, 0, L - 60) }
  fn pegou(c) = c.y >= A - 34 and c.y <= A - 10 and c.x >= self.cesta - 8 and c.x <= self.cesta + 68

  fn passo(dt) {
    self.tempo += dt
    self.tremor = max(0, self.tremor - dt)
    self.proxima -= dt
    if self.proxima <= 0 {
      let pedra = random.bool(min(0.5, 0.15 + self.nivel * 0.05))
      self.coisas.append(Coisa(random.float(15, L - 15), -12.0, random.float(90, 130) + self.nivel * 18, pedra ? "pedra" : "estrela"))
      self.proxima = max(0.22, 0.9 - self.nivel * 0.07)
    }
    var ficam = []
    for c in self.coisas {
      c.y += c.velocidade * dt
      if self.pegou(c) {
        if c.tipo == "estrela" {
          self.pontos += 10
          for _ in 0..8 { self.brilhos.append({x: c.x, y: c.y, vx: random.float(-90, 90), vy: random.float(-160, -30), vida: 0.6}) }
        } else { self.vidas -= 1; self.tremor = 0.3 }
      } else if c.y < A + 12 { ficam.append(c) }
    }
    self.coisas = ficam
    for b in self.brilhos { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 400 * dt; b.vida -= dt }
    self.brilhos = self.brilhos.filter(b => b.vida > 0)
  }
}

fn estrela(tela, x, y, raio, giro, cor) {
  let pontas = [[x + (i % 2 == 0 ? raio : raio * 0.45) * math.cos(giro + i * pi / 5), y + (i % 2 == 0 ? raio : raio * 0.45) * math.sin(giro + i * pi / 5)] for i in 0..10]
  vellogame.draw.polygon(tela, cor, pontas)
}

vellogame.init()
let tela = vellogame.display.set_mode([L, A])
vellogame.display.set_caption("Chuva de Estrelas")
let letra = vellogame.font.SysFont("monospace", 16)
let grande = vellogame.font.SysFont("monospace", 34)
var partida = Partida()
var fase = "inicio"          # inicio, jogando ou fim
var recorde = storage.get("livro_estrelas") ?? 0

fn escrever(texto, y, fonte, cor = [235, 240, 250]) {
  tela.blit(fonte.render(texto, true, cor), [(L - fonte.size(texto)[0]) / 2, y])
}

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() {
    if e.kind == vellogame.QUIT { return false }
    let comecar = e.kind == vellogame.MOUSEBUTTONDOWN or (e.kind == vellogame.KEYDOWN and e.get("key") == vellogame.K_SPACE)
    if comecar and fase != "jogando" { partida = Partida(); fase = "jogando" }
  }

  if fase == "jogando" {
    if vellogame.key.is_down(vellogame.K_LEFT) { partida.mover(-1, dt) }
    if vellogame.key.is_down(vellogame.K_RIGHT) { partida.mover(1, dt) }
    if vellogame.mouse.get_pressed()[0] {
      let alvo = vellogame.mouse.get_pos()[0] - 30
      if abs(alvo - partida.cesta) > 6 { partida.mover(sign(alvo - partida.cesta), dt) }
    }
    partida.passo(dt)
    if partida.acabou {
      fase = "fim"
      if partida.pontos > recorde { recorde = partida.pontos; storage.set("livro_estrelas", recorde) }
    }
  }

  tela.fill([14, 16, 28])
  let dx = partida.tremor > 0 ? random.float(-4, 4) : 0
  for c in partida.coisas {
    if c.tipo == "estrela" { estrela(tela, c.x + dx, c.y, 11, partida.tempo * 2 + c.x, [255, 214, 80]) }
    else { vellogame.draw.circle(tela, [130, 130, 150], [c.x + dx, c.y], 10) }
  }
  for b in partida.brilhos { vellogame.draw.circle(tela, [255, 236, 160], [b.x, b.y], max(1, b.vida * 5)) }
  vellogame.draw.rect(tela, [124, 92, 255], vellogame.Rect(int(partida.cesta + dx), A - 26, 60, 16), 0, 8)
  tela.blit(letra.render("{partida.pontos} pontos   nível {partida.nivel}   vidas {partida.vidas}", true, [235, 240, 250]), [12, 10])

  if fase == "inicio" {
    escrever("Chuva de Estrelas", 100, grande, [255, 214, 80])
    escrever("Setas ou dedo para mover. Fuja das pedras.", 155, letra)
    escrever("Clique ou aperte espaço para começar", 185, letra)
  }
  if fase == "fim" {
    escrever("{partida.pontos} pontos", 100, grande, [255, 214, 80])
    escrever("Recorde: {recorde}", 155, letra)
    escrever("Clique ou aperte espaço para jogar de novo", 185, letra)
  }
  return true
})
```

Jogue algumas partidas antes de continuar. Você merece.

## Por que isso é divertido?

Tire os brilhos, o tremor e o giro das estrelas. As regras são as mesmas, e o jogo fica sem graça. Esses detalhes que **respondem** ao jogador têm até nome entre quem faz jogos: *juice*, suco. Uma lista para qualquer jogo seu:

- Toda ação tem uma resposta visível, de preferência também sonora.
- A dificuldade sobe devagar: fácil demais entedia, difícil demais frustra.
- Perder ensina algo, e recomeçar leva um segundo.
- O objetivo cabe em uma frase.

Os números deste jogo (velocidade 300, vidas 3, intervalo 0,9) não vieram de conta nenhuma. Vieram de jogar, mudar e jogar de novo.

## Vá além

1. Uma estrela vermelha rara que vale 50 e cai mais depressa.
2. Um coração que devolve uma vida.
3. Sons, com `vellogame.Sound`.
4. A cesta encolhe a cada nível.
5. Leve o jogo para o celular ou faça dele um executável. O capítulo 54 mostra como.

<details><summary>Dica para o 1</summary>

O campo `tipo` já existe. Sorteie `"rubi"` em `passo`, trate os pontos em `pegou` com um `match`, e escolha a cor no desenho. Três lugares, uma linha em cada.

</details>

## O que você aprendeu a fazer

- O laço ler, atualizar, desenhar.
- Regras separadas do desenho, com testes.
- Fases do jogo como uma máquina de estados.
- Ajustar pelo uso, e não só pela lógica.

Fim da Parte 7. A última parte abre o capô: como os programas rodam depressa, com segurança, aprendem com exemplos e viram linguagens.
