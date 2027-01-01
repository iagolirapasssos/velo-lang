# Crear tu propio lenguaje

En el primer capítulo dijimos que un compilador traduce lo que escribes. Parecía magia. Ahora tienes todo lo que hace falta para hacer esa magia: textos, listas, recursión, árboles, mapas y clases. Vamos a crear un lenguaje en poco más de cien líneas.

## El plan

Todo lenguaje pasa por tres etapas:

```
"2 + 3 * 4"  ->  [2, +, 3, *, 4]  ->     +      ->  14
   texto            palabras           2    *
                                          3   4
                                        árbol
```

1. El **analizador léxico** corta el texto en pedazos, los *tokens*.
2. El **analizador sintáctico** arma el árbol, respetando la precedencia.
3. El **intérprete** recorre el árbol y calcula.

## Etapa 1: cortar

```velo
use regex

fn cortar(fuente) {
  let pedazos = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|[-+*/()<>={},]|\S", fuente)
  return pedazos.map(p => match p[0] {
    "0"..="9" => {tipo: "numero", valor: float(p)}
    "a"..="z" | "A"..="Z" | "_" => {tipo: "nombre", valor: p}
    _ => {tipo: "simbolo", valor: p}
  })
}
print(cortar("area = 3.5 * (lado + 2)").map(t => t.valor))
print(cortar("x1 >= 10").map(t => t.tipo))
```

```out
["area", "=", 3.5, "*", "(", "lado", "+", 2, ")"]
["nombre", "simbolo", "numero"]
```

La expresión regular es una lista de formatos separados por `|`. Gana el primero que encaja.

## Etapa 2: armar el árbol

El desafío es la precedencia. La solución es elegante: **una función para cada nivel**. La suma está hecha de multiplicaciones, y la multiplicación está hecha de valores. Cada función llama a la de abajo:

```velo
use regex
fn cortar(fuente) = regex.find_all(r"\d+(?:\.\d+)?|[-+*/()]", fuente)

class Lector {
  ts = []
  i = 0
  fn ver() = self.i < len(self.ts) ? self.ts[self.i] : nil
  fn tomar() { let t = self.ver(); self.i += 1; return t }

  fn suma() {
    var izq = self.producto()
    while self.ver() in ["+", "-"] { izq = [self.tomar(), izq, self.producto()] }
    return izq
  }
  fn producto() {
    var izq = self.valor()
    while self.ver() in ["*", "/"] { izq = [self.tomar(), izq, self.valor()] }
    return izq
  }
  fn valor() {
    let t = self.tomar()
    if t == "(" {
      let dentro = self.suma()          # la recursión que permite paréntesis dentro de paréntesis
      if self.tomar() != ")" { throw Error("faltó cerrar el paréntesis") }
      return dentro
    }
    if t == "-" { return ["-", 0, self.valor()] }
    return float(t)
  }
}

print(Lector(cortar("2 + 3 * 4")).suma())
print(Lector(cortar("(2 + 3) * 4")).suma())
```

```out
["+", 2, ["*", 3, 4]]
["*", ["+", 2, 3], 4]
```

Mira los dos árboles. La precedencia se convirtió en **profundidad**: lo que está más al fondo se calcula primero.

## Etapa 3: calcular

Recorrer el árbol es una función recursiva de cuatro líneas:

```velo
fn calcular(nodo) {
  if nodo is not list { return nodo }
  let a = calcular(nodo[1])
  let b = calcular(nodo[2])
  return match nodo[0] { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b }
}
print(calcular(["+", 2, ["*", 3, 4]]), calcular(["*", ["+", 2, 3], 4]))
```

```out
14 20
```

Acabas de hacer una calculadora mejor que las de bolsillo. Falta poco para un lenguaje.

## El lenguaje Chispa

Variables, condiciones, repetición y funciones. Con eso se puede calcular cualquier cosa que una computadora pueda calcular. Este es un programa en **Chispa**, nuestro lenguaje:

```
funcion factorial(n) {
  si n < 2 { devuelve 1 }
  devuelve n * factorial(n - 1)
}
i = 1
mientras i <= 5 {
  muestra factorial(i)
  i = i + 1
}
```

Y aquí está Chispa entero:

