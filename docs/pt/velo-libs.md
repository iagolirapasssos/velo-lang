<!-- translated from docs/velo-libs.md, sha256 ab4cc6a11a094fb5 -->

# Bibliotecas escritas em VelloScript

Além dos módulos padrão, a VelloScript vem com bibliotecas escritas na própria VelloScript. Elas ficam na pasta [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) do repositório, e você as carrega pelo nome, como um módulo padrão. Elas funcionam com `velo run`, em programas feitos com `velo build` e `velo build --exe`, e no playground.

| Biblioteca | O que faz | Baseada em |
|---|---|---|
| `velloscience` | funções especiais, álgebra linear, integração, equações diferenciais (RK45, BDF), ajuste de curvas, splines, FFT, distribuições, testes estatísticos | [SciPy](https://scipy.org) e [Cephes](https://www.netlib.org/cephes/) (Stephen L. Moshier) |
| `physics` | constantes (CODATA 2022), mecânica, órbitas, relatividade, mecânica quântica, mecânica estatística, eletromagnetismo, ondas, incerteza | `scipy.constants` |
| `chemistry` | os 118 elementos, fórmulas e massas molares, balanceamento de reações, termodinâmica, ácidos e bases, cinética, enzimas | [chempy](https://github.com/bjodah/chempy) |
| `biology` | sequências e código genético, temperatura de fusão, análise de proteínas, alinhamento, filogenética, genética de populações, expressão diferencial, redes | [Biopython](https://biopython.org) |
| `medicine` | análise de sobrevivência (Kaplan-Meier, Cox), dose-resposta, farmacocinética, epidemiologia, testes diagnósticos, planejamento de estudos, meta-análise, epidemias | [lifelines](https://lifelines.readthedocs.io) |
| `tightbinding` | o método tight binding para materiais: bandas, óptica, transporte, forças, fônons, dopagem, nanotubos, 23 conjuntos de parâmetros publicados | |
| `velloquantum` | circuitos quânticos, simulação do vetor de estado, Grover, QFT, teletransporte | [Qiskit](https://github.com/Qiskit/qiskit), da IBM e da comunidade Qiskit |
| `vellogame` | jogos 2D: superfícies, desenho, sprites, colisões, teclado e mouse, laço do jogo | [pygame](https://www.pygame.org), de Pete Shinners e da comunidade pygame |
| `vellomobile` | [aplicativos para Android e iPhone](mobile.html): `velo mobile` e os plugins | [Capacitor](https://github.com/ionic-team/capacitor), da equipe do Ionic (Drifty Co.) |
| `learn` | árvores, florestas, exemplos mais parecidos, gradient boosting, regressão logística e linear, grupos, relatórios | |
| `neural` | redes neurais pequenas para imagens, sons e números | |
| `vision` | movimento, cores, gestos e desenhos | |
| `vellocv` | [visão computacional](vision.html) com os nomes do OpenCV: filtros, contornos, perspectiva, QR codes, desenho | nomes e resultados do [OpenCV](https://opencv.org) |
| `ocr` | [texto em imagens](vision.html): digitalizações, capturas de tela e fotos | |
| `hearing` | notas, palmas, palavras e barulhos que você ensina | |
| `language` | sentimentos, idioma, robô de conversa, resumos, respostas a partir dos seus documentos (en, pt, es) | |
| `agents` | personagens que aprendem jogando: recompensas, evolução, pensar à frente | |
| `validate` | e-mail, URL, CPF, CNPJ (também o novo com letras, a partir de julho de 2026), CEP, telefones, esquemas | |
| `fraction` | frações exatas | |
| `complex` | números complexos | |
| `cache` | caches LRU e com prazo, `memoize` | |
| `markdown` | Markdown para HTML, sumário, texto simples | |
| `cli` | argumentos da linha de comando e `--help` | |
| `trie` | árvore de prefixos, autocompletar, busca aproximada | |
| `vellocss` | [VelloCSS](css.html): uma folha de estilos moderna, temas a partir de uma cor, classes utilitárias | |
| `latex` | [LaTeX](latex.html): fórmulas, química, unidades e documentos, como MathML e HTML | |
| `pdf` | [PDF](pdf.html): abrir, mostrar, editar, preencher e criar arquivos | |
| `png` | abrir, desenhar e gravar imagens PNG | |
| `jpeg` | abrir e gravar imagens JPEG | ITU-T T.81 |
| `charts` | gráficos de barras, linhas, área, pontos, histograma e pizza em SVG, no claro e no escuro | |
| `frame` | tabelas de dados: CSV, filtros, grupos, junções, tabelas dinâmicas, estatísticas | |
| `symbolic` | álgebra exata: simplificar, derivadas, integrais, equações, LaTeX | |
| `solver` | programação linear, números inteiros, designações, mochila, rotas, quebra-cabeças com regras | |
| `robotics` | PID, odometria, sensores de linha, filtro de Kalman, caminhos A*, pure pursuit, braços | |
| `search` | um buscador para os seus textos, com acentos e erros de digitação | BM25 |
| `qrcode` | QR codes de todos os tamanhos, Wi-Fi, contatos e Pix | ISO/IEC 18004, [Nayuki](https://www.nayuki.io/page/qr-code-generator-library) |
| `zip` | criar e abrir `.zip` e `.gz` | RFC 1951, RFC 1952 |
| `template` | páginas e e-mails a partir de um modelo com `{{ name }}` e `{% for %}` | |
| `router` | endereços de um servidor ou página: `/users/:id` | |
| `i18n` | textos, plurais, números e datas em muitos idiomas | |
| `machine` | máquinas de estados | |
| `cron` | horários que se repetem: `30 7 * * mon-fri` | |
| `diff` | mudanças entre textos, e patches | |
| `semver` | números e faixas de versão | [semver.org](https://semver.org) |

Todas as funções dessas bibliotecas, com o que cada uma faz: [Referência das bibliotecas da VelloScript](libs-reference.html). A `tightbinding` tem páginas próprias na pasta dela.

As quatro bibliotecas que seguem outro projeto usavam o nome dele antes da 1.7.0: `scipy`, `qiskit`, `pygame` e `capacitor`. Agora elas são `velloscience`, `velloquantum`, `vellogame` e `vellomobile`. Os nomes antigos continuam funcionando.

## Novas na 1.9: dados, álgebra, robôs e páginas

Tabelas e gráficos. Os gráficos são imagens que funcionam em uma página, em um arquivo ou em um e-mail:

```velo
use frame
use charts

let f = frame.parse_csv("""
city,month,sales
Teresina,Jan,10
Parnaíba,Jan,5
Teresina,Feb,12.5
""".strip())
let by_city = f.group("city").summary({total: ["sales", "sum"]})
print(by_city)
print(charts.bar(by_city["city"], by_city["total"], {title: "Sales"}))
```

Álgebra com respostas exatas, e o melhor plano com limites:

```velo
use symbolic
use solver

print(symbolic.diff("x^3 * sin(2x)"))
print(symbolic.integrate("x * e^x"))
print(symbolic.solve("x^2 = 2"))

# 40 motors and 60 hours: how many robots of each kind?
print(solver.maximize({sumo: 50, rescue: 80}, [
  [{sumo: 2, rescue: 2}, "<=", 40],
  [{sumo: 2, rescue: 4}, "<=", 60]
], true))
```

O controle de um seguidor de linha, e um caminho em volta de paredes:

```velo
use robotics

let pid = robotics.PID(0.8, 0.0, 0.1, -1, 1)
let line = robotics.line_position([0, 0.1, 0.9, 0.4, 0])
print(pid.update(0, line, 0.01))
print(robotics.find_path([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [0, 0], [0, 2]))
```

Um site pequeno. O modelo deixa seguro o que um visitante escreve:

```velo
use http
use router
use template

let app = router.router()
let page = template.compile(r"<h1>Hello, {{ name }}!</h1>")
app.get("/", req => "<a href='/hello/Ana'>Say hello</a>")
app.get("/hello/:name", (req, p) => page.render({name: p.name}))
http.serve(8080, req => app.handle(req))
```

## Ciência: `velloscience`, `physics`, `chemistry`, `biology`, `medicine`

Estas cinco são ferramentas de pesquisa: as contas de um estudo de verdade, transcritas de bibliotecas em que os cientistas já confiam e conferidas com elas em cerca de 700 comparações. Elas descrevem dados; não diagnosticam ninguém e não decidem tratamento. [libs/science/README.md](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/science) cita cada fonte, artigo e licença, e `libs/science/tools/` tem os programas que geram de novo os valores de referência.

```velo
use medicine as med
use biology as bio

let km = med.kaplan_meier([5.0, 6.0, 6.0, 2.5, 4.0], [true, false, true, true, true])
print("median survival: {km.median()}")

let doses = [1.0, 3.0, 10.0, 30.0, 100.0, 300.0, 1000.0]
let viability = doses.map(d => 5.0 + 95.0 / (1.0 + d / 50.0))
print("IC50 = {med.dose_response(doses, viability).ic50} nM")
print(bio.melting_temp("GTAAAACGACGGCCAGT"))
```

Uma função enviada ao [`parallel`](parallel.html) pode usar essas bibliotecas, então uma varredura de parâmetros roda em todos os núcleos do computador, e em todos os computadores de um cluster.

`velloquantum`, `vellogame` e `vellomobile` seguem o desenho e a API dos projetos da última coluna, e dão crédito aos autores nas pastas delas. São implementações novas em VelloScript, e não são feitas nem aprovadas por esses autores.

## Materiais: `tightbinding`

Os elétrons de cristais, folhas, fitas, nanotubos, toros e moléculas, com os parâmetros de artigos publicados. A mesma biblioteca é o motor do [VelloTB](https://github.com/iagolirapasssos/vello-tb), uma IDE de pesquisa que roda no navegador.

```velo
use tightbinding as tb

# um nanotubo semicondutor e um metálico
for m in [0, 8] {
  let r = await tb.study({
    model: "graphene-pz",
    structure: {build: {kind: "nanotube", n: 8, m: m, cells: 1}},
    study: {optics: false, transport: false, energy: false}
  }, tb.local_pool())
  print("(8, {m}): {r.gap.value.toFixed(2)} eV")
}
```

Tudo o que ela cobre, os arquivos e os testes: [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

## IA sem internet: `learn`, `neural`, `vision`, `hearing`, `language`, `agents`

Estas seis rodam no computador, no celular ou no navegador, e nunca enviam nada. A [`ocr`](vision.html), que lê texto em imagens, está na mesma pasta. Elas completam o módulo padrão [`ai`](ai.html).

```velo
use learn
use language
use agents

let model = learn.forest().fit([[1, 1], [1, 2], [8, 8], [9, 8]], ["low", "low", "high", "high"])
print(model.predict([8, 9]))

let bot = language.chat().learn("what is your name", "I am Bit.")
print(bot.answer("whats ur name?").text)

print(agents.tic_tac_toe(["X", "X", "", "O", "O", "", "", "", ""], "X"))
```

Todas as funções, exemplos, testes e créditos: [libs/offline-ai](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/offline-ai).

## Circuitos quânticos: `velloquantum`

```velo
use velloquantum

let qc = velloquantum.bell_state("phi+")
qc.measure_all()
print(qc.draw())
print(velloquantum.simulator().run(qc, 1024, 42).get_counts())

let grover = velloquantum.grover_search("101")
print(velloquantum.simulator().run(grover, 1000, 1).get_counts())
```

## Jogos: `vellogame`

Um programa que chama `vellogame.run_loop` abre uma janela com `velo run`, e desenha no playground. `await vellogame.run_loop(step)` espera até `step` devolver `false`. O jogo completo é [examples/22_vellogame.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/22_vellogame.velo). Veja também [Jogos para computador e celular](games.html).

```velo
use vellogame

let a = vellogame.Rect(0, 0, 50, 50)
let b = vellogame.Rect(40, 40, 50, 50)
print(a.colliderect(b), a.clip(b))
let v = vellogame.Vector2(3.0, 4.0)
print(v.length())
```

## Aplicativos de celular: `vellomobile`

```velo
use vellomobile

let plugins = vellomobile.register_default_plugins()
plugins["Preferences"].set("theme", "dark")
print(plugins["Preferences"].get("theme"))
print(vellomobile.get_platform())
```

A linha de comando `cap` cria os arquivos dos projetos Android e iOS:

```
velo run libs/vellomobile/cap.velo init "My App" com.example.myapp dist
velo run libs/vellomobile/cap.velo add android
velo run libs/vellomobile/cap.velo sync
```

## Bibliotecas juntas

[examples/23_libraries_together.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/23_libraries_together.velo) usa `velloquantum` para números aleatórios quânticos, o módulo padrão `stats` para conferi-los, `fraction` para uma proporção exata e `markdown` para o relatório:

```velo
use velloquantum
use fraction
use stats

let qc = velloquantum.circuit(3)
for q in 0..3 { qc.h(q) }
qc.measure_all()
let counts = velloquantum.simulator().run(qc, 800, 7).get_counts()
var numbers = []
for bits, n in counts {
  for i in 0..n { numbers.append(int("0b" + bits)) }
}
print("mean", stats.mean(numbers), "share of 7:", fraction.create(len([x for x in numbers if x == 7]), len(numbers)))
```

## Em páginas web

Com o [velo.js](web.html), as bibliotecas são lidas de `velo-libs.json`, que precisa ficar ao lado de `velo.js` (o exemplo web para baixar tem os dois). Uma página que não usa nenhuma biblioteca nunca carrega esse arquivo.

## Escrever a sua

Uma biblioteca é um arquivo `.velo` com funções, classes e valores `pub`; qualquer programa a carrega com `use "./my_lib"` (veja [Módulos](modules.html)). Para colocar uma na própria VelloScript, ponha o arquivo em `libs/`, acrescente o nome em `VELO_LIBS`, em `src/compiler/names.js`, e um arquivo `*_test.velo` ao lado: `npm test` o executa.
