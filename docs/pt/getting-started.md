<!-- translated from docs/getting-started.md, sha256 1d81aee6f207e7a4 -->

# Primeiros passos

## Instalação

**Opção 1: baixar o executável (recomendado).** Vá à [página de Releases](https://github.com/iagolirapasssos/velo-lang/releases/latest) e baixe o arquivo do seu sistema:

| Sistema | Arquivo |
|---|---|
| Windows (64 bits) | `velo-windows-x64.exe` |
| Linux (64 bits) | `velo-linux-x64` |
| Linux (ARM) | `velo-linux-arm64` |
| macOS (Apple Silicon) | `velo-macos-arm64` |
| macOS (Intel) | `velo-macos-x64` |

Mude o nome do arquivo para `velo` (`velo.exe` no Windows) e coloque-o em uma pasta que esteja no seu `PATH`. No Linux e no macOS, dê permissão de execução:

```sh
chmod +x velo
sudo mv velo /usr/local/bin/
```

No macOS, a primeira execução pode ser bloqueada. Libere em Ajustes do Sistema > Privacidade e Segurança, ou rode `xattr -d com.apple.quarantine velo`.

**Opção 2: pelo npm, com Node.js 20 ou mais novo.** A VelloScript está no npm como [velo-lang](https://www.npmjs.com/package/velo-lang).

```sh
npm install -g velo-lang
```

Para usar em um projeto só: `npm install velo-lang` e depois `npx velo run main.velo`. Para atualizar: `velo update`.

**Opção 3: sem instalar nada.** Use o [playground online](../playground.html).

## Seu primeiro programa

Crie um arquivo chamado `hello.velo`:

```velo
let name = input("What is your name? ")
print("Hello, {name}! Welcome to VelloScript.")
```

Rode o programa:

```sh
velo run hello.velo
```

## Começar um projeto

```sh
velo new my-app
cd my-app
velo run main.velo
velo test
```

## Modo interativo

Digite `velo` (ou `vello`) para testar código linha por linha. `exit` sai:

```
velo> let x = 21
velo> x * 2
42
```

## Próximos passos

Leia [Básico](basics.html) e depois experimente os exemplos no playground. Cada página desta documentação tem programas pequenos que você pode copiar e rodar.
