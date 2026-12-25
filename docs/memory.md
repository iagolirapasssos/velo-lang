# Memory

This page explains where a VelloScript program keeps its values, how memory is freed for you, and how to control memory yourself when a program needs it.

## The short answer

VelloScript frees memory automatically. You create values, use them, and when nothing in the program can reach a value any more, its memory is given back. You never write `free` or `delete`, and the mistakes that come with them (freeing twice, using freed memory, forgetting to free) cannot happen in VelloScript code.

When you need more control, the `mem` module lets you see how much memory is in use, free it now, reuse objects and store numbers in compact blocks. For full manual control, write that part in C++.

## How it works

### Where values live

| Kind of value | Where it lives |
|---|---|
| Numbers, `true`/`false`, `nil` | inside the variable itself: copying them copies the value |
| Text | in memory managed by the engine; text never changes, so copies can share it |
| Lists, maps, sets, objects of your classes, functions | in a shared area called the heap; a variable holds a reference to them |

A reference is like an address. Two variables can point to the same list:

```velo
let a = [1, 2, 3]
let b = a          # b points to the same list, nothing is copied
b.append(4)
print(a)           # [1, 2, 3, 4]
let c = a.copy()   # a real copy, with its own memory
```

### Garbage collection

VelloScript compiles to JavaScript, so memory is managed by the JavaScript engine that runs the program: V8 in Node.js and Chrome, JavaScriptCore in the VelloScript executable (Bun) and Safari. Both use a garbage collector:

1. From time to time, the collector starts from the values the program can reach directly: global variables, the variables of functions that are running, and the values they point to.
2. It follows every reference and marks what it finds.
3. Everything that was not marked can no longer be used, so its memory is freed.

Most values live a very short time. The collector looks at new values often and cheaply, and at old ones rarely. This is why making many small temporary values is usually fast.

A value is kept alive as long as something reaches it. A list that refers to itself, or two objects that refer to each other, are still freed when nothing outside reaches them.

### What keeps memory alive by mistake

The collector frees only what cannot be reached. Memory grows when a program keeps references it no longer needs:

| Cause | Fix |
|---|---|
| A global list or map that only grows (a cache, a log) | remove old items, or limit the size |
| An event handler or timer that is never stopped | stop it when its work is done |
| A function (closure) that holds a big value it no longer uses | set that variable to `nil` |
| A cache keyed by objects | use `mem.weak_map()` (below) |

## Control memory yourself

### See how much is in use

```velo
use mem
let m = mem.usage()
print("heap: {m.heap_used:.1f} MB of {m.heap_total:.1f} MB")
print("whole program: {m.rss:.1f} MB")
```

| Field | Meaning |
|---|---|
| `heap_used` | megabytes of values in use |
| `heap_total` | megabytes the engine has reserved for values |
| `rss` | megabytes the whole program takes from the computer |
| `external` | megabytes outside the heap (files read into memory, number blocks) |

`mem.used()` returns `heap_used` alone. Fields that the place where the program runs cannot measure are `nil` (in the browser, `rss` and `external` are always `nil`). The numbers differ between Node.js and the VelloScript executable, because each engine counts in its own way.

### Free memory now

Drop the last reference with `nil`, then ask the engine to collect:

```velo
use mem
var big = [i for i in 0..2000000]
print("before: {mem.used():.1f} MB")
big = nil              # nothing reaches the list now
mem.collect()          # free it now instead of later
print("after: {mem.used():.1f} MB")
```

`mem.collect()` returns `true` when it could run the collector (in the terminal and in the VelloScript executable) and `false` where it cannot (in the browser). The collector runs by itself anyway; call `collect` when you want memory back at a known moment, for example between two large steps of a data job or before measuring.

### Reuse objects with a pool

Programs that make and drop thousands of objects every second, such as games and simulations, can keep them and use them again:

```velo
use mem

let bullets = mem.pool(fn() => {x: 0.0, y: 0.0, alive: false}, fn(b) { b.alive = false })

let b = bullets.take()   # an old bullet if one is free, otherwise a new one
b.x = 10.0
b.alive = true
bullets.give(b)          # back to the pool: the reset function runs
print(bullets.made, bullets.free)   # 1 1
```

| Pool member | Use |
|---|---|
| `take()` | get an object |
| `give(x)` | return it; the reset function, if given, clears it |
| `made` | how many objects the pool created |
| `free` | how many wait to be used again |
| `clear()` | forget the free objects so the collector can take them |

### Compact blocks of numbers

A VelloScript list can hold any value, so each item takes extra space. For large amounts of numbers, use a fixed-size block. Its items sit side by side in memory, like an array in C:

```velo
use mem
let samples = mem.floats(1000000)   # 1 million decimal numbers: 8 MB
let counts = mem.ints(256)          # whole numbers (32-bit)
let image = mem.bytes(640 * 480 * 4)  # bytes from 0 to 255
samples[0] = 3.5
counts[7] += 1
print(len(samples), samples[0], counts[7])
```

| Block | Each item | Values |
|---|---|---|
| `mem.floats(n)` | 8 bytes | any number |
| `mem.ints(n)` | 4 bytes | whole numbers from -2,147,483,648 to 2,147,483,647 |
| `mem.bytes(n)` | 1 byte | whole numbers from 0 to 255 |

A block has a fixed length: it cannot grow. Both arguments are numbers: `mem.floats(n, fill)` fills every item with `fill`.

### References that do not keep objects alive

A normal reference keeps an object in memory. A weak reference does not:

```velo
use mem
class Picture { name: str = "" }

let pic = Picture("sunset")
let ref = mem.weak(pic)
print(ref.alive())       # true while something else reaches pic
print(ref.get().name)    # the object, or nil once it was freed
```

`mem.weak_map()` makes a map whose keys are objects held weakly: when a key object is freed elsewhere, its entry goes away too. It is the right tool for a cache of extra data about objects:

```velo
use mem
let thumbnails = mem.weak_map()
class Photo { file: str = "" }
let p = Photo("a.jpg")
thumbnails.set(p, "small-a.jpg")
print(thumbnails.get(p))
```

`mem.on_free(obj, f, info)` calls `f(info)` some time after `obj` was freed. Use it only for clean-up that can wait, such as a log line: the engine decides when, and may not call it before the program ends.

### Measure the size of a value

`mem.size_of(value)` returns how many bytes a value takes when written as JSON. It is a rough guide for comparing data, not the exact size in memory.

### Full manual memory with C++

When a part of the program must decide exactly when memory is taken and given back, write it in C++ with `extern cpp`. There you allocate and free yourself:

```velo
let n = 1000000
let total = extern cpp(n) {
  double* data = new double[n];          // take memory
  for (long long i = 0; i < n; i++) data[i] = i * 0.5;
  double s = 0;
  for (long long i = 0; i < n; i++) s += data[i];
  delete[] data;                          // give it back
  cout << s;
}
print(total)
```

The C++ part runs as its own program, so its memory is separate from VelloScript's and is all given back when it ends. In C++ you can make every mistake that VelloScript protects you from; prefer `std::vector` and `std::unique_ptr`, which free memory for you. See [Using libraries from other languages](libraries.html#c).

## Tips

- Do not worry about memory until a program needs it. Measure first with `mem.usage()`.
- Big data: read and handle it in parts instead of loading everything at once.
- Long-running programs (servers, bots): check that lists and maps used as caches stop growing.
- Large amounts of numbers: use `mem.floats` or `mem.ints`.
- Games: use `mem.pool` for objects made every frame.
