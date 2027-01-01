<!-- translated from docs/vision.md, sha256 6fb5d9b9c3707f9a -->

# Visão computacional e OCR

A VelloScript enxerga imagens sem instalar nada: a `vellocv` tem as funções do OpenCV que as pessoas mais usam, com os mesmos nomes, e a `ocr` lê texto impresso. Elas são escritas em VelloScript, então rodam no terminal, em páginas, no celular e em executáveis, e as imagens nunca saem do aparelho.

## `vellocv`: os nomes do OpenCV

Quem conhece o `cv2` do Python já conhece a `vellocv`. As cores ficam na ordem azul, verde, vermelho, as constantes têm os mesmos nomes, e os resultados foram comparados com os do OpenCV 5.0 em quase 300 casos. As [diferenças conhecidas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/vellocv) são pequenas.

```velo
use vellocv as cv

let img = cv.full([300, 400, 3], [255, 255, 255])
cv.circle(img, [200, 150], 80, [0, 0, 255], 4, cv.LINE_AA)
cv.putText(img, "Olá!", [160, 165], cv.FONT_HERSHEY_SIMPLEX, 1.2, [60, 60, 60], 2, cv.LINE_AA)
let gray = cv.cvtColor(img, cv.COLOR_BGR2GRAY)
let edges = cv.Canny(cv.GaussianBlur(gray, [5, 5], 0), 50, 150)
print(cv.countNonZero(edges))
```

| O que muda | Em Python | Em VelloScript |
|---|---|---|
| Um tamanho ou um ponto | `(5, 5)` | `[5, 5]` |
| Um ponto da imagem | `img[y, x]` | `img.at(y, x)` e `img.set(y, x, [b, g, r])` |
| Uma parte | `img[10:50, 20:80]` | `img.roi(20, 10, 60, 40)` |
| O tamanho | `img.shape` | `img.rows`, `img.cols`, `img.channels` |
| O menor ou o maior | `cv2.min`, `cv2.max` | `cv.min_`, `cv.max_` |
| Acentos em `putText` | viram `??` | funcionam |

