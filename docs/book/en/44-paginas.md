# Web pages

A page is made of three languages, each with its own role. **HTML** says what things *are*. **CSS** says how they *look*. And a programming language says what they *do*. That last one is usually JavaScript. Here, it is VelloScript.

## HTML: the structure

```html
<h1>Grandma's Recipes</h1>
<p>Three recipes <strong>tested</strong> by generations.</p>
<ul>
  <li><a href="cake.html">Cornmeal cake</a></li>
  <li><a href="bread.html">Cheese bread</a></li>
</ul>
<button id="surprise">Surprise me</button>
```

Each **element** starts with `<name>` and ends with `</name>`. Elements go inside elements: it is the tree from chapter 34. The **attributes**, such as `href` and `id`, go in the opening.

Choose the element by its **meaning**. A title is `h1`, not a paragraph with large letters. A button is `button`, not a drawing that can be clicked. Screen readers, search engines and keyboards depend on it.

## CSS: the appearance

```css
body { font-family: system-ui; max-width: 40rem; margin: auto; padding: 1rem; }
h1 { color: #7c5cff; }
.card { padding: 1rem; border-radius: 12px; box-shadow: 0 2px 12px #0002; }
button:hover { filter: brightness(1.1); }
```

A **selector** says who the rule applies to: `h1` to all the titles, `.card` to whatever has `class="card"`, `#surprise` to the element with that `id`.

For screens of every size, let the content settle itself:

```css
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
```

This line makes as many columns as fit: one on a phone, four on a large screen.

If you prefer not to start from zero, VelloScript's style sheet, [VelloCSS](../css.html), brings ready-made buttons, cards, forms and dark mode.

## VelloScript on the page

With `dom`, the program finds elements, changes them and reacts to them:

```velo app
use dom

dom.style("""
  body \{ font-family: system-ui; padding: 1.5rem }
  button \{ font: inherit; padding: .6rem 1rem; border: 0; border-radius: 10px; background: #7c5cff; color: white; cursor: pointer }
  #dish \{ font-size: 1.4rem; margin: 1rem 0 }
""")

let dishes = ["Cornmeal cake", "Cheese bread", "Lentil soup", "Fish stew", "Apple pie"]
let dish = dom.create("p", {id: "dish"}, "What shall we cook?")
let button = dom.create("button", {}, "Surprise me")
dom.mount(dom.create("h1", {}, "Grandma's Recipes"), dish, button)

dom.on(button, "click", fn(e) { dom.text(dish, pick(dishes)) })

fn pick(xs) = xs[floor(rand() * len(xs))]
```

The browser keeps the page as a tree of objects called the **DOM**. Changing the tree changes the screen.

### Events

Almost everything on a page is a reaction to something that happened:

```velo app
use dom

dom.style("body \{ font-family: system-ui; padding: 1.5rem } input \{ font: inherit; padding: .5rem; width: 100%; box-sizing: border-box } .over \{ color: crimson }")

let field = dom.create("input", {placeholder: "Write a message of up to 40 letters", "aria-label": "Message"})
let count = dom.create("p", {}, "0 of 40")
dom.mount(field, count)

dom.on(field, "input", fn(e) {
  let n = len(dom.value(field))
  dom.text(count, "{n} of 40")
  if n > 40 { dom.add_class(count, "over") } else { dom.remove_class(count, "over") }
})
dom.on(field, "keydown", fn(e) {
  if e.key == "Enter" { dom.text(count, "Sent: {dom.value(field)}"); dom.value(field, "") }
})
```

The most used ones: `click`, `input` (at each letter), `change` (when finished), `keydown`, `submit`, `pointerdown` and `pointermove`, which work for mouse and finger.

## The complete page

To publish, an HTML file loads `velo.js` and carries your program:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Grandma's Recipes</title>
  <script src="velo.js"></script>
</head>
<body>
  <h1>Grandma's Recipes</h1>
  <button id="surprise">Surprise me</button>
  <p id="dish"></p>
  <script type="text/velo">
    use dom
    let dishes = ["Cornmeal cake", "Lentil soup"]
    dom.on("#surprise", "click", fn(e) {
      dom.text("#dish", dishes[floor(rand() * len(dishes))])
    })
  </script>
</body>
</html>
```

Or let the compiler put everything together:

```sh
velo build recipes.velo --web -o site
```

The `site` folder can go to any hosting service, including the free ones.

## Fetching data and showing it

A page that searches on another server, with all the possible states: waiting, empty, error and ready.

```velo app
use dom
use http

dom.style("body \{ font-family: system-ui; padding: 1.5rem } li \{ margin: .4rem 0 } small \{ opacity: .7 }")
let status = dom.create("p", {}, "Searching...")
let list = dom.create("ul")
dom.mount(dom.create("h2", {}, "Programming projects with the most stars"), status, list)

try {
  let r = await http.get("https://api.github.com/search/repositories?q=topic:programming-language&sort=stars&per_page=5")
  if not r.ok { throw Error("the server answered {r.status}") }
  for p in r.json.items {
    dom.add(list, dom.create("li", {}, "{p.full_name} ", dom.create("small", {}, "{p.stargazers_count} stars")))
  }
  dom.text(status, len(r.json.items) == 0 ? "Nothing found." : "")
} catch e { dom.text(status, "I could not search: {e.message}") }
```

We use `dom.create` with text, and not `dom.html`. That way, if the name of a project has a `<script>` in it, it appears written instead of running.

## An ordinary page or `ui`?

- **`ui`** for apps: many states, many buttons, a ready-made look.
- **`dom` with HTML** for pages: texts, images, a look of your own, better for search engines.

The two live together: `ui.element` puts an ordinary element inside an app.

## Exercises

**1.** Make a button that switches between a light and a dark background.

<details><summary>See the answer</summary>

```velo app
use dom
dom.style("body \{ font-family: system-ui; padding: 2rem; transition: .3s; background: white; color: #222 } body.dark \{ background: #14141c; color: #eee }")
let b = dom.create("button", {}, "Change the theme")
dom.mount(dom.create("p", {}, "Read wherever it is most comfortable."), b)
dom.on(b, "click", fn(e) { dom.toggle_class(dom.body(), "dark") })
```

The program only switches a class. The appearance stays in the CSS, where it belongs.

</details>

**2.** Make a list that filters itself while you type.

<details><summary>See the answer</summary>

```velo app
use dom
use text
dom.style("body \{ font-family: system-ui; padding: 1.5rem }")
let fruits = ["Açaí", "Apple", "Apricot", "Banana", "Cherry", "Grape", "Mango", "Orange", "Pear"]
let field = dom.create("input", {placeholder: "Search", "aria-label": "Search"})
let list = dom.create("ul")
dom.mount(field, list)
fn plain(s) = text.remove_accents(s).lower()
fn show() {
  dom.html(list, "")
  for f in fruits { if plain(dom.value(field)) in plain(f) { dom.add(list, dom.create("li", {}, f)) } }
}
dom.on(field, "input", fn(e) { show() })
show()
```

</details>

**3.** Draw on paper the tree of elements of the first HTML example in this chapter.

## Summary

- HTML says what it is, CSS says how it looks, VelloScript says what it does.
- `dom` finds, creates and changes elements, and reacts to events.
- Handle the four states: waiting, empty, error and ready.
- Text from outside goes in as text, never as HTML.
