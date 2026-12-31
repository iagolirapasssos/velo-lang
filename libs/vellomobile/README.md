# vellomobile — build mobile apps from VelloScript

`velo mobile` makes Android and iPhone apps from a page, and `use vellomobile` gives the page what the phone has. The names of the plugins and of the commands follow [Capacitor](https://capacitorjs.com). The guide is in [docs/mobile.md](../../docs/mobile.md).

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

| File | What it does |
|---|---|
| `vellomobile.velo` | entry point: everything below in one module (`use vellomobile`) |
| `vellomobile_page.velo` | the plugins inside of a page: they talk to the app, and use what the browser has when there is no app |
| `vellomobile_core.velo`, `vellomobile_plugins.velo` | the same plugins in the terminal, for tests |
| `vellomobile_android.velo` | the Android project: Gradle, manifest and Java |
| `vellomobile_ios.velo` | the iOS project: Xcode and Swift |
| `vellomobile_cli.velo` | makes and updates the projects, the icons and the GitHub workflow |
| `vellomobile_build.velo` | builds, signs and opens the app |
| `cap.velo` | the command line, which is `velo mobile` |
| `vellomobile_test.velo` | tests. The app in [tests/mobile](../../tests/mobile) tests everything inside a phone |

The projects have no code of Capacitor and no other dependency: the page talks to the app through a channel that only the page of the app can open.

Until version 1.6.9 this library was called `capacitor`; `use capacitor` still loads it. The configuration keeps the name `capacitor.config.json`.

The VelloScript version is part of VelloScript and uses the Apache License 2.0: see [LICENSE](../../LICENSE).
