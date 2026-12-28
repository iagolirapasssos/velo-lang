<!-- translated from docs/cli.md, sha256 4650e61c05c74788 -->

# Linha de comando (CLI)

```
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
velo repl                   Modo interativo
velo new <nome>             Cria a pasta de um projeto
velo test [pasta]           Roda todos os arquivos *_test.velo
velo bench <arquivos...>    Compara o tempo de compilação e de execução com outras linguagens
    --runs <n>              Quantas vezes medir cada arquivo (padrão: 5)
    --example               Grava um programa de exemplo em quatro linguagens e compara todos
velo worker                 Empresta os núcleos deste computador ao parallel.cluster (veja abaixo)
--time                      Com run ou build: mostra quanto tempo a compilação levou
velo version                Mostra a versão
--lang en|pt|es             Idioma das mensagens (também VELO_LANG)
```

`velo program.velo` é a forma curta de `velo run program.velo`. As opções da VelloScript vão antes do arquivo, antes ou depois do comando (`velo --time run app.velo` e `velo run --time app.velo` são iguais). Tudo o que vem depois do arquivo vai para o programa e fica disponível em `argv` (ou `os.args()`).

## Modo interativo

`velo repl` roda cada linha enquanto você escreve, e guarda as suas variáveis. Um bloco pode ocupar várias linhas.

| Comando | O que faz |
|---|---|
| `:vars` | lista as suas variáveis e os valores |
| `:clear` | limpa a tela |
| `:help` | mostra estes comandos |
| `:quit` | sai (também `:q` e `:exit`) |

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

## Emprestar núcleos da CPU: `velo worker`

`velo worker` deixa o `parallel.cluster` de outro computador usar os núcleos deste. Ele atende só este computador, a menos que você coloque `--host 0.0.0.0`, exige um token e aceita `--cert` e `--key` para HTTPS. Veja [Programas paralelos](parallel.html#many-computers-velo-worker-and-parallel-cluster).
