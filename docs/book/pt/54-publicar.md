# Publicar

Um programa que só existe no seu computador é um diário. Quando chega a outras pessoas, vira uma ferramenta. Este capítulo mostra os caminhos: executável, página, celular e biblioteca.

## Antes de publicar

Uma lista curta, que evita vexames:

1. Funciona em **outra** máquina, com outra pessoa, sem você por perto?
2. O que acontece sem internet? E com uma entrada absurda?
3. Existe um `README` que diz o que é, como instalar e como usar, nessa ordem?
4. Há uma **licença**? Sem ela, legalmente ninguém pode usar o seu código. MIT e Apache 2.0 permitem quase tudo.
5. Nenhum segredo ficou no código?

## Um executável

Um arquivo só, que roda com dois cliques em um computador sem nada instalado:

```sh
velo build jogo.velo --exe
```

O resultado fica em `dist/`. Dá para montar também para outros sistemas:

```sh
velo build jogo.velo --exe --target bun-windows-x64 -o dist/windows
velo build jogo.velo --exe --target bun-darwin-arm64 -o dist/mac
```

O sistema pode avisar que o programa vem de um autor desconhecido. Para sumir com o aviso é preciso assinar o arquivo com um certificado, que é pago. O [guia de executáveis](../executables.html) tem os detalhes.

## Uma página

```sh
velo build app.velo --web -o site
```

A pasta `site` está pronta para qualquer hospedagem. Uma das gratuitas é o GitHub Pages:

1. Crie um repositório e mande a pasta para ele.
2. Em Settings, Pages, escolha de onde publicar.
3. Em um minuto, o endereço `https://seu-nome.github.io/projeto/` está no ar.

Páginas têm uma vantagem enorme: **quem usa não instala nada**, e atualizar é só mandar de novo.

## No celular

O comando `velo mobile` transforma um aplicativo de `ui` em um projeto para Android e iPhone:

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile info --id com.seunome.meuapp --version 1.0.0
velo mobile build android
```

Para as lojas, o arquivo precisa ser **assinado com a sua chave**. Ela é a sua identidade: com ela, a loja sabe que a próxima versão é mesmo sua.

```sh
velo mobile key
velo mobile build android --aab
```

Guarde uma cópia da chave e da senha em um lugar seguro e fora do projeto. Quem perde a chave pode perder o direito de atualizar o próprio aplicativo. O [guia de celular](../mobile.html) explica cada loja, inclusive como montar sem ter um Mac.

## Uma biblioteca

Se o seu código resolve algo para outros programadores, publique-o como biblioteca. Então o que importa muda:

- **O que é `pub` é uma promessa.** Publique pouco.
- **Exemplos valem mais que explicações.** Comece o README com cinco linhas que funcionam.
- **Números de versão têm significado.** Em `2.4.1`, o último sobe quando se conserta um defeito, o do meio quando se acrescenta algo, e o primeiro quando algo que funcionava deixa de funcionar. Quem usa confia nisso.

```velo
use semver
print(semver.compare("1.10.0", "1.9.9"), semver.satisfies("1.4.2", "^1.2.0"), semver.satisfies("2.0.0", "^1.2.0"))
```

```out
1 true false
```

## Publicar com um robô

Montar à mão cansa, e o cansaço erra. Um serviço como o GitHub Actions faz sozinho, a cada mudança: testa, monta e publica.

```yaml
name: Testes
on: [push]
jobs:
  testar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm install -g velo-lang
      - run: velo test
```

Se um teste falhar, o robô avisa antes que alguém baixe a versão quebrada. Este livro é publicado assim.

## Depois de publicar

Publicar não é o fim, é o começo. As pessoas vão usar o programa de jeitos que você não previu, e vão contar.

- **Agradeça relatos de defeito.** Alguém gastou tempo com o seu trabalho.
- **Peça o mínimo para reproduzir:** o que fez, o que esperava, o que aconteceu.
- **Transforme cada defeito em um teste.**
- **Diga não com gentileza.** Nem todo pedido cabe no projeto.
- **Conte o que mudou** em um arquivo de novidades, para gente, e não para máquinas.

## Exercícios

**1.** Escolha um programa que você fez neste livro e publique-o de uma das formas acima. Mande o endereço para um amigo e **não explique nada**. Anote onde ele travou.

**2.** Escreva o README dele com três partes: o que é (uma frase), como usar (um exemplo) e o que ainda não faz.

**3.** Que número de versão viria depois de `1.4.2` em cada caso? (a) consertou um erro de cálculo; (b) acrescentou uma função; (c) mudou a ordem dos parâmetros de uma função pública.

<details><summary>Ver resposta</summary>

(a) `1.4.3`. (b) `1.5.0`. (c) `2.0.0`, porque quem usava vai quebrar.

</details>

## Resumo

- `--exe` para computador, `--web` para páginas, `velo mobile` para celular.
- README, licença e nenhum segredo.
- A chave de assinatura é a sua identidade: guarde bem.
- Automatize os testes e a publicação.
