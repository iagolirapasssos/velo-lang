# Apps for Android and iPhone

With `velo mobile`, a page made with VelloScript becomes an app: an APK to install, an AAB for the Play Store and an Xcode project for iPhone and iPad. The projects are small, use no other package, and each one is tested on GitHub in an Android phone and in an iPhone simulator.

## Your first app

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile build android
```

`new` asks for the name, the id, the version and who makes the app. You can also say everything at once: `velo mobile new myapp "My App" com.yourname.myapp --author "Ana Souza" --email ana@site.com`.

- `new` makes a folder with a program (`app.velo`), a page (`web/index.html`) and the configuration.
- `build android` needs the [Android SDK](https://developer.android.com/studio) and Java 17. The APK comes out in the folder `out`.
- `velo mobile run android` also installs and opens the app on the phone that is connected.
- With no Android SDK and no Mac, let GitHub build it, as below.

## Let GitHub build it

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

This writes `.github/workflows/mobile.yml`. To build, open Actions > Mobile app > Run workflow, or send a tag like `v1.0.0`. The files stay in the page of the run, under Artifacts. It is free for public repositories.

| What comes out | For what |
|---|---|
| APK for tests | to install on your own phone |
| Signed AAB | for the Play Store. It needs your key: see [below](#the-key-of-the-app) |
| iOS app without a signature | to check that it builds. To install it on an iPhone or send it to the App Store, Apple asks for a paid developer account; with it, four secrets that the file explains make the signed app |

## Who the app is

```sh
velo mobile info
velo mobile info --id com.yourname.myapp --version 1.1.0 --build 2
velo mobile info --author "Ana Souza" --email ana@site.com --site https://ana.com --country BR
```

- The **id** is the name of the package in Android and the bundle ID in iOS. It has to be only yours, and it cannot change after the app is in a store. The stores refuse `com.example`.
- The **version** is what the person reads. The **build** goes up by one for each version that you send.
- The next build has what you changed. In the page, `phone.App.get_info()` gives it all, for an "About" screen.

## The key of the app

Android only updates an app when the new version has the same key as the old one. Make the key once:

```sh
velo mobile key
```

It goes to the folder `.vello/keys` of your user, never inside the project, and the command says how to use it here and on GitHub. Keep a copy of the key and of its password in a safe place. Then:

```sh
velo mobile build android --aab
```

The build finds your key, asks for its password and signs. Without a key there is no file: what you give to other people always has your signature. The APK of `velo mobile build android`, with no option, is only for tests on your own phones.

After each signed build, VelloScript reads the signature of the file and stops when something is wrong: a key for tests, a key that ends too soon, or a key that is not that of your app (`android.key` in the configuration, written in the first signed build).

## What the stores ask for

| Store | Today | The projects of VelloScript |
|---|---|---|
| Play Store | target Android 16 (API 36) or newer, since August 31, 2026 | Android 17 (API 37) |
| App Store | Xcode 26, and from April 2027 Xcode 27 and iOS 15 or newer | Xcode 27 on GitHub, iOS 15 or newer |

When a new VelloScript brings newer versions, `velo mobile sync` puts them in the projects that you already have, and what you changed in them stays.

## What the app can do

```velo
use vellomobile

let phone = vellomobile.register_default_plugins()
await phone.Preferences.set("user", "Ana")
let saved = await phone.Preferences.get("user")
await phone.Toast.show({text: "Hello, {saved.value}"})
await phone.Haptics.impact("LIGHT")
```

| Plugin | What it does |
|---|---|
| `App` | name and version, open other apps, links that open yours, front and back |
| `Device` | model, system, language, battery |
| `Preferences` | keep small texts |
| `Filesystem` | files of the app |
| `Files` | the person chooses a file, or where to save one |
| `Share` | send texts and files to other apps |
| `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar` | connection, vibration, copy and paste, short messages, the bar at the top |
| `LocalNotifications` | notices at the time you choose |

Every call has `await`. In a browser, the same program runs with what the browser has, so you can test before you build.

## Open, change and share a PDF

```velo
use vellomobile
use pdf

let phone = vellomobile.register_default_plugins()
let files = await phone.Files.pick(".pdf")
if len(files) > 0 {
  let doc = pdf.open(files[0].data)
  doc.pages[0].write("Seen by Ana", 40, 40, {color: "red"})
  await phone.Share.share({files: [{name: "seen.pdf", data: doc.save()}]})
}
```

## The configuration

`capacitor.config.json` holds everything about the app. Change it and run `velo mobile sync`.

```json
{
  "appId": "com.yourname.myapp",
  "appName": "My App",
  "version": "1.0.0",
  "build": 1,
  "author": {"name": "Ana Souza", "email": "ana@site.com"},
  "source": "app.velo",
  "pages": "web",
  "webDir": "dist",
  "icon": "icon.png",
  "backgroundColor": "#ffffff",
  "backgroundColorDark": "#12121a",
  "orientation": "portrait",
  "permissions": ["camera", "location"],
  "why": {"camera": "To read the QR code of the robot"},
  "scheme": "myapp"
}
```

- `icon`: a square PNG picture of 1024 by 1024. All the other sizes come from it.
- `permissions`: `camera`, `microphone`, `location`, `photos` and `localNetwork` (robots and other devices of the same network). `why` is the text that the person reads.
- `build` goes up by one for each version that you send to a store.
- `author`: `name`, `email`, `site` and `country`. All of them are optional.
- `android.minSdk` (24 or more) and `ios.minVersion` (15.0 or more): the oldest system that takes the app.

## A look made for phones

[VelloCSS](css.html) comes in the app: buttons with room for the finger, a bar of tabs at the bottom (`vl-tabbar`), panels that slide up (`vl-sheet`), and space for the camera and for rounded corners.

## A plugin of your own

In Android, open `MainActivity.java` and add one line:

```java
add("Hello", (method, options) -> "Hello, " + options.getString("name"));
```

Then call it from the page:

```velo
use vellomobile

print(await vellomobile.call("Hello", "say", {name: "Ana"}))
```

On iPhone it is the same, in `Main.swift`, which has an example.

## Limits

- Android 7 or newer, with an Android System WebView from 2022 or later. The Play Store keeps it up to date; when it is old, the app says so.
- iOS 15 or newer.
- Notices sent by a server (push) are not included.
- The signature for the App Store follows the steps of Apple, and was not tested with a real Apple account. The signature for the Play Store is tested in each change.
