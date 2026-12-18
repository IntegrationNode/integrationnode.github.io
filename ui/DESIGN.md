# Sistema de diseño de la web de IntegrationNode

Paquete `@integrationnode/ui` (spec 121). Es la única fuente de los valores, las piezas y el movimiento de los
tres sitios de integrationnode.com: el hub, Gmail (`/gmail-odoo/`) y Shopify (`/shopify-odoo/`).

- **Diseño aprobado**: el canvas https://claude.ai/artifact/C64EbigUPULFGf5X5JTkHc (Laciel, 9 y 10-dic-2026). Si
  algo no encaja al construir, se vuelve al canvas; no se improvisa en el código.
- **Referencia de acabado**: apple.com, medido con dembrandt (`docs/web/maquetas/validacion-apple-2026-12-09.md`
  en el repo de la extensión). Se toma de Apple el oficio, no la estructura.
- **Registro de decisiones**: la sección `## Diseño` de `specs/121-sistema-diseno-web/spec.md`.

## Principios

1. **Un valor, un sitio.** Colores, tamaños de letra, radios, sombras, duraciones y curvas viven en
   `tokens/tokens.json` y llegan al CSS como variables (`css/tokens.css`, generado: `npm run tokens`). Una prueba
   impide escribirlos a mano en otro sitio. Los píxeles de maquetación (anchos, huecos, márgenes) sí son
   literales.
2. **Las piezas no llevan texto.** Reciben los textos ya traducidos y los enlaces ya hechos; así sirven en los 8
   idiomas y en los tres sitios.
3. **El contenido nunca depende del movimiento.** Todo es visible por defecto; el movimiento solo lo esconde
   un instante para traerlo, y con «reducir movimiento» solo hay fundidos.
4. **Lo que el navegador ya hace, no se programa.** `<details>`, `<dialog>`, `popover`, radios con `:has()`.
   El JavaScript propio es el mínimo (`js/movimiento.js`, `js/interaccion.js`).
5. **Producto real, sin adorno.** Capturas de la extensión sobre gris claro, una sola sombra (la de debajo de
   las capturas), índigo solo para acciones y precios.

## Valores (tokens)

Fuente: `tokens/tokens.json` (formato W3C Design Tokens, cada valor con su origen). Los más usados:

| Grupo | Valores | Uso |
|---|---|---|
| Color | tinta `#1D1D1F`, gris `#6E6E73`, gris claro `#F5F5F7`, línea `#D2D2D7`, índigo `#4F46E5` (encima `#4338CA`, pulsado `#3730A3`), negro `#000` | texto, secciones grises, separadores, acciones |
| Letra | Inter variable (latin + latin-ext, autoalojada); 80 / 56 / 40 / 28 / 24 / 21 / 17 / 14 / 12 px; pesos 400 y 600 | titular de portada 80 (−1,6 px), sección 56 (−0,56 px), tarjeta 40 y 28, cuerpo 17 con interlineado 1,47 |
| Espacio | 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64; sección `clamp(64px, 7vw, 100px)` | ritmo vertical y huecos |
| Radio | tarjeta 28, captura 12, fila 8, píldora 999, barra flotante 16 | — |
| Sombra | captura `3px 5px 30px` al 22 %; flotante; pastilla del selector | solo esas tres |
| Ancho | barra 1024 (22 de margen), contenido 1120, precios 920, texto 690 | — |
| Alto | barra global 44, barra de producto 52, botón 44, botón pequeño 28 | — |
| Movimiento | curvas `apple`, `suave`, `llegada`, `ease`, `pulsacion`, `lineal`; duraciones de 40 a 900 ms | fichas 1–16 y 30–38 |

## Piezas

Funciones de `@integrationnode/ui/piezas` que devuelven HTML escapado y accesible. Cada una con sus estados
aprobados y el tablero del canvas con el que se compara (`contracts/piezas.md` de la spec 121).

