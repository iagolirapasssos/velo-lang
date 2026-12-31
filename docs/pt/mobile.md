<!-- translated from docs/mobile.md, sha256 fc37e3dfcea1aa02 -->

# Aplicativos para Android e iPhone

Com `velo mobile`, uma página feita em VelloScript vira um aplicativo: um APK para instalar, um AAB para a Play Store e um projeto do Xcode para iPhone e iPad. Os projetos são pequenos, não usam nenhum outro pacote, e tudo é testado no GitHub em um celular Android e em um simulador de iPhone.

## Seu primeiro aplicativo

```sh
velo mobile new myapp "My App" com.example.myapp
cd myapp
velo mobile add android
velo mobile build android
```

- `new` cria uma pasta com um programa (`app.velo`), uma página (`web/index.html`) e a configuração.
- `build android` precisa do [Android SDK](https://developer.android.com/studio) e do Java 17. O APK sai na pasta `out`.
- `velo mobile run android` também instala e abre o aplicativo no celular conectado.
- Sem Android SDK e sem Mac, deixe o GitHub montar, como abaixo.

## Deixe o GitHub montar

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

Isso escreve o `.github/workflows/mobile.yml`. A cada push, o GitHub monta o APK, o AAB e o app de iOS, e os deixa na página da execução, em Artifacts. É grátis para repositórios públicos.

| O que sai | Para quê |
|---|---|
| APK de teste | instalar no seu próprio celular |
| AAB assinado | para a Play Store. Precisa da sua chave, em quatro segredos que o arquivo explica |
| App de iOS sem assinatura | conferir que monta. Para instalar em um iPhone ou enviar para a App Store, a Apple pede uma conta paga de desenvolvedor |

Guarde a chave da Play Store em um lugar seguro: com outra chave, a loja não aceita versões novas do mesmo aplicativo.

## O que o aplicativo pode fazer

```velo
use vellomobile

let phone = vellomobile.register_default_plugins()
await phone.Preferences.set("user", "Ana")
let saved = await phone.Preferences.get("user")
await phone.Toast.show({text: "Hello, {saved.value}"})
await phone.Haptics.impact("LIGHT")
```

| Plugin | O que faz |
|---|---|
| `App` | nome e versão, abrir outros aplicativos, links que abrem o seu, frente e fundo |
| `Device` | modelo, sistema, idioma, bateria |
| `Preferences` | guardar textos pequenos |
| `Filesystem` | arquivos do aplicativo |
| `Files` | a pessoa escolhe um arquivo, ou onde salvar um |
| `Share` | enviar textos e arquivos para outros aplicativos |
| `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar` | conexão, vibração, copiar e colar, mensagens curtas, a barra do alto |
| `LocalNotifications` | avisos na hora que você escolher |

Toda chamada tem `await`. No navegador, o mesmo programa roda com o que o navegador tem, então você testa antes de montar.

## Abrir, mudar e compartilhar um PDF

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

## A configuração

O `capacitor.config.json` guarda tudo sobre o aplicativo. Mude e rode `velo mobile sync`.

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

- `icon`: uma imagem PNG quadrada de 1024 por 1024. Todos os outros tamanhos saem dela.
- `permissions`: `camera`, `microphone`, `location`, `photos`. `why` é o texto que a pessoa lê.
- `build` aumenta um a cada versão que você envia para uma loja.

## Um visual feito para celular

O [VelloCSS](css.html) vem no aplicativo: botões com espaço para o dedo, uma barra de abas embaixo (`vl-tabbar`), painéis que sobem (`vl-sheet`) e espaço para a câmera e para os cantos arredondados.

## Um plugin seu

No Android, abra o `MainActivity.java` e acrescente uma linha:

```java
add("Hello", (method, options) -> "Hello, " + options.getString("name"));
```

Depois chame da página:

```velo
use vellomobile

print(await vellomobile.call("Hello", "say", {name: "Ana"}))
```

No iPhone é igual, no `Main.swift`, que tem um exemplo.

## Limites

- Android 7 ou mais novo, com um Android System WebView de 2022 em diante. A Play Store o mantém atualizado; quando ele é antigo, o aplicativo avisa.
- iOS 15 ou mais novo.
- Avisos enviados por um servidor (push) não estão incluídos.
