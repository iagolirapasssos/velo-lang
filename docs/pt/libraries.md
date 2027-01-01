<!-- translated from docs/libraries.md, sha256 6380c9e4ccd59570 -->

# Usar bibliotecas de outras linguagens

A VelloScript tem 52 módulos padrão próprios (veja a [biblioteca padrão](stdlib.html)). Quando precisar de outra coisa, use uma biblioteca escrita para JavaScript, Python ou C++. Esta página mostra como instalar e usar cada uma, passo a passo. [Interoperabilidade](interop.html) explica como as linguagens trabalham juntas.

## JavaScript (pacotes npm)

Há mais de dois milhões de pacotes JavaScript no [npm](https://www.npmjs.com).

1. Instale o Node.js, que já vem com o `npm`.
2. Na pasta do seu projeto, instale o pacote:

   ```sh
   npm install dayjs
   ```

3. Use o pacote com `use js`:

   ```velo
   use js "dayjs" as dayjs
   print(dayjs().add(7, "day").format("DD/MM/YYYY"))
   ```

Observações:

- Use o nome que está na página do pacote. Nomes com escopo funcionam: `use js "@scope/name" as x`.
- Módulos do Node.js não precisam de instalação: `use js "node:crypto" as crypto`.
- No navegador (o playground e as páginas web), os pacotes são carregados do esm.sh, então não há nada para instalar.
- `velo build --exe` coloca os pacotes dentro do executável.
- As classes do JavaScript funcionam como as da VelloScript. A VelloScript coloca o `new` para você: `let d = Date()`.
- Funções que devolvem uma promessa precisam de `await`: `let data = await api.load()`.

## Python (pacotes pip)

1. Instale o Python 3.
2. Instale o pacote com o pip:

   ```sh
   pip install numpy
   ```

3. Use o pacote com `use py`, ou escreva Python dentro de um bloco `extern py`:

   ```velo
   use py "numpy" as np
   print(np.mean([1, 2, 3, 4]))

   let data = [3, 1, 4, 1, 5, 9]
   let stats = extern py(data) {
     import statistics
     result = {"mean": statistics.mean(data), "stdev": statistics.stdev(data)}
   }
   print(stats["mean"])
   ```

Observações:

- Os valores passam entre a VelloScript e o Python como JSON: números, textos, verdadeiro/falso, listas e mapas. Para usar um objeto do Python que não seja um desses (um DataFrame, uma imagem), faça o trabalho dentro de um único bloco `extern py` e devolva um valor simples em `result`.
- Para usar um ambiente virtual ou um Python específico, defina `VELO_PYTHON`:

  ```sh
  python3 -m venv .venv
  .venv/bin/pip install pandas
  VELO_PYTHON=.venv/bin/python velo run app.velo        # Linux e macOS
  set VELO_PYTHON=.venv\Scripts\python.exe              # Windows
  ```

- No navegador, o Python roda com o Pyodide, que inclui numpy, pandas e muitos outros. Lá, coloque `await` antes das chamadas: `await np.mean([1, 2])`.

## C++

1. Instale um compilador: `g++` (Linux: `sudo apt install g++`; Windows: MSYS2 ou MinGW) ou `clang++` (macOS: `xcode-select --install`).
2. Escreva C++ dentro da VelloScript, ou deixe em um arquivo `.cpp`.

Dentro da VelloScript:

```velo
let values = [5, 3, 8, 1]
let biggest = extern cpp(values) {
  cout << *max_element(values.begin(), values.end());
}
print(biggest)
```

Em um arquivo separado, um programa com `main` que lê os argumentos que recebe:

```velo
use cpp "./tools.cpp" as tools
print(tools.run("hello", 3))
```

O texto que o programa imprime volta como resultado.

### Bibliotecas e opções do compilador

As bibliotecas C++ são instaladas pelo gerenciador de pacotes do seu sistema e precisam de opções para serem encontradas. Coloque as opções em `VELO_CXXFLAGS`:

```sh
sudo apt install libsqlite3-dev
VELO_CXXFLAGS="-lsqlite3" velo run app.velo
```

```velo
extern cpp {
  #include <sqlite3.h>
  int main() {
    cout << "SQLite " << sqlite3_libversion() << endl;
    return 0;
  }
}
```

Mais opções, todas em uma linha só: `-I/path/include` (cabeçalhos), `-L/path/lib` (pasta de bibliotecas), `-lname` (biblioteca), `-O3` (mais otimização). Escolha o compilador com `CXX`, por exemplo `CXX=clang++`.

Bibliotecas só de cabeçalho, como a [nlohmann/json](https://github.com/nlohmann/json), precisam apenas da pasta de cabeçalhos: `VELO_CXXFLAGS="-I./include"`.

## Qual escolher

| Você precisa de | Melhor escolha |
|---|---|
| Web, arquivos, datas, rede, interface | as bibliotecas da VelloScript, depois npm |
| Ciência de dados, aprendizado de máquina, planilhas | `ai`, `stats` e `csv` da VelloScript, depois Python (numpy, pandas, scikit-learn) |
| Contas pesadas, jogos, hardware, a maior velocidade | C++ |
| Um programa que roda em qualquer lugar com um arquivo só | VelloScript e npm (os dois vão dentro do executável) |

Programas completos que usam os dois juntos: [Python e C++ no mesmo programa](python-and-cpp.html).
