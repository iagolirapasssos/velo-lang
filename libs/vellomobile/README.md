# vellomobile — build mobile apps from VelloScript

`use vellomobile` gives VelloScript the architecture of [Capacitor](https://capacitorjs.com): the native bridge (`@capacitor/core`), the official plugins and the `cap` command line (`@capacitor/cli`), rewritten in VelloScript.

## Credits

This library follows the design and the API of **Capacitor**, created by the **Ionic team** ([Drifty Co.](https://ionic.io)) and the Capacitor contributors: https://github.com/ionic-team/capacitor

Capacitor is released under the MIT License:

```
Copyright (c) 2017-present Drifty Co.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

"Capacitor" and "Ionic" are trademarks of Drifty Co. That is why this library has its own name. It is an independent project and is not made or endorsed by the Ionic team.

## Files

| File | Like | What it does |
|---|---|---|
| `vellomobile_core.velo` | `@capacitor/core` | `NativeBridge`, `Capacitor`, `WebPlugin`, `CapacitorException`, platform detection (`web`/`android`/`ios`), `convert_file_src`, `to_native`/`from_native`, plugin registry |
| `vellomobile_plugins.velo` | official plugins | `App`, `Device`, `Preferences`, `Filesystem` (real files), `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar`, `LocalNotifications` |
| `vellomobile_cli.velo` | `@capacitor/cli` | `cap_init`, `cap_add` (Android Gradle and iOS Xcode/Podfile project files), `cap_copy`, `cap_update`, `cap_sync`, `cap_ls`, `cap_doctor` |
| `vellomobile.velo` | entry point | everything above in one module (`use vellomobile`) |
| `cap.velo` | `npx cap` | the command line: `init`, `add`, `copy`, `update`, `sync`, `ls`, `doctor` |
| `vellomobile_test.velo` | tests | core, plugins and Android/iOS project files |

## Use

```velo
use vellomobile

let plugins = vellomobile.register_default_plugins()
plugins["Preferences"].set("user", "Ana")
print(plugins["Preferences"].get("user"))
print(plugins["Device"].get_info())
```

Command line, from the folder of your app:

```sh
velo run libs/vellomobile/cap.velo init "My App" com.example.myapp dist
velo run libs/vellomobile/cap.velo add android
velo run libs/vellomobile/cap.velo sync
velo run libs/vellomobile/cap.velo doctor
```

`cap add` writes the project files of the Android and iOS apps. Building the APK or the iOS app still needs the Android SDK (Gradle) or Xcode, as with Capacitor itself. In the browser and in the playground, the plugins run in their web versions.

Tests: `velo run libs/vellomobile/vellomobile_test.velo`

Until version 1.6.9 this library was called `capacitor`; `use capacitor` still loads it. The projects it writes are ordinary Capacitor projects, so they keep Capacitor's own file and package names.

The VelloScript version is part of VelloScript and uses the Apache License 2.0: see [LICENSE](../../LICENSE).
