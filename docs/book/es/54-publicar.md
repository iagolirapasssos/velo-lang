# Publicar

Un programa que solo existe en tu computadora es un diario. Cuando llega a otras personas, se convierte en una herramienta. Este capítulo muestra los caminos: ejecutable, página, celular y biblioteca.

## Antes de publicar

Una lista corta, que evita bochornos:

1. ¿Funciona en **otra** máquina, con otra persona, sin ti cerca?
2. ¿Qué pasa sin internet? ¿Y con una entrada absurda?
3. ¿Existe un `README` que dice qué es, cómo se instala y cómo se usa, en ese orden?
4. ¿Hay una **licencia**? Sin ella, legalmente nadie puede usar tu código. MIT y Apache 2.0 permiten casi todo.
5. ¿No quedó ningún secreto en el código?

## Un ejecutable

Un solo archivo, que se abre con doble clic en una computadora sin nada instalado:

```sh
velo build juego.velo --exe
```

El resultado queda en `dist/`. También se puede armar para otros sistemas:

```sh
velo build juego.velo --exe --target bun-windows-x64 -o dist/windows
velo build juego.velo --exe --target bun-darwin-arm64 -o dist/mac
```

El sistema puede avisar que el programa viene de un autor desconocido. Para quitar el aviso hay que firmar el archivo con un certificado, que es de pago. La [guía de ejecutables](../executables.html) tiene los detalles.

## Una página

```sh
velo build app.velo --web -o sitio
```

La carpeta `sitio` está lista para cualquier alojamiento. Uno de los gratuitos es GitHub Pages:

1. Crea un repositorio y sube la carpeta.
2. En Settings, Pages, elige desde dónde publicar.
3. En un minuto, la dirección `https://tu-nombre.github.io/proyecto/` está en línea.

Las páginas tienen una ventaja enorme: **quien las usa no instala nada**, y actualizar es solo volver a subir.

## En el celular

El comando `velo mobile` convierte una aplicación de `ui` en un proyecto para Android y iPhone:

```sh
velo mobile new
cd myapp
velo mobile add android
velo mobile info --id com.tunombre.miapp --version 1.0.0
velo mobile build android
```

Para las tiendas, el archivo tiene que estar **firmado con tu clave**. Es tu identidad: con ella, la tienda sabe que la próxima versión es de verdad tuya.

```sh
velo mobile key
velo mobile build android --aab
```

Guarda una copia de la clave y de la contraseña en un lugar seguro y fuera del proyecto. Quien pierde la clave puede perder el derecho de actualizar su propia aplicación. La [guía de celular](../mobile.html) explica cada tienda, incluso cómo armar la aplicación sin tener un Mac.

## Una biblioteca

Si tu código resuelve algo para otros programadores, publícalo como biblioteca. Entonces lo que importa cambia:

- **Lo que es `pub` es una promesa.** Publica poco.
- **Los ejemplos valen más que las explicaciones.** Empieza el README con cinco líneas que funcionan.
- **Los números de versión tienen significado.** En `2.4.1`, el último sube cuando se arregla un defecto, el del medio cuando se agrega algo, y el primero cuando algo que funcionaba deja de funcionar. Quien la usa confía en eso.

```velo
use semver
print(semver.compare("1.10.0", "1.9.9"), semver.satisfies("1.4.2", "^1.2.0"), semver.satisfies("2.0.0", "^1.2.0"))
```

```out
1 true false
```

## Publicar con un robot

Armarlo a mano cansa, y el cansancio se equivoca. Un servicio como GitHub Actions lo hace solo, en cada cambio: prueba, arma y publica.

```yaml
name: Pruebas
on: [push]
jobs:
  probar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm install -g velo-lang
      - run: velo test
```

Si una prueba falla, el robot avisa antes de que alguien descargue la versión rota. Este libro se publica así.

## Después de publicar

Publicar no es el final, es el comienzo. La gente va a usar el programa de formas que no previste, y te lo va a contar.

- **Agradece los avisos de defectos.** Alguien gastó tiempo en tu trabajo.
- **Pide lo mínimo para reproducirlo:** qué hizo, qué esperaba, qué pasó.
- **Convierte cada defecto en una prueba.**
- **Di que no con amabilidad.** No todo pedido cabe en el proyecto.
- **Cuenta qué cambió** en un archivo de novedades, para personas, y no para máquinas.

## Ejercicios

**1.** Elige un programa que hiciste en este libro y publícalo de una de las formas de arriba. Mándale la dirección a un amigo y **no expliques nada**. Anota dónde se atascó.

**2.** Escribe su README con tres partes: qué es (una frase), cómo se usa (un ejemplo) y qué no hace todavía.

**3.** ¿Qué número de versión vendría después de `1.4.2` en cada caso? (a) arregló un error de cálculo; (b) agregó una función; (c) cambió el orden de los parámetros de una función pública.

<details><summary>Ver la respuesta</summary>

(a) `1.4.3`. (b) `1.5.0`. (c) `2.0.0`, porque a quien la usaba se le va a romper.

</details>

## Resumen

- `--exe` para la computadora, `--web` para páginas, `velo mobile` para el celular.
- README, licencia y ningún secreto.
- La clave de firma es tu identidad: guárdala bien.
- Automatiza las pruebas y la publicación.
