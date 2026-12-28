<!-- translated from docs/memory.md, sha256 d947bfb1582d52d1 -->

# Memoria

Esta página explica dónde guarda sus valores un programa VelloScript, cómo se libera la memoria por ti, y cómo controlarla tú cuando un programa lo necesita.

## La respuesta corta

VelloScript libera la memoria automáticamente. Creas valores, los usas, y cuando nada en el programa puede alcanzar ya un valor, su memoria se devuelve. Nunca escribes `free` ni `delete`, y los errores que vienen con ellos (liberar dos veces, usar memoria ya liberada, olvidar liberar) no pueden ocurrir en código VelloScript.

Cuando necesitas más control, el módulo `mem` te deja ver cuánta memoria está en uso, liberarla en el momento, reutilizar objetos y guardar números en bloques compactos. Para un control manual completo, escribe esa parte en C++.

## Cómo funciona

### Dónde están los valores

| Tipo de valor | Dónde está |
|---|---|
| Números, `true`/`false`, `nil` | dentro de la propia variable: copiar la variable copia el valor |
| Texto | en memoria que cuida el motor; un texto nunca cambia, así que las copias pueden compartirlo |
| Listas, mapas, conjuntos, objetos de tus clases, funciones | en un área común llamada heap; la variable guarda una referencia a ellos |

Una referencia es como una dirección. Dos variables pueden apuntar a la misma lista:

```velo
let a = [1, 2, 3]
let b = a          # b apunta a la misma lista, no se copia nada
b.append(4)
print(a)           # [1, 2, 3, 4]
let c = a.copy()   # una copia de verdad, con su propia memoria
```

### Recolección de basura

VelloScript compila a JavaScript, así que la memoria la cuida el motor de JavaScript que ejecuta el programa: V8 en Node.js y Chrome, JavaScriptCore en el ejecutable de VelloScript (Bun) y en Safari. Los dos usan un recolector de basura:

1. De vez en cuando, el recolector parte de los valores que el programa alcanza directamente: las variables globales, las variables de las funciones en ejecución y los valores a los que apuntan.
2. Sigue cada referencia y marca lo que encuentra.
3. Todo lo que no quedó marcado ya no se puede usar, así que su memoria se libera.

La mayoría de los valores vive muy poco tiempo. El recolector mira los valores nuevos a menudo y con poco costo, y los viejos rara vez. Por eso, crear muchos valores pequeños y temporales suele ser rápido.

Un valor sigue vivo mientras algo lo alcanza. Una lista que se refiere a sí misma, o dos objetos que se refieren uno al otro, también se liberan cuando nada de afuera los alcanza.

### Qué mantiene viva la memoria por error

El recolector solo libera lo que no se puede alcanzar. La memoria crece cuando un programa guarda referencias que ya no necesita:

| Causa | Solución |
|---|---|
| Una lista o un mapa global que solo crece (una caché, un registro) | quita los elementos viejos, o limita el tamaño |
| Un evento o temporizador que nunca se detiene | detenlo cuando acabe su trabajo |
| Una función (closure) que retiene un valor grande que ya no usa | da `nil` a esa variable |
| Una caché con objetos como claves | usa `mem.weak_map()` (más abajo) |

## Controlar la memoria tú

### Ver cuánta está en uso

```velo
use mem
let m = mem.usage()
print("heap: {m.heap_used:.1f} MB of {m.heap_total:.1f} MB")
print("whole program: {m.rss:.1f} MB")
```

| Campo | Significado |
|---|---|
| `heap_used` | megabytes de valores en uso |
| `heap_total` | megabytes que el motor reservó para valores |
| `rss` | megabytes que ocupa el programa entero en la computadora |
| `external` | megabytes fuera del heap (archivos leídos en memoria, bloques de números) |

`mem.used()` devuelve solo `heap_used`. Los campos que no se pueden medir donde se ejecuta el programa son `nil` (en el navegador, `rss` y `external` siempre son `nil`). Los números cambian entre Node.js y el ejecutable de VelloScript, porque cada motor cuenta a su manera.

### Liberar memoria ahora

Suelta la última referencia con `nil` y pide al motor que recolecte:

```velo
use mem
var big = [i for i in 0..2000000]
print("before: {mem.used():.1f} MB")
big = nil              # ahora nada alcanza la lista
mem.collect()          # la libera ahora en lugar de más tarde
print("after: {mem.used():.1f} MB")
```

`mem.collect()` devuelve `true` cuando pudo ejecutar el recolector (en la terminal y en el ejecutable de VelloScript) y `false` donde no puede (en el navegador). El recolector funciona solo de todos modos. Llama a `collect` cuando quieras la memoria de vuelta en un momento conocido, por ejemplo entre dos pasos grandes de un trabajo con datos, o antes de medir.

