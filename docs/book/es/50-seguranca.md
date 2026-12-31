# Seguridad

Un día alguien va a usar tu programa de una forma que no imaginaste. A veces por error, a veces a propósito. Este capítulo cambia la pregunta de "¿funciona?" a "**¿qué pasa si alguien intenta romperlo?**".

## La mentalidad

Tres ideas valen por todas las técnicas:

1. **Nada que viene de fuera es confiable.** Campos, archivos, direcciones, respuestas de otros servidores.
2. **El mínimo de poder.** Cada parte solo puede hacer lo que necesita. Un programa que lee informes no necesita borrar archivos.
3. **Capas.** Toda defensa falla un día. Ten otra detrás.

## Comprobar la entrada

Di qué está **permitido**, y rechaza el resto. Listar lo prohibido no termina nunca:

```velo
use regex
fn nombre_de_archivo(s) {
  if s is str and regex.test(r"^[\w-]{1,40}\.(txt|csv)$", s) { return s }
  throw Error("nombre no permitido")
}
for s in ["notas.txt", "../../claves.txt", "a.exe", ""] {
  try { print("aceptado:", nombre_de_archivo(s)) } catch e { print("rechazado:", repr(s)) }
}
```

```out
aceptado: notas.txt
rechazado: "../../claves.txt"
rechazado: "a.exe"
rechazado: ""
```

`../../claves.txt` es un truco viejo: subir carpetas hasta un archivo que no debería leerse.

## Datos que se convierten en código

La familia de ataques más común ocurre cuando los **datos** de alguien se mezclan con **código** tuyo. Ya vimos el XSS en el capítulo 41. Lo mismo pasa con las bases de datos:

```velo
fn consulta_mala(nombre) = "SELECT * FROM alumnos WHERE nombre = '{nombre}'"
print(consulta_mala("Ana"))
print(consulta_mala("x' OR '1'='1"))
```

```out
SELECT * FROM alumnos WHERE nombre = 'Ana'
SELECT * FROM alumnos WHERE nombre = 'x' OR '1'='1'
```

La segunda consulta devuelve todos los alumnos. El visitante escribió un pedazo de tu programa. La cura es siempre la misma: **mantén datos y código separados**. Las bases de datos aceptan `WHERE nombre = ?` y reciben el valor aparte. Las páginas usan `escape_html` o `dom.text`. Y los comandos del sistema reciben listas de argumentos, y no un texto armado.

## Revolver no es proteger

El cifrado de César, del capítulo 10, tiene 26 claves. Una computadora las prueba todas antes de que parpadees. Y ni siquiera necesita probarlas: la letra más común en español es la E.

```velo
fn cifrar(t, k) = t.chars().map(c => c in "a"..="z" ? chr((ord(c) - 97 + k + 26) % 26 + 97) : c).join("")
let secreto = cifrar("el secreto esta en el cajon de la mesa verde de la sala", 11)
print(secreto)

fn romper(t) {
  var cuantos = {}
  for c in t { if c != " " { cuantos[c] = (cuantos[c] ?? 0) + 1 } }
  let mas_comun = max(keys(cuantos), key: c => cuantos[c])
  return cifrar(t, ord("e") - ord(mas_comun))
}
print(romper(secreto))
```

```out
pw dpncpez pdel py pw nluzy op wl xpdl gpcop op wl dlwl
el secreto esta en el cajon de la mesa verde de la sala
```

La lección, que todo profesional repite: **nunca inventes tu propia criptografía**. Usa la que miles de especialistas intentaron romper y no pudieron.

## Criptografía de verdad

```velo live
use crypto

let caja = crypto.encrypt("El tesoro está bajo el mango", "frase larga que solo yo conozco")
print("guardado:", caja[0:44] + "...")
print("abierto: ", crypto.decrypt(caja, "frase larga que solo yo conozco"))
try { crypto.decrypt(caja, "a ver si acierto") } catch e { print("clave equivocada: no se abre") }
```

Ejecútalo dos veces y mira: el mismo mensaje genera cajas diferentes. Quien lo intercepta no descubre ni que repetiste el mensaje. Y, si alguien altera un solo carácter, la caja no se abre.

Ahora todo el secreto está en la **clave**. Un candado perfecto con la llave debajo del tapete no protege nada.

## Contraseñas

Nunca guardes contraseñas. Ni cifradas. Guarda una **huella digital** lenta de calcular, desde la que no se puede volver:

```velo term live
use crypto
let guardado = crypto.hash_password("caballo bateria grapa correcto")
print(guardado[0:40] + "...")
print(crypto.verify_password("caballo bateria grapa correcto", guardado))
print(crypto.verify_password("123456", guardado))
```

