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
| `interaccion/pagina.html` | `js/interaccion.js`: ☰ con y sin `command`, panel de idiomas, ⌄, validación y «gracias» | todo correcto en los dos caminos |

Fidelidad de la portada (SC-002), con `comparar.py` de `docs/web/stack-prueba/medicion/`: 0,68 % hasta Precios y
0,48 % entera en escritorio; 0,63 % y 0,41 % en móvil.
