<!-- translated from docs/modules.md, sha256 901e49abf062e59c -->

# Módulos

## Módulos padrão

```velo
use math
print(math.sqrt(2))

use math { sqrt, pi }        # importa só alguns nomes
use collections { Queue as Q }
```

Veja todos os módulos na [referência da biblioteca padrão](stdlib.html).

## Seus próprios arquivos

Marque com `pub` o que outros arquivos podem usar:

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

`velo run main.velo` e `velo build main.velo` compilam todos os arquivos que o programa usa.

### Um arquivo carregado só quando é preciso

`use` no topo de um arquivo carrega o outro arquivo antes de o programa começar. `await use "./editor"` como valor carrega o arquivo quando aquela linha roda, e entrega os nomes `pub` dele:

```velo
async fn open_editor(text) {
  let editor = await use "./editor"
  editor.open(text)
}
```

Também funciona com pacotes JavaScript (`await use js "three"`). Em uma página montada pelo [Vite](web.html#bigger-projects-vite), cada arquivo carregado assim vira um download separado.

### Arquivos que usam um ao outro

Dois arquivos que usam um ao outro ficam esperando um pelo outro. Veja em [Módulos circulares](circular-modules.html) a mensagem e quatro jeitos de desfazer isso.

## Módulos de JavaScript, Python e C++

```velo
use js "lodash" as _          # pacote npm (instale com npm), ou esm.sh no navegador
use js "node:fs" as nodefs    # já vem com o Node.js
use py "statistics" as st     # módulo Python
use cpp "./fast.cpp" as fast  # programa C++: fast.run(args...)
```

Veja [Interoperabilidade](interop.html).
