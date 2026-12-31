# El primer programa

Es tradición que el primer programa en un lenguaje nuevo muestre un saludo. Vamos a respetar la tradición y, de paso, a preparar tu computadora.

## Hola, mundo

```velo
print("¡Hola, mundo!")
```

```out
¡Hola, mundo!
```

Una línea, y ya hay mucho que ver:

- `print` es una **función**: un comando listo que hace un trabajo. El de esta es mostrar algo en la pantalla.
- Los paréntesis `( )` rodean lo que le entregamos a la función. Eso se llama **argumento**.
- Las comillas `" "` dicen que aquello es un **texto**, para mostrarlo tal como está, y no una instrucción.

Sin las comillas, VelloScript buscaría algo llamado `Hola` y no lo encontraría:

```velo fail
print(Hola)
```

```out
error: 'Hola' no está definido
  --> main.velo:1:7
   1 | print(Hola)
     |       ^
```

## Varias instrucciones

Un programa se ejecuta de arriba abajo, una línea a la vez:

```velo
print("Primera línea")
print("Segunda línea")
print("Tercera línea")
```

```out
Primera línea
Segunda línea
Tercera línea
```

Cambia el orden de las líneas y la salida cambia también. Ahora parece obvio, pero la mitad de los defectos de un programa viene de hacer lo correcto en el momento equivocado.

Una llamada a `print` puede recibir varios valores, separados por comas. Los muestra con un espacio en medio:

```velo
print("Tengo", 12, "años")
print("Dos más dos da", 2 + 2)
```

```out
Tengo 12 años
Dos más dos da 4
```

Fíjate en que `12` y `2 + 2` van sin comillas: son números, y la computadora hace la cuenta antes de mostrarla. Con comillas, `"2 + 2"` sería solo un texto:

```velo
print(2 + 2)
print("2 + 2")
```

```out
4
2 + 2
```

## Comentarios

Todo lo que viene después de `#` lo ignora el compilador. Sirve para dejar notas a quien lee el código, incluido tú dentro de un mes.

```velo
# Este programa muestra una tarjeta sencilla
print("+--------------------+")
print("| ¡Feliz cumpleaños! |")   # un espacio a cada lado
print("+--------------------+")

#[ Un comentario también puede
   ocupar varias líneas. ]#
```

```out
+--------------------+
| ¡Feliz cumpleaños! |
+--------------------+
```

Los buenos comentarios explican **por qué** se hizo algo. Lo que hace el código, el propio código ya lo dice.

## Dónde escribir tus programas

Puedes leer el libro entero usando solo el botón **Ejecutar**. Pero en algún momento querrás guardar tus programas. Hay tres maneras:

**En el navegador, sin instalar nada.** Abre [VelloScript Studio](../../../studio/index.html), un editor hecho para el lenguaje, con colores, sugerencias y botón de ejecutar.

**En la computadora, con el ejecutable.** En la [página inicial](../../../index.html#install) hay un comando para Windows, Linux y Mac que descarga e instala todo.

**En la computadora, con Node.js.** Si ya usas Node.js, escribe en la terminal:

```sh
npm install -g velo-lang
```

Después de instalar, crea un archivo de texto llamado `hola.velo` con la línea del `print`, abre la terminal en la misma carpeta y escribe:

```sh
velo run hola.velo
```

### Qué es la terminal

La **terminal** es una ventana en la que conversas con la computadora por escrito: escribes un comando, pulsas Enter y lees la respuesta. En Windows, busca "PowerShell" o "Terminal". En Mac y Linux, "Terminal".

Tres comandos bastan para empezar:

| Comando | Qué hace |
|---|---|
| `cd nombre-de-la-carpeta` | entra en una carpeta |
| `cd ..` | vuelve a la carpeta de arriba |
| `dir` (Windows) o `ls` (Mac y Linux) | muestra lo que hay en la carpeta |

### El modo interactivo

Escribe solo `velo` y pulsa Enter. Aparece una invitación donde escribes una línea y ves el resultado al momento:

```
velo> 7 * 6
42
velo> "Vello" + "Script"
VelloScript
velo> exit
```

Es el mejor lugar para resolver dudas pequeñas. "¿Funcionará esto?" Escríbelo y mira.

## Cuando algo sale mal

Vamos a equivocarnos a propósito, para que reconozcas los mensajes cuando lleguen sin invitación. Aquí falta cerrar las comillas:

```velo fail
print("Hola)
```

```out
error: Cadena sin cerrar
  --> main.velo:1:7
   1 | print("Hola)
     |       ^
```

Y aquí falta cerrar el paréntesis:

```velo fail
print("Hola"
```

```out
error: Se esperaba ')' pero se encontró end of file
  --> main.velo:1:13
   1 | print("Hola"
     |             ^
```

Todos los mensajes tienen la misma forma. La primera línea dice qué pasó. La segunda dice el archivo, la línea y la columna. Debajo viene el trozo de código, con un `^` que apunta al lugar.

A veces el `^` apunta un poco **después** del error. El compilador solo nota que falta un paréntesis cuando llega al final y no ha aparecido. Si la línea señalada parece correcta, mira la de arriba.

## Ejercicios

**1.** Muestra tu nombre, tu ciudad y una cosa que te guste, cada una en su línea.

**2.** Usa `print` con símbolos para dibujar una casa.

<details><summary>Ver una respuesta del 2</summary>

```velo
print("    /\\")
print("   /  \\")
print("  /____\\")
print("  | [] |")
print("  |____|")
```

```out
    /\
   /  \
  /____\
  | [] |
  |____|
```

La barra invertida `\` tiene un uso especial dentro de los textos, así que para mostrar una hay que escribir dos. Verás sus otros usos en el capítulo sobre textos.

</details>

**3.** Este programa tiene dos errores. Descubre cuáles son antes de ejecutarlo.

```velo fail
prnt("Me gusta programar")
print("Un error más aquí")
```

```out
error: 'prnt' no está definido (¿quisiste decir 'print'?)
  --> main.velo:1:1
   1 | prnt("Me gusta programar")
     | ^
   2 | print("Un error más aquí")
```

<details><summary>Ver la respuesta del 3</summary>

El nombre de la función está mal escrito: es `print`, no `prnt`. Y el segundo error es el propio texto del ejercicio: solo hay uno. Desconfía siempre de lo que te cuentan sobre un programa y compruébalo tú mismo.

</details>

## Resumen

- `print(...)` muestra valores. Los textos van entre comillas, los números no.
- El programa se ejecuta de arriba abajo.
- `#` empieza un comentario.
- Los mensajes de error dicen qué pasó y dónde. Lee antes de tocar.
