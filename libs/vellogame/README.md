# vellogame — 2D games in VelloScript

`use vellogame` gives VelloScript the API of [pygame](https://www.pygame.org), rewritten in VelloScript. It draws on an HTML5 canvas in a VelloScript window, a web page, the playground or an app for Android and iPhone made with [vellomobile](../vellomobile/), and runs without a screen in the terminal (for tests and tools).

## Credits

This library follows the design and the API of **pygame**, created by **Pete Shinners** and developed by the pygame community: https://www.pygame.org and https://github.com/pygame/pygame (pygame is released under the GNU LGPL 2.1).

The code here is a new implementation written in VelloScript; it contains no code from pygame. "pygame" is the name of the original project. That is why this library has its own name. It is independent and is not made or endorsed by the pygame team.

## What is included

- Event constants (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`), flags (`SRCALPHA`, `RESIZABLE`, `FULLSCREEN`) and keys (`K_*`)
- `Color` (RGB/RGBA, hex, CSS, `lerp`, `correct_gamma`, `+`, `-`, `==`)
- `Vector2` and `Vector3` (dot and cross product, rotation, reflection, `move_towards`, `clamp_magnitude`)
- `Rect` (geometry, `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist`)
- `Surface` (`fill`, `blit`, `copy`, alpha, drawing on a canvas)
- `draw` (`rect`, `circle`, `ellipse`, `line`, `aaline`, `lines`, `polygon`), `transform` (`scale`, `scale_by`, `rotate`, `flip`), `font` (`SysFont`, `Font`, `render`, `size`)
- `sprite` (`Sprite`, `Group`, `collide_rect`, `collide_circle`, `spritecollide`, `spritecollideany`, `groupcollide`) and `Mask` (pixel-perfect collision)
- `image` (`load` for PNG, JPEG, WebP, GIF and SVG) and `touch` (`get_fingers`, and `pad` for buttons on the screen)
- `event`, `key`, `mouse`, `time` (`Clock`), `mixer` (`Sound` with Web Audio) and `display` (`set_mode`, `flip`, `update`), plus `run_loop` for the game loop

## Use

See [examples/22_vellogame.velo](../../examples/22_vellogame.velo). A program that calls `vellogame.run_loop` opens a window with `velo run`; set `VELO_HEADLESS=1` to run it in the terminal instead.

The guide, with the sizes of the screen, fingers and pictures, is [docs/games.md](../../docs/games.md).

Tests: `velo run libs/vellogame/vellogame_test.velo`

Until version 1.6.9 this library was called `pygame`; `use pygame` still loads it.

The VelloScript version is part of VelloScript and uses the Apache License 2.0: see [LICENSE](../../LICENSE).