| Pieza | Cuándo | Tablero |
|---|---|---|
| `barraGlobal` | en todas las páginas de los tres sitios, arriba; en móvil, ☰ a pantalla completa con una capa de idiomas; en escritorio, el idioma en un desplegable bajo «ES» | Portada elegida, MenuGlobalMovil, MenuIdiomaMovil, IdiomaA |
| `barraProducto`, `barraFlotante` | bajo la global en las páginas de un producto; la flotante aparece al pasar el botón del hero. En móvil, ⌄ abre las secciones bajo la barra y el botón usa su texto corto (`accion.corto`) | Portada elegida, CabeceraFlotante, MenuSeccionesMovil, BarraA |
| `boton`, `enlace`, `segmentos` | acciones (píldora rellena o de línea, normal o pequeña), enlaces con «›», frases con «·» | Portada elegida |
| `hero` (+ `escenarioGmail`, `escenarioShopify` con `claseEscenario: 'escenario--shopify'`) | arranque de una portada; el de Shopify, el pedido de fondo y el panel a tamaño real delante (en móvil, el panel solo) | Portada elegida, ShopifyHeroB, S37Portada |
| `tarjetas` | funciones: una ancha y medias, con capturas flotando, y dos columnas de texto (`columnas`) | Portada elegida (D4A), ShopifyPortada |
| `pasos` | cómo empezar; o en tres columnas numeradas sin captura (`variante: 'columnas'`) | Portada elegida (C5B en móvil), ShopifyPortada |
| `bloqueNegro` | un mensaje que tiene que pesar («Tus datos») | Portada elegida |
| `resenas` | reseñas y cifras de uso | Portada elegida |
| `precios` | planes; en Precios con el selector Mensual / Anual | Precios elegida, Estados del precio |
| `tablaPrecios`, `franjaTeam`, `tablaTramos`, `tablaComparativa` | comparar planes y tramos; `importe` y `dinero` dan el marcado que rellena `regional-pricing.js` | Precios elegida, Equipos, Comparativa B, ShopifyPlanesB; `tablaTramos` con periodo fijo (portada de Shopify) y anuncio del periodo elegido (`selector.anuncio`) |
| `ilustracionEquipo`, `listaConCaptura`, `columnas` | la página de Team: el portal de asientos dibujado (figura, nada se pulsa), lo que ya trae Plus con su captura, y tres columnas con línea arriba (sin `titulo`, los encabezados son `<h2>`; Outlook en el hub) | Equipos, Outlook |
| `tarjetasComparacion`, `negroDosColumnas` | comparativas: tarjetas con marcas (la de la extensión destacada) y el único bloque negro, pasos del plugin frente a una frase | Comparativa B, Alternativa |
| `preguntas`, `cierre`, `pie`, `pieMinimo` | final de las páginas; el mínimo, sin columnas, en la encuesta | Portada elegida, Des* |
| `lecturaIndice`, `lecturaArticulo`, `lecturaGuia`, `salidaLectura` | blog, artículos, guía, y la salida al final de una lectura; `capturasAmpliables` hace de cada figura un botón del visor | LecturaBlogB, LecturaArticuloB, LecturaGuiaA |
| `productoHub`, `productosHub` | productos en la portada del hub, con el titular de la marca y la tira de Outlook | HubProdB, HubTitA |
| `servicioDestacado` | el servicio estrella de Servicios (tarjeta gris con el problema, el botón y lo que incluye) y las ofertas menores en dos columnas | Servicios, ServiciosMovil |
| `formulario`, `paginaGracias`, `paginaEncuesta` | encuesta (`encuesta`), Servicios (`contacto`), lista de espera de Outlook (`lista`, con su «Gracias» en una página aparte), informe de conector en la guía (`guia`) | Encuesta (Des*), Serv*, Out*, Con* |

### Contratos con los scripts de cada sitio

La lógica de precios, ofertas y prueba social sigue en los scripts de cada sitio; las piezas producen el
marcado que leen. Detalle completo en `contracts/piezas.md`:

- `regional-pricing.js`: `[data-plan][data-price]`, `<s class="price-anchor">` con `.sr-only`,
  `[data-plan][data-save]` con `{pct}`, `[data-team-checkout]`, y el estilo `regional-pricing-hide` en el
  `<head>` de las páginas con precios.
