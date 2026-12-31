# Enums y tipos

Cuanto antes aparece un error, más barato es. El mejor momento es antes de que el programa se ejecute. Este capítulo muestra cómo describir tus datos con tanta claridad que ciertos errores se vuelven imposibles.

## Enums: una lista cerrada de opciones

Imagina guardar la situación de un pedido en un texto: `"pagado"`, `"enviado"`. Un día alguien escribe `"Pagado"`, otro escribe `"pg"`, y los `if` dejan de funcionar en silencio. Un **enum** declara todas las opciones posibles:

```velo
enum Situacion { Nuevo, Pagado, Enviado, Entregado }

let pedido = Situacion.Pagado
print(pedido)
print(pedido.name, pedido.value)
print(pedido == Situacion.Pagado)
for s in Situacion.values() { print(s.name, end: " ") }
print()
```

```out
Situacion.Pagado
Pagado 1
true
Nuevo Pagado Enviado Entregado
```

Equivocarse en el nombre es ahora un error que se ve:

```velo fail
enum Situacion { Nuevo, Pagado, Enviado, Entregado }
fn mostrar(s: Situacion) = "Pedido {s.name}"
print(mostrar(Situacion.Pagado))
print(mostrar("pagado"))
```

```out
Pedido Pagado
Runtime error: 's' debería ser Situacion pero recibió str "pagado"
  --> main.velo:2
```

Los enums y `match` forman una pareja natural:

```velo
enum Situacion { Nuevo, Pagado, Enviado, Entregado }

fn siguiente(s: Situacion) = match s {
  Situacion.Nuevo => Situacion.Pagado
  Situacion.Pagado => Situacion.Enviado
  Situacion.Enviado => Situacion.Entregado
  Situacion.Entregado => nil
}

var s: Situacion? = Situacion.Nuevo
while s != nil {
  print(s.name)
  s = siguiente(s)
}
```

```out
Nuevo
Pagado
Enviado
Entregado
```

### Máquinas de estados

El programa de arriba es una **máquina de estados**: algo que está siempre en una situación, de un conjunto conocido, y solo cambia por caminos permitidos. Los semáforos, los ascensores, los enemigos de los juegos y los formularios son máquinas de estados. Dibujar los estados y las flechas en papel antes de programar evita la mayor parte de los defectos de esos programas.

```velo
enum Puerta { Abierta, Cerrada, Bloqueada }

let caminos = {
  "Cerrada abrir": Puerta.Abierta,
  "Abierta cerrar": Puerta.Cerrada,
  "Cerrada bloquear": Puerta.Bloqueada,
  "Bloqueada desbloquear": Puerta.Cerrada,
}

fn actuar(estado, accion) = caminos["{estado.name} {accion}"] ?? estado

var puerta = Puerta.Cerrada
for accion in ["bloquear", "abrir", "desbloquear", "abrir", "bloquear"] {
  let antes = puerta
  puerta = actuar(puerta, accion)
  print("{accion:<11} {antes.name:<9} -> {puerta.name}{antes == puerta ? "  (no pasa nada)" : ""}")
}
```

```out
bloquear    Cerrada   -> Bloqueada
abrir       Bloqueada -> Bloqueada  (no pasa nada)
desbloquear Bloqueada -> Cerrada
abrir       Cerrada   -> Abierta
bloquear    Abierta   -> Abierta  (no pasa nada)
```

Bloquear una puerta abierta no hace nada, porque no hay una flecha para eso.

## Tipos que describen

Ya escribiste `n: int`. El vocabulario de los tipos va más lejos:

| Escribe | Quiere decir |
|---|---|
| `[str]` | una lista de textos |
| `int?` | un entero o `nil` |
| `int \| str` | un entero o un texto |
| `Cuenta` | un objeto de la clase `Cuenta` |
| `type Nombre = ...` | un apodo para un tipo |

```velo
type Codigo = int | str

fn buscar(nombres: [str], objetivo: str) -> int? {
  let i = nombres.index_of(objetivo)
  return i < 0 ? nil : i
}
fn etiqueta(c: Codigo) -> str = "#{c}"

print(buscar(["Ana", "Beto"], "Beto"))
print(buscar(["Ana", "Beto"], "Zeca"))
print(etiqueta(42), etiqueta("A7"))
```

```out
1
nil
#42 #A7
```

