<!-- translated from docs/mobile.md, sha256 b253b47e92afb530 -->

# Aplicativos para Android e iPhone

Com `velo mobile`, uma página feita em VelloScript vira um aplicativo: um APK para instalar, um AAB para a Play Store e um projeto do Xcode para iPhone e iPad. Os projetos são pequenos, não usam nenhum outro pacote, e tudo é testado no GitHub em um celular Android e em um simulador de iPhone.

## Seu primeiro aplicativo

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile build android
```

`new` pergunta o nome, o id, a versão e quem faz o aplicativo. Você também pode dizer tudo de uma vez: `velo mobile new myapp "My App" com.yourname.myapp --author "Ana Souza" --email ana@site.com`.

- `new` cria uma pasta com um programa (`app.velo`), uma página (`web/index.html`) e a configuração.
- `build android` precisa do [Android SDK](https://developer.android.com/studio) e do Java 17. O APK sai na pasta `out`.
- `velo mobile run android` também instala e abre o aplicativo no celular conectado.
- Sem Android SDK e sem Mac, deixe o GitHub montar, como abaixo.

## Deixe o GitHub montar

```sh
velo mobile workflow
git add . && git commit -m "My app" && git push
```

Isso escreve o `.github/workflows/mobile.yml`. Para montar, abra Actions > Mobile app > Run workflow, ou envie uma tag como `v1.0.0`. Os arquivos ficam na página da execução, em Artifacts. É grátis para repositórios públicos.

| O que sai | Para quê |
|---|---|
| APK de teste | instalar no seu próprio celular |
| AAB assinado | para a Play Store. Precisa da sua chave: veja [abaixo](#the-key-of-the-app) |
| App de iOS sem assinatura | conferir que monta. Para instalar em um iPhone ou enviar para a App Store, a Apple pede uma conta paga de desenvolvedor; com ela, quatro segredos que o arquivo explica montam o app assinado |

## Quem é o aplicativo

```sh
velo mobile info
velo mobile info --id com.yourname.myapp --version 1.1.0 --build 2
velo mobile info --author "Ana Souza" --email ana@site.com --site https://ana.com --country BR
```

- O **id** é o nome do pacote no Android e o bundle ID no iOS. Ele tem de ser só seu, e não pode mudar depois que o aplicativo está em uma loja. As lojas recusam `com.example`.
- A **versão** é o que a pessoa lê. O **build** aumenta um a cada versão que você envia.
- A próxima montagem já leva o que você mudou. Na página, `phone.App.get_info()` devolve tudo, para uma tela "Sobre".

## A chave do aplicativo

O Android só atualiza um aplicativo quando a versão nova tem a mesma chave da antiga. Crie a chave uma vez:

```sh
velo mobile key
```

Ela vai para a pasta `.vello/keys` do seu usuário, nunca para dentro do projeto, e o comando diz como usar a chave aqui e no GitHub. Guarde uma cópia da chave e da senha em um lugar seguro. Depois:

```sh
velo mobile build android --aab
```

A montagem encontra a sua chave, pede a senha e assina. Sem chave não há arquivo: o que você entrega a outras pessoas sempre tem a sua assinatura. O APK de `velo mobile build android`, sem opção, é só para testes nos seus próprios celulares.

Depois de cada montagem assinada, o VelloScript lê a assinatura do arquivo e para quando há algo errado: uma chave de teste, uma chave que vence cedo demais ou uma chave que não é a do seu aplicativo (`android.key` na configuração, escrita na primeira montagem assinada).

## O que as lojas pedem

| Loja | Hoje | Os projetos do VelloScript |
|---|---|---|
| Play Store | alvo Android 16 (API 36) ou mais novo, desde 31 de agosto de 2026 | Android 17 (API 37) |
| App Store | Xcode 26, e a partir de abril de 2027 Xcode 27 e iOS 15 ou mais novo | Xcode 27 no GitHub, iOS 15 ou mais novo |

Quando um VelloScript novo traz versões mais novas, `velo mobile sync` as põe nos projetos que você já tem, e o que você mudou neles fica.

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

- `icon`: uma imagem PNG quadrada de 1024 por 1024. Todos os outros tamanhos saem dela.
- `permissions`: `camera`, `microphone`, `location`, `photos` e `localNetwork` (robôs e outros aparelhos da mesma rede). `why` é o texto que a pessoa lê.
- `build` aumenta um a cada versão que você envia para uma loja.
- `author`: `name`, `email`, `site` e `country`. Todos são opcionais.
- `android.minSdk` (24 ou mais) e `ios.minVersion` (15.0 ou mais): o sistema mais antigo que aceita o aplicativo.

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
- A assinatura para a App Store segue os passos da Apple, e não foi testada com uma conta real da Apple. A assinatura para a Play Store é testada a cada mudança.