```velo
use regex

# ---------- 1. cortar
fn cortar(fuente) = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|\S", fuente) + ["<fin>"]

# ---------- 2. armar el árbol
class Lector {
  ts = []
  i = 0
  fn ver() = self.ts[self.i]
  fn tomar() { self.i += 1; return self.ts[self.i - 1] }
  fn exigir(t) { let v = self.tomar(); if v != t { throw Error("esperaba '{t}' y encontré '{v}'") } }

  fn programa() {
    var ordenes = []
    while self.ver() != "<fin>" { ordenes.append(self.orden()) }
    return ordenes
  }
  fn bloque() {
    self.exigir("\{")
    var ordenes = []
    while self.ver() != "}" { ordenes.append(self.orden()) }
    self.exigir("}")
    return ordenes
  }
  fn orden() {
    let t = self.tomar()
    if t == "muestra" { return {op: "muestra", valor: self.comparacion()} }
    if t == "devuelve" { return {op: "devuelve", valor: self.comparacion()} }
    if t == "mientras" { return {op: "mientras", prueba: self.comparacion(), cuerpo: self.bloque()} }
    if t == "si" {
      let prueba = self.comparacion()
      let entonces = self.bloque()
      var sino = []
      if self.ver() == "sino" { self.tomar(); sino = self.bloque() }
      return {op: "si", prueba, entonces, sino}
    }
    if t == "funcion" {
      let nombre = self.tomar()
      return {op: "funcion", nombre, parametros: self.lista(fn() => self.tomar()), cuerpo: self.bloque()}
    }
    if self.ver() == "=" { self.tomar(); return {op: "guardar", nombre: t, valor: self.comparacion()} }
    throw Error("no entendí '{t}'")
  }
  fn lista(leer) {
    var elementos = []
    self.exigir("(")
    while self.ver() != ")" { elementos.append(leer()); if self.ver() == "," { self.tomar() } }
    self.exigir(")")
    return elementos
  }
  fn nivel(simbolos, abajo) {
    var izq = abajo()
    while self.ver() in simbolos { izq = {op: "cuenta", signo: self.tomar(), izq, der: abajo()} }
    return izq
  }
  fn comparacion() = self.nivel(["<", ">", "<=", ">=", "==", "!="], fn() => self.suma())
  fn suma() = self.nivel(["+", "-"], fn() => self.producto())
  fn producto() = self.nivel(["*", "/", "%"], fn() => self.valor())
  fn valor() {
    let t = self.tomar()
    if t == "(" { let v = self.comparacion(); self.exigir(")"); return v }
    if t[0] in "0"..="9" { return {op: "numero", valor: float(t)} }
    if self.ver() == "(" { return {op: "llamar", nombre: t, argumentos: self.lista(fn() => self.comparacion())} }
    return {op: "nombre", nombre: t}
  }
}

# ---------- 3. ejecutar
class Devolver { valor = nil }

fn contar(signo, a, b) = match signo {
  "+" => a + b, "-" => a - b, "*" => a * b, "/" => a / b, "%" => a % b,
  "<" => a < b, ">" => a > b, "<=" => a <= b, ">=" => a >= b, "==" => a == b, _ => a != b
}

fn calcular(nodo, vars, funciones) = match nodo.op {
  "numero" => nodo.valor
  "nombre" => vars[nodo.nombre] ?? fallar("'{nodo.nombre}' todavía no tiene valor")
  "cuenta" => contar(nodo.signo, calcular(nodo.izq, vars, funciones), calcular(nodo.der, vars, funciones))
  _ => llamar(nodo, vars, funciones)
}
fn fallar(mensaje) { throw Error(mensaje) }

fn llamar(nodo, vars, funciones) {
  let f = funciones[nodo.nombre] ?? fallar("no conozco la función '{nodo.nombre}'")
  var locales = {}                                       # cada llamada tiene sus propias variables
  for i, p in f.parametros { locales[p] = calcular(nodo.argumentos[i], vars, funciones) }
  let r = ejecutar(f.cuerpo, locales, funciones)
  return r is Devolver ? r.valor : 0
}

fn ejecutar(ordenes, vars, funciones) {
  for o in ordenes {
    if o.op == "guardar" { vars[o.nombre] = calcular(o.valor, vars, funciones) }
    else if o.op == "muestra" { print(calcular(o.valor, vars, funciones)) }
    else if o.op == "devuelve" { return Devolver(calcular(o.valor, vars, funciones)) }
    else if o.op == "funcion" { funciones[o.nombre] = o }
    else if o.op == "si" {
      let r = ejecutar(calcular(o.prueba, vars, funciones) ? o.entonces : o.sino, vars, funciones)
      if r is Devolver { return r }
    } else if o.op == "mientras" {
      while calcular(o.prueba, vars, funciones) {
        let r = ejecutar(o.cuerpo, vars, funciones)
        if r is Devolver { return r }
      }
    }
  }
  return nil
}

fn chispa(fuente) {
  try { ejecutar(Lector(cortar(fuente)).programa(), {}, {}) } catch e { print("Error en Chispa:", e.message) }
}

chispa(r"""
funcion factorial(n) {
  si n < 2 { devuelve 1 }
  devuelve n * factorial(n - 1)
}
i = 1
mientras i <= 5 {
  muestra factorial(i)
  i = i + 1
}
""")
chispa("muestra 2 + x")
chispa("muestra (2 + 3")
```

