<!-- translated from docs/executables.md, sha256 f68c9855b5fc85b6 -->

# Criar executáveis

Um programa VelloScript pode virar um único arquivo que roda no Windows, no Linux ou no macOS sem instalar a VelloScript, o Node.js nem mais nada.

## Um comando

```sh
velo build game.velo --exe
```

Isso grava `dist/game` (ou `dist/game.exe` no Windows). Copie esse arquivo para qualquer computador com o mesmo sistema e rode:

```sh
./dist/game          # Linux e macOS
dist\game.exe        # Windows
```

## Para outros sistemas

Coloque `--target` para gerar o arquivo de outro sistema a partir do seu. Um computador Linux pode gerar o arquivo do Windows e o contrário também.

| Sistema | Alvo |
|---|---|
| Windows (64 bits) | `bun-windows-x64` |
| Linux (Intel/AMD de 64 bits) | `bun-linux-x64` |
| Linux (ARM, Raspberry Pi 4/5) | `bun-linux-arm64` |
| macOS Apple Silicon (M1 em diante) | `bun-darwin-arm64` |
| macOS Intel | `bun-darwin-x64` |

```sh
velo build game.velo --exe --target bun-windows-x64 -o dist/windows
velo build game.velo --exe --target bun-darwin-arm64 -o dist/mac
```

## Executáveis mais rápidos

Coloque `--release` para tirar as verificações de tipo que rodam enquanto o programa trabalha. Use quando o programa estiver pronto e testado.

```sh
velo build game.velo --exe --release
```

## O que vai dentro do arquivo

| Parte do seu programa | Vai dentro do executável? |
|---|---|
| Os seus arquivos `.velo` e cada arquivo de `use "./other"` | sim |
| A parte de execução e a biblioteca padrão da VelloScript (`math`, `json`, `ai`, ...) | sim |
| Pacotes JavaScript de `use js "name"` (npm) | sim: a VelloScript coloca os pacotes ao gerar o arquivo. Antes, rode `npm install name` na pasta do projeto. |
| Python de `use py` e `extern py` | não: o computador que roda o programa precisa do Python 3 e dos pacotes |
| C++ de `use cpp` e `extern cpp` | não: o computador que roda o programa precisa de `g++` ou `clang++`, e dos arquivos `.cpp` ao lado do programa |
| Arquivos que você lê com `fs` | não: envie-os junto com o executável |

Então, para um programa que precisa rodar em qualquer lugar, prefira código VelloScript e JavaScript. As partes em Python e C++ são melhores em programas que você roda no seu próprio computador.

## Programas com janela

Programas que usam `use ui`, `g3d` ou `dom` mostram uma janela. `velo run` abre esses programas em uma janela de aplicativo do Chrome ou do Edge. Para compartilhar, gere uma página web:

```sh
velo build app.velo --web -o site
```

Isso grava `site/index.html` e `site/velo.js`. Coloque a pasta em qualquer hospedagem web (o GitHub Pages serve) ou abra `index.html` no navegador.

## Sem o Bun

O executável `velo` já contém o que precisa para gerar executáveis. Se você roda a VelloScript a partir do código-fonte com Node.js, instale o [Bun](https://bun.sh) uma vez; `velo build --exe` usa ele.

## Arquivos JavaScript comuns

Sem `--exe`, `velo build` grava arquivos JavaScript em `dist/`. Rode com o Node.js 20 ou mais novo:

```sh
velo build game.velo -o dist
node dist/game.mjs
```