¿Por qué lenta? Quien entra una vez no nota una décima de segundo. Quien quiere probar mil millones de contraseñas se rinde.

Una huella digital común, como SHA-256, es excelente para saber si un archivo cambió, pero demasiado rápida para contraseñas:

```velo
use crypto
print(crypto.sha256("contrato versión 1")[0:24])
print(crypto.sha256("contrato versión 2")[0:24])
```

```out
9a157019a4701f31c413cf56
1998ab5428688908e80915f5
```

Una cifra diferente, y todo cambia.

### ¿Qué contraseña es fuerte?

Lo que cuenta es el número de posibilidades, y no la presencia de símbolos:

```velo
fn anios(posibilidades) = posibilidades / 1e10 / 3600 / 24 / 365
print("8 letras minúsculas:     {anios(26.0 ** 8) * 365 * 24 * 3600:.0f} segundos")
print("8 con símbolos:          {anios(95.0 ** 8) * 365:.0f} días")
print("4 palabras al azar:      {anios(7776.0 ** 4) * 365:.1f} días")
print("6 palabras al azar:      {anios(7776.0 ** 6):.0f} años")
```

```out
8 letras minúsculas:     21 segundos
8 con símbolos:          8 días
4 palabras al azar:      4.2 días
6 palabras al azar:      701021 años
```

La cuenta supone diez mil millones de intentos por segundo. La longitud le gana a la rareza. Y usa una contraseña diferente en cada lugar, con un gestor.

## Secretos fuera del código

```velo static
use env
let clave = env.get("CLAVE_API") ?? panic("Define CLAVE_API antes de ejecutar")
```

Una clave escrita en el código termina en el repositorio, y hay robots que rastrean los repositorios públicos en busca de ellas, minutos después de la publicación. Si eso pasa, borrarla no basta: el historial la guarda. **Cambia la clave.**

Y todo lo que está en una página es público. No existe el secreto en un código que se ejecuta en el navegador de otros.

## Azar previsible

`random` sirve para juegos. Sigue una cuenta, y quien descubre la cuenta prevé el próximo número. Para secretos, usa el azar del sistema:

```velo live
use crypto
print(crypto.token(16))
```

## Personas

La mayoría de las intrusiones no rompe ningún código. Alguien recibe un mensaje urgente y entrega la contraseña. Diseña tus programas para gente cansada y distraída: avisos claros, pasos que se deshacen y nada que obligue a apagar la protección para trabajar.

Y respeta a quien lo usa. No pidas lo que no necesitas, di qué guardas y por qué, y bórralo cuando te lo pidan. El dato que no tienes no se puede filtrar.

## Una lista para antes de publicar

- [ ] Toda entrada se comprueba en el servidor, y no solo en la pantalla.
- [ ] El texto de fuera nunca se convierte en HTML, consulta o comando.
- [ ] Contraseñas con `hash_password`, secretos fuera del código.
- [ ] Conexión con `https`.
- [ ] Límite de intentos de entrada.
- [ ] Los mensajes de error no cuentan detalles internos.
- [ ] Las bibliotecas están actualizadas.
- [ ] Existe una copia de seguridad, y alguien ya probó restaurarla.

## Ejercicios

**1.** ¿Qué hay de malo en mostrar "contraseña incorrecta para ana@ejemplo.com"?

<details><summary>Ver la respuesta</summary>

El mensaje confirma que esa dirección tiene cuenta. Quien ataca descubre direcciones válidas probando. Mejor: "correo o contraseña incorrectos".

</details>

**2.** Escribe un generador de frases secretas con cinco palabras de una lista, usando el azar seguro.

<details><summary>Ver la respuesta</summary>

```velo live
use crypto
let palabras = ["ventana", "viento", "tambor", "mango", "puente", "faro", "leña", "tigre", "nube", "clavo", "campana", "arena", "botón", "sendero", "coral", "maíz"]
print([palabras[b % len(palabras)] for b in crypto.random_bytes(5)].join(" "))
```

Con solo 16 palabras hay poco más de un millón de frases. Las listas de verdad tienen 7776.

</details>

**3.** Una tienda recibe del navegador el pedido `{producto: 7, precio: 1.00}`. ¿Cuál es el problema?

<details><summary>Ver la respuesta</summary>

Quien compra puede cambiar el precio antes de enviarlo. El navegador debe mandar **el producto y la cantidad**, y el servidor busca el precio. Nada que valga dinero se decide del lado de fuera.

</details>

## Resumen

- Desconfía de la entrada, da el mínimo de poder, ten capas.
- Nunca mezcles datos con código.
- No inventes criptografía. Las contraseñas se convierten en huellas digitales lentas.
- Secretos fuera del código, y el mínimo de datos sobre las personas.
