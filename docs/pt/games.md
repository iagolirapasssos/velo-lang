<!-- translated from docs/games.md, sha256 cd594d49ace12da0 -->

# Jogos para computador e celular

A `vellogame` faz jogos 2D. O mesmo programa roda em uma janela, em uma página da web, no playground e, com [`velo mobile`](mobile.html), como aplicativo de Android e iPhone.

## Um jogo que roda em todo lugar

```velo
use vellogame

vellogame.init()
let screen = vellogame.display.set_mode([360, 480])
var ball = vellogame.Vector2(180, 240)

vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() {
    if e.type == vellogame.MOUSEBUTTONDOWN { ball = vellogame.Vector2(e.pos) }
  }
  if vellogame.mouse.get_pressed()[0] { ball = vellogame.Vector2(vellogame.mouse.get_pos()) }
  screen.fill([14, 18, 30])
  vellogame.draw.circle(screen, [255, 214, 80], ball, 24)
  return true
}, 2)
```

Clique e arraste, ou use o dedo: o primeiro dedo na tela funciona como o mouse. Devolva `false` para terminar o jogo.

## O tamanho da tela

| `set_mode` | No computador | No celular |
|---|---|---|
| `[360, 480]` | este tamanho, menor quando não cabe | enche a tela e mantém a proporção |
| `[360, 480], vellogame.SCALED` | enche a janela e mantém a proporção | igual |
| `[0, 0]` | o tamanho da janela | o tamanho da tela |

- Os desenhos são refeitos para cada tamanho, então ficam nítidos em qualquer tela, e as posições são sempre nos pontos do jogo: com `[360, 480]`, o meio é `[180, 240]` em todo lugar.
- Com `[0, 0]`, leia `screen.get_size()` a cada passo. Quando a pessoa vira o celular, chega o evento `WINDOWRESIZED`.
- No celular, o jogo ocupa a tela inteira quando a página não tem mais nada para mostrar.
- `vellogame.display.set_smoothing(false)` mantém os pixels quadrados, para jogos desenhados ponto a ponto.
- `vellogame.display.toggle_fullscreen()` esconde as barras do navegador. Chame a partir de um clique.

## Dedos e botões

Para um jogo feito para o teclado, uma linha põe botões na tela de quem não tem mouse:

```velo
use vellogame

vellogame.display.set_mode([360, 480])
vellogame.touch.pad([vellogame.K_LEFT, vellogame.K_RIGHT, vellogame.K_SPACE])
```

Eles apertam as teclas, então `vellogame.key.is_down(vellogame.K_LEFT)` funciona como antes. Para escolher os nomes: `vellogame.touch.pad({Jump: vellogame.K_SPACE})`.

Com mais de um dedo, use `vellogame.touch.get_fingers()`, uma lista com o `id`, o `x` e o `y` de cada um, ou os eventos `FINGERDOWN`, `FINGERMOTION` e `FINGERUP`.

## Imagens

```velo
use vellogame

async fn start() {
  let sheet = await vellogame.image.load("heroes.png")
  let hero = sheet.subsurface([0, 0, 32, 32])
  return vellogame.transform.scale_by(hero, 2.0)
}
```

`load` aceita arquivos PNG, JPEG, WebP, GIF e SVG, um endereço, ou bytes, como os de uma foto que a pessoa escolheu. O arquivo fica ao lado do programa para `velo run`, ao lado da página para `velo build --web`, e na pasta `web` para `velo mobile`. Carregue as imagens antes de começar o laço.

## Como aplicativo

```sh
velo mobile new mygame "My game" com.yourname.mygame
```

Ponha o jogo em `app.velo` e deixe vazio o `body` de `web/index.html`. O que o celular tem também está lá:

```velo
use vellogame
use vellomobile

let phone = vellomobile.register_default_plugins()
async fn hit() { await phone.Haptics.impact("LIGHT") }
```

Depois monte como em [Aplicativos para Android e iPhone](mobile.html).

## Rápido em qualquer celular

- Desenhe um personagem uma vez em uma `Surface` e use `blit` a cada passo. Da segunda vez em diante, a biblioteca mostra uma imagem pronta, em vez de desenhar cada forma de novo.
- Comece cada passo com `screen.fill(...)`.
- Multiplique as velocidades por `dt`, os segundos desde o último passo: o jogo tem a mesma velocidade em qualquer tela.
- O laço dá até 60 passos por segundo, também em uma tela de 120, para poupar a bateria. `vellogame.run_loop(step, fps: 0)` usa tudo o que a tela tem.
- O laço para sozinho quando a pessoa vai para outro aplicativo, e nenhuma tecla fica presa. Os eventos `WINDOWFOCUSLOST` e `WINDOWFOCUSGAINED` avisam quando.
