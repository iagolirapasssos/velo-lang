<!-- translated from docs/index.md, sha256 812b0cd38d7f2ec9 -->

# Documentación de VelloScript

VelloScript es un lenguaje de programación moderno, compilado y de alto nivel, creado desde cero para ser **fácil para principiantes** y **potente para profesionales**.

```velo
fn greet(name: str) -> str {
  return "Hello, {name}!"
}
print(greet("world"))
```

## ¿Por qué VelloScript?

- **Sintaxis legible.** Sin punto y coma, sin `new`, sin código repetitivo. El código se lee casi como inglés común: `for n in 1..10`, `if x is str`, `not done`.
- **Compilado.** El compilador de VelloScript revisa el programa entero antes de ejecutarlo. Los errores al escribir, los nombres que no existen y los cambios en constantes aparecen con un mensaje claro, la línea y una sugerencia.
- **Rápido.** VelloScript compila a JavaScript optimizado, que se ejecuta en un motor JIT (V8 o JavaScriptCore). `velo build --exe` genera un único ejecutable nativo.
- **Funciona con los lenguajes que ya conoces.** Usa directamente cualquier biblioteca de JavaScript o npm, ejecuta código y módulos de Python e incluye C++ para el trabajo pesado (mira [Interoperabilidad](interop.html) y [Usar bibliotecas](libraries.html)).
- **Su propia biblioteca de IA.** Redes neuronales con entrenamiento, aprendizaje automático, herramientas de texto y clientes de modelos de lenguaje en `use ai`. Mira [Inteligencia artificial](ai.html).
- **Aplicaciones, 3D y páginas web en VelloScript.** `ui` para ventanas y aplicaciones, `g3d` para 3D escrito desde cero y `velo.js` para usar VelloScript en páginas web en lugar de JavaScript.
- **Ya viene completo.** 52 módulos estándar: ai, ui, g3d, dom, math, text, json, csv, http, fs, regex, fechas, estadística, matrices, grafos, pruebas y más.
- **Funciona en todas partes.** Terminal en Windows, Linux y macOS, y también el playground en el navegador.
- **Habla tu idioma.** Mensajes del compilador y de la línea de comandos en inglés, portugués y español.

## Contenido

1. [Primeros pasos](getting-started.html)
2. [Qué tiene VelloScript](features.html)
3. [Lo básico: valores, variables y operadores](basics.html)
4. [Control de flujo](control-flow.html)
5. [Funciones](functions.html)
6. [Colecciones: listas, mapas y conjuntos](collections.html)
7. [Clases y enums](classes.html)
8. [Coincidencia de patrones](pattern-matching.html)
9. [Errores](errors.html)
10. [Programación asíncrona](async.html)
11. [Programas paralelos: todos los núcleos de la CPU y clústeres](parallel.html)
12. [Memoria](memory.html)
13. [Módulos](modules.html)
14. [Módulos circulares](circular-modules.html)
15. [Interoperabilidad: JavaScript, Python y C++](interop.html)
16. [Usar bibliotecas de otros lenguajes](libraries.html)
17. [Python y C++ en el mismo programa](python-and-cpp.html)
18. [Inteligencia artificial (ai)](ai.html)
19. [Visión por computadora y OCR](vision.html)
20. [Interfaces gráficas (ui)](ui.html)
21. [Gráficos 3D (g3d)](3d.html)
22. [Páginas web en VelloScript (velo.js)](web.html)
23. [Estilos para páginas: VelloCSS](css.html)
24. [Aplicaciones para Android y iPhone](mobile.html)
25. [Juegos para computadora y celular](games.html)
26. [LaTeX: fórmulas y documentos](latex.html)
27. [PDF: abrir, mostrar, editar y crear](pdf.html)
28. [Un servidor seguro](server.html)
29. [Referencia de la biblioteca estándar](stdlib.html)
30. [Criptografía poscuántica: ML-KEM, ML-DSA, SLH-DSA](post-quantum.html)
31. [Bibliotecas escritas en VelloScript: juegos, aplicaciones móviles, circuitos cuánticos, ciencia y más](velo-libs.html)
32. [Referencia de las bibliotecas de VelloScript](libs-reference.html)
33. [Investigación confiable](research.html)
34. [Funciones nativas](native.html)
35. [Optimizaciones y mediciones de velocidad](benchmarks.html)
36. [Crear ejecutables](executables.html)
37. [Hacer más rápidos los programas](optimizing.html)
38. [Línea de comandos (CLI)](cli.html)
39. [Cómo funciona el compilador](compiler.html)
40. [Especificación del lenguaje](spec.html)
41. [Resumen del lenguaje](cheatsheet.html)
42. [Cómo citar VelloScript](citing.html)
