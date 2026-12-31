# Apps for Android and iPhone

With `velo mobile`, a page made with VelloScript becomes an app: an APK to install, an AAB for the Play Store and an Xcode project for iPhone and iPad. The projects are small, use no other package, and each one is tested on GitHub in an Android phone and in an iPhone simulator.

## Your first app

```sh
velo mobile new myapp "My App" com.example.myapp
cd myapp
velo mobile add android
velo mobile build android
```

- `new` makes a folder with a program (`app.velo`), a page (`web/index.html`) and the configuration.
- `build android` needs the [Android SDK](https://developer.android.com/studio) and Java 17. The APK comes out in the folder `out`.
- `velo mobile run android` also installs and opens the app on the phone that is connected.
- With no Android SDK and no Mac, let GitHub build it, as below.

## Let GitHub build it

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

This writes `.github/workflows/mobile.yml`. At each push, GitHub builds the APK, the AAB and the iOS app, and leaves them in the page of the run, under Artifacts. It is free for public repositories.

| What comes out | For what |
|---|---|
| APK for tests | to install on your own phone |
| Signed AAB | for the Play Store. It needs your key, in four secrets that the file explains |
| iOS app without a signature | to check that it builds. To install it on an iPhone or send it to the App Store, Apple asks for a paid developer account |

Keep the key of the Play Store in a safe place: with another key, the store does not accept new versions of the same app.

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
  "appId": "com.example.myapp",
  "appName": "My App",
  "version": "1.0.0",
  "build": 1,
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
- `permissions`: `camera`, `microphone`, `location`, `photos`. `why` is the text that the person reads.
- `build` goes up by one for each version that you send to a store.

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
