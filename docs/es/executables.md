<!-- translated from docs/executables.md, sha256 f68c9855b5fc85b6 -->

# Crear ejecutables

Un programa VelloScript puede volverse un único archivo que funciona en Windows, Linux o macOS sin instalar VelloScript, Node.js ni nada más.

## Un comando

```sh
velo build game.velo --exe
```

Esto escribe `dist/game` (o `dist/game.exe` en Windows). Copia ese archivo a cualquier computadora con el mismo sistema y ejecútalo:

```sh
./dist/game          # Linux y macOS
dist\game.exe        # Windows
```

## Para otros sistemas

Pon `--target` para generar el archivo de otro sistema desde el tuyo. Una computadora con Linux puede generar el archivo de Windows y también al revés.

| Sistema | Destino |
|---|---|
| Windows (64 bits) | `bun-windows-x64` |
| Linux (Intel/AMD de 64 bits) | `bun-linux-x64` |
| Linux (ARM, Raspberry Pi 4/5) | `bun-linux-arm64` |
| macOS Apple Silicon (M1 en adelante) | `bun-darwin-arm64` |
| macOS Intel | `bun-darwin-x64` |

```sh
velo build game.velo --exe --target bun-windows-x64 -o dist/windows
velo build game.velo --exe --target bun-darwin-arm64 -o dist/mac
```

## Ejecutables más rápidos

Pon `--release` para quitar las revisiones de tipo que se hacen mientras el programa trabaja. Úsalo cuando el programa esté terminado y probado.

```sh
velo build game.velo --exe --release
```

## Qué va dentro del archivo

| Parte de tu programa | ¿Va dentro del ejecutable? |
|---|---|
| Tus archivos `.velo` y cada archivo de `use "./other"` | sí |
| La parte de ejecución y la biblioteca estándar de VelloScript (`math`, `json`, `ai`, ...) | sí |
| Paquetes de JavaScript de `use js "name"` (npm) | sí: VelloScript los incluye al generar el archivo. Antes, ejecuta `npm install name` en la carpeta del proyecto. |
| Python de `use py` y `extern py` | no: la computadora que ejecuta el programa necesita Python 3 y los paquetes |
| C++ de `use cpp` y `extern cpp` | no: la computadora que ejecuta el programa necesita `g++` o `clang++`, y los archivos `.cpp` junto al programa |
| Archivos que lees con `fs` | no: envíalos junto con el ejecutable |

Por eso, para un programa que debe funcionar en cualquier lugar, prefiere código VelloScript y JavaScript. Las partes en Python y C++ van mejor en programas que ejecutas en tu propia computadora.

## Programas con ventana

Los programas que usan `use ui`, `g3d` o `dom` muestran una ventana. `velo run` los abre en una ventana de aplicación de Chrome o Edge. Para compartirlos, genera una página web:

```sh
velo build app.velo --web -o site
```

Esto escribe `site/index.html` y `site/velo.js`. Pon la carpeta en cualquier alojamiento web (GitHub Pages sirve) o abre `index.html` en un navegador.

## Sin Bun

El ejecutable `velo` ya contiene lo que necesita para generar ejecutables. Si ejecutas VelloScript desde su código fuente con Node.js, instala [Bun](https://bun.sh) una vez; `velo build --exe` lo usa.

## Archivos JavaScript comunes

Sin `--exe`, `velo build` escribe archivos JavaScript en `dist/`. Ejecútalos con Node.js 20 o más nuevo:

```sh
velo build game.velo -o dist
node dist/game.mjs
```