```out
1
2
6
24
120
Error en Chispa: 'x' todavía no tiene valor
Error en Chispa: esperaba ')' y encontré '<fin>'
```

Cambia el programa en Chispa y ejecútalo. Escribiste un lenguaje que tiene recursión.

## Lo que le falta a uno de verdad

- **Textos, listas y mapas.** Más tipos de valor y más casos en `valor` y `calcular`.
- **Mensajes con la línea y la columna.** Basta guardar la posición en cada token. Los buenos mensajes de error dan más trabajo que el resto, y son lo que hace que a alguien le guste un lenguaje.
- **Comprobar antes de ejecutar.** Una pasada por el árbol, buscando nombres que no existen.
- **Velocidad.** En vez de recorrer el árbol en cada vuelta, tradúcelo una vez a otro lenguaje. Un intérprete que **escribe** código en vez de calcular es un compilador:

```velo
fn traducir(nodo) = nodo is list ? "({traducir(nodo[1])} {nodo[0]} {traducir(nodo[2])})" : str(nodo)
print(traducir(["+", 2, ["*", 3, ["-", 10, 4]]]))
```

```out
(2 + (3 * (10 - 4)))
```

Es lo que hace VelloScript: convierte el árbol en JavaScript. La [guía del compilador](../compiler.html) muestra sus etapas, que son las mismas tres de este capítulo, con muchos más casos.

## Ejercicios

**1.** Agrega a Chispa la potencia, con `^`, más fuerte que la multiplicación. Y `2 ^ 3 ^ 2` debe ser 2^(3^2).

<details><summary>Ver la respuesta</summary>

Crea un nivel entre `producto` y `valor`. Como la potencia agrupa hacia la derecha, se llama **a sí misma** del lado derecho:

```velo static
fn producto() = self.nivel(["*", "/", "%"], fn() => self.potencia())
fn potencia() {
  let base = self.valor()
  if self.ver() != "^" { return base }
  self.tomar()
  return {op: "cuenta", signo: "^", izq: base, der: self.potencia()}
}
```

Y en `contar`, el caso `"^" => a ** b`.

</details>

**2.** Escribe en Chispa un programa que muestre los números primos hasta 30.

<details><summary>Ver la respuesta</summary>

```
funcion primo(n) {
  d = 2
  mientras d * d <= n {
    si n % d == 0 { devuelve 0 }
    d = d + 1
  }
  devuelve 1
}
n = 2
mientras n <= 30 {
  si primo(n) == 1 { muestra n }
  n = n + 1
}
```

</details>

**3.** Chispa usa palabras en español. Cámbialas por palabras de tu forma de hablar. ¿Cuántas líneas cambian?

## Resumen

- Cortar, armar el árbol, recorrerlo: las tres etapas de cualquier lenguaje.
- Una función para cada nivel de precedencia.
- Interpretar es recorrer el árbol. Compilar es traducirlo.
- No hay magia. Hay texto, árbol y recursión.
