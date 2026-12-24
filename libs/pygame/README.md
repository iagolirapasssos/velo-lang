# pygame — 2D games in Velo

`use pygame` gives Velo the API of [pygame](https://www.pygame.org), rewritten in Velo. It draws on an HTML5 canvas in a Velo window, a web page or the playground, and runs without a screen in the terminal (for tests and tools).

## Credits

This library follows the design and the API of **pygame**, created by **Pete Shinners** and developed by the pygame community: https://www.pygame.org and https://github.com/pygame/pygame (pygame is released under the GNU LGPL 2.1).

The code here is a new implementation written in Velo; it contains no code from pygame. "pygame" is the name of the original project. This Velo library is independent and is not made or endorsed by the pygame team.

## What is included

- Event constants (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`), flags (`SRCALPHA`, `RESIZABLE`, `FULLSCREEN`) and keys (`K_*`)
- `Color` (RGB/RGBA, hex, CSS, `lerp`, `correct_gamma`, `+`, `-`, `==`)
- `Vector2` and `Vector3` (dot and cross product, rotation, reflection, `move_towards`, `clamp_magnitude`)
- `Rect` (geometry, `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist`)
- `Surface` (`fill`, `blit`, `copy`, alpha, drawing on a canvas)
- `draw` (`rect`, `circle`, `ellipse`, `line`, `aaline`, `lines`, `polygon`), `transform` (`scale`, `scale_by`, `rotate`, `flip`), `font` (`SysFont`, `Font`, `render`, `size`)
- `sprite` (`Sprite`, `Group`, `collide_rect`, `collide_circle`, `spritecollide`, `spritecollideany`, `groupcollide`) and `Mask` (pixel-perfect collision)
- `event`, `key`, `mouse`, `time` (`Clock`), `mixer` (`Sound` with Web Audio) and `display` (`set_mode`, `flip`, `update`), plus `run_loop` for the game loop

## Use

See [examples/22_pygame_game.velo](../../examples/22_pygame_game.velo). A program that calls `pygame.run_loop` opens a window with `velo run`; set `VELO_HEADLESS=1` to run it in the terminal instead.

Tests: `velo run libs/pygame/pygame_test.velo`

The Velo version is part of Velo and uses the Velo license (PSF-2.0, adapted): see [LICENSE](../../LICENSE).
