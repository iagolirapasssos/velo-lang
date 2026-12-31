# PDF: open, show, edit and make

`use pdf` works with PDF files in the terminal, in web pages and in [apps](mobile.html), without internet and without any other program.

## Read a file

```velo
use pdf

let doc = pdf.load("report.pdf")
print(len(doc.pages), doc.info().title)
print(doc.pages[0].text())
print(doc.find("robot"))
```

- `text()` gives the words, `find()` says where they are, `images()` gives the pictures, and `svg()` gives the page as a drawing.
- In a page or in an app, use `pdf.open(bytes)`. A file with a password takes it as the second value: `pdf.open(bytes, "secret")`.
- Broken files are repaired when possible.

## A reader in your page

```html
<div id="reader" style="height: 80vh"></div>
```

```velo
use pdf

let bytes = await (await fetch("report.pdf")).bytes()
pdf.show("#reader", bytes, {edit: true, name: "report.pdf"})
```

The person can enlarge, search, select words, follow links and fill in forms. With `edit: true` they can also write, draw and mark, and save the new file.

| Option | What it does |
|---|---|
| `edit` | shows the tools to write, draw, mark and undo |
| `on_save` | a function that gets the bytes, in place of the download |
| `on_change` | a function called after each change |
| `toolbar`, `search`, `forms` | `false` hides that part |
| `password`, `name`, `lang` | the password of the file, the name of the download, the language of the buttons |

`show` gives back the reader, with `go(page)`, `set_zoom(2)`, `search("words")`, `use_tool("pen")`, `undo()` and `save()`.

## Write on the pages

```velo
use pdf

let doc = pdf.load("report.pdf")
let page = doc.pages[0]
page.write("Approved", 72, 72, {size: 24, bold: true, color: "#0a7d33", angle: -8})
page.highlight(page.find("total"))
page.rect(60, 300, 200, 80, {stroke: "red", width: 2, radius: 8})
page.link(72, 72, 120, 24, "https://example.com")
page.note(500, 40, "Check this number")
doc.write("approved.pdf")
```

Places are in points, from the top left corner: 72 points make an inch. `pdf.cm(2)` and `pdf.mm(20)` convert. A text with `width` breaks into lines by itself.

## Join, separate and turn

```velo
use pdf

let all = pdf.merge([pdf.load("cover.pdf"), pdf.load("report.pdf")])
all.move_page(0, 1)
all.pages[0].rotate(90)
all.write("complete.pdf")
all.extract([0, 1]).write("first-two.pdf")
```

## Forms

```velo
use pdf

let doc = pdf.load("form.pdf")
for f in doc.fields() { print(f.name, f.type, f.value) }
doc.fill({name: "Ana", accept: true})
doc.flatten()
doc.write("filled.pdf")
```

`flatten` turns the answers into a part of the page, so that nobody changes them by mistake.

## A document from the start

```velo
use pdf

let doc = pdf.create({size: "A4"})
doc.set_info({title: "Robots of 2027"})
doc.flow({margin: 60})
  .heading("Robots of 2027")
  .text("Each team built a robot that follows a line.")
  .list(["Carcará", "Asa Branca"])
  .table([["Team", "Points"], ["Carcará", 95], ["Asa Branca", 88]], {align: ["left", "right"]})
  .page_numbers()
doc.write("robots.pdf")
```

`flow` goes to a new page when one is full, and repeats the head of a table that goes on.

## Letters of any language

The usual fonts have the letters of English, Portuguese, Spanish and other languages of western Europe. For the rest, give a font. Only the letters in use go into the file:

```velo
use pdf
use fs

let doc = pdf.create()
let font = doc.font(fs.read_bytes("NotoSans-Regular.ttf"))
doc.add_page().write("Привет, Γειά σου", 72, 72, {font: font, size: 20})
doc.write("hello.pdf")
```

## Limits

- Pictures in JPEG 2000 appear only in Safari, and pictures in JBIG2 do not appear. `page.problems()` says when that happens.
- A rectangle over a text only covers it: the words are still in the file. Do not use it to hide secrets.
- It changes what is on the page by adding to it. It does not rewrite a paragraph that is already there.
- It does not make digital signatures and does not put passwords in new files.
