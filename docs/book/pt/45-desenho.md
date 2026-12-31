# Desenho e animação

Um desenho animado é uma mentira gentil: imagens paradas, trocadas tão depressa que o olho vê movimento. Neste capítulo você vai contar essa mentira com um pouco de geometria.

## A folha

O **canvas** é uma folha de pontos. O canto de cima, à esquerda, é (0, 0). O x cresce para a direita, e o y cresce **para baixo**.

```velo app
use ui

ui.app("Casa", fn() => ui.canvas(fn(c) {
  c.clear("#bfe3ff")                                   # céu
  c.circle(330, 60, 30, "#ffd84d")                     # sol
  c.rect(0, 220, 400, 80, "#7ccf6b")                   # grama
  c.rect(130, 130, 130, 100, "#f4e3c8")                # parede
  c.polygon([[115, 130], [195, 70], [275, 130]], "#b5533c")  # telhado
  c.rect(180, 170, 30, 60, "#7a4a2b")                  # porta
  c.text("lar, doce lar", 150, 280, "#24401c")
}, width: 400, height: 300))
```

A ordem importa: o que vem depois fica por cima, como em uma colagem.

## Desenhos com laços

```velo app
use ui
use math

ui.app("Mandala", fn() => ui.canvas(fn(c) {
  c.clear("#12121a")
  let cores = ["#7c5cff", "#4cc9f0", "#f72585", "#ffd166"]
  for i in 0..180 {
    let angulo = i * 137.5 * pi / 180
    let raio = 10.5 * sqrt(i)
    c.circle(200 + raio * math.cos(angulo), 200 + raio * math.sin(angulo), 2 + i / 40, cores[i % 4])
  }
}, width: 400, height: 400))
```

Duas linhas de matemática fazem quase todo o trabalho em computação gráfica: um ponto a uma distância `raio` do centro, na direção `angulo`, está em `(raio * cos(angulo), raio * sin(angulo))`.

O ângulo de 137,5 graus é o das sementes do girassol. Troque por 137 ou 140 e veja a natureza perder o encanto.

## Movimento

Para animar, guarde a posição, mude-a um pouco a cada quadro e desenhe de novo:

```velo app
use ui

var bola = {x: 60.0, y: 60.0, vx: 170.0, vy: 0.0}
let R = 18
let quadro = ui.state(0)

fn passo(dt) {
  bola.vy += 600 * dt                                   # a gravidade muda a velocidade
  bola.x += bola.vx * dt                                # a velocidade muda a posição
  bola.y += bola.vy * dt
  if bola.y > 280 - R { bola.y = 280 - R; bola.vy = -bola.vy * 0.85 }     # quica e perde força
  if bola.x > 400 - R or bola.x < R { bola.vx = -bola.vx; bola.x = clamp(bola.x, R, 400 - R) }
}

ui.app("Bola", fn() {
  quadro.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    c.rect(0, 280, 400, 20, "#2a2a3a")
    c.circle(bola.x, bola.y, R, "#ff6b6b")
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { passo(1 / 60); quadro.value += 1 })
```

Duas linhas simulam a física: a **aceleração muda a velocidade, e a velocidade muda a posição**. É assim em simuladores de voo, em filmes e em jogos.

`dt` é o tempo que passou desde o último quadro. Multiplicar por ele faz a bola andar igual em computadores rápidos e lentos.

## Muitos ao mesmo tempo

Uma partícula é boba. Trezentas são um fogo de artifício:

```velo app
use ui
use math
use random

var faiscas = []
let quadro = ui.state(0)
let cores = ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0", "#c77dff"]

fn estourar(x, y) {
  let cor = random.choice(cores)
  for _ in 0..70 {
    let a = random.float(0, 2 * pi)
    let v = random.float(20, 170)
    faiscas.append({x, y, vx: v * math.cos(a), vy: v * math.sin(a), vida: 1.0, cor})
  }
}

fn passo(dt) {
  if random.bool(0.02) or len(faiscas) == 0 { estourar(random.float(60, 340), random.float(50, 160)) }
  for f in faiscas {
    f.x += f.vx * dt
    f.y += f.vy * dt
    f.vy += 90 * dt
    f.vida -= dt * 0.7
  }
  faiscas = faiscas.filter(f => f.vida > 0)
}

ui.app("Fogos", fn() {
  quadro.value
  return ui.canvas(fn(c) {
    c.clear("#0b0b14")
    for f in faiscas { c.circle(f.x, f.y, 3 * f.vida, f.cor) }
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { passo(1 / 60); quadro.value += 1 })
```

As que se apagam saem da lista. Se não saíssem, o programa ficaria cada vez mais lento, sem nenhum aviso. Isso é um **vazamento de memória**, e o capítulo 49 fala dele.

