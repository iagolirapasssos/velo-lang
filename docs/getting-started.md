# Getting started

## Install

**Option 1: download the executable (recommended).** Go to the [Releases page](https://github.com/iagolirapasssos/velo-lang/releases/latest) and download the file for your system:

| System | File |
|---|---|
| Windows (64-bit) | `velo-windows-x64.exe` |
| Linux (64-bit) | `velo-linux-x64` |
| Linux (ARM) | `velo-linux-arm64` |
| macOS (Apple Silicon) | `velo-macos-arm64` |
| macOS (Intel) | `velo-macos-x64` |

Rename it to `velo` (`velo.exe` on Windows) and put it in a folder that is on your `PATH`. On Linux and macOS, make it executable:

```sh
chmod +x velo
sudo mv velo /usr/local/bin/
```

On macOS the first run may be blocked. Allow it in System Settings > Privacy & Security, or run `xattr -d com.apple.quarantine velo`.

**Option 2: from npm, with Node.js 20 or newer.** VelloScript is on npm as [velo-lang](https://www.npmjs.com/package/velo-lang).

```sh
npm install -g velo-lang
```

For one project only: `npm install velo-lang` and then `npx velo run main.velo`. To update: `velo update`.

**Option 3: no install.** Use the [online playground](../playground.html).

## Your first program

Create a file called `hello.velo`:

```velo
let name = input("What is your name? ")
print("Hello, {name}! Welcome to VelloScript.")
```

Run it:

```sh
velo run hello.velo
```

## Start a project

```sh
velo new my-app
cd my-app
velo run main.velo
velo test
```

## Interactive mode

Type `velo` (or `vello`) to try code line by line. `exit` leaves:

```
velo> let x = 21
velo> x * 2
42
```

## Next steps

Read [Basics](basics.html), then try the examples in the playground. Each page of this documentation has small programs you can copy and run.
