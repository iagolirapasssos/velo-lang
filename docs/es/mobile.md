<!-- translated from docs/mobile.md, sha256 b253b47e92afb530 -->

# Aplicaciones para Android y iPhone

Con `velo mobile`, una página hecha en VelloScript se convierte en una aplicación: un APK para instalar, un AAB para Play Store y un proyecto de Xcode para iPhone y iPad. Los proyectos son pequeños, no usan ningún otro paquete, y todo se prueba en GitHub en un teléfono Android y en un simulador de iPhone.

## Tu primera aplicación

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile build android
```

`new` pregunta el nombre, el id, la versión y quién hace la aplicación. También puedes decirlo todo de una vez: `velo mobile new myapp "My App" com.yourname.myapp --author "Ana Souza" --email ana@site.com`.

- `new` crea una carpeta con un programa (`app.velo`), una página (`web/index.html`) y la configuración.
- `build android` necesita el [Android SDK](https://developer.android.com/studio) y Java 17. El APK sale en la carpeta `out`.
- `velo mobile run android` también instala y abre la aplicación en el teléfono conectado.
- Sin Android SDK y sin Mac, deja que GitHub la construya, como abajo.

## Deja que GitHub la construya

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

Esto escribe `.github/workflows/mobile.yml`. Para construir, abre Actions > Mobile app > Run workflow, o envía una etiqueta como `v1.0.0`. Los archivos quedan en la página de la ejecución, en Artifacts. Es gratis para repositorios públicos.

| Qué sale | Para qué |
|---|---|
| APK de prueba | instalarlo en tu propio teléfono |
| AAB firmado | para Play Store. Necesita tu clave: mira [abajo](#the-key-of-the-app) |
| Aplicación de iOS sin firma | comprobar que se construye. Para instalarla en un iPhone o enviarla a la App Store, Apple pide una cuenta de desarrollador de pago; con ella, cuatro secretos que el archivo explica construyen la aplicación firmada |

## Quién es la aplicación

```sh
velo mobile info
velo mobile info --id com.yourname.myapp --version 1.1.0 --build 2
velo mobile info --author "Ana Souza" --email ana@site.com --site https://ana.com --country BR
```

- El **id** es el nombre del paquete en Android y el bundle ID en iOS. Tiene que ser solo tuyo, y no puede cambiar después de que la aplicación está en una tienda. Las tiendas rechazan `com.example`.
- La **versión** es lo que lee la persona. El **build** sube uno con cada versión que envías.
- La próxima construcción lleva lo que cambiaste. En la página, `phone.App.get_info()` lo devuelve todo, para una pantalla "Acerca de".

## La clave de la aplicación

Android solo actualiza una aplicación cuando la versión nueva tiene la misma clave que la anterior. Crea la clave una vez:

```sh
velo mobile key
```

Va a la carpeta `.vello/keys` de tu usuario, nunca dentro del proyecto, y el comando dice cómo usarla aquí y en GitHub. Guarda una copia de la clave y de su contraseña en un lugar seguro. Después:

```sh
velo mobile build android --aab
```

La construcción encuentra tu clave, pide su contraseña y firma. Sin clave no hay archivo: lo que das a otras personas siempre tiene tu firma. El APK de `velo mobile build android`, sin opción, es solo para pruebas en tus propios teléfonos.

Después de cada construcción firmada, VelloScript lee la firma del archivo y se detiene cuando algo está mal: una clave de prueba, una clave que vence demasiado pronto o una clave que no es la de tu aplicación (`android.key` en la configuración, escrita en la primera construcción firmada).

## Qué piden las tiendas

| Tienda | Hoy | Los proyectos de VelloScript |
|---|---|---|
| Play Store | destino Android 16 (API 36) o más nuevo, desde el 31 de agosto de 2026 | Android 17 (API 37) |
| App Store | Xcode 26, y desde abril de 2027 Xcode 27 e iOS 15 o más nuevo | Xcode 27 en GitHub, iOS 15 o más nuevo |

Cuando un VelloScript nuevo trae versiones más nuevas, `velo mobile sync` las pone en los proyectos que ya tienes, y lo que cambiaste en ellos se queda.

## Qué puede hacer la aplicación

```velo
use vellomobile

let phone = vellomobile.register_default_plugins()
await phone.Preferences.set("user", "Ana")
let saved = await phone.Preferences.get("user")
await phone.Toast.show({text: "Hello, {saved.value}"})
await phone.Haptics.impact("LIGHT")
```

| Plugin | Qué hace |
|---|---|
| `App` | nombre y versión, abrir otras aplicaciones, enlaces que abren la tuya, frente y fondo |
| `Device` | modelo, sistema, idioma, batería |
| `Preferences` | guardar textos pequeños |
| `Filesystem` | archivos de la aplicación |
| `Files` | la persona elige un archivo, o dónde guardar uno |
| `Share` | enviar textos y archivos a otras aplicaciones |
| `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar` | conexión, vibración, copiar y pegar, mensajes cortos, la barra de arriba |
| `LocalNotifications` | avisos a la hora que elijas |

Toda llamada lleva `await`. En el navegador, el mismo programa funciona con lo que el navegador tiene, así que puedes probar antes de construir.

## Abrir, cambiar y compartir un PDF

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

## La configuración

`capacitor.config.json` guarda todo sobre la aplicación. Cámbialo y ejecuta `velo mobile sync`.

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

- `icon`: una imagen PNG cuadrada de 1024 por 1024. Todos los demás tamaños salen de ella.
- `permissions`: `camera`, `microphone`, `location`, `photos` y `localNetwork` (robots y otros aparatos de la misma red). `why` es el texto que lee la persona.
- `build` sube uno con cada versión que envías a una tienda.
- `author`: `name`, `email`, `site` y `country`. Todos son opcionales.
- `android.minSdk` (24 o más) e `ios.minVersion` (15.0 o más): el sistema más antiguo que acepta la aplicación.

## Un aspecto hecho para teléfonos

[VelloCSS](css.html) viene en la aplicación: botones con espacio para el dedo, una barra de pestañas abajo (`vl-tabbar`), paneles que suben (`vl-sheet`) y espacio para la cámara y las esquinas redondeadas.

## Un plugin tuyo

En Android, abre `MainActivity.java` y añade una línea:

```java
add("Hello", (method, options) -> "Hello, " + options.getString("name"));
```

Después llámalo desde la página:

```velo
use vellomobile

print(await vellomobile.call("Hello", "say", {name: "Ana"}))
```

En iPhone es igual, en `Main.swift`, que tiene un ejemplo.

## Límites

- Android 7 o más nuevo, con un Android System WebView de 2022 en adelante. Play Store lo mantiene al día; cuando es antiguo, la aplicación avisa.
- iOS 15 o más nuevo.
- Los avisos enviados por un servidor (push) no están incluidos.
- La firma para la App Store sigue los pasos de Apple, y no se probó con una cuenta real de Apple. La firma para Play Store se prueba en cada cambio.
