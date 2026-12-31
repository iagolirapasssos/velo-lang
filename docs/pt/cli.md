<!-- translated from docs/cli.md, sha256 fc8aac79466a55da -->

# Linha de comando (CLI)

```
velo                        Abre o editor interativo (velo repl faz o mesmo)
velo run <arquivo> [args]   Compila e roda (também arquivos .js, .py, .cpp)
velo build <arquivo> [opções] Compila para arquivos JavaScript em dist/
    -o <pasta>              Pasta de saída (padrão: dist)
    --exe                   Gera também um executável nativo (precisa do Bun)
    --target <alvo>         Compila para outro sistema: bun-windows-x64, bun-linux-x64, bun-linux-arm64, bun-darwin-arm64, bun-darwin-x64
    --release               Tira as verificações de tipo da execução, para a velocidade máxima
velo check <arquivo>        Procura erros e problemas de tipo sem rodar, também nos arquivos locais usados (código de saída 1 se houver algum)
    --strict                Com run ou build: para nos problemas de tipo em vez de avisar
velo emit <arquivo>         Mostra o JavaScript que a VelloScript gera
velo convert <arquivo.js|pasta> Transforma JavaScript em VelloScript e lista as linhas para conferir (veja Interoperabilidade)
    -o <arquivo|pasta>      Onde gravar (padrão: ao lado de cada arquivo)
    --force                 Grava por cima de arquivos que já existem
velo new <nome>             Cria a pasta de um projeto
velo test [pasta]           Roda todos os arquivos *_test.velo
velo bench <arquivos...>    Compara o tempo de compilação e de execução com outras linguagens
    --runs <n>              Quantas vezes medir cada arquivo (padrão: 5)
    --example               Grava um programa de exemplo em quatro linguagens e compara todos
velo worker                 Empresta os núcleos deste computador ao parallel.cluster (veja abaixo)
--time                      Com run ou build: mostra quanto tempo a compilação levou
velo update                 Baixa a versão mais nova (velo upgrade faz o mesmo)
    --check                 Só diz se existe uma mais nova
velo version                Mostra a versão
velo --help                 Mostra esta lista
--lang en|pt|es             Idioma das mensagens (também VELO_LANG)
```

`velo` e `vello` são o mesmo comando: `vello run app.velo` também funciona.

`velo program.velo` é a forma curta de `velo run program.velo`. As opções da VelloScript vão antes do arquivo, antes ou depois do comando (`velo --time run app.velo` e `velo run --time app.velo` são iguais). Tudo o que vem depois do arquivo vai para o programa e fica disponível em `argv` (ou `os.args()`).

## Modo interativo

Digite `velo` (ou `vello`) e mais nada. O editor roda cada linha enquanto você escreve, mostra o valor dela e guarda as suas variáveis:

```
$ velo
VelloScript 1.9.0. Type help for help, exit or Ctrl+D to leave.
velo> let x = 21
velo> x * 2
42
velo> fn double(n) {
  ...   return n * 2
  ... }
velo> double(x)
42
```

Um bloco pode ocupar várias linhas: o editor espera enquanto houver uma chave ou parêntese aberto. O `use` funciona com os módulos padrão, as bibliotecas e os arquivos `.velo` da pasta em que você está. Um nome pode ser declarado de novo, e o valor novo entra no lugar do antigo.

| Tecla ou comando | O que faz |
|---|---|
| `Tab` | completa um nome, um método ou um módulo depois de `use` |
| Setas para cima e para baixo | linhas que você já digitou, também de outros dias |
| `Ctrl+C` | descarta o que você está digitando; com um programa rodando, para o programa e fecha o editor |
| `:vars` | lista as suas variáveis e os valores |
| `:clear` ou `clear` | limpa a tela |
| `help` ou `:help` | mostra estes comandos |
| `exit`, `quit` ou `Ctrl+D` | sai (também `:quit`, `:q` e `:exit`) |

O que você digita fica guardado no arquivo `.velo_history` da sua pasta pessoal. Use `VELO_HISTORY=off` para não guardar nada.

Quando o texto vem de outro programa ou de um arquivo, o `velo` roda esse texto: `velo < app.velo` ou `echo 'print(1 + 1)' | velo`.

## Atualizar

```sh
velo update
```

`velo upgrade` é o mesmo comando. Ele traz a versão mais nova do mesmo jeito que você instalou a VelloScript:

- **Pelo npm:** roda `npm install -g velo-lang@latest`. Quando só o administrador pode gravar na pasta do npm, ele usa o `sudo` e o terminal pede a sua senha.
- **Pelo executável:** baixa o da versão mais nova para o seu sistema, confere o SHA-256, testa e só então coloca no lugar do antigo. Se algo falhar, a versão que você tem continua lá.
- **Dentro de um projeto:** mostra o comando para rodar nele, `npm install velo-lang@latest`.

`velo update --check` só diz se existe uma versão mais nova. Estes comandos existem a partir da versão 1.8.0. Para sair de uma versão mais antiga, rode uma vez `npm install -g velo-lang@latest` ou o script de instalação.

## Medir a velocidade

Três ferramentas, da menor para a maior.

**Dentro de um programa**, `time.measure` roda uma função e devolve o resultado dela e o tempo que levou, em milissegundos:

```velo
use time
let r = time.measure(fn() => sum([i * i for i in 0..1000000]))
print("Result {r.value} in {r.ms:.1f} ms")
```

