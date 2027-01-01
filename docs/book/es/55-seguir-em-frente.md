# Seguir adelante

Empezaste mostrando "Hola, mundo" y terminaste creando un lenguaje. En el medio, contaste, repetiste, ordenaste, dibujaste, probaste y le enseñaste a un programa a aprender. Este último capítulo trata de lo que no cabe en ninguno de los otros: el oficio.

## El código es para personas

La computadora acepta cualquier cosa que sea correcta. Las personas, no. Y la persona que más va a leer tu código eres tú, dentro de seis meses, sin acordarte de nada.

Compara:

```velo
fn p(l) { var r = 0; for i in l { if i[1] > 0 { r += i[0] * i[1] } }; return r }
print(p([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

```velo
# el cliente quitó del carrito los artículos con cantidad cero
fn total_del_carrito(articulos) = articulos.filter(([_precio, cantidad]) => cantidad > 0).map(([precio, cantidad]) => precio * cantidad).sum()
print(total_del_carrito([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

- Los **nombres** dicen qué es la cosa. Si es difícil ponerle nombre, quizá haga demasiadas cosas.
- Las **funciones** hacen una sola cosa.
- Los **comentarios** explican el **porqué**. El código ya dice el qué.
- **Borra** lo que no se usa. El historial lo guarda.
- **Sigue el estilo** del lugar donde estás, aunque prefieras otro.

## Git: la máquina del tiempo

`trabajo_final_v2_ahora_si.velo`. Todo el mundo lo hizo alguna vez. **git** guarda cada versión del proyecto, con fecha, autor y motivo:

```sh
git init                          # empezar a seguir la carpeta
git add .                         # elegir lo que entra
git commit -m "Suma los gastos por categoría"
git log --oneline                 # la historia
git diff                          # ¿qué cambié desde la última versión?
```

Y permite experimentar sin miedo:

```sh
git switch -c idea-loca           # una rama, para intentar
git switch main                   # volver: la versión buena está intacta
git merge idea-loca               # ¿salió bien? júntala
```

Guarda **poco y siempre**, con mensajes que completen la frase "este cambio...". Con un servicio como GitHub, la copia queda también fuera de tu computadora, y otras personas pueden proponer mejoras.

## Leer código de otros

Los escritores leen. Los músicos escuchan. Los programadores, extrañamente, leen poco. Abre un proyecto que te guste y busca dónde empieza, sigue un solo camino, cambia algo y mira qué se rompe. El propio VelloScript es abierto, y muchas de sus bibliotecas [están escritas en VelloScript](https://github.com/iagolirapasssos/velo-lang/tree/main/libs).

## Trabajar con asistentes de IA

Escriben código deprisa, y eso no disminuye el valor de lo que aprendiste. Lo aumenta. Alguien tiene que saber **qué pedir**, darse cuenta de cuándo la respuesta está mal y entender lo que sale al público con su nombre.

- Pide explicaciones, y no solo respuestas. "¿Por qué esto es O(n²)?" enseña más que "hazlo rápido".
- Lee cada línea antes de aceptarla. Si no la entendiste, todavía no es tuya.
- Ejecuta las pruebas. Un texto seguro de sí mismo no es una demostración.
- Mientras aprendes, intenta **antes** de preguntar. El esfuerzo es lo que fija.

## Atascarse es parte del camino

Todo programador, con cualquier experiencia, pasa buena parte del día sin saber por qué algo no funciona. La diferencia está en lo que hace con eso:

1. Lee el mensaje. Otra vez, despacio.
2. Di en voz alta lo que el programa **debería** hacer, línea por línea. Mucha gente se lo explica a un patito de goma. Funciona.
3. Divide por la mitad: ¿hasta dónde está bien?
4. Sal. Toma agua, camina. Asombra cuántos defectos se resuelven lejos de la pantalla.
5. Pide ayuda, contando lo que intentaste.

## Qué hacer ahora

Elige **un** proyecto que te importe. No el más impresionante: el que usarías. Un control para tu equipo, un sitio para la tienda de la familia, un juego para tu hermano. Los proyectos con dueño de verdad enseñan lo que ningún libro enseña.

Algunas direcciones, si quieres ir a fondo en una:

| Si te gustó | Continúa por |
|---|---|
| algoritmos (Parte 5) | olimpiadas y desafíos de programación |
| datos (Parte 6) | estadística, bases de datos, visualización |
| pantallas y juegos (Parte 7) | diseño, física, [3D](../3d.html), sonidos |
| el capó (Parte 8) | sistemas operativos, redes, compiladores |
| máquinas | robótica y electrónica, con la biblioteca `robotics` |
| ciencia | las bibliotecas de [física, química y biología](../velo-libs.html) |

Y enseña. Explicarle un bucle a alguien que nunca vio uno es la mejor prueba de que entendiste los bucles.

## Un último programa

```velo
let camino = ["variables", "decisiones", "bucles", "funciones", "estructuras", "algoritmos", "pantallas", "seguridad", "lenguajes"]
for i, paso in camino { print("  " * i + "└ " + paso) }
print("\nY ahora, ¿qué vas a crear?")
```

```out
└ variables
  └ decisiones
    └ bucles
      └ funciones
        └ estructuras
          └ algoritmos
            └ pantallas
              └ seguridad
                └ lenguajes

Y ahora, ¿qué vas a crear?
```

Fue un placer caminar contigo. Buenos programas.