São mais de 130 funções: cores, tamanhos e perspectiva, filtros, bordas, contornos, formas, retas e círculos, cantos, homografia, fluxo óptico, o que se move na frente de uma câmera, desenho, arquivos PNG e JPEG. Todas estão na [referência](libs-reference.html#vellocv).

Ela não copia tudo o que o OpenCV tem: não há arquivo de vídeo, câmera (em uma página, use a do navegador), `dnn` nem calibração. O OpenCV pertence aos seus autores, e esta biblioteca não faz parte daquele projeto.

## Um programa completo

O programa desenha a própria imagem, então roda como está. Com uma foto, só mudam as primeiras linhas.

```velo
# Computer vision without installing anything: draws a picture, finds the shapes, reads the text and the QR code.
# The same program works with a photo: let scene = cv.imread("photo.jpg")
use vellocv as cv
use ocr
use qrcode

# A table with colored pieces, a label and a QR code, seen from the side
let table = cv.full([480, 640, 3], [235, 240, 240])
cv.circle(table, [110, 110], 55, [40, 40, 210], -1, cv.LINE_AA)
cv.rectangle(table, [210, 60], [330, 160], [190, 110, 30], -1)
cv.fillPoly(table, [[[460, 55], [530, 165], [390, 165]]], [60, 150, 40])
cv.putText(table, "Lote 2027-A: 37 peças", [40, 270], cv.FONT_HERSHEY_SIMPLEX, 1, [30, 30, 30], 2, cv.LINE_AA)
cv.putText(table, "Preço: R$ 1.250,90", [40, 320], cv.FONT_HERSHEY_SIMPLEX, 1, [30, 30, 30], 2, cv.LINE_AA)
for y, row in qrcode.create("https://iagolirapasssos.github.io/velo-lang/").rows {
  for x, dark in row { if dark == 1 { cv.rectangle(table, [470 + x * 5, 300 + y * 5, 5, 5], [20, 20, 20], -1) } }
}
let corners = [[0, 0], [639, 0], [639, 479], [0, 479]]
let seen = [[70, 50], [700, 90], [670, 560], [40, 520]]
let scene = cv.warpPerspective(table, cv.getPerspectiveTransform(corners, seen), [760, 620], cv.INTER_LINEAR, cv.BORDER_CONSTANT, [60, 70, 80])

# 1. The sheet, as if it was seen from above
let page = cv.straighten(scene)
print("the sheet has {page.cols} x {page.rows} dots")

# 2. The shapes: what has a strong color is not paper
let saturation = cv.split(cv.cvtColor(page, cv.COLOR_BGR2HSV))[1]
let mask = cv.threshold(saturation, 90, 255, cv.THRESH_BINARY)[1]
let [contours, tree] = cv.findContours(cv.morphologyEx(mask, cv.MORPH_OPEN, cv.getStructuringElement(cv.MORPH_ELLIPSE, 5)), cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
for c in contours.filter(c => cv.contourArea(c) > 500).sorted(key: c => cv.boundingRect(c)[0]) {
  let sides = len(cv.approxPolyDP(c, 0.03 * cv.arcLength(c, true), true))
  let name = match sides {
    3 => "triangle"
    4 => "rectangle"
    _ => "circle"
  }
  let [b, g, r] = cv.mean(page, cv.drawContours(cv.zeros([page.rows, page.cols]), [c], 0, 255, -1))
  print("{name}: {round(cv.contourArea(c))} dots, color rgb({round(r)}, {round(g)}, {round(b)})")
}

# 3. The text and the code
for l in ocr.read(page).lines { if l.sure > 0.85 and len(l.text) > 5 { print("text:", l.text) } }
print("code:", cv.QRCodeDetector().detectAndDecode(scene)[0])
```

## `ocr`: texto em imagens

Lê digitalizações, capturas de tela e fotos, em português, inglês, espanhol e idiomas com as mesmas letras. Acha as linhas e as colunas, gira uma página inclinada ou de cabeça para baixo, e aceita letras claras sobre fundo escuro.

```velo
use ocr

let page = ocr.read("receipt.jpg", {photo: true})
print(page.text)
for line in page.lines { print(line.sure, line.box, line.text) }
```

Em uma página, a imagem vem de um canvas:

```velo
use ocr

let canvas = document.querySelector("canvas")
let picture = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height)
print(ocr.read(picture).text)
```

`sure` vai de 0 a 1. `box` é `[x, y, largura, altura]`, e `words` tem o mesmo para cada palavra. `{photo: true}` procura a folha de papel e a endireita antes de ler.

A rede foi treinada do zero para a VelloScript, com imagens de texto feitas por computador. Ela não lê letra de mão, e letras com menos de uns 8 pontos de altura saem com erros. Confira o que ela lê antes de usar em algo importante.

## Quão boa ela é?

Letras erradas em 60 páginas novas, em 12 famílias de letras que a rede nunca tinha visto. O Tesseract 5, o OCR livre mais conhecido, leu as mesmas páginas (tesseract.js, dados "best" de português e inglês). As páginas foram feitas por computador: com as suas, os números serão diferentes. Texto fora de ordem também conta como erro: nos recibos, o Tesseract leu bem as letras, mas deu todos os nomes primeiro e depois os preços, e duas páginas inclinadas ele não leu.

| Página | `ocr` | Tesseract |
|---|---|---|
| página limpa | 0,94% | 0,96% |
| duas colunas | 0,60% | 1,37% |
| recibo (nome e preço) | 1,18% | 43,39% |
| girada em até 12 graus | 0,50% | 20,87% |
| foto com perspectiva e sombra | 3,17% | 12,34% |
| letras claras sobre escuro | 0,63% | 1,06% |

Uma página leva cerca de 1,6 segundos na `ocr`. O Tesseract pode ir melhor com ajustes escolhidos para cada tipo de página; aqui os dois usaram os automáticos.

## QR codes em fotos

`cv.QRCodeDetector().detectAndDecode(img)` dá o texto, os cantos e os quadrados. Em 60 fotos simuladas, com giro, perspectiva, sombra e ruído, ele leu 56 e o do OpenCV 5.0 leu 39. O detector da `vellocv` leva cerca de 70 ms em uma foto de 900 x 700, e o do OpenCV, 34 ms.

## É mais rápida que o OpenCV?

Não. O OpenCV é C++ que usa muitos números em uma instrução e muitos núcleos, e foi melhorado por mais de 20 anos. A `vellocv` roda compilada para WebAssembly, com um núcleo. Estes são os tempos em milissegundos para a mesma imagem (1280 x 960), no mesmo computador, com o OpenCV em um núcleo:

| Função | `vellocv` | OpenCV |
|---|---|---|
| `cvtColor` | 17 | 0,5 |
| `resize` | 46 | 0,4 |
| `GaussianBlur 5 x 5` | 33 | 0,8 |
| `medianBlur 5` | 136 | 1,6 |
| `Canny` | 54 | 2,5 |
| `adaptiveThreshold` | 29 | 1,2 |
| `dilate 5 x 5` | 49 | 0,2 |
| `findContours` | 25 | 0,3 |
| `warpPerspective` | 89 | 6,5 |
| `matchTemplate 48 x 32` | 668 | 14 |

Para fotos, digitalizações e um vídeo pequeno, é suficiente. Quando cada milissegundo conta, chame o próprio OpenCV a partir da VelloScript: [Python e C++ no mesmo programa](python-and-cpp.html) mostra como.

## Tabelas e documentos mais inteligentes

As outras bibliotecas de IA sem internet também melhoraram. `learn.boost` junta muitas árvores pequenas, cada uma corrigindo os erros das outras. Em três conjuntos de dados conhecidos, ela acerta tanto quanto o scikit-learn:

| Dados | `learn.boost` | scikit-learn (`HistGradientBoosting`) |
|---|---|---|
| câncer de mama (569 linhas) | 97,0% | 97,2% |
| vinhos (178 linhas) | 98,3% | 95,5% |
| dígitos escritos à mão (1.797 linhas) | 97,2% | 97,4% |

```velo
use learn

# size, rooms and age of a house -> price. One cell is missing, and that is not a problem
let rows = [[50, 2, 30], [80, 3, 10], [120, 4, nil], [65, 2, 5], [200, 5, 2], [45, 1, 40]]
let prices = [150, 310, 420, 240, 900, 110]
let model = learn.boost_numbers({least: 1}).fit(rows, prices)
print(round(model.predict([70, 2, 8])), model.matters())
```

A `neural` agora trabalha com muitos exemplos de uma vez: com os dígitos acima, treina cerca de 6 vezes mais depressa, e a camada `neural.norm()` levou os acertos de 94% a 97%.

`language.notes` procura nos seus documentos e responde com uma frase copiada deles. Ela não escreve frases novas, então não inventa; quando nada serve, a resposta vem vazia.

```velo
use language

let notes = language.notes()
notes.add("Teresina", "Teresina é a capital do Piauí. A cidade foi fundada em 1852.")
notes.add("Bees", "Bees live in colonies. A bee has five eyes.")
print(notes.ask("quando Teresina foi fundada?").text)
print(notes.ask("how many eyes does a bee have?").text)
print(notes.ask("who won the world cup?").sure)
```
