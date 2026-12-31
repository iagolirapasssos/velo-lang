<!-- translated from docs/modules.md, sha256 901e49abf062e59c -->

# Módulos

## Módulos estándar

```velo
use math
print(math.sqrt(2))

use math { sqrt, pi }        # importa solo algunos nombres
use collections { Queue as Q }
```

Mira todos los módulos en la [referencia de la biblioteca estándar](stdlib.html).

## Tus propios archivos

Marca con `pub` lo que otros archivos pueden usar:

```velo
# geometry.velo
pub fn area(r) = pi * r * r
pub let UNIT = "cm"
```

```velo
# main.velo
use "./geometry" as geo
print(geo.area(2), geo.UNIT)
```

`velo run main.velo` y `velo build main.velo` compilan todos los archivos que usa el programa.

### Un archivo que se carga solo cuando hace falta

`use` al principio de un archivo carga el otro archivo antes de que empiece el programa. `await use "./editor"` como valor carga el archivo cuando esa línea se ejecuta, y entrega sus nombres `pub`:

```velo
async fn open_editor(text) {
  let editor = await use "./editor"
  editor.open(text)
}
```

También funciona con paquetes de JavaScript (`await use js "three"`). En una página hecha con [Vite](web.html#bigger-projects-vite), cada archivo cargado así se vuelve una descarga separada.

### Archivos que se usan el uno al otro

Dos archivos que se usan el uno al otro se quedan esperando. Mira en [Módulos circulares](circular-modules.html) el mensaje y cuatro maneras de deshacerlo.

## Módulos de JavaScript, Python y C++

```velo
use js "lodash" as _          # paquete npm (instálalo con npm), o esm.sh en el navegador
use js "node:fs" as nodefs    # ya viene con Node.js
use py "statistics" as st     # módulo de Python
use cpp "./fast.cpp" as fast  # programa C++: fast.run(args...)
```

Mira [Interoperabilidad](interop.html).