### Reutilizar objetos con un pool

Los programas que crean y descartan miles de objetos por segundo, como juegos y simulaciones, pueden guardarlos y usarlos otra vez:

```velo
use mem

let bullets = mem.pool(fn() => {x: 0.0, y: 0.0, alive: false}, fn(b) { b.alive = false })

let b = bullets.take()   # una bala vieja si hay una libre, si no una nueva
b.x = 10.0
b.alive = true
bullets.give(b)          # vuelve al pool: se ejecuta la función de limpieza
print(bullets.made, bullets.free)   # 1 1
```

| Miembro del pool | Uso |
|---|---|
| `take()` | toma un objeto |
| `give(x)` | lo devuelve; la función de limpieza, si la hay, lo limpia |
| `made` | cuántos objetos creó el pool |
| `free` | cuántos esperan para usarse otra vez |
| `clear()` | olvida los objetos libres, para que el recolector pueda llevárselos |

### Bloques compactos de números

Una lista de VelloScript puede guardar cualquier valor, así que cada elemento ocupa espacio extra. Para muchos números, usa un bloque de tamaño fijo. Sus elementos están uno al lado del otro en la memoria, como un arreglo en C:

```velo
use mem
let samples = mem.floats(1000000)   # 1 millón de números decimales: 8 MB
let counts = mem.ints(256)          # números enteros (32 bits)
let image = mem.bytes(640 * 480 * 4)  # bytes de 0 a 255
samples[0] = 3.5
counts[7] += 1
print(len(samples), samples[0], counts[7])
```

| Bloque | Cada elemento | Valores |
|---|---|---|
| `mem.floats(n)` | 8 bytes | cualquier número |
| `mem.ints(n)` | 4 bytes | números enteros de -2.147.483.648 a 2.147.483.647 |
| `mem.bytes(n)` | 1 byte | números enteros de 0 a 255 |

Un bloque tiene un tamaño fijo: no puede crecer. Los dos argumentos son números: `mem.floats(n, fill)` llena todos los elementos con `fill`.

### Referencias que no mantienen vivos los objetos

Una referencia normal mantiene un objeto en la memoria. Una referencia débil no:

```velo
use mem
class Picture { name: str = "" }

let pic = Picture("sunset")
let ref = mem.weak(pic)
print(ref.alive())       # true mientras otra cosa alcance pic
print(ref.get().name)    # el objeto, o nil cuando ya se liberó
```

`mem.weak_map()` crea un mapa cuyas claves son objetos sujetos de forma débil: cuando un objeto usado como clave se libera en otro lugar, su entrada también desaparece. Es la herramienta correcta para una caché de datos extra sobre objetos:

```velo
use mem
let thumbnails = mem.weak_map()
class Photo { file: str = "" }
let p = Photo("a.jpg")
thumbnails.set(p, "small-a.jpg")
print(thumbnails.get(p))
```

`mem.on_free(obj, f, info)` llama a `f(info)` un tiempo después de que se libera `obj`. Úsalo solo para limpiezas que pueden esperar, como una línea de registro: el motor decide cuándo, y puede no llamarla antes de que termine el programa.

### Medir el tamaño de un valor

`mem.size_of(value)` devuelve cuántos bytes ocupa un valor cuando se escribe como JSON. Es una guía aproximada para comparar datos, no el tamaño exacto en la memoria.

### Memoria totalmente manual con C++

Cuando una parte del programa debe decidir exactamente cuándo se toma y se devuelve la memoria, escríbela en C++ con `extern cpp`. Allí tú reservas y liberas:

```velo
let n = 1000000
let total = extern cpp(n) {
  double* data = new double[n];          // toma la memoria
  for (long long i = 0; i < n; i++) data[i] = i * 0.5;
  double s = 0;
  for (long long i = 0; i < n; i++) s += data[i];
  delete[] data;                          // la devuelve
  cout << s;
}
print(total)
```

La parte en C++ se ejecuta como un programa propio, así que su memoria está separada de la de VelloScript y se devuelve toda cuando termina. En C++ puedes cometer todos los errores de los que te protege VelloScript. Prefiere `std::vector` y `std::unique_ptr`, que liberan la memoria por ti. Mira [Usar bibliotecas de otros lenguajes](libraries.html#c).

## Consejos

- No te preocupes por la memoria hasta que un programa lo necesite. Mide primero con `mem.usage()`.
- Muchos datos: léelos y trátalos por partes, en lugar de cargar todo de una vez.
- Programas que se ejecutan mucho tiempo (servidores, bots): revisa que las listas y los mapas usados como caché dejen de crecer.
- Muchos números: usa `mem.floats` o `mem.ints`.
- Juegos: usa `mem.pool` para objetos que se crean en cada cuadro.
