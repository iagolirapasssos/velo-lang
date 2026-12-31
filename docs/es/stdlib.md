# Referencia de la biblioteca estándar

VelloScript viene con 52 módulos estándar. Importa uno con `use name`. Las [bibliotecas escritas en VelloScript](velo-libs.html) tienen [su propia referencia](libs-reference.html).

| Módulo | Para qué sirve |
|---|---|
| [`math`](#math) | Números: raíces, potencias, trigonometría, primos, combinatoria. |
| [`text`](#text) | Herramientas de texto: mayúsculas y minúsculas, slugs, saltos de línea, distancia, y text.escape_html para textos que enviaron los visitantes. |
| [`string`](#string) | Lo mismo que text. |
| [`lists`](#lists) | Herramientas para listas. |
| [`maps`](#maps) | Herramientas para mapas. |
| [`sets`](#sets) | Operaciones con conjuntos. |
| [`json`](#json) | Leer y escribir JSON. |
| [`time`](#time) | Relojes, temporizadores y medición. |
| [`date`](#date) | Fechas: crear, dar formato, comparar. `date.parse("2026-03-05")` y `date.today()` usan el calendario de la computadora (su zona horaria): una fecha sin hora es ese día, estés donde estés. |
| [`random`](#random) | Números aleatorios, sorteos, mezclar, semillas. |
| [`regex`](#regex) | Expresiones regulares. |
| [`fs`](#fs) | Archivos y carpetas (terminal). |
| [`path`](#path) | Rutas de archivos. |
| [`os`](#os) | Información del sistema y ejecución de comandos. |
| [`env`](#env) | Variables de entorno. |
| [`process`](#process) | El proceso en ejecución. Tiene todo lo que hay en `os`, y además: |
| [`http`](#http) | Cliente HTTP y un pequeño servidor web: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"). Atiende solo a esta computadora, a menos que pases host: "0.0.0.0"; los cuerpos de más de 10 MB reciben 413, los errores en la función reciben 500, y las respuestas llevan cabeceras seguras (nosniff y las políticas de frame y de referrer). Una respuesta de texto se envía como HTML: pasa por text.escape_html los textos que enviaron los visitantes, o responde {body: ..., type: "text/plain"}. |
| [`url`](#url) | Leer y formar URLs. |
| [`crypto`](#crypto) | Hashes, tokens seguros, contraseñas protegidas (scrypt), criptografía poscuántica en crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) y cifrado AES-256-GCM (crypto.encrypt(text, password) dificulta adivinar con scrypt y una sal aleatoria). md5 y sha1 son antiguos: no sirven para contraseñas ni firmas. |
| [`base64`](#base64) | Codificación base64. |
| [`uuid`](#uuid) | Identificadores únicos. |
| [`csv`](#csv) | Leer y escribir CSV. |
| [`color`](#color) | Colores: hexadecimal, RGB, HSL, mezcla. |
| [`vector`](#vector) | Vectores matemáticos con los operadores + - *. |
| [`matrix`](#matrix) | Matrices: multiplicar, determinante, inversa, resolver sistemas. |
| [`stats`](#stats) | Estadística. |
| [`test`](#test) | Pruebas unitarias. Un programa con una prueba que falló termina con el código de salida 1, así que `velo test` y las herramientas de CI ven el fallo. |
| [`log`](#log) | Registro de mensajes por nivel. |
| [`term`](#term) | Colores, tablas y barras de progreso en la terminal. |
| [`ai`](#ai) | Inteligencia artificial: tensores, redes neuronales, aprendizaje automático, texto, modelos de lenguaje. |
| [`ml`](#ml) | Lo mismo que ai. |
| [`ui`](#ui) | Interfaces gráficas: ventanas, botones, campos, listas, tablas, gráficos, estado. |
| [`g3d`](#g3d) | Gráficos 3D escritos desde cero: escenas, mallas, luces, cámaras, animación. |
| [`dom`](#dom) | Páginas web: elementos, eventos y temporizadores, en lugar de JavaScript. |
| [`queue`](#queue) | Cola: el primero que entra es el primero que sale. |
| [`stack`](#stack) | Pila: el último que entra es el primero que sale. |
| [`heap`](#heap) | Cola de prioridad. |
| [`graph`](#graph) | Grafos: búsqueda en anchura, búsqueda en profundidad, camino más corto. |
| [`collections`](#collections) | Queue, Stack, Heap, Graph y Counter. |
| [`bits`](#bits) | Operaciones con bits. |
| [`iter`](#iter) | Secuencias bajo demanda, permutaciones, combinaciones. |
| [`async`](#async) | Ejecutar tareas al mismo tiempo, límites de tiempo, reintentos. |
| [`events`](#events) | Emisores de eventos. |
| [`format`](#format) | Dar formato a bytes, duraciones, ordinales, números romanos. |
| [`sort`](#sort) | Algoritmos y herramientas de ordenación. |
| [`geometry`](#geometry) | Áreas, volúmenes, distancias. |
| [`units`](#units) | Convertir unidades (longitud, masa, tiempo, temperatura, datos). |
| [`money`](#money) | Formatos de moneda y cuentas seguras con dinero. |
| [`storage`](#storage) | Guardar valores pequeños entre una ejecución y otra (localStorage en la web, ~/.velo en la terminal). |
| [`mem`](#mem) | Memoria: ver cuánta está en uso, liberarla ahora, objetos reutilizados, bloques de números, referencias débiles. |
| [`memory`](#memory) | Lo mismo que mem. |
| [`parallel`](#parallel) | Programas paralelos: todos los núcleos de la CPU (worker threads), memoria compartida y varias computadoras (velo worker). |

## Funciones listas

Funciones y valores que funcionan en cualquier lugar, sin `use`.

| Cómo se usa | Qué hace |
|---|---|
| `print(...values, sep: " ", end: "\n")` | muestra valores, con `sep` entre ellos y `end` después del último |
| `println(...values)` | lo mismo que `print` |
| `input(prompt)` | muestra la pregunta y lee una línea que la persona escribe, como texto |
| `len(x)` | cuántos elementos, letras o claves tiene un valor |
| `str(x)` | el valor como texto |
| `repr(x)` | el valor tal como lo escribirías en el código: los textos llevan comillas, y los números todos sus dígitos (`print` muestra 15) |
| `int(x, base = 10)` | un número entero a partir de un texto o de un número decimal, que pierde los decimales; también en otras bases: `int("ff", 16)` |
| `bigint(x)` | un número entero exacto de cualquier tamaño |
| `float(x)` | un número a partir de un texto |
| `num(x)` | lo mismo que `float` |
| `bool(x)` | `false` para `false`, `nil`, 0 y todo lo que está vacío; `true` para el resto |
| `type(x)` | el nombre del tipo: `"int"`, `"str"`, `"list"`... |
| `range(start, end, step = 1)` | los números desde `start` hasta el anterior a `end`; `range(5)` empieza en 0 |
| `list(x)` | una lista con los elementos de un texto, un conjunto, un rango o un generador |
| `tuple(...items)` | una lista que no se puede cambiar |
| `dict(pairs)` | un mapa hecho de una lista de pares `[clave, valor]`, o la copia de un mapa |
| `set(items)` | un conjunto: cada valor una sola vez |
| `freeze(x)` | bloquea una lista o un mapa, y cambiarlo pasa a ser un error; devuelve el mismo valor |
| `abs(x)` | el número sin su signo |
| `min(a, b, ...)` | el valor más pequeño, también de una lista; `min(people, key: p => p.age)` compara por una clave |
| `max(a, b, ...)` | el valor más grande, con las mismas formas que `min` |
| `sum(numbers, start = 0)` | suma los números de una lista |
| `round(x, digits = 0)` | redondea a esa cantidad de decimales |
| `floor(x)` | el número entero justo por debajo |
| `ceil(x)` | el número entero justo por encima |
| `sqrt(x)` | raíz cuadrada |
| `sign(x)` | -1, 0 o 1, para negativo, cero o positivo |
| `clamp(x, low, high)` | mantiene un número entre dos límites |
| `lerp(a, b, t)` | el punto entre `a` y `b`: `t` 0 da `a`, 1 da `b`, 0.5 da el medio |
| `sorted(xs, key: f, reverse: false)` | una lista nueva en orden |
| `reversed(xs)` | una lista o un texto nuevo, del final al principio |
| `enumerate(xs, start = 0)` | pares `[número, elemento]`, para bucles que necesitan la posición |
| `zip(a, b, ...)` | pares con los primeros elementos, los segundos y así, hasta acabar la lista más corta |
| `keys(m)` | las claves de un mapa, en una lista |
| `values(m)` | los valores de un mapa, en una lista |
| `items(m)` | los pares `[clave, valor]` de un mapa |
| `all(xs, f)` | si todos los elementos cuentan como verdaderos, o si `f(elemento)` cuenta |
| `any(xs, f)` | si al menos un elemento cuenta como verdadero, o si `f(elemento)` cuenta |
| `filter(xs, f)` | los elementos para los que `f(elemento)` es verdadero |
| `reduce(xs, f, start)` | une los elementos en un solo valor: `f(hasta_ahora, elemento)` para cada uno |
| `each(xs, f)` | ejecuta `f(elemento)` para cada elemento |
| `join(xs, sep = "")` | los elementos en un solo texto, con `sep` entre ellos |
| `split(text, sep)` | corta un texto en `sep`, o en los espacios cuando no hay `sep` |
| `char_list(text)` | los caracteres de un texto, en una lista |
| `copy(x)` | una lista, un mapa o un conjunto nuevo con los mismos elementos |
| `deepcopy(x)` | una copia completa, que copia también las listas y los mapas de dentro |
| `hash(x)` | un número entero que es el mismo para valores iguales; no sirve para seguridad |
| `assert(condition, message)` | se detiene con un error cuando la condición es falsa |
| `Error(message, data)` | crea un error para usar con `throw`; también es un tipo y una clase que puedes extender |
| `panic(message)` | se detiene con un error |
| `sleep(seconds)` | espera, sin detener las otras tareas |
| `chr(code)` | el carácter con ese número Unicode |
| `ord(character)` | el número Unicode de un carácter |
| `hex(n)` | el número en base 16: `"0xff"` |
| `bin(n)` | el número en base 2: `"0b101"` |
| `exit(code = 0)` | termina el programa |
| `now()` | la hora actual, en milisegundos desde 1970 |
| `rand()` | un número aleatorio desde 0 hasta antes de 1; también sigue `random.seed` |
| `isnil(x)` | si el valor es `nil` |
| `is_int(x)` | si es un número entero |
| `is_float(x)` | si es un número con decimales |
| `is_str(x)` | si es un texto |
| `is_list(x)` | si es una lista |
| `is_map(x)` | si es un mapa |
| `is_fn(x)` | si es una función |
| `is_object(x)` | si tiene campos o elementos: un mapa, una lista, un conjunto o un objeto de una clase |
| `same(a, b)` | si son exactamente el mismo valor; dos listas iguales son `==`, pero no `same` |
| `to_js(x)` | mapas como objetos normales de JavaScript, en todos los niveles, para los paquetes que los piden |
| `format(template, ...values)` | pone los valores en los `{}` de una plantilla, con formatos: `format("\{.2f\}", 3.14159)` |
| `debug(...values)` | muestra cada valor con su tipo y devuelve el primero |
| `fetch_json(url)` | pide una dirección web y lee la respuesta como JSON |
| `fetch_text(url)` | pide una dirección web y lee la respuesta como texto |
| `pi` | 3.14159... |
| `inf` | infinito |
| `nan` | "no es un número", el resultado de una cuenta sin respuesta |
| `argv` | las palabras escritas después del archivo en `velo run file.velo ...`, en una lista |

## Métodos de listas

Las listas también tienen todos los métodos de los arrays de JavaScript: `map`, `filter`, `find`, `some`, `every`, `slice`, `push`, `join` y otros.

| Cómo se usa | Qué hace |
|---|---|
| `xs.append(x)` | añade un elemento al final |
| `xs.extend(items)` | añade todos los elementos de otra lista |
| `xs.insert(i, x)` | pone un elemento en la posición `i` |
| `xs.remove(x)` | quita el primer elemento igual a `x`; dice si había alguno |
| `xs.remove_at(i)` | quita el elemento de la posición `i` y lo devuelve |
| `xs.clear()` | quita todo |
| `xs.first()` | el primer elemento, o `nil` |
| `xs.last()` | el último elemento, o `nil` |
| `xs.is_empty()` | si no hay elementos |
| `xs.contains(x)` | si algún elemento es igual a `x` |
| `xs.count(x)` | cuántos elementos son iguales a `x`, o para cuántos `x(elemento)` es verdadero cuando `x` es una función |
| `xs.index_of(x)` | la posición del primer elemento igual a `x`, o -1 |
| `xs.sum()` | suma los números |
| `xs.avg()` | el promedio, o 0 para una lista vacía |
| `xs.min_value()` | el elemento más pequeño |
| `xs.max_value()` | el elemento más grande |
| `xs.sorted(key: f, reverse: false)` | una lista nueva en orden |
| `xs.sort_by(f)` | pone esta lista en orden por `f(elemento)` |
| `xs.reversed()` | una lista nueva del final al principio |
| `xs.unique()` | una lista nueva sin repeticiones |
| `xs.shuffled()` | una lista nueva en orden aleatorio |
| `xs.chunk(n)` | una lista de listas con hasta `n` elementos cada una |
| `xs.take(n)` | los primeros `n` elementos |
| `xs.skip(n)` | todo lo que sigue a los primeros `n` elementos |
| `xs.each(f)` | ejecuta `f(elemento, posición)` para cada elemento |
| `xs.group_by(f)` | un mapa de cada `f(elemento)` a la lista de sus elementos |
| `xs.sum_by(f)` | suma `f(elemento)` |
| `xs.zip(other)` | pares con los elementos de las dos listas |
| `xs.flatten()` | una sola lista, con los elementos de las listas de dentro |
| `xs.join_str(sep)` | los elementos en un solo texto |
| `xs.copy()` | una lista nueva con los mismos elementos |
| `xs.len()` | cuántos elementos |
| `xs.to_set()` | un conjunto con los elementos |

## Métodos de texto

Los textos también tienen todos los métodos de las cadenas de JavaScript: `trim`, `slice`, `replace`, `repeat`, `padStart` y otros. Un método devuelve un texto nuevo: el original nunca cambia.

| Cómo se usa | Qué hace |
|---|---|
| `s.upper()` | en mayúsculas |
| `s.lower()` | en minúsculas |
| `s.strip(chars)` | sin los espacios de los dos extremos, o sin esos caracteres |
| `s.lstrip()` | sin los espacios del principio |
| `s.rstrip()` | sin los espacios del final |
| `s.title()` | con mayúscula al principio de cada palabra |
| `s.capitalize()` | con la primera letra en mayúscula y el resto en minúsculas |
| `s.contains(part)` | si `part` está en el texto |
| `s.starts_with(part)` | si el texto empieza con `part` |
| `s.ends_with(part)` | si el texto termina con `part` |
| `s.find(part)` | la posición de `part`, o -1 |
| `s.count(part)` | cuántas veces aparece `part` |
| `s.is_digit()` | si solo tiene dígitos |
| `s.is_alpha()` | si solo tiene letras |
| `s.is_space()` | si solo tiene espacios |
| `s.is_empty()` | si es `""` |
| `s.lines()` | las líneas, en una lista |
| `s.words()` | las palabras, en una lista |
| `s.chars()` | los caracteres, en una lista |
| `s.reverse()` | del final al principio |
| `s.replace_all(a, b)` | con cada `a` cambiado por `b` |
| `s.format(...values)` | pone los valores en los `{}` del texto |
| `s.center(width, fill = " ")` | en el medio de `width` caracteres |
| `s.len()` | cuántos caracteres |
| `s.to_int()` | un número entero |
| `s.to_float()` | un número |

## Métodos de números

Métodos que tiene todo número.

| Cómo se usa | Qué hace |
|---|---|
| `n.times(f)` | ejecuta `f(i)` para `i` desde 0 hasta `n - 1` |
| `n.to_str()` | el número como texto |
| `n.abs()` | el número sin su signo |
| `n.round(digits = 0)` | redondea a esa cantidad de decimales |
| `n.is_even()` | si es par |
| `n.is_odd()` | si es impar |

## math

Números: raíces, potencias, trigonometría, primos, combinatoria.

```velo
use math
```

| Cómo se usa | Qué hace |
|---|---|
| `math.pi` | 3.14159... |
| `math.e` | 2.71828... |
| `math.tau` | dos veces pi |
| `math.phi` | la proporción áurea, 1.618... |
| `math.inf` | infinito |
| `math.nan` | "no es un número" |
| `math.sqrt(x)` | raíz cuadrada |
| `math.cbrt(x)` | raíz cúbica |
| `math.pow(x, y)` | `x` elevado a `y` |
| `math.exp(x)` | `e` elevado a `x` |
| `math.log(x, base)` | logaritmo; natural cuando no hay base |
| `math.log2(x)` | logaritmo en base 2 |
| `math.log10(x)` | logaritmo en base 10 |
| `math.sin(x)` | seno; los ángulos van en radianes |
| `math.cos(x)` | coseno |
| `math.tan(x)` | tangente |
| `math.asin(x)` | el ángulo con ese seno |
| `math.acos(x)` | el ángulo con ese coseno |
| `math.atan(x)` | el ángulo con esa tangente |
| `math.atan2(y, x)` | el ángulo del punto (x, y) |
| `math.sinh(x)` | seno hiperbólico |
| `math.cosh(x)` | coseno hiperbólico |
| `math.tanh(x)` | tangente hiperbólica |
| `math.hypot(a, b, ...)` | la raíz cuadrada de la suma de los cuadrados |
| `math.floor(x)` | el número entero justo por debajo |
| `math.ceil(x)` | el número entero justo por encima |
| `math.round(x, digits = 0)` | redondea a esa cantidad de decimales |
| `math.trunc(x)` | corta los decimales |
| `math.abs(x)` | el número sin su signo |
| `math.sign(x)` | -1, 0 o 1 |
| `math.min(a, b, ...)` | el valor más pequeño |
| `math.max(a, b, ...)` | el valor más grande |
| `math.clamp(x, low, high)` | mantiene un número entre dos límites |
| `math.lerp(a, b, t)` | el punto entre `a` y `b`, con `t` de 0 a 1 |
| `math.radians(degrees)` | grados a radianes |
| `math.degrees(radians)` | radianes a grados |
| `math.gcd(a, b)` | máximo común divisor |
| `math.lcm(a, b)` | mínimo común múltiplo |
| `math.factorial(n)` | 1 × 2 × ... × n |
| `math.comb(n, k)` | de cuántas formas se eligen `k` de `n`, cuando el orden no importa |
| `math.perm(n, k)` | de cuántas formas se eligen `k` de `n`, cuando el orden importa |
| `math.is_prime(n)` | si es un número primo |
| `math.primes(limit)` | todos los primos hasta el límite |
| `math.fib(n)` | el número de Fibonacci de la posición `n`, con `fib(0)` = 0 |
| `math.is_close(a, b, tolerance = 1e-9)` | si dos números son casi iguales |
| `math.big(x)` | un número entero como bigint |
| `math.map_range(x, a1, a2, b1, b2)` | lleva un número de la escala de `a1` a `a2` a la escala de `b1` a `b2` |

## text

Herramientas de texto: mayúsculas y minúsculas, slugs, saltos de línea, distancia, y text.escape_html para textos que enviaron los visitantes.

```velo
use text
```

| Cómo se usa | Qué hace |
|---|---|
| `text.escape_html(s)` | hace seguro, para ponerlo dentro de HTML, un texto que envió un visitante |
| `text.upper(s)` | en mayúsculas |
| `text.lower(s)` | en minúsculas |
| `text.strip(s)` | sin los espacios de los dos extremos |
| `text.title(s)` | con mayúscula al principio de cada palabra |
| `text.capitalize(s)` | con la primera letra en mayúscula y el resto en minúsculas |
| `text.reverse(s)` | del final al principio |
| `text.repeat(s, n)` | el texto `n` veces |
| `text.pad_left(s, width, fill = " ")` | rellena el lado izquierdo hasta `width` caracteres |
| `text.pad_right(s, width, fill = " ")` | rellena el lado derecho hasta `width` caracteres |
| `text.center(s, width, fill = " ")` | en el medio de `width` caracteres |
| `text.split(s, sep)` | corta en `sep`, o en los espacios cuando no hay `sep` |
| `text.join(items, sep = "")` | los elementos en un solo texto |
| `text.lines(s)` | las líneas, en una lista |
| `text.words(s)` | las palabras, en una lista |
| `text.chars(s)` | los caracteres, en una lista |
| `text.replace(s, a, b)` | con cada `a` cambiado por `b` |
| `text.contains(s, part)` | si `part` está en el texto |
| `text.starts_with(s, part)` | si el texto empieza con `part` |
| `text.ends_with(s, part)` | si el texto termina con `part` |
| `text.count(s, part)` | cuántas veces aparece `part` |
| `text.find(s, part)` | la posición de `part`, o -1 |
| `text.is_digit(s)` | si solo tiene dígitos |
| `text.is_alpha(s)` | si solo tiene letras |
| `text.slug(s)` | una forma para direcciones web: `"Olá, mundo!"` pasa a ser `"ola-mundo"` |
| `text.remove_accents(s)` | sin acentos: `"ação"` pasa a ser `"acao"` |
| `text.truncate(s, length, end = "...")` | corta un texto largo a ese tamaño, ya con `end` incluido |
| `text.wrap(s, width = 80)` | lo divide en líneas de hasta `width` caracteres |
| `text.snake_case(s)` | `"myName"` pasa a ser `"my_name"` |
| `text.camel_case(s)` | `"my name"` pasa a ser `"myName"` |
| `text.kebab_case(s)` | `"myName"` pasa a ser `"my-name"` |
| `text.is_palindrome(s)` | si se lee igual al revés, sin mirar espacios ni signos |
| `text.levenshtein(a, b)` | cuántas letras hay que cambiar, añadir o quitar para convertir `a` en `b` |
| `text.format(template, ...values)` | pone los valores en los `{}` de una plantilla |
| `text.ord(character)` | el número Unicode de un carácter |
| `text.chr(code)` | el carácter con ese número Unicode |

## string

Lo mismo que text.

```velo
use string
```

## lists

Herramientas para listas.

```velo
use lists
```

| Cómo se usa | Qué hace |
|---|---|
| `lists.range(start, end, step = 1)` | una lista de números, sin `end` |
| `lists.sum(xs)` | suma los números |
| `lists.min(xs)` | el elemento más pequeño |
| `lists.max(xs)` | el elemento más grande |
| `lists.sorted(xs, key: f, reverse: false)` | una lista nueva en orden |
| `lists.reversed(xs)` | una lista nueva del final al principio |
| `lists.unique(xs)` | sin repeticiones |
| `lists.flatten(xs)` | una sola lista, con los elementos de las listas de dentro |
| `lists.chunk(xs, n)` | una lista de listas con hasta `n` elementos cada una |
| `lists.zip(a, b, ...)` | pares con los elementos de las listas |
| `lists.enumerate(xs, start = 0)` | pares `[número, elemento]` |
| `lists.shuffle(xs)` | una lista nueva en orden aleatorio |
| `lists.first(xs)` | el primer elemento, o `nil` |
| `lists.last(xs)` | el último elemento, o `nil` |
| `lists.count(xs, x)` | cuántos elementos son iguales a `x` |
| `lists.index_of(xs, x)` | la posición de `x`, o -1 |
| `lists.group_by(xs, f)` | un mapa de cada `f(elemento)` a la lista de sus elementos |
| `lists.partition(xs, f)` | dos listas: los elementos para los que `f(elemento)` es verdadero, y los demás |
| `lists.fill(n, value)` | una lista de `n` valores iguales, o de `value(i)` cuando es una función |
| `lists.repeat(xs, n)` | la lista `n` veces, una tras otra |
| `lists.product(xs)` | multiplica todos los números |
| `lists.window(xs, n)` | cada grupo de `n` vecinos, en orden |
| `lists.binary_search(xs, x)` | la posición de `x` en una lista que está en orden, o -1; rápida en listas largas |

## maps

Herramientas para mapas.

```velo
use maps
```

| Cómo se usa | Qué hace |
|---|---|
| `maps.keys(m)` | las claves, en una lista |
| `maps.values(m)` | los valores, en una lista |
| `maps.items(m)` | los pares `[clave, valor]` |
| `maps.has(m, key)` | si la clave existe |
| `maps.get(m, key, default = nil)` | el valor de la clave, o el valor por defecto |
| `maps.set(m, key, value)` | da un valor a la clave |
| `maps.remove(m, key)` | quita la clave; dice si existía |
| `maps.merge(a, b, ...)` | un mapa nuevo con las claves de todos; gana el último |
| `maps.size(m)` | cuántas claves |
| `maps.map_values(m, f)` | un mapa nuevo con `f(valor, clave)` en lugar de cada valor |
| `maps.filter(m, f)` | un mapa nuevo con las entradas para las que `f(clave, valor)` es verdadero |
| `maps.invert(m)` | un mapa nuevo con los valores como claves y las claves como valores |
| `maps.from_pairs(pairs)` | un mapa a partir de una lista de pares `[clave, valor]` |
| `maps.to_pairs(m)` | los pares `[clave, valor]` de un mapa |
| `maps.counter(xs)` | cuántas veces aparece cada elemento |
| `maps.default_get(m, key, make)` | el valor de la clave; cuando falta, `make()` lo crea y queda en el mapa |

## sets

Operaciones con conjuntos.

```velo
use sets
```

| Cómo se usa | Qué hace |
|---|---|
| `sets.of(...items)` | un conjunto con esos elementos |
| `sets.from(xs)` | un conjunto con los elementos de una lista |
| `sets.union(a, b)` | los elementos de cualquiera de los dos |
| `sets.intersection(a, b)` | los elementos que están en los dos |
| `sets.difference(a, b)` | los elementos de `a` que no están en `b` |
| `sets.symmetric_difference(a, b)` | los elementos que están en solo uno de los dos |
| `sets.is_subset(a, b)` | si cada elemento de `a` está en `b` |
| `sets.add(s, x)` | añade un elemento |
| `sets.remove(s, x)` | quita un elemento; dice si existía |
| `sets.has(s, x)` | si el elemento existe |
| `sets.to_list(s)` | los elementos, en una lista |

## json

Leer y escribir JSON.

```velo
use json
```

| Cómo se usa | Qué hace |
|---|---|
| `json.parse(text)` | un texto JSON como mapas, listas y valores |
| `json.stringify(value, indent)` | un valor como texto JSON, con `indent` espacios por nivel si se indica |
| `json.pretty(value)` | un texto JSON fácil de leer |
| `json.read(file)` | lee un archivo JSON |
| `json.write(file, value)` | guarda un valor en un archivo JSON |

## time

Relojes, temporizadores y medición.

```velo
use time
```

| Cómo se usa | Qué hace |
|---|---|
| `time.now()` | milisegundos desde 1970 |
| `time.seconds()` | segundos desde 1970 |
| `time.perf()` | un reloj preciso en milisegundos, para medir cuánto tarda algo |
| `time.sleep(seconds)` | espera, sin detener las otras tareas |
| `time.measure(f)` | ejecuta `f` y devuelve `{value, ms}`: su resultado y cuánto tardó |
| `time.timer()` | un cronómetro que empieza ahora; `.elapsed()` da los milisegundos |
| `time.every(seconds, f)` | ejecuta `f` una y otra vez; `.stop()` lo termina |
| `time.after(seconds, f)` | ejecuta `f` una vez, más tarde; `.cancel()` lo anula |

## date

Fechas: crear, dar formato, comparar. `date.parse("2026-03-05")` y `date.today()` usan el calendario de la computadora (su zona horaria): una fecha sin hora es ese día, estés donde estés.

```velo
use date
```

| Cómo se usa | Qué hace |
|---|---|
| `date.now()` | la fecha y la hora de ahora |
| `date.today()` | hoy, como texto: `"2026-03-05"` |
| `date.parse(text)` | una fecha a partir de un texto |
| `date.of(year, month, day = 1, hour = 0, minute = 0, second = 0)` | una fecha a partir de sus partes; enero es 1 |
| `date.year(d)` | el año; en todas estas funciones, `d` puede ser una fecha, un texto o milisegundos |
| `date.month(d)` | el mes, de 1 a 12 |
| `date.day(d)` | el día del mes |
| `date.weekday(d)` | el día de la semana, de 0 (domingo) a 6 (sábado) |
| `date.hour(d)` | la hora, de 0 a 23 |
| `date.minute(d)` | los minutos |
| `date.add_days(d, n)` | la fecha `n` días después, o antes con un número negativo |
| `date.diff_days(a, b)` | los días de `a` a `b` |
| `date.format(d, pattern = "YYYY-MM-DD")` | una fecha como texto, con `YYYY`, `MM`, `DD`, `HH`, `mm` y `ss` |
| `date.iso(d)` | la forma internacional en UTC: `"2026-03-05T12:00:00.000Z"` |
| `date.timestamp(d)` | milisegundos desde 1970 |
| `date.is_leap(year)` | si el año tiene 366 días |
| `date.days_in_month(year, month)` | cuántos días tiene el mes |

## random

Números aleatorios, sorteos, mezclar, semillas.

```velo
use random
```

| Cómo se usa | Qué hace |
|---|---|
| `random.seed(n)` | empieza desde un número o texto fijo, para tener los mismos resultados en cada ejecución, también dentro de `parallel` |
| `random.float(a = 0, b = 1)` | un número decimal desde `a` hasta antes de `b` |
| `random.int(a, b)` | un número entero de `a` a `b`, con los dos incluidos |
| `random.choice(xs)` | un elemento de la lista |
| `random.shuffle(xs)` | una lista nueva en orden aleatorio |
| `random.sample(xs, k)` | `k` elementos diferentes |
| `random.bool(chance = 0.5)` | `true` con esa probabilidad |
| `random.gauss(mean = 0, deviation = 1)` | un número de la distribución normal (campana de Gauss) |
| `random.string(length = 8, chars)` | letras y dígitos aleatorios; para contraseñas y secretos usa `crypto.token` |
| `random.generator(seed = nil, stream = 0)` | números propios, que nada más en el programa cambia: `float`, `int`, `bool`, `gauss`, `exponential`, `gamma`, `beta`, `poisson`, `binomial`, `choice`, `shuffle`, `sample`, `floats(n)`, `gausses(n)`, y `state()` y `restore(state)` para parar y seguir |

## regex

Expresiones regulares.

```velo
use regex
```

| Cómo se usa | Qué hace |
|---|---|
| `regex.compile(pattern, flags)` | prepara un patrón para usarlo muchas veces |
| `regex.test(pattern, s, flags)` | si el patrón está en el texto |
| `regex.match(pattern, s, flags)` | la primera coincidencia y sus grupos, en una lista, o `nil` |
| `regex.find_all(pattern, s, flags)` | todas las coincidencias; cuando el patrón tiene grupos, una lista con los grupos de cada una |
| `regex.replace(pattern, s, new)` | cambia cada coincidencia por `new`, un texto o una función que recibe la coincidencia y sus grupos |
| `regex.split(pattern, s)` | corta el texto en cada coincidencia |
| `regex.escape(s)` | un texto con los caracteres especiales protegidos, para buscarlo tal como es |
| `regex.groups(pattern, s)` | los grupos con nombre, `(?<year>\d+)`, en un mapa, o `nil` |

## fs

Archivos y carpetas (terminal).

```velo
use fs
```

| Cómo se usa | Qué hace |
|---|---|
| `fs.read(file)` | el archivo completo como texto |
| `fs.write(file, text)` | guarda un texto en lugar de lo que había |
| `fs.append(file, text)` | añade texto al final |
| `fs.read_lines(file)` | las líneas, en una lista |
| `fs.read_bytes(file)` | los bytes, en una lista de números de 0 a 255 |
| `fs.write_bytes(file, bytes)` | guarda una lista de bytes |
| `fs.exists(path)` | si el archivo o la carpeta existe |
| `fs.is_dir(path)` | si es una carpeta |
| `fs.is_file(path)` | si es un archivo |
| `fs.list(folder = ".")` | los nombres de lo que hay en una carpeta |
| `fs.walk(folder = ".")` | todos los archivos de una carpeta y de las carpetas que hay dentro |
| `fs.mkdir(folder)` | crea una carpeta, y las que están por encima si hace falta |
| `fs.remove(path)` | borra un archivo, o una carpeta con todo lo que tiene, sin preguntar |
| `fs.copy(from, to)` | copia un archivo o una carpeta |
| `fs.rename(from, to)` | cambia el nombre o el lugar |
| `fs.size(file)` | el tamaño en bytes |
| `fs.cwd()` | la carpeta donde se ejecuta el programa |
| `fs.temp_dir()` | la carpeta de archivos temporales |

## path

Rutas de archivos.

```velo
use path
```

| Cómo se usa | Qué hace |
|---|---|
| `path.join(...parts)` | une las partes: `"data/a.txt"` |
| `path.base(p)` | la última parte: `"a.txt"` |
| `path.dir(p)` | la carpeta: `"data"` |
| `path.ext(p)` | la extensión, con el punto: `".txt"` |
| `path.stem(p)` | el nombre sin la extensión: `"a"` |
| `path.abs(p)` | la ruta completa |
| `path.normalize(p)` | sin `.` ni `..` de sobra |
| `path.sep` | el separador del sistema: `/` o `\` |

## os

Información del sistema y ejecución de comandos.

```velo
use os
```

| Cómo se usa | Qué hace |
|---|---|
| `os.name()` | `"windows"`, `"macos"`, `"linux"` o `"web"` |
| `os.arch()` | el tipo de procesador, como `"x64"` o `"arm64"` |
| `os.cpus()` | la cantidad de núcleos de la CPU |
| `os.memory()` | la memoria de la computadora, en bytes |
| `os.home()` | la carpeta del usuario |
| `os.hostname()` | el nombre de la computadora |
| `os.uptime()` | segundos desde que se encendió la computadora |
| `os.run(command, args)` | ejecuta otro programa y espera: devuelve `{code, out, err}`. Pasa `args` en una lista: sin ella, el texto va al shell del sistema, así que nunca pongas ahí texto de otras personas |
| `os.args()` | las palabras escritas después del archivo, como en `argv` |
| `os.exit(code = 0)` | termina el programa |

## env

Variables de entorno.

```velo
use env
```

| Cómo se usa | Qué hace |
|---|---|
| `env.get(name, default = nil)` | el valor de una variable, o el valor por defecto |
| `env.set(name, value)` | cambia una variable para este programa y para los que inicie |
| `env.has(name)` | si la variable existe |
| `env.all()` | todas las variables, en un mapa |

## process

El proceso en ejecución. Tiene todo lo que hay en `os`, y además:

```velo
use process
```

| Cómo se usa | Qué hace |
|---|---|
| `process.pid()` | el número de este proceso |
| `process.env` | el módulo `env` |

## http

Cliente HTTP y un pequeño servidor web: http.serve(port, handler, max_body: bytes, host: "0.0.0.0"). Atiende solo a esta computadora, a menos que pases host: "0.0.0.0"; los cuerpos de más de 10 MB reciben 413, los errores en la función reciben 500, y las respuestas llevan cabeceras seguras (nosniff y las políticas de frame y de referrer). Una respuesta de texto se envía como HTML: pasa por text.escape_html los textos que enviaron los visitantes, o responde {body: ..., type: "text/plain"}.

```velo
use http
```

| Cómo se usa | Qué hace |
|---|---|
| `http.get(url)` | pide una dirección: devuelve `{status, ok, text, json, headers}`. Estas funciones necesitan `await` |
| `http.post(url, body)` | envía datos; un mapa o una lista va como JSON |
| `http.request(method, url, body, headers)` | cualquier otro pedido: `"PUT"`, `"DELETE"`... |
| `http.get_json(url)` | solo la respuesta, leída como JSON |
| `http.get_text(url)` | solo la respuesta, como texto |
| `http.serve(port, handler)` | inicia un servidor; la función recibe `{method, path, query, headers, body, json()}` y devuelve un texto, un mapa (enviado como JSON) o `{status, type, headers, body}`. `.stop()` lo termina. Mira [Un servidor seguro](server.html) |

## url

Leer y formar URLs.

```velo
use url
```

| Cómo se usa | Qué hace |
|---|---|
| `url.parse(u)` | las partes: `{scheme, host, path, query, hash}` |
| `url.encode(s)` | prepara un texto para ponerlo en una dirección |
| `url.decode(s)` | deshace `encode` |
| `url.query(m)` | un mapa como `"a=1&b=2"` |
| `url.join(base, path)` | una dirección a partir de una base y una ruta relativa |

## crypto

Hashes, tokens seguros, contraseñas protegidas (scrypt), criptografía poscuántica en crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) y cifrado AES-256-GCM (crypto.encrypt(text, password) dificulta adivinar con scrypt y una sal aleatoria). md5 y sha1 son antiguos: no sirven para contraseñas ni firmas.

```velo
use crypto
```

| Cómo se usa | Qué hace |
|---|---|
| `crypto.encrypt(text, key)` | cifra; la clave es una contraseña o 32 bytes |
| `crypto.decrypt(box, key)` | abre lo que hizo `encrypt`; da error si la clave es incorrecta o si la caja fue cambiada |
| `crypto.hash_password(password)` | una forma segura de guardar, en lugar de la contraseña (terminal) |
| `crypto.verify_password(password, saved)` | si la contraseña corresponde a la forma guardada (terminal) |
| `crypto.token(bytes = 16)` | un secreto aleatorio en base 16, para enlaces y sesiones |
| `crypto.random_bytes(n)` | `n` bytes aleatorios, buenos para claves |
| `crypto.sha256(s)` | la huella SHA-256 de un texto |
| `crypto.hmac(key, s)` | una huella que solo puede hacer quien tiene la clave: HMAC-SHA-256 (terminal) |
| `crypto.sha1(s)` | SHA-1, solo para sistemas antiguos (terminal) |
| `crypto.md5(s)` | MD5, solo para sistemas antiguos (terminal) |
| `crypto.pq` | criptografía poscuántica: mira [su página](post-quantum.html) |

## base64

Codificación base64.

```velo
use base64
```

| Cómo se usa | Qué hace |
|---|---|
| `base64.encode(s)` | texto a base64 |
| `base64.decode(s)` | base64 a texto |
| `base64.url_encode(s)` | base64 que puede ir en direcciones web |

## uuid

Identificadores únicos.

```velo
use uuid
```

| Cómo se usa | Qué hace |
|---|---|
| `uuid.v4()` | un identificador único nuevo, con 36 caracteres |
| `uuid.short()` | un identificador corto, con 8 caracteres, para listas pequeñas |
| `uuid.is_valid(s)` | si el texto es un identificador bien formado |

## csv

Leer y escribir CSV.

```velo
use csv
```

| Cómo se usa | Qué hace |
|---|---|
| `csv.parse(text, options)` | una lista de mapas, con la primera línea como claves. Opciones: `{sep: ";"}`, `{header: false}` para listas simples, `{raw: true}` para mantener los números como texto |
| `csv.stringify(rows, options)` | una lista de mapas o de listas como texto CSV |
| `csv.read(file, options)` | lee un archivo CSV |
| `csv.write(file, rows, options)` | guarda un archivo CSV |

## color

Colores: hexadecimal, RGB, HSL, mezcla.

```velo
use color
```

| Cómo se usa | Qué hace |
|---|---|
| `color.rgb(r, g, b)` | un color `{r, g, b}`, con valores de 0 a 255 |
| `color.hex(r, g, b)` | el código que se usa en la web: `"#ff8800"` |
| `color.from_hex(code)` | un color `{r, g, b}` a partir del código que se usa en la web |
| `color.mix(a, b, t = 0.5)` | un color entre dos colores |
| `color.hsl_to_rgb(h, s, l)` | un color a partir de tono (0 a 360), saturación y luminosidad (0 a 100) |
| `color.luminance(c)` | qué tan claro se ve un color, de 0 a 1 |

## vector

Vectores matemáticos con los operadores + - *.

```velo
use vector
```

| Cómo se usa | Qué hace |
|---|---|
| `vector.Vec(x, y, ...)` | un vector. Tiene `x`, `y`, `z`, `len()`, `normalized()`, `dist(other)`, `dot(other)`, `cross(other)` y `to_list()`; `v * 2` cambia su tamaño y `v * w` es el producto escalar |
| `vector.of(x, y, ...)` | lo mismo que `Vec` |
| `vector.zero(n = 2)` | un vector con `n` ceros |
| `vector.dot(a, b)` | producto escalar |
| `vector.cross(a, b)` | producto vectorial, en tres dimensiones |

## matrix

Matrices: multiplicar, determinante, inversa, resolver sistemas.

```velo
use matrix
```

| Cómo se usa | Qué hace |
|---|---|
| `matrix.Mat(rows)` | una matriz a partir de una lista de filas, con `+`, `-` y `*`. Tiene `rows`, `t()`, `det()`, `inverse()`, `solve(b)` y `to_list()`; `m[i]` es una fila |
| `matrix.of(rows)` | lo mismo que `Mat` |
| `matrix.zeros(n, m)` | una matriz de ceros |
| `matrix.identity(n)` | la matriz identidad |
| `matrix.det(m)` | determinante |
| `matrix.inverse(m)` | la inversa; da error cuando no existe |
| `matrix.transpose(m)` | las filas pasan a ser columnas |
| `matrix.solve(m, b)` | la `x` del sistema `m * x = b` |

## stats

Estadística.

```velo
use stats
```

| Cómo se usa | Qué hace |
|---|---|
| `stats.mean(xs)` | el promedio |
| `stats.median(xs)` | el valor del medio |
| `stats.mode(xs)` | el valor que más aparece |
| `stats.variance(xs, sample = false)` | la varianza; `true` para la varianza de una muestra |
| `stats.stdev(xs, sample = false)` | la desviación estándar |
| `stats.percentile(xs, p)` | el valor que tiene el `p`% de los datos por debajo |
| `stats.correlation(xs, ys)` | cuánto van juntas dos listas, de -1 a 1 |
| `stats.linear_regression(xs, ys)` | la recta más cercana a los puntos: `{slope, intercept}` |
| `stats.histogram(xs, bins = 10)` | cuántos valores caen en cada una de las franjas iguales |
| `stats.sum(xs)` | suma los números |
| `stats.min(xs)` | el menor |
| `stats.max(xs)` | el mayor |
| `stats.range(xs)` | el mayor menos el menor |
| `stats.clean(xs, ys)` | los valores sin `nil` ni `nan`; con dos listas, `[xs, ys]` con los pares en que existen los dos |
| `stats.summary(xs)` | `{count, missing, mean, stdev, min, q1, median, q3, max}` de los valores que existen; `stdev` es la de una muestra |

## test

Pruebas unitarias. Un programa con una prueba que falló termina con el código de salida 1, así que `velo test` y las herramientas de CI ven el fallo.

```velo
use test
```

| Cómo se usa | Qué hace |
|---|---|
| `test.run(name, f)` | ejecuta una prueba: pasa cuando `f` termina sin error |
| `test.equal(got, expected, message)` | da error si los dos no son iguales |
| `test.not_equal(a, b, message)` | da error si los dos son iguales |
| `test.ok(x, message)` | da error si el valor no cuenta como verdadero |
| `test.throws(f, message)` | da error si `f` no lanza un error |
| `test.close(a, b, tolerance = 1e-9)` | da error si los números no son casi iguales |
| `test.summary()` | muestra cuántas pasaron y cuántas fallaron |
| `test.results()` | `{passed, failed, failures}` |

## log

Registro de mensajes por nivel.

```velo
use log
```

| Cómo se usa | Qué hace |
|---|---|
| `log.debug(...values)` | un mensaje para quien busca un problema; oculto al principio |
| `log.info(...values)` | un mensaje normal |
| `log.warn(...values)` | una advertencia |
| `log.error(...values)` | un error |
| `log.level(name)` | el nivel menos importante que se muestra: `"debug"`, `"info"`, `"warn"` o `"error"` |

## term

Colores, tablas y barras de progreso en la terminal.

```velo
use term
```

| Cómo se usa | Qué hace |
|---|---|
| `term.red(s)` | texto rojo, para usar dentro de `print` |
| `term.green(s)` | texto verde |
| `term.yellow(s)` | texto amarillo |
| `term.blue(s)` | texto azul |
| `term.magenta(s)` | texto magenta |
| `term.cyan(s)` | texto cian |
| `term.gray(s)` | texto gris |
| `term.bold(s)` | texto en negrita |
| `term.dim(s)` | texto tenue |
| `term.underline(s)` | texto subrayado |
| `term.clear()` | limpia la pantalla |
| `term.width()` | cuántos caracteres caben en una línea |
| `term.table(rows)` | muestra una lista de mapas o de listas como tabla |
| `term.progress(done, total, width = 30)` | una barra de progreso, en texto |

## ai

Inteligencia artificial: tensores, redes neuronales, aprendizaje automático, texto, modelos de lenguaje.

```velo
use ai
```

| Cómo se usa | Qué hace |
|---|---|
| `ai.tensor(data)` | una tabla de números para cuentas rápidas, con `+`, `-` y `*` |
| `ai.zeros(rows, cols = 1)` | un tensor de ceros |
| `ai.ones(rows, cols = 1)` | un tensor de unos |
| `ai.randn(rows, cols = 1)` | un tensor de números aleatorios (campana de Gauss) |
| `ai.eye(n)` | la matriz identidad |
| `ai.matmul(a, b)` | multiplicación de matrices |
| `ai.model(layers, loss:, optimizer:, lr:)` | una red neuronal |
| `ai.dense(units, activation = "linear")` | una capa totalmente conectada |
| `ai.dropout(rate = 0.5)` | una capa que apaga una parte de los valores durante el entrenamiento |
| `ai.load(file)` | una red guardada con `save` |
| `ai.activations()` | los nombres de las activaciones |
| `ai.losses()` | los nombres de las funciones de pérdida |
| `ai.sigmoid(x)` | lleva un número al rango de 0 a 1 |
| `ai.relu(x)` | el número, o 0 cuando es negativo |
| `ai.tanh(x)` | lleva un número al rango de -1 a 1 |
| `ai.softmax(xs)` | convierte números en probabilidades que suman 1 |
| `ai.linear_regression(x, y)` | ajusta una recta, con `coef`, `intercept`, `predict` y `score` |
| `ai.knn(k = 3)` | clasifica por los `k` ejemplos más cercanos: `.fit(x, y)`, `.predict(p)` |
| `ai.kmeans(points, k)` | separa los puntos en `k` grupos: `{labels, centers}` |
| `ai.naive_bayes(texts, labels)` | clasifica textos por sus palabras: `.predict(text)` |
| `ai.train_test_split(x, y, test = 0.2)` | mezcla y divide los datos: `[x_train, x_test, y_train, y_test]` |
| `ai.one_hot(labels)` | cada etiqueta como una lista de ceros con un solo 1 |
| `ai.normalize(x)` | cada columna de 0 a 1: `.data`, y `.apply(row)` para datos nuevos |
| `ai.standardize(x)` | cada columna con promedio 0 y desviación 1: `.data` y `.apply(row)` |
| `ai.accuracy(predicted, real)` | la fracción de respuestas correctas |
| `ai.confusion_matrix(predicted, real)` | cuántas veces cada clase se tomó por cada una de las otras: `{labels, matrix}` |
| `ai.seed(n)` | empieza desde un número fijo, para tener los mismos resultados en cada ejecución |
| `ai.tokenize(text)` | las palabras de un texto, en minúsculas y sin acentos |
| `ai.bag_of_words(texts)` | cuántas veces aparece cada palabra: `{vocab, vectors}` |
| `ai.tfidf(texts)` | lo mismo, con más peso para las palabras raras |
| `ai.cosine(a, b)` | cuánto se parecen dos vectores, de -1 a 1 |
| `ai.markov(order = 2)` | un generador de texto: `.train(text)`, `.generate(words)` |
| `ai.chat(prompt, provider:, model:, key:, system:)` | pregunta a un modelo de lenguaje, con `await` |
| `ai.conversation(provider:, system:)` | una conversación que recuerda lo dicho: `.ask(text)`, `.clear()` |
| `ai.embed(text)` | un texto como una lista de números, para comparar significados, con `await` |
| `ai.providers()` | los nombres de los servicios |

## ml

Lo mismo que ai.

```velo
use ml
```

## ui

Interfaces gráficas: ventanas, botones, campos, listas, tablas, gráficos, estado.

```velo
use ui
```

| Cómo se usa | Qué hace |
|---|---|
| `ui.app(title, render, theme:, accent:, background:)` | inicia una aplicación; `render` devuelve los componentes |
| `ui.state(value)` | datos que muestra la pantalla: cambia `.value` y se actualiza |
| `ui.refresh()` | dibuja de nuevo ahora |
| `ui.column([...])` | componentes uno debajo del otro |
| `ui.col([...])` | lo mismo que `column` |
| `ui.row([...])` | componentes lado a lado |
| `ui.grid([...], cols: 3)` | componentes en una cuadrícula |
| `ui.card([...])` | componentes en una caja |
| `ui.spacer(size)` | espacio vacío |
| `ui.divider()` | una línea entre las partes |
| `ui.title(text)` | un título grande |
| `ui.heading(text, level = 2)` | un título más pequeño, de 1 a 3 |
| `ui.text(text, muted:, size:, color:, bold:, align:)` | un párrafo |
| `ui.badge(text)` | una etiqueta pequeña |
| `ui.icon(name, size:)` | un icono de Google Material Symbols |
| `ui.stat(label, value)` | un número grande con su etiqueta |
| `ui.link(text, url)` | un enlace que se abre en otra pestaña |
| `ui.image(url, width:, alt:)` | una imagen; `alt` la describe para quien no puede verla |
| `ui.button(label, on_click, kind:, icon:, disabled:)` | un botón |
| `ui.input(label, bind:, type:, placeholder:, on_enter:)` | un campo para texto o número |
| `ui.textarea(label, bind:, rows:)` | un campo con varias líneas |
| `ui.checkbox(label, state, on_change:)` | una casilla de sí o no |
| `ui.slider(label, state, min:, max:, step:)` | una barra para elegir un número |
| `ui.select(label, options, state)` | una lista para elegir una opción |
| `ui.tabs(names, state)` | pestañas; el estado guarda el número de la que está abierta |
| `ui.progress(value, max = 100)` | una barra de progreso |
| `ui.list(items, render)` | una lista; `render(elemento, posición)` devuelve cada línea |
| `ui.table(rows, columns:)` | una tabla a partir de una lista de mapas o de listas |
| `ui.chart(values, kind: "bar", labels:, width:, height:)` | un gráfico de barras o de línea (`"line"`) |
| `ui.canvas(draw, width:, height:)` | un área para dibujar, con `clear`, `rect`, `circle`, `line`, `text` y `polygon` |
| `ui.element(x)` | pone en la aplicación una vista `g3d` o un elemento de la página |
| `ui.html(s)` | HTML puro: nunca le pases un texto que escribió una persona |
| `ui.toast(message, seconds = 2.5)` | un mensaje que desaparece solo |
| `ui.every(seconds, f)` | un temporizador que se detiene con la aplicación |

## g3d

Gráficos 3D escritos desde cero: escenas, mallas, luces, cámaras, animación.

```velo
use g3d
```

| Cómo se usa | Qué hace |
|---|---|
| `g3d.scene(background:, fog:)` | una escena: `.add(...)` pone objetos y luces en ella |
| `g3d.camera(position:, target:, fov:)` | el punto de vista |
| `g3d.view(scene, camera, width:, height:, controls:)` | el área donde se dibuja la escena: `.loop(f)`, `.draw()`, `.stop()`, `.on_key(f)` |
| `g3d.light(kind, color:, intensity:, direction:, position:)` | una luz: `"ambient"`, `"directional"` o `"point"` |
| `g3d.box(width, height, depth, color:)` | una caja |
| `g3d.cube(size)` | un cubo |
| `g3d.sphere(radius)` | una esfera |
| `g3d.plane(width, depth)` | un suelo plano |
| `g3d.cylinder(radius, height, top:)` | un cilindro; `top` es el radio del extremo de arriba |
| `g3d.cone(radius, height)` | un cono |
| `g3d.torus(radius, tube)` | un anillo |
| `g3d.mesh(positions, normals, indices)` | una forma a partir de sus triángulos |
| `g3d.obj(text)` | un modelo a partir del texto de un archivo .obj |
| `g3d.group()` | objetos que se mueven juntos |
| `g3d.vec3(x, y, z)` | un punto o una dirección en el espacio |
| `g3d.color(c)` | las partes de un color, a partir de su código o de una lista |
| `g3d.deg(degrees)` | grados a radianes, para las rotaciones |

## dom

Páginas web: elementos, eventos y temporizadores, en lugar de JavaScript.

```velo
use dom
```

| Cómo se usa | Qué hace |
|---|---|
| `dom.get(selector)` | el primer elemento, como `"#id"` o `".class"` |
| `dom.all(selector)` | todos los elementos que coinciden |
| `dom.body()` | el cuerpo de la página |
| `dom.create(tag, attributes, ...children)` | crea un elemento |
| `dom.add(parent, ...children)` | pone elementos o texto dentro de otro elemento |
| `dom.mount(...children)` | pone elementos en la página |
| `dom.remove(el)` | quita un elemento de la página |
| `dom.text(el, s)` | lee el texto de un elemento, o lo cambia |
| `dom.html(el, s)` | lee o cambia el HTML puro: nunca le pases un texto que escribió una persona |
| `dom.safe_html(el, s)` | pone HTML sin scripts ni enlaces peligrosos |
| `dom.value(el, v)` | lee o cambia lo que hay en un campo |
| `dom.attr(el, name, value)` | lee o cambia un atributo |
| `dom.css(el, styles)` | cambia el estilo, con un mapa |
| `dom.add_class(el, name)` | añade una clase CSS |
| `dom.remove_class(el, name)` | quita una clase CSS |
| `dom.toggle_class(el, name)` | añade la clase, o la quita si ya está |
| `dom.on(el, event, f)` | ejecuta `f(evento)` cuando algo pasa; `el` puede ser `"window"` o `"document"` |
| `dom.ready(f)` | ejecuta `f` cuando la página terminó de cargar |
| `dom.style(css)` | añade reglas CSS a la página |
| `dom.title(s)` | lee o cambia el título de la página |
| `dom.every(seconds, f)` | un temporizador; `.stop()` lo termina |
| `dom.frame(f)` | ejecuta `f(segundos_desde_el_último)` en cada cuadro de la pantalla, para animaciones; `.stop()` lo termina |
| `dom.url()` | la dirección de la página |

## queue

Cola: el primero que entra es el primero que sale.

```velo
use queue
```

| Cómo se usa | Qué hace |
|---|---|
| `queue.Queue(items)` | una cola: `push(x)`, `pop()` (el más antiguo, o `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `queue.new(items)` | lo mismo que `Queue` |

## stack

Pila: el último que entra es el primero que sale.

```velo
use stack
```

| Cómo se usa | Qué hace |
|---|---|
| `stack.Stack(items)` | una pila: `push(x)`, `pop()` (el más nuevo, o `nil`), `peek()`, `len()`, `is_empty()`, `to_list()` |
| `stack.new(items)` | lo mismo que `Stack` |

## heap

Cola de prioridad.

```velo
use heap
```

| Cómo se usa | Qué hace |
|---|---|
| `heap.Heap(key, items)` | una cola que entrega primero el menor `key(item)`: `push(x)`, `pop()`, `peek()`, `len()`, `is_empty()` |
| `heap.new(key, items)` | lo mismo que `Heap` |
| `heap.min(items)` | el número más pequeño sale primero |
| `heap.max(items)` | el número más grande sale primero |

## graph

Grafos: búsqueda en anchura, búsqueda en profundidad, camino más corto.

```velo
use graph
```

| Cómo se usa | Qué hace |
|---|---|
| `graph.Graph(directed = false)` | un grafo: `add_node(n)`, `add_edge(a, b, weight = 1)`, `nodes()`, `neighbors(n)`, `bfs(start)`, `dfs(start)` y `shortest_path(a, b)`, que devuelve `{path, cost}` o `nil` |
| `graph.new(directed = false)` | lo mismo que `Graph` |

## collections

Queue, Stack, Heap, Graph y Counter.

```velo
use collections
```

| Cómo se usa | Qué hace |
|---|---|
| `collections.Counter(xs)` | cuenta elementos: `add(x, n = 1)`, `get(x)`, `most_common(n)`, `to_map()` |
| `collections.counter(xs)` | lo mismo que `Counter` |
| `collections.Queue(items)` | la cola del módulo `queue` |
| `collections.queue(items)` | lo mismo que `Queue` |
| `collections.Stack(items)` | la pila del módulo `stack` |
| `collections.stack(items)` | lo mismo que `Stack` |
| `collections.Heap(key, items)` | la cola de prioridad del módulo `heap` |
| `collections.heap(key, items)` | lo mismo que `Heap` |
| `collections.Graph(directed = false)` | el grafo del módulo `graph` |
| `collections.new(items)` | una pila nueva; los nombres de arriba son más claros |

## bits

Operaciones con bits.

```velo
use bits
```

| Cómo se usa | Qué hace |
|---|---|
| `bits.and(a, b)` | bits que son 1 en los dos |
| `bits.or(a, b)` | bits que son 1 en cualquiera de los dos |
| `bits.xor(a, b)` | bits que son 1 en solo uno |
| `bits.not(a)` | todos los bits al revés |
| `bits.shl(a, n)` | mueve los bits `n` lugares a la izquierda |
| `bits.shr(a, n)` | los mueve a la derecha, manteniendo el signo |
| `bits.ushr(a, n)` | los mueve a la derecha, rellenando con ceros |
| `bits.count(n)` | cuántos bits son 1 |
| `bits.get(n, i)` | el bit número `i`, 0 o 1 |
| `bits.set(n, i)` | el número con el bit `i` en 1 |
| `bits.clear(n, i)` | el número con el bit `i` en 0 |
| `bits.to_bin(n, width = 0)` | los bits como texto, con ceros a la izquierda hasta `width` |
| `bits.from_bin(s)` | un número a partir de sus bits en texto |

## iter

Secuencias bajo demanda, permutaciones, combinaciones.

```velo
use iter
```

| Cómo se usa | Qué hace |
|---|---|
| `iter.count(start = 0, step = 1)` | números sin fin, uno a la vez |
| `iter.cycle(xs)` | los elementos una y otra vez, sin fin |
| `iter.repeat(x, n)` | el mismo valor `n` veces, o sin fin |
| `iter.take(it, n)` | los primeros `n` valores, en una lista |
| `iter.chain(a, b, ...)` | los valores de uno después de los del otro |
| `iter.map(it, f)` | `f(valor)`, calculado solo cuando se pide |
| `iter.filter(it, f)` | los valores para los que `f(valor)` es verdadero, uno a la vez |
| `iter.pairwise(xs)` | cada elemento con el siguiente |
| `iter.product(a, b, ...)` | todas las formas de tomar un elemento de cada lista |
| `iter.permutations(xs)` | todos los órdenes de los elementos |
| `iter.combinations(xs, k)` | todos los grupos de `k` elementos |
| `iter.accumulate(xs, f)` | la suma hasta cada punto, o `f(hasta_ahora, elemento)` hasta cada punto |
| `iter.to_list(it)` | todos los valores, en una lista |

## async

Ejecutar tareas al mismo tiempo, límites de tiempo, reintentos.

```velo
use async
```

| Cómo se usa | Qué hace |
|---|---|
| `async.sleep(seconds)` | espera, sin detener las otras tareas |
| `async.all(tasks)` | espera a todas: una lista de resultados |
| `async.race(tasks)` | la primera que termine, bien o con error |
| `async.any(tasks)` | la primera que termine bien |
| `async.timeout(task, seconds)` | da error si la tarea tarda más que eso |
| `async.run(f)` | inicia una función sin esperarla |
| `async.retry(f, times = 3, wait = 0.2)` | lo intenta de nuevo cuando hay un error, con `wait` segundos entre los intentos |

## events

Emisores de eventos.

```velo
use events
```

| Cómo se usa | Qué hace |
|---|---|
| `events.Emitter()` | envía mensajes entre las partes de un programa: `on(name, f)`, `once(name, f)`, `off(name, f)`, `emit(name, ...values)` |
| `events.new()` | lo mismo que `Emitter` |

## format

Dar formato a bytes, duraciones, ordinales, números romanos.

```velo
use format
```

| Cómo se usa | Qué hace |
|---|---|
| `format.number(n, decimals = 0, locale = "en-US")` | con separadores: `"1,234"`; `"pt-BR"` da `"1.234"` |
| `format.percent(n, decimals = 0)` | 0.25 como `"25%"` |
| `format.bytes(n)` | `"1.5 MB"` |
| `format.duration(ms)` | `"2m 5s"` |
| `format.ordinal(n)` | `"1st"`, `"2nd"`, en inglés |
| `format.roman(n)` | `"XIV"` |
| `format.value(x, spec)` | un valor con un formato como `".2f"` |
| `format.pad(s, width)` | rellena el lado izquierdo con espacios |
| `format.template(template, ...values)` | pone los valores en los `{}` de una plantilla |

## sort

Algoritmos y herramientas de ordenación.

```velo
use sort
```

| Cómo se usa | Qué hace |
|---|---|
| `sort.quick(xs, key)` | una lista nueva en orden |
| `sort.by(xs, key, reverse = false)` | en orden por `key(item)` |
| `sort.reverse(xs)` | del mayor al menor |
| `sort.natural(xs)` | textos con números en el orden que esperan las personas: `"a2"` antes de `"a10"` |
| `sort.is_sorted(xs)` | si la lista está en orden |
| `sort.bubble(xs)` | ordenación de burbuja, para estudiar: lenta en listas largas |
| `sort.merge(xs)` | ordenación por mezcla, para estudiar |

## geometry

Áreas, volúmenes, distancias.

```velo
use geometry
```

| Cómo se usa | Qué hace |
|---|---|
| `geometry.distance(x1, y1, x2, y2)` | de un punto a otro |
| `geometry.angle(x1, y1, x2, y2)` | la dirección de un punto a otro, en radianes |
| `geometry.circle_area(radius)` | área de un círculo |
| `geometry.circle_perimeter(radius)` | longitud alrededor de un círculo |
| `geometry.rect_area(width, height)` | área de un rectángulo |
| `geometry.triangle_area(base, height)` | área de un triángulo |
| `geometry.heron(a, b, c)` | área de un triángulo a partir de sus tres lados |
| `geometry.polygon_area(points)` | área de una forma a partir de sus esquinas, una lista de `[x, y]` |
| `geometry.sphere_volume(radius)` | volumen de una esfera |
| `geometry.cylinder_volume(radius, height)` | volumen de un cilindro |
| `geometry.cone_volume(radius, height)` | volumen de un cono |
| `geometry.point_in_rect(px, py, x, y, width, height)` | si el punto está dentro del rectángulo |

## units

Convertir unidades (longitud, masa, tiempo, temperatura, datos).

```velo
use units
```

| Cómo se usa | Qué hace |
|---|---|
| `units.convert(value, from, to)` | `units.convert(5, "km", "mi")`, `units.convert(30, "c", "f")` |
| `units.list()` | los nombres de las unidades |

## money

Formatos de moneda y cuentas seguras con dinero.

```velo
use money
```

| Cómo se usa | Qué hace |
|---|---|
| `money.format(value, currency = "USD", locale = "en-US")` | `"$1,234.50"`; `money.format(10, "BRL", "pt-BR")` para reales |
| `money.round(value)` | con dos decimales |
| `money.cents(value)` | el valor en centavos, un número entero |
| `money.from_cents(cents)` | centavos de vuelta al valor |
| `money.split(total, n)` | divide una cuenta en `n` partes sin perder ni un centavo |
| `money.compound(value, rate, years, n = 12)` | interés compuesto: `rate` 0.05 es 5% al año, sumado `n` veces al año |
| `money.percent_of(p, value)` | el `p`% del valor |

## storage

Guardar valores pequeños entre una ejecución y otra (localStorage en la web, ~/.velo en la terminal).

```velo
use storage
```

| Cómo se usa | Qué hace |
|---|---|
| `storage.get(key, default = nil)` | el valor guardado, o el valor por defecto |
| `storage.set(key, value)` | guarda un valor |
| `storage.remove(key)` | olvida el valor |

## mem

Memoria: ver cuánta está en uso, liberarla ahora, objetos reutilizados, bloques de números, referencias débiles.

```velo
use mem
```

| Cómo se usa | Qué hace |
|---|---|
| `mem.usage()` | `{heap_used, heap_total, rss, external}`, en megabytes |
| `mem.used()` | solo `heap_used` |
| `mem.collect()` | libera ahora la memoria sin uso; dice si pudo |
| `mem.floats(n, fill = 0)` | un bloque de `n` números decimales |
| `mem.ints(n, fill = 0)` | un bloque de `n` números enteros de 32 bits |
| `mem.bytes(n, fill = 0)` | un bloque de `n` números de 0 a 255 |
| `mem.pool(make, reset)` | objetos para usar de nuevo: `.take()`, `.give(x)` |
| `mem.weak(obj)` | una referencia que no mantiene el objeto en la memoria: `.get()`, `.alive()` |
| `mem.weak_map()` | un mapa cuyas claves son objetos que se pueden liberar |
| `mem.on_free(obj, f, info)` | ejecuta `f(info)` algún tiempo después de que el objeto se libere |
| `mem.size_of(value)` | un tamaño aproximado, en bytes |

## memory

Lo mismo que mem.

```velo
use memory
```

## parallel

Programas paralelos: todos los núcleos de la CPU (worker threads), memoria compartida y varias computadoras (velo worker).

```velo
use parallel
```

| Cómo se usa | Qué hace |
|---|---|
| `parallel.cpus()` | la cantidad de núcleos de la CPU |
| `parallel.map(f, items)` | `f(elemento)` para cada elemento, en todos los núcleos, con `await` |
| `parallel.ranges(start, end, f, ...args)` | reparte los números entre los núcleos: `f(inicio_de_la_parte, fin_de_la_parte, ...args)` |
| `parallel.each(f, ...args)` | ejecuta `f(worker, workers, ...args)` una vez en cada worker |
| `parallel.pool(n)` | tu propio grupo de `n` workers |
| `parallel.floats(n, fill = 0)` | números decimales que comparten todos los workers |
| `parallel.ints(n, fill = 0)` | números enteros que comparten todos los workers |
| `parallel.bytes(n, fill = 0)` | números de 0 a 255 que comparten todos los workers |
| `parallel.add(a, i, v)` | suma en un elemento compartido sin perder los cambios de los otros workers |
| `parallel.load(a, i)` | lee un elemento compartido con seguridad |
| `parallel.store(a, i, v)` | escribe un elemento compartido con seguridad |
| `parallel.in_worker()` | si este código se ejecuta en un worker |
| `parallel.worker_id()` | el número del worker, o -1 fuera de uno |
| `parallel.cluster(addresses, token:)` | usa los núcleos de otras computadoras |
