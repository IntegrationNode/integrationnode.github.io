# integrationnode.github.io

Página raíz de `integrationnode.com`: el hub que presenta los productos (Gmail, Shopify y la lista de espera de
Outlook) y la consultoría. Se construye con `@integrationnode/ui`, el sistema de diseño y build de IntegrationNode, que
vive en este mismo repo (`ui/`) y que el hub usa desde su carpeta (`"@integrationnode/ui": "file:./ui"`).

## Build

Node 24 (`.nvmrc`). GitHub Pages sirve la raíz del repo, así que el build publica ahí.

```bash
nvm use
npm install
npm run build      # construye en dist/ y publica en la raíz las páginas, sus recursos y sitemap.xml
npm run dev        # lo mismo al guardar (sirve la raíz con cualquier servidor estático, p. ej. python3 -m http.server)
npm test           # el build, la raíz del dominio, el inventario de main (head, enlaces, formularios) y las claves en 8 idiomas
npm run comparar   # el sitemap generado contra el de main: mismas URLs, alternativas, prioridad y frecuencia
```

Dónde está cada cosa:

| Ruta | Qué es |
|---|---|
| `paginas/` | un módulo por página: `index.js` (portada), `services/` (Servicios y su `thanks/`) y `outlook-odoo/` (lista de espera y su `thanks/`); cada uno con su ruta, `meta()` y `cuerpo()`, armado con las piezas del sistema y todos los textos como `t('clave')` |
| `sitio/` | lo común: la barra global, el pie y la barra de producto de Outlook (`marco.js`), el `<head>` (`cabecera-head.js`: GA4, favicon, og, hreflang, canonical) y los idiomas (`prefijo.js`) |
| `locales/<lang>.json` | los textos en 8 idiomas (en, es, fr, de, it, pt, nl, pl); los de Outlook, `outlookPagina.*`, solo en `en.json`, porque la página solo existe en inglés. Una clave que falta para el build con la página, el idioma y la clave |
| `imagenes/` | las capturas de origen; el build hace en `img/` los tamaños AVIF, WebP y PNG que pide cada página (`ctx.imagen()`) |
| `construir.js` | el build: `construirSitio()` (con la hoja solo de las piezas que se usan, `piezasCss: 'usadas'`) y la publicación |
| `.salida.json` | el manifiesto de lo publicado: el build siguiente borra lo que ya no genera y nunca toca nada más |
| `herramientas/` | el arnés de diseño (`arnes/`), la comparación del sitemap (`comparar/`), el inventario de main (`inventario.js`) y la comprobación del movimiento (`movimiento.js`) |
| `test/` | las pruebas del hub y el inventario de main que no puede cambiar (`test/inventario/`) |
| `.arnes/` | las referencias visuales aprobadas, la deuda conocida y las excepciones del arnés (no se publican: Pages no sirve las carpetas con punto) |
| `ui/` | el paquete `@integrationnode/ui` (piezas, CSS, build y galería), con su `CHANGELOG.md`; se publica con la Action `ui-release.yml` al etiquetar `ui-v*` |

Lo generado (`index.html`, `services/`, `outlook-odoo/`, `<lang>/`, `assets/`, `img/`, `sitemap.xml`) no se edita a
mano: se edita su página en `paginas/` o su texto en `locales/` y se vuelve a construir.

Lo que está en la raíz y no es del build, y el build nunca toca: `CNAME`, `robots.txt` (lista los sitemaps de los tres
sitios), `favicon.png`, `odoo-integration-gmail-docs/` (redirects antiguos a `/gmail-odoo/`, en 8 idiomas, generados con
`generate-redirects.sh`), `ui/` y `.github/`. Y dos scripts del sitio que son fuente aunque estén en una carpeta
publicada: `services/formulario.js` y `outlook-odoo/formulario.js` (ver abajo).

### Una página

Exporta `ruta`, `sistema = true`, `meta(t, ctx)` y `cuerpo(ctx)`, que devuelve las piezas de
`@integrationnode/ui/piezas` (hero, tarjetas de producto, servicio destacado, columnas, formulario…) con los textos ya
traducidos, dentro de la barra global y el pie de `sitio/marco.js`. Opcional: `scripts` (los scripts del sitio que
carga), `idiomas` (Outlook: solo `['en']`), `prioridad` (la del sitemap) y `precargarFuente = false` (la portada y
Servicios: el titular se pinta con la letra de respaldo y no espera a la fuente). El diseño de cada página es su
tablero aprobado en el canvas (spec 121: Hub, Servicios y Outlook, con sus versiones móviles); si algo no encaja, se
vuelve al canvas, no se improvisa en el código.

