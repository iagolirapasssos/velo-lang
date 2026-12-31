# Circular modules

Two files are in a circle when each one uses the other, directly or through more files. This page shows what happens then, how VelloScript finds the circle, and four ways to undo it.

## How a file is loaded

`use "./b" as b` at the top of a file means: load `b.velo`, run it to its last line, and only then go on. Each file runs **once**, however many files use it. The second `use` gets the same names again:

```velo
# settings.velo
print("settings loaded")
pub let NAME = "Shop"
```

```velo
# header.velo
use "./settings" as settings
pub fn header() = "== " + settings.NAME + " =="
```

```velo
# main.velo
use "./settings" as settings
use "./header" as h
print(h.header(), settings.NAME)
```

`settings loaded` shows one time. Two files that use the same third file are not a circle: every line points down, and there is always a file that can go first.

## What a circle is

```velo
# customer.velo
use "./order" as order
pub fn name_of(c) = c.name
pub fn total(c) = sum([order.price(o) for o in c.orders])
```

```velo
# order.velo
use "./customer" as customer
pub fn price(o) = o.price
pub fn label(o) = customer.name_of(o.customer) + ": " + str(o.price)
```

`customer.velo` waits for `order.velo` to finish, and `order.velo` waits for `customer.velo`. No file can go first. `velo run` and `velo build` stop before the program starts, and show the whole circle and the line that closes it:

```
error: Circular use: customer.velo -> order.velo -> customer.velo. Each file waits for the other one, so none of them can start. Put what they share in a third file, or load one of them inside a function with 'await use'
  --> order.velo:2:1
   1 | # order.velo
   2 | use "./customer" as customer
     | ^
   3 | pub fn price(o) = o.price
```

Up to version 1.10.0 there was no such message: the program ended without printing anything.

## How the compiler finds it

The files are the points of a graph, and each `use` is an arrow. The compiler walks the arrows depth first and gives each file one of three states: not seen, **open** (the walk is still inside it) or **done**. An arrow to a file that is done is fine. An arrow to a file that is still open closes a circle, and the files open since then are the circle.

The same technique in a few lines, for a graph of your own:

```velo
fn find_circle(uses) {
  let state = {}
  var path = []
  fn visit(file) {
    state[file] = "open"
    path.push(file)
    for other in uses[file] ?? [] {
      if state[other] == "open" { return path[path.indexOf(other):] + [other] }
      if state[other] == nil {
        let found = visit(other)
        if found != nil { return found }
      }
    }
    path.pop()
    state[file] = "done"
    return nil
  }
  for file in keys(uses) {
    if state[file] == nil {
      let found = visit(file)
      if found != nil { return found }
    }
  }
  return nil
}

print(find_circle({main: ["a", "b"], a: ["c"], b: ["c"], c: []}))   # nil
print(find_circle({main: ["a"], a: ["b"], b: ["c"], c: ["a"]}))     # ["a", "b", "c", "a"]
```

Each file and each arrow is visited once, so it stays fast in large programs.

## Four ways to undo a circle

### 1. Move what they share to a third file

The best choice most of the time. In the example, `order.velo` only wants the name of the customer, so that function gets a file that uses nobody:

```velo
# names.velo
pub fn name_of(c) = c.name
```

```velo
# order.velo
use "./names" { name_of }
pub fn price(o) = o.price
pub fn label(o) = name_of(o.customer) + ": " + str(o.price)
```

```velo
# customer.velo
use "./order" as order
pub fn total(c) = sum([order.price(o) for o in c.orders])
```

It is also the way for classes, enums and types that several files need: a file such as `types.velo`, with no `use` of the others.

### 2. Receive it as an argument

The lower file does not need to know who calls it. It receives the value, or a function:

```velo
# order.velo
pub fn price(o) = o.price
pub fn label(o, name_of) = name_of(o.customer) + ": " + str(o.price)
```

```velo
# customer.velo
use "./order" as order
pub fn name_of(c) = c.name
pub fn labels(c) = [order.label(o, name_of) for o in c.orders]
```

### 3. Load it only when it is needed

`await use` inside a function runs when the function is called. By then both files are ready, so there is no circle at the start:

```velo
# app.velo
pub fn title() = "Notes"
pub async fn edit(text) {
  let editor = await use "./editor"
  return editor.open(text)
}
```

```velo
# editor.velo
use "./app" as app
pub fn open(text) = app.title() + ": " + text
```

```velo
# main.velo
use "./app" as app
print(await app.edit("hello"))
```

Keep the `await use` inside the function. At the top of `app.velo` it would wait for `editor.velo` before `app.velo` ends, which is the same circle, and the compiler does not look for this one.

### 4. Join the two files

When two files cannot do anything without each other, they may be one file. Inside a file, functions can call each other in any order:

```velo
fn is_even(n) = n == 0 or is_odd(n - 1)
fn is_odd(n) = n != 0 and is_even(n - 1)
print(is_even(10))
```

## Which one to choose

| What happens | What to do |
|---|---|
| Both files need the same function, constant, class or type | a third file |
| The lower file needs one thing from who calls it | an argument |
| One file is large, or used only sometimes | `await use` inside a function |
| The files are always changed together | one file |

## How to keep circles away

- Think of your files in layers: the page or the commands on top, the rules of the program in the middle, small tools and types at the bottom. A file uses only the layers below.
- Do not use `main.velo` from another file. What others need goes to a file of its own.
- Be careful with a file that gathers all the others. The files that it gathers must use each other directly, not through it.

## In pages joined by Vite

[Vite](web.html) loads files as JavaScript modules do, and accepts a circle when the names are used only inside functions that run later. A value read while the files are still loading is not ready yet: it can be `nil` in the built page, or stop with `Cannot access ... before initialization`. Because such a project can work, `velo check` does not complain about circles; `velo run` and `velo build` do. The four ways above work in Vite too, and a program without circles works everywhere.
