<!-- translated from docs/getting-started.md, sha256 1d81aee6f207e7a4 -->

# Primeros pasos

## Instalación

**Opción 1: descargar el ejecutable (recomendado).** Ve a la [página de Releases](https://github.com/iagolirapasssos/velo-lang/releases/latest) y descarga el archivo de tu sistema:

| Sistema | Archivo |
|---|---|
| Windows (64 bits) | `velo-windows-x64.exe` |
| Linux (64 bits) | `velo-linux-x64` |
| Linux (ARM) | `velo-linux-arm64` |
| macOS (Apple Silicon) | `velo-macos-arm64` |
| macOS (Intel) | `velo-macos-x64` |

Cambia el nombre del archivo a `velo` (`velo.exe` en Windows) y ponlo en una carpeta que esté en tu `PATH`. En Linux y macOS, dale permiso de ejecución:

```sh
chmod +x velo
sudo mv velo /usr/local/bin/
```

En macOS, la primera ejecución puede quedar bloqueada. Permítela en Ajustes del Sistema > Privacidad y seguridad, o ejecuta `xattr -d com.apple.quarantine velo`.

**Opción 2: con npm, con Node.js 20 o más nuevo.** VelloScript está en npm como [velo-lang](https://www.npmjs.com/package/velo-lang).

```sh
npm install -g velo-lang
```

Para usarlo en un solo proyecto: `npm install velo-lang` y después `npx velo run main.velo`. Para actualizar: `velo update`.

**Opción 3: sin instalar nada.** Usa el [playground en línea](../playground.html).

## Tu primer programa

Crea un archivo llamado `hello.velo`:

```velo
let name = input("What is your name? ")
print("Hello, {name}! Welcome to VelloScript.")
```

Ejecuta el programa:

```sh
velo run hello.velo
```

## Empezar un proyecto

```sh
velo new my-app
cd my-app
velo run main.velo
velo test
```

## Modo interactivo

Escribe `velo` (o `vello`) para probar código línea por línea. `exit` sale:

```
velo> let x = 21
velo> x * 2
42
```

## Próximos pasos

Lee [Lo básico](basics.html) y después prueba los ejemplos en el playground. Cada página de esta documentación tiene programas pequeños que puedes copiar y ejecutar.
