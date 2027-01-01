# Computer vision and OCR

VelloScript sees pictures without installing anything: `vellocv` has the functions of OpenCV that people use most, with the same names, and `ocr` reads printed text. They are written in VelloScript, so they run in the terminal, in pages, in the phone and in executables, and the pictures never leave the device.

## `vellocv`: the names of OpenCV

Who knows `cv2` in Python already knows `vellocv`. The colors are in the order blue, green, red, the constants have the same names, and the results were compared with the ones of OpenCV 5.0 in almost 300 cases. The [differences that are known](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/vellocv) are small.

```velo
use vellocv as cv

let img = cv.full([300, 400, 3], [255, 255, 255])
cv.circle(img, [200, 150], 80, [0, 0, 255], 4, cv.LINE_AA)
cv.putText(img, "Olá!", [160, 165], cv.FONT_HERSHEY_SIMPLEX, 1.2, [60, 60, 60], 2, cv.LINE_AA)
let gray = cv.cvtColor(img, cv.COLOR_BGR2GRAY)
let edges = cv.Canny(cv.GaussianBlur(gray, [5, 5], 0), 50, 150)
print(cv.countNonZero(edges))
```

| What is different | In Python | In VelloScript |
|---|---|---|
| A size or a point | `(5, 5)` | `[5, 5]` |
| A dot | `img[y, x]` | `img.at(y, x)` and `img.set(y, x, [b, g, r])` |
| A part | `img[10:50, 20:80]` | `img.roi(20, 10, 60, 40)` |
| The size | `img.shape` | `img.rows`, `img.cols`, `img.channels` |
| The smaller or the bigger | `cv2.min`, `cv2.max` | `cv.min_`, `cv.max_` |
| Accents in `putText` | become `??` | work |

There are more than 130 functions: colors, sizes and perspective, filters, borders, contours, shapes, lines and circles, corners, homography, optical flow, what moves in front of a camera, drawing, PNG and JPEG files. All of them are in the [reference](libs-reference.html#vellocv).

It is not a copy of everything that OpenCV has: there is no video file, no camera (in a page, use the one of the browser), no `dnn` and no calibration. OpenCV belongs to its authors, and this library is not part of that project.

## A complete program

The program draws its own picture, so it runs as it is. With a photo, only the first lines change.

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

## `ocr`: text in pictures

Reads scans, screenshots and photos, in Portuguese, English, Spanish and languages with the same letters. It finds the lines and the columns, turns a page that is inclined or upside down, and accepts light letters over dark.

```velo
use ocr

let page = ocr.read("receipt.jpg", {photo: true})
print(page.text)
for line in page.lines { print(line.sure, line.box, line.text) }
```

In a page, the picture comes from a canvas:

```velo
use ocr

let canvas = document.querySelector("canvas")
let picture = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height)
print(ocr.read(picture).text)
```

`sure` goes from 0 to 1. `box` is `[x, y, width, height]`, and `words` has the same for each word. `{photo: true}` looks for the sheet of paper and straightens it before reading.

The network was trained from nothing for VelloScript, with pictures of text made by a computer. It does not read handwriting, and letters with less than about 8 dots of height are read with mistakes. Check what it reads before using it in something important.

## How good is it?

Wrong letters in 60 new pages, in 12 families of letters that the network had never seen. Tesseract 5, the best known free OCR, read the same pages (tesseract.js, "best" data of Portuguese and English). The pages were made by a computer: with yours, the numbers will be different. Text in the wrong order also counts as wrong: in receipts, Tesseract read the letters well but gave all the names first and then the prices, and two inclined pages it did not read.

| Page | `ocr` | Tesseract |
|---|---|---|
| clean page | 0.94% | 0.96% |
| two columns | 0.60% | 1.37% |
| receipt (name and price) | 1.18% | 43.39% |
| turned up to 12 degrees | 0.50% | 20.87% |
| photo with perspective and shadow | 3.17% | 12.34% |
| light letters over dark | 0.63% | 1.06% |

A page takes about 1.6 seconds in `ocr`. Tesseract can do better with settings chosen for each kind of page; here the two used the automatic ones.

## QR codes in photos

`cv.QRCodeDetector().detectAndDecode(img)` gives the text, the corners and the squares. In 60 made photos, with turns, perspective, shadow and noise, it read 56 and the one of OpenCV 5.0 read 39. The detector of `vellocv` takes about 70 ms in a photo of 900 x 700, and the one of OpenCV, 34 ms.

## Is it faster than OpenCV?

No. OpenCV is C++ that uses many numbers in one instruction and many cores, and was improved for more than 20 years. `vellocv` runs compiled to WebAssembly, with one core. These are the times in milliseconds for the same picture (1280 x 960), in the same computer, with OpenCV in one core:

| Function | `vellocv` | OpenCV |
|---|---|---|
| `cvtColor` | 17 | 0.5 |
| `resize` | 46 | 0.4 |
| `GaussianBlur 5 x 5` | 33 | 0.8 |
| `medianBlur 5` | 136 | 1.6 |
| `Canny` | 54 | 2.5 |
| `adaptiveThreshold` | 29 | 1.2 |
| `dilate 5 x 5` | 49 | 0.2 |
| `findContours` | 25 | 0.3 |
| `warpPerspective` | 89 | 6.5 |
| `matchTemplate 48 x 32` | 668 | 14 |

For photos, for scans and for a small video it is enough. When each millisecond counts, call OpenCV itself from VelloScript: [Python and C++ in the same program](python-and-cpp.html) shows how.

## Smarter tables and documents

The other libraries of AI without internet also got better. `learn.boost` joins many small trees, each one fixing the mistakes of the others. In three known sets of data it gets the same share of right answers as scikit-learn:

| Data | `learn.boost` | scikit-learn (`HistGradientBoosting`) |
|---|---|---|
| breast cancer (569 rows) | 97.0% | 97.2% |
| wines (178 rows) | 98.3% | 95.5% |
| handwritten digits (1,797 rows) | 97.2% | 97.4% |

```velo
use learn

# size, rooms and age of a house -> price. One cell is missing, and that is not a problem
let rows = [[50, 2, 30], [80, 3, 10], [120, 4, nil], [65, 2, 5], [200, 5, 2], [45, 1, 40]]
let prices = [150, 310, 420, 240, 900, 110]
let model = learn.boost_numbers({least: 1}).fit(rows, prices)
print(round(model.predict([70, 2, 8])), model.matters())
```

`neural` now works with many examples at once: with the digits above, it trains about 6 times faster, and the layer `neural.norm()` took the right answers from 94% to 97%.

`language.notes` searches your documents and answers with a sentence copied from them. It does not write new sentences, so it does not invent; when nothing fits, the answer is empty.

```velo
use language

let notes = language.notes()
notes.add("Teresina", "Teresina é a capital do Piauí. A cidade foi fundada em 1852.")
notes.add("Bees", "Bees live in colonies. A bee has five eyes.")
print(notes.ask("quando Teresina foi fundada?").text)
print(notes.ask("how many eyes does a bee have?").text)
print(notes.ask("who won the world cup?").sure)
```
