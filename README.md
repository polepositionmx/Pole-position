# FIAS · Contratos y mercado (Ultra, Mega y Super)

Página web estática. Se publica con GitHub Pages: sube **todo el contenido de esta carpeta** (incluida `js/`) a la raíz del repositorio.

## Estructura
- `index.html` — la aplicación (pantallas, calendario, contratos, mercado).
- `js/dialogos.js` — **textos** de las reuniones: frases por situación, personalidad del jefe y del piloto. Solo texto, fácil de ampliar.
- `js/reuniones.js` — **motor de reuniones y decisiones**: negociación, ofertas, renovaciones, retención, ultimátums, quejas… Todo por código, sin IA.
- `js/respaldo.js` — respaldo de la sesión (exportar e importar JSON).
- `.nojekyll` — evita que GitHub procese la página con Jekyll.

Los archivos de `js/` son scripts clásicos: funcionan en GitHub Pages y también abriendo `index.html` con doble clic.

## Tu sesión
Se guarda en el navegador (localStorage), no en el repositorio. Cambiar estos archivos **no la borra**, mientras uses la misma dirección web.
Antes de actualizar: menú → **💾 Respaldo de la sesión** → *Descargar respaldo*.
Para restaurar en otro navegador o dispositivo: la misma pantalla → *Importar*.

## IA (solo lectura de capturas)
Menú → **🔑 IA alternativa (Gemini)** → pega tu clave (se guarda solo en ese navegador, nunca en el repositorio).
La IA se usa **únicamente** para leer capturas de resultados y libros contables. Reuniones, ofertas, negociaciones y contratos los decide `js/reuniones.js`.

## Cómo funciona una reunión
1. Cada reunión tiene un *tipo* (Retención, Renovación, Oferta, Propuesta de representante, Sueldo, Ultimátum, Accidentes, Rendimiento, Duelo interno, Cláusula, Futuro, Felicitación, Evolución del coche, Queja).
2. Jefe y piloto tienen personalidad (jefe: ahorrador, leal, impaciente, agresivo · piloto: ambicioso, leal, orgulloso, prudente).
3. En las negociaciones (Renovación, Oferta, Propuesta, Retención, Sueldo) cada ronda usa un argumento distinto sacado de los datos reales: ECM, rendimiento frente al coche, valor de mercado, tope de nómina, interés de otros equipos, cláusulas, compañero.
4. Resultados posibles: firma cordial · firma ajustada · piden tiempo · acuerdo en cifras pero sin firma · ruptura · ruptura hostil. Retención y Sueldo cambian sueldo y años del contrato actual.
5. En las charlas (ultimátum, accidentes, etc.) el piloto pide algo (coche, plazo, datos, apoyo, igualdad con su compañero, sueldo), el jefe lo concede o lo niega según su carácter, y eso fija la moral resultante.
6. Lo que escribas en «Intervenir» también cuenta: «gracias», «un bono», «última oferta», «cláusula», «otras ofertas», «un año más»…

## Ampliar los textos
Abre `js/dialogos.js`. Cada línea puede llevar condición: `"sobreCoche|Sacas {pos} puestos más de lo que da el coche."`. Las banderas y variables disponibles están listadas al inicio del archivo.
