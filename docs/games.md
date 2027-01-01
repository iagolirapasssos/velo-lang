# Games for computers and phones

`vellogame` makes 2D games. The same program runs in a window, in a web page, in the playground and, with [`velo mobile`](mobile.html), as an app for Android and iPhone.

## A game that runs everywhere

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

Click and drag, or use your finger: the first finger on the screen works as the mouse. Return `false` to end the game.

## The size of the screen

| `set_mode` | On a computer | On a phone |
|---|---|---|
| `[360, 480]` | this size, smaller when it does not fit | fills the screen and keeps the shape |
| `[360, 480], vellogame.SCALED` | fills the window and keeps the shape | the same |
| `[0, 0]` | the size of the window | the size of the screen |

- The drawings are made again for each size, so they stay sharp on any screen, and the positions are always in the points of the game: with `[360, 480]`, the middle is `[180, 240]` everywhere.
- With `[0, 0]`, read `screen.get_size()` in each step. When the person turns the phone, you get the event `WINDOWRESIZED`.
- On a phone, the game takes the whole screen when the page has nothing else to show.
- `vellogame.display.set_smoothing(false)` keeps the pixels square, for games drawn point by point.
- `vellogame.display.toggle_fullscreen()` hides the bars of the browser. Call it from a click.

## Fingers and buttons

For a game made for the keyboard, one line puts buttons on the screen of who has no mouse:

```velo
use vellogame

vellogame.display.set_mode([360, 480])
vellogame.touch.pad([vellogame.K_LEFT, vellogame.K_RIGHT, vellogame.K_SPACE])
```

They press the keys, so `vellogame.key.is_down(vellogame.K_LEFT)` works as before. To choose the names: `vellogame.touch.pad({Jump: vellogame.K_SPACE})`.

With more than one finger, use `vellogame.touch.get_fingers()`, a list with the `id`, the `x` and the `y` of each one, or the events `FINGERDOWN`, `FINGERMOTION` and `FINGERUP`.

## Pictures

```velo
use vellogame

async fn start() {
  let sheet = await vellogame.image.load("heroes.png")
  let hero = sheet.subsurface([0, 0, 32, 32])
  return vellogame.transform.scale_by(hero, 2.0)
}
```

`load` takes PNG, JPEG, WebP, GIF and SVG files, an address, or bytes, such as those of a picture that the person chose. The file stays next to the program for `velo run`, next to the page for `velo build --web`, and in the folder `web` for `velo mobile`. Load the pictures before the loop starts.

## As an app

```sh
velo mobile new mygame "My game" com.yourname.mygame
```

Put the game in `app.velo`, and leave the `body` of `web/index.html` empty. What the phone has is there too:

```velo
use vellogame
use vellomobile

let phone = vellomobile.register_default_plugins()
async fn hit() { await phone.Haptics.impact("LIGHT") }
```

Then build it as in [Apps for Android and iPhone](mobile.html).

## Fast on any phone

- Draw a character once on a `Surface`, and use `blit` in each step. From the second time on, the library shows a picture that is ready, instead of drawing each shape again.
- Start each step with `screen.fill(...)`.
- Multiply the speeds by `dt`, the seconds since the last step: the game has the same speed on every screen.
- The loop makes up to 60 steps in a second, also on a screen with 120, to spare the battery. `vellogame.run_loop(step, fps: 0)` uses all that the screen has.
- The loop stops by itself when the person goes to another app, and no key stays pressed. The events `WINDOWFOCUSLOST` and `WINDOWFOCUSGAINED` say when.