## Suavizar

Movimentos reais não começam e param de repente. Um truque de uma linha: a cada quadro, ande uma **fração** do que falta.

```velo app
use ui
let alvo = ui.state(60)
var x = 60.0
let quadro = ui.state(0)

ui.app("Suave", fn() {
  quadro.value
  return ui.column([
    ui.canvas(fn(c) {
      c.clear("#12121a")
      c.circle(alvo.value, 50, 5, "#555566")
      c.circle(x, 50, 16, "#7c5cff")
    }, width: 400, height: 100),
    ui.row([ui.button("Esquerda", fn() { alvo.value = 60 }), ui.button("Meio", fn() { alvo.value = 200 }), ui.button("Direita", fn() { alvo.value = 340 })]),
  ])
})
ui.every(1 / 60, fn() { x += (alvo.value - x) * 0.12; quadro.value += 1 })
```

Longe, anda depressa. Perto, vai parando. Troque 0.12 por 0.02 e por 0.5 e sinta a diferença.

## Uma dimensão a mais

O módulo `g3d` faz cenas em três dimensões, com câmera e luzes. Arraste com o mouse ou o dedo:

```velo app
use ui
use g3d

let cena = g3d.scene(background: "#10121c")
cena.add(g3d.light("ambient", intensity: 0.4))
cena.add(g3d.light("directional", direction: [-1, -2, -1]))
let cubo = g3d.box(1.2, 1.2, 1.2, color: "#7c5cff")
let chao = g3d.plane(8, 8, color: "#39405e")
chao.position.y = -1
cena.add(cubo)
cena.add(chao)
let camera = g3d.camera(position: [2.5, 2, 3.5], target: [0, 0, 0])
let vista = g3d.view(cena, camera, width: 400, height: 300, controls: true)
vista.loop(fn(dt) { cubo.rotation.y += dt })

ui.app("Cubo", fn() => ui.element(vista))
```

O [guia de 3D](../3d.html) vai bem mais longe.

## Exercícios

**1.** Faça um relógio de ponteiros que mostra a hora certa.

<details><summary>Ver resposta</summary>

```velo app
use ui
use math
use date
let quadro = ui.state(0)
fn ponteiro(c, volta, tamanho, cor) {
  let a = volta * 2 * pi - pi / 2
  c.line(150, 150, 150 + tamanho * math.cos(a), 150 + tamanho * math.sin(a), cor)
}
ui.app("Relógio", fn() {
  quadro.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    for h in 0..12 { let a = h * pi / 6; c.circle(150 + 125 * math.cos(a), 150 + 125 * math.sin(a), h % 3 == 0 ? 5 : 2, "#888899") }
    let agora = date.now()
    let m = date.minute(agora)
    ponteiro(c, (date.hour(agora) % 12 + m / 60) / 12, 65, "#ffffff")
    ponteiro(c, m / 60, 100, "#4cc9f0")
    ponteiro(c, floor(date.timestamp(agora) / 1000) % 60 / 60, 110, "#ff6b6b")
  }, width: 300, height: 300)
})
ui.every(1, fn() { quadro.value += 1 })
```

O `- pi / 2` faz o zero ficar em cima, e não à direita.

</details>

**2.** Desenhe uma árvore com recursão: cada galho tem dois galhos menores.

<details><summary>Ver resposta</summary>

```velo app
use ui
use math
fn galho(c, x, y, angulo, tamanho) {
  if tamanho < 5 { c.circle(x, y, 2.5, "#7ccf6b"); return }
  let x2 = x + tamanho * math.cos(angulo)
  let y2 = y + tamanho * math.sin(angulo)
  c.line(x, y, x2, y2, "#b08968")
  galho(c, x2, y2, angulo - 0.45, tamanho * 0.74)
  galho(c, x2, y2, angulo + 0.38, tamanho * 0.74)
}
ui.app("Árvore", fn() => ui.canvas(fn(c) { c.clear("#12121a"); galho(c, 200, 340, -pi / 2, 85) }, width: 400, height: 350))
```

</details>

**3.** Na bola que quica, ponha dez bolas com cores e velocidades sorteadas.

<details><summary>Dica</summary>

Troque `bola` por uma lista `bolas`, faça `passo` e o desenho percorrerem a lista, e crie as bolas com uma compreensão. Quase nada mais muda.

</details>

## Resumo

- A folha tem o (0, 0) em cima, à esquerda, e o y cresce para baixo.
- Seno e cosseno colocam pontos em círculos.
- Animação: mude um pouco, desenhe tudo, repita. A aceleração muda a velocidade, que muda a posição.
- Tire da lista o que não aparece mais.