### Los formularios

Los dos van a Web3Forms y su envío está en un script del sitio, listado en `SCRIPTS` (`construir.js`):

- **Servicios** (`services/formulario.js`): nombre, correo y necesidad. El `subject` lleva el idioma
  (`Consulting lead [es] — …`) y el `redirect` apunta al `thanks/` del idioma, ambos claves de `locales/`. El `src` del
  enlace de entrada (`hub`, `gmail`, `shopify`; si no, `direct`) va en un campo oculto. Con JavaScript, el «gracias»
  sale en la propia página; sin él, el envío normal lleva a `services/thanks/`.
- **Lista de espera de Outlook** (`outlook-odoo/formulario.js`, spec 104): correo, cómo usa Outlook y tamaño del
  equipo, con el `src` del enlace (`menu`, `home`, `comparison`, `cws`, `email`, `forum`). Si el envío falla o pasa de
  15 s, manda `waitlist_error` a GA4 con el `src` y el motivo; si sale bien, lleva a `outlook-odoo/thanks/?src=…`.
  **No cambiar los nombres ni los valores de los campos**: de ellos sale el recuento de la spec 104.

Quitar un script de los `scripts` de su página rompe el envío sin avisar: lo caza la capa de contratos del arnés.

## Comprobar el diseño

`npm run check:design` (spec 125, adaptado al hub en la 124) comprueba lo que se va a publicar (la raíz del repo).
Corre siempre dentro de la imagen de Docker de Playwright (`mcr.microsoft.com/playwright:v<versión de
@playwright/test>-noble`), en local y en GitHub, para que las capturas no dependan de las fuentes de cada máquina.
Necesita Node y Docker; en la máquina compartida, con `turno`.

| Capa | Falla cuando |
|---|---|
| `visual` | una página no es igual, píxel a píxel y sin tolerancia de color, a su referencia aprobada (5 rutas; es, en, de y pl; 390, 768 y 1440 px) |
| `sistema` | una página pinta un color, un tamaño de letra o un radio que no es del sistema |
| `solidez` | desbordes a 320 px, objetivos táctiles por debajo de 44 px, títulos desordenados o fallos de axe, en los 8 idiomas |
| `contratos` | cambia algo del inventario de main (el `<head>`, los destinos de los enlaces con su `?src=`, los campos de los formularios) o un formulario deja de enviar lo mismo (bien, con error, sin red, por tiempo, sin JavaScript) |
| `rendimiento` | el LCP o el CLS de la portada o de Servicios en móvil lento empeora frente a `origin/main` |

```bash
npm run check:design                               # todas las capas
npm run check:design -- --capa visual              # solo esa capa
npm run check:design -- --solo services/index.html # solo esa página
npm run check:design -- aprobar <ruta>             # un cambio visual buscado: nueva referencia (revisa git status .arnes/referencias)
npm run check:design -- --deuda                    # propone entradas de deuda para lo que aún no se puede arreglar
```

La primera línea dice `PASA`, `FALLA (<n> fallos: <capas>)` o `ERROR DEL ARNÉS: <causa>`; el informe queda en
`.arnes/informe/`. La deuda (`.arnes/deuda.json`) lleva el motivo de cada entrada y solo baja. La Action
`check-design.yml` lo lanza en cada subida a cualquier rama y en cada propuesta de cambio, junto con `npm test` y las
pruebas del paquete. No frena el despliegue de Pages, pero deja el commit en rojo con el informe como artefacto.

El movimiento aprobado (la captura que sube en la portada, la barra flotante y el estado «elegido» de Outlook) no lo
mide el arnés: `node herramientas/movimiento.js`, tras `npm run build`.

## Idiomas

Los ocho del hub están en `sitio/prefijo.js` (`IDIOMAS` y su nombre en `NOMBRES`). Añadir uno es añadirlo ahí, en las
listas de idiomas del arnés (`herramientas/arnes/paginas.js`) y crear `locales/<lang>.json` con todas las claves
(salvo `outlookPagina.*`): el build saca las rutas, los hreflang, el selector de idioma y el sitemap.