**Tempo de compilação de um programa**: coloque `--time` em `run` ou `build`.

```sh
velo build examples/19_benchmark.velo --time
# Compiled in 12.5 ms
```

**Comparar com outras linguagens**: `velo bench` recebe arquivos VelloScript, JavaScript, Python e C++ que fazem o mesmo trabalho, compila e roda cada um várias vezes e mostra os tempos medianos.

Para testar na hora, `velo bench --example` grava um programa de exemplo nas quatro linguagens em uma pasta `bench-example` e compara todos:

```sh
velo bench --example
```

Com os seus arquivos, passe o nome de cada um:

```sh
velo bench examples/19_benchmark.velo examples/benchmark/primes.js examples/benchmark/primes.py examples/benchmark/primes.cpp
```

```
Language     File                 Compile        Run   vs fastest
----------   -----------------   --------   --------   ----------
VelloScript         19_benchmark.velo    68.8 ms   101.8 ms        8.92x
JavaScript   primes.js            28.7 ms    76.2 ms        6.67x
Python       primes.py            26.6 ms   262.8 ms       23.03x
C++          primes.cpp          226.4 ms    11.4 ms        1.00x

Median of 7 runs. Compile and run times are whole processes, start-up included.
The VelloScript compiler itself took 1.2 ms; the rest of its compile time is start-up.
JavaScript has no separate compile step: its column is a syntax check, and the engine compiles while it runs.
```

Como ler o resultado (Linux, Node.js 22):

- **Compile** é o comando inteiro, com a inicialização: `velo build --release`, `python -m py_compile`, `g++ -O2`, e `node --check` para JavaScript. O compilador da VelloScript sozinho precisa de cerca de 1 ms para este programa.
- **Run** é o processo inteiro. Dentro do programa, a VelloScript levou 45 ms e o JavaScript 41 ms (os exemplos também mostram essa linha); o resto é a inicialização.
- C++ é o mais lento para compilar e o mais rápido para rodar. Python começa rápido e é o mais lento para rodar. A VelloScript fica ao lado do JavaScript.
- Cada comando precisa da ferramenta instalada: `node`, `python3` (ou `VELO_PYTHON`), `g++` ou `clang++` (ou `CXX`). Um arquivo cuja ferramenta falta é pulado.
- Use arquivos que façam o mesmo trabalho e mostrem a mesma primeira linha; `velo bench` avisa quando as primeiras linhas são diferentes.
- Os números mudam de máquina para máquina. Compare no mesmo computador.

## Idioma das mensagens

As mensagens são em inglês. Para vê-las em português ou espanhol, coloque `--lang pt` ou `--lang es`, ou defina a variável de ambiente `VELO_LANG`:

```sh
velo run --lang pt app.velo
VELO_LANG=es velo check app.velo
```

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VELO_LANG` | Idioma das mensagens (`en`, `pt`, `es`) |
| `VELO_PYTHON` | Comando do Python para `extern py` (padrão: `python3`, depois `python`, depois `py`) |
| `CXX` | Compilador C++ para `extern cpp` (padrão: `g++`, depois `clang++`) |
| `NO_COLOR` | Desliga as cores |
| `VELO_DEBUG` | Mostra a pilha completa do JavaScript nos erros |
| `VELO_CXXFLAGS` | Mais opções para o compilador C++, como `-I/opt/include -lsqlite3` |
| `VELO_PORT` | Porta da página que `velo run` abre para programas com `ui`, `g3d` e `dom` (padrão: qualquer uma livre) |
| `VELO_NO_OPEN` | Não abre a janela ou o navegador sozinho; o endereço continua aparecendo |
| `VELO_HEADLESS` | Roda um jogo da `vellogame` no terminal, sem janela (para testes) |
| `VELO_NO_CACHE` | Não guarda a parte de execução compilada entre um uso e outro |
| `VELO_HISTORY` | Arquivo que guarda o que você digita no editor interativo (padrão: `.velo_history` na sua pasta pessoal); `off` não guarda nada |
| `VELO_UPDATE_URL` | Endereço onde o `velo update` procura os executáveis, para uma cópia das versões na sua própria rede |

## Gerar executáveis nativos

```sh
velo build game.velo --exe                         # para este computador
velo build game.velo --exe --target bun-windows-x64   # para Windows, a partir de qualquer sistema
```

O executável contém o seu programa e o que a VelloScript precisa para rodar, e funciona sem instalar nada.

## Páginas web

| Comando | Grava |
|---|---|
| `velo build app.velo --web` | `index.html` com o seu código e `velo.js` (compila no navegador) |
| `velo build app.velo --web --precompile` | `index.html`, `app.js`, o programa em JavaScript e a parte de execução sem o compilador, para uma Content-Security-Policy rígida |

Veja [Páginas web em VelloScript](web.html).

## Aplicativos de celular: `velo mobile`

```sh
velo mobile new myapp "My App" com.example.myapp
velo mobile add android
velo mobile build android
velo mobile workflow
```

`velo mobile` sozinho lista todos os comandos dele. O guia está em [Aplicativos para Android e iPhone](mobile.html).

## Emprestar núcleos da CPU: `velo worker`

`velo worker` deixa o `parallel.cluster` de outro computador usar os núcleos deste. Ele atende só este computador, a menos que você coloque `--host 0.0.0.0`, exige um token e aceita `--cert` e `--key` para HTTPS. Veja [Programas paralelos](parallel.html#many-computers-velo-worker-and-parallel-cluster).
