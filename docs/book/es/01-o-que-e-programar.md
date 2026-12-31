# Qué es programar

Programar es escribir instrucciones para que una computadora haga algo por ti. Solo eso. El resto de este libro enseña a escribir buenas instrucciones, primero muy pequeñas y después programas enteros: juegos, análisis de datos, páginas, aplicaciones y hasta un pequeño lenguaje de programación.

No necesitas saber nada antes de empezar. Tampoco necesitas ser bueno en matemáticas: quien suma, resta y tiene paciencia ya tiene lo necesario. Lo que falte aparece por el camino, en el momento en que sea útil.

## Una computadora hace solo tres cosas

Por dentro, una computadora guarda números, hace cuentas con ellos y compara uno con otro. Lo hace miles de millones de veces por segundo y nunca se cansa, pero no entiende nada de lo que está haciendo. Una foto, una canción y un mensaje son, para ella, largas filas de números.

La inteligencia está en quien escribe las instrucciones. Cuando un juego parece listo, es porque alguien pensó en cada situación y escribió qué hacer en cada una.

## Algoritmo: la receta

Un **algoritmo** es una secuencia de pasos que resuelve un problema. Una receta de pastel es un algoritmo. El camino de tu casa a la escuela también.

Este es un algoritmo para encontrar el número mayor de una lista escrita en papel:

1. Mira el primer número y guárdalo en la memoria como "el mayor hasta ahora".
2. Mira el número siguiente.
3. Si es mayor que el guardado, guárdalo en lugar del anterior.
4. Si todavía quedan números, vuelve al paso 2.
5. Listo: el número guardado es el mayor.

Fíjate en tres cosas. Cada paso es simple. El orden importa. Y los pasos sirven para cualquier lista, no solo para una. Un buen algoritmo tiene esas tres cualidades.

Ahora mira la misma receta en VelloScript. No te preocupes por entender cada signo: lee como quien lee un letrero en otro idioma e intenta reconocer los pasos. Después pulsa **Ejecutar**.

```velo
let numeros = [12, 45, 7, 89, 23]
var mayor = numeros[0]

for numero in numeros {
  if numero > mayor {
    mayor = numero
  }
}

print("El mayor es", mayor)
```

```out
El mayor es 89
```

Acabas de ejecutar tu primer programa. En la ventana que se abrió, cambia los números de la primera línea por otros y ejecútalo de nuevo. Tocar el código es la mejor forma de aprender, y nada de lo que hagas ahí estropea el libro.

## Una historia muy corta

Saber de dónde vienen las cosas ayuda a entender por qué son como son.

**Antes de las máquinas.** La palabra algoritmo viene del nombre de Al-Juarismi, un matemático que vivió en Bagdad en el siglo IX y escribió sobre cómo hacer cuentas paso a paso.

**1843.** Ada Lovelace publicó unas notas sobre la Máquina Analítica, una computadora mecánica que Charles Babbage diseñó y que nunca se terminó. En las notas había una secuencia de pasos para que la máquina calculara los números de Bernoulli. Mucha gente la considera el primer programa publicado.

**1936.** Alan Turing describió, en papel, una máquina imaginaria capaz de ejecutar cualquier algoritmo. Las computadoras de hoy, del reloj al servidor, siguen esa misma idea.

**Años 1940.** Aparecieron las primeras computadoras electrónicas, que ocupaban salas enteras. Programar era conectar cables o escribir números, uno para cada instrucción.

**1952.** Grace Hopper hizo un programa que traducía instrucciones escritas de un modo más humano a los números de la máquina. Esa familia de programas recibió el nombre de **compilador**.

**De 1957 en adelante.** Llegaron los lenguajes de programación: Fortran, para cálculos, y después COBOL, C, Python, JavaScript y cientos más. Cada generación dejó a las personas más lejos de los cables y más cerca de las ideas.

VelloScript, que vas a usar aquí, forma parte de esa historia. Es un lenguaje compilado, con reglas simples para quien empieza y recursos modernos para quien avanza.

## Qué pasa cuando ejecutas un programa

El texto que escribes se llama **código fuente**. La computadora no entiende ese texto directamente. Por eso existe un camino:

1. Tú escribes el código.
2. El **compilador** de VelloScript lee todo y busca errores. Si encuentra uno, muestra la línea y lo explica.
3. Si todo está bien, traduce el código a una forma que la máquina puede ejecutar.
4. El programa se ejecuta y muestra el resultado.

Eso lleva unas milésimas de segundo. Mira el paso 2 en acción: en este programa falta una letra en el nombre de la variable.

```velo fail
let mensaje = "Buenos días"
print(mensje)
```

```out
error: 'mensje' no está definido (¿quisiste decir 'mensaje'?)
  --> main.velo:2:7
   1 | let mensaje = "Buenos días"
   2 | print(mensje)
     |       ^
```

El compilador no solo lo rechazó, sino que sugirió el arreglo. Los mensajes de error son ayuda, no un regaño. Quien programa todos los días ve decenas de ellos. El secreto es leerlos con calma: **qué** pasó, **en qué línea** y **qué** sugieren.

## Cómo estudiar con este libro

Los capítulos siguen un orden. Cada uno usa solo lo que enseñaron los anteriores, así que conviene no saltarse nada. El camino es este:

- **Partes 1 a 3:** valores, decisiones, repeticiones, funciones y colecciones. Con ellas ya resuelves muchos problemas.
- **Partes 4 y 5:** objetos, organización de programas, algoritmos y estructuras de datos.
- **Partes 6 y 7:** archivos, internet, datos, pantallas y juegos.
- **Parte 8:** temas avanzados, como rendimiento, paralelismo, inteligencia artificial y creación de lenguajes.

Tres consejos de quien ya enseñó a mucha gente:

- **Escribe los programas a mano.** Copiar y pegar es rápido, pero los dedos le enseñan a la cabeza.
- **Cambia algo en cada ejemplo.** Pregunta "¿y si...?" y prueba la respuesta.
- **Intenta los ejercicios antes de abrir la respuesta.** Equivocarse y corregir es la parte en que se aprende.

## Ejercicios

**1.** Escribe en papel, en español, el algoritmo para cambiar una bombilla quemada. Después pídele a alguien que siga exactamente lo que está escrito, sin adivinar nada. ¿Qué faltó?

**2.** Escribe un algoritmo para encontrar el número **menor** de una lista. Compáralo con el del mayor: ¿cuántas palabras cambiaron?

**3.** Cambia el programa del comienzo del capítulo para que muestre el número menor.

<details><summary>Ver la respuesta del 3</summary>

```velo
let numeros = [12, 45, 7, 89, 23]
var menor = numeros[0]

for numero in numeros {
  if numero < menor {
    menor = numero
  }
}

print("El menor es", menor)
```

```out
El menor es 7
```

Solo tenía que cambiar la comparación, de `>` a `<`. Cambiar también el nombre de la variable mantiene honesto el programa: `mayor` guardando el número menor confundiría a quien lo leyera.

</details>

## Resumen

- Programar es escribir instrucciones precisas.
- Un algoritmo es una secuencia de pasos simples, en orden, que resuelve un tipo de problema.
- El compilador traduce tu código y avisa de los errores antes de que el programa se ejecute.
