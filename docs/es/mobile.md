<!-- translated from docs/mobile.md, sha256 fc37e3dfcea1aa02 -->

# Aplicaciones para Android y iPhone

Con `velo mobile`, una página hecha en VelloScript se convierte en una aplicación: un APK para instalar, un AAB para Play Store y un proyecto de Xcode para iPhone y iPad. Los proyectos son pequeños, no usan ningún otro paquete, y todo se prueba en GitHub en un teléfono Android y en un simulador de iPhone.

## Tu primera aplicación

```sh
velo mobile new myapp "My App" com.example.myapp
cd myapp
velo mobile add android
velo mobile build android
```

- `new` crea una carpeta con un programa (`app.velo`), una página (`web/index.html`) y la configuración.
- `build android` necesita el [Android SDK](https://developer.android.com/studio) y Java 17. El APK sale en la carpeta `out`.
- `velo mobile run android` también instala y abre la aplicación en el teléfono conectado.
- Sin Android SDK y sin Mac, deja que GitHub la construya, como abajo.

## Deja que GitHub la construya

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

Esto escribe `.github/workflows/mobile.yml`. En cada push, GitHub construye el APK, el AAB y la aplicación de iOS, y los deja en la página de la ejecución, en Artifacts. Es gratis para repositorios públicos.

| Qué sale | Para qué |
|---|---|
| APK de prueba | instalarlo en tu propio teléfono |
| AAB firmado | para Play Store. Necesita tu clave, en cuatro secretos que el archivo explica |
| Aplicación de iOS sin firma | comprobar que se construye. Para instalarla en un iPhone o enviarla a la App Store, Apple pide una cuenta de desarrollador de pago |

Guarda la clave de Play Store en un lugar seguro: con otra clave, la tienda no acepta versiones nuevas de la misma aplicación.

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

- `icon`: una imagen PNG cuadrada de 1024 por 1024. Todos los demás tamaños salen de ella.
- `permissions`: `camera`, `microphone`, `location`, `photos`. `why` es el texto que lee la persona.
- `build` sube uno con cada versión que envías a una tienda.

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