El `int?` avisa a quien usa la función: "puede que no lo encuentre, prepárate". Esa información quedaría escondida sin el tipo.

## El verificador de tipos

Antes de ejecutar, VelloScript busca combinaciones que nunca funcionarían y avisa:

```velo static
fn area(l: int, a: int) -> int = l * a
let nombre = "Ana"
print(area(nombre, 3))
```

Al ejecutar `velo check programa.velo`, la respuesta es un aviso con la línea, el argumento `l`, el tipo esperado `int` y el recibido `str`. El programa ni siquiera tuvo que llegar a ese punto. En un proyecto grande, eso equivale a tener a alguien revisando cada llamada de función.

### Cuándo escribir los tipos

- En **funciones que usarán otros**: sí. El tipo es la documentación que nunca envejece.
- En **campos de clases**: casi siempre.
- En **variables locales**: rara vez. `let total = 0` ya lo dice todo.
- En **experimentos rápidos**: déjalo para después.

## Hacer imposible lo equivocado

El mejor uso de los tipos es elegir una forma de datos en la que el estado absurdo **no quepa**. Compara:

```velo static
# Puede decir que está cargando y también que hubo un error. ¿Qué hacer en ese caso?
class Pantalla { cargando = false; error = ""; datos = nil }
```

```velo
class Cargando {}
class Fallo { motivo: str }
class Lista { datos: [str] }
type Pantalla = Cargando | Fallo | Lista

fn dibujar(p: Pantalla) = match p {
  Cargando => "Espera..."
  Fallo f => "Algo salió mal: {f.motivo}"
  Lista l => "Llegaron {len(l.datos)} elementos"
}

print(dibujar(Cargando()))
print(dibujar(Fallo("sin internet")))
print(dibujar(Lista(["a", "b"])))
```

```out
Espera...
Algo salió mal: sin internet
Llegaron 2 elementos
```

Ahora una pantalla es **una** de las tres cosas, y cada una solo tiene los campos que tienen sentido para ella.

## Ejercicios

**1.** Crea un enum `Palo` y una función que diga si el palo es rojo.

<details><summary>Ver la respuesta</summary>

```velo
enum Palo { Corazones, Diamantes, Treboles, Picas }
fn rojo(p: Palo) -> bool = p in [Palo.Corazones, Palo.Diamantes]
for p in Palo.values() { print(p.name, rojo(p)) }
```

```out
Corazones true
Diamantes true
Treboles false
Picas false
```

</details>

**2.** Haz un semáforo con un enum y la función `siguiente`. Simula siete cambios.

<details><summary>Ver la respuesta</summary>

```velo
enum Luz { Verde, Amarilla, Roja }
fn siguiente(l: Luz) -> Luz = Luz.values()[(l.value + 1) % 3]
var luz = Luz.Roja
for _ in 0..7 { print(luz.name, end: " "); luz = siguiente(luz) }
print()
```

```out
Roja Verde Amarilla Roja Verde Amarilla Roja
```

</details>

**3.** Una forma de pago puede ser efectivo (con cuánto se paga), tarjeta (con número de cuotas) o transferencia (sin nada más). Descríbelo con clases y un `type`, y escribe `describir(p)`.

<details><summary>Ver la respuesta</summary>

```velo
class Efectivo { paga_con = 0.0 }
class Tarjeta { cuotas = 1 }
class Transferencia {}
type Pago = Efectivo | Tarjeta | Transferencia

fn describir(p: Pago, valor: float) = match p {
  Efectivo e => "Efectivo, llevar $ {e.paga_con - valor:.2f} de cambio"
  Tarjeta t => "Tarjeta en {t.cuotas} cuotas de $ {valor / t.cuotas:.2f}"
  Transferencia => "Transferencia de $ {valor:.2f}"
}
for p in [Efectivo(100), Tarjeta(3), Transferencia()] { print(describir(p, 87.6)) }
```

```out
Efectivo, llevar $ 12.40 de cambio
Tarjeta en 3 cuotas de $ 29.20
Transferencia de $ 87.60
```

</details>

## Resumen

- Un enum es una lista cerrada de opciones. Con `match`, forma máquinas de estados claras.
- `?` marca lo que puede faltar, `|` junta tipos, `type` da apodos.
- Elige formas de datos en las que lo absurdo no quepa.
