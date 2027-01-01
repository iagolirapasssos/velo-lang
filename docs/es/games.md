<!-- translated from docs/games.md, sha256 cd594d49ace12da0 -->

# Juegos para computadora y celular

`vellogame` hace juegos 2D. El mismo programa funciona en una ventana, en una página web, en el playground y, con [`velo mobile`](mobile.html), como aplicación de Android y iPhone.

## Un juego que funciona en todas partes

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

Haz clic y arrastra, o usa el dedo: el primer dedo en la pantalla funciona como el ratón. Devuelve `false` para terminar el juego.

## El tamaño de la pantalla

| `set_mode` | En la computadora | En el celular |
|---|---|---|
| `[360, 480]` | este tamaño, menor cuando no cabe | llena la pantalla y mantiene la proporción |
| `[360, 480], vellogame.SCALED` | llena la ventana y mantiene la proporción | igual |
| `[0, 0]` | el tamaño de la ventana | el tamaño de la pantalla |

- Los dibujos se hacen de nuevo para cada tamaño, así que se ven nítidos en cualquier pantalla, y las posiciones son siempre en los puntos del juego: con `[360, 480]`, el medio es `[180, 240]` en todas partes.
- Con `[0, 0]`, lee `screen.get_size()` en cada paso. Cuando la persona gira el celular, llega el evento `WINDOWRESIZED`.
- En el celular, el juego ocupa toda la pantalla cuando la página no tiene nada más que mostrar.
- `vellogame.display.set_smoothing(false)` mantiene los píxeles cuadrados, para juegos dibujados punto por punto.
- `vellogame.display.toggle_fullscreen()` esconde las barras del navegador. Llámala desde un clic.

## Dedos y botones

Para un juego hecho para el teclado, una línea pone botones en la pantalla de quien no tiene ratón:

```velo
use vellogame

vellogame.display.set_mode([360, 480])
vellogame.touch.pad([vellogame.K_LEFT, vellogame.K_RIGHT, vellogame.K_SPACE])
```

Ellos presionan las teclas, así que `vellogame.key.is_down(vellogame.K_LEFT)` funciona como antes. Para elegir los nombres: `vellogame.touch.pad({Jump: vellogame.K_SPACE})`.

Con más de un dedo, usa `vellogame.touch.get_fingers()`, una lista con el `id`, el `x` y el `y` de cada uno, o los eventos `FINGERDOWN`, `FINGERMOTION` y `FINGERUP`.

## Imágenes

```velo
use vellogame

async fn start() {
  let sheet = await vellogame.image.load("heroes.png")
  let hero = sheet.subsurface([0, 0, 32, 32])
  return vellogame.transform.scale_by(hero, 2.0)
}
```

`load` acepta archivos PNG, JPEG, WebP, GIF y SVG, una dirección, o bytes, como los de una foto que la persona eligió. El archivo queda al lado del programa para `velo run`, al lado de la página para `velo build --web`, y en la carpeta `web` para `velo mobile`. Carga las imágenes antes de empezar el bucle.

## Como aplicación

```sh
velo mobile new mygame "My game" com.yourname.mygame
```

Pon el juego en `app.velo` y deja vacío el `body` de `web/index.html`. Lo que tiene el celular también está ahí:

```velo
use vellogame
use vellomobile

let phone = vellomobile.register_default_plugins()
async fn hit() { await phone.Haptics.impact("LIGHT") }
```

Después ármala como en [Aplicaciones para Android y iPhone](mobile.html).

## Rápido en cualquier celular

- Dibuja un personaje una vez en una `Surface` y usa `blit` en cada paso. De la segunda vez en adelante, la biblioteca muestra una imagen lista, en lugar de dibujar cada forma de nuevo.
- Empieza cada paso con `screen.fill(...)`.
- Multiplica las velocidades por `dt`, los segundos desde el último paso: el juego tiene la misma velocidad en cualquier pantalla.
- El bucle da hasta 60 pasos por segundo, también en una pantalla de 120, para ahorrar batería. `vellogame.run_loop(step, fps: 0)` usa todo lo que tiene la pantalla.
- El bucle se detiene solo cuando la persona va a otra aplicación, y ninguna tecla queda presionada. Los eventos `WINDOWFOCUSLOST` y `WINDOWFOCUSGAINED` avisan cuándo.
