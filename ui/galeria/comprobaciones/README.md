# Comprobaciones de la galería en el navegador

Fragmentos de Playwright para `browser_run_code_unsafe` (parámetro `filename`), sin servidor: cada uno sirve
los ficheros con `ctx.route('http://sitio.test/**', …)` desde una copia de la salida dentro de
`mail-client-extensions/.playwright-mcp/` (ajusta `ROOT` si la copias en otro sitio). Construye antes:
`node galeria/build.js` y copia `galeria/dist/` a `.playwright-mcp/web-galeria/`.

| Fichero | Qué comprueba | Resultado (10-dic-2026, Chromium 146) |
|---|---|---|
| `medir.js` | LCP, CLS y capturas de la portada a 390 y 1440 px (SC-005) | LCP 0,43–0,51 s, CLS 0 |
| `maquetacion.js` | posición y tamaño de cada texto contra la portada aprobada (`docs/web/stack-prueba/medicion/ref/` del repo de la extensión) | coincide salvo imágenes |
| `movimiento.js` | US3: con disparadores, sin ellos (respaldo), con «reducir movimiento» y sin JS | sin contenido oculto tras recorrer; respaldo solo sin disparadores; barra flotante entra y sale |
| `interaccion/pagina.html` | `js/interaccion.js`: ☰ con y sin `command`, panel de idiomas, ⌄, validación (también un texto con solo espacios y «Otro» marcado o no, 1.2.0) y «gracias» | todo correcto en los dos caminos; 11-dic: solo espacios y «Otro» vacío dan `faltan` con su error, desmarcar «Otro» lo quita y envía |
| `interaccion/foco.mjs` (Node, desde la raíz del hub) | 1.3.0: con `interaccion.js`, el foco va al primer campo que falta en el orden de la página; sin él, el navegador frena el registro vacío y el incompleto; el envío lleva los ocultos y no el señuelo | 12-dic, Chromium 156: todo correcto en los dos caminos; con el `interaccion.js` de la 1.2.0 falla (el foco iba a las píldoras) |
| `estados-faltan/` (`comparar.js`, `formularios.js`, `axe.js`; los tableros, de `gen.py` de `docs/web/maquetas/paginas/estados-faltan/`) | menús, botón corto y formularios contra los tableros de «Estados que faltaban» | menús y desplegable como sus tableros; barra sin desborde a 390 px en los 8 idiomas y Shopify; formularios del mismo tamaño que sus tableros salvo las notas [FALTA] de estos; axe limpio salvo el falso positivo del botón corto |

Fidelidad de la portada (SC-002), con `comparar.py` de `docs/web/stack-prueba/medicion/`: 0,68 % hasta Precios y
0,48 % entera en escritorio; 0,63 % y 0,41 % en móvil.