- `offers-web.js`: `.nav-links .btn-primary` en la barra de producto; `.pricing-card-extended.featured
  .price-annual-option` solo en la tarjeta de Plus de Precios (así cuenta el clic como `pricing` o `home`).
- `social-proof.js`: `.social-proof`, `#cws-user-count`, `#cws-country-count` y `#cws-countries-stat` con
  `style="display:none"`.

Los scripts de sitio se cargan como clásicos (`defer`), nunca como módulo: `offers-web.js` usa
`document.currentScript`.

## Movimiento

Fichas en `docs/web/maquetas/paginas/movimiento/movimiento.md` (portada, 1–12), `mov-persuadir/` (13–16) y
`mov-leer/movimiento-paginas.md` (30–38).

- **Ligado al desplazamiento** (1–6, 15): disparadores de CSS (`animation-trigger` + `timeline-trigger`, Chrome
  145+) dentro de su `@supports`; sin ellos, `js/movimiento.js` (IntersectionObserver), que solo se descarga en
  esos navegadores. Clases `mv-t` (textos), `mv-b` (bloques), `mv-c` (capturas), `mv-panel`, `mv-barra`,
  `mv-escenario`, con escalones `mv-d1`…`mv-d3`. `mv-cubre` (1.3.0): la tapa que se retira de arriba abajo, ligada a
  `--escenario`; un escenario puede fijar `--movimiento-panel-desde` (el de Shopify, 560 px).
- **De estado** (7–13, 16, 30–38): transiciones en el CSS de cada pieza, para todos los navegadores.
- **Reducir movimiento**: solo fundidos; nada se desplaza ni cambia de escala.
- **Comportamiento** (`js/interaccion.js`): cierra el ☰ y los desplegables al pulsar un enlace, el ☰ al pasar a
  escritorio, abre el ☰ con `showModal()` donde no hay `command`, marca la sección del índice de la guía, abre
  el visor de capturas y valida los formularios (el envío lo hace cada página, al recibir `formulario:valido`).

## Prohibido

- Etiquetas pequeñas encima de los títulos («eyebrows»).
- Rejillas de tarjetas iguales de icono más texto como estructura de una página.
- Degradados de adorno; el único degradado es el desvanecido de las capturas recortadas.
- Emojis como iconos; los iconos son SVG en línea (`src/icons.js`), decorativos y con el texto al lado.
- Bordes de un solo lado como adorno (los separadores de listas y tablas sí).
- Nombrar el país del visitante junto al precio.
- Colores, tamaños, radios, sombras o duraciones escritos a mano fuera de `tokens.json`.
- Texto dentro de una pieza.

## Cómo lo usa un sitio

```js
// build.js del sitio
import { construirSitio } from '@integrationnode/ui/build';
await construirSitio({
  raiz, baseUrl: 'https://integrationnode.com/gmail-odoo/', idiomas: ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl'],
  scripts: ['regional-pricing.js', 'offers-web.js', 'social-proof.js'], cabecera: '<!-- GA4 y Ahrefs -->',
});
```

- Páginas en `paginas/**/*.js` (`ruta`, `meta(t)`, `cuerpo(ctx)`), textos en `locales/<idioma>.json`,
  páginas de lectura en `contenido/<ruta>.<idioma>.html`, imágenes en `imagenes/`. Salida en `dist/`: el
  inglés en la raíz y los demás idiomas en `/<idioma>/`, con las mismas URLs de hoy.
- **Instalar una versión**: Gmail y Shopify,
  `"@integrationnode/ui": "https://github.com/IntegrationNode/integrationnode.github.io/releases/download/ui-vX.Y.Z/integrationnode-ui-X.Y.Z.tgz"`;
  el hub, `"file:./ui"`. Notas de cada versión en `CHANGELOG.md`.
- **Publicar**: copiar `dist/` a la raíz del sitio. Antes, borrar `assets/ui/` del sitio para no acumular
  ficheros con huellas antiguas.

## Comprobar

- `npm test`: piezas, contratos, tokens, valores literales, build, imágenes, versiones y crecimiento.
- `npm run galeria`: la portada de Gmail, Precios, los estados del precio y cada pieza en sus estados, para
  compararlos con el canvas (`galeria/comprobaciones/`).
