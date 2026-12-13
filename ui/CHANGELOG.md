# Cambios de @integrationnode/ui

Versiones con [SemVer](https://semver.org/lang/es/), etiquetadas `ui-vX.Y.Z` en el repo del hub:

- **Mayor** (`2.0.0`): cambia cómo se usa una pieza o `construirSitio` (una entrada que desaparece o cambia de
  forma, una clase que leen los scripts de un sitio). Las notas dicen qué cambiar en cada sitio.
- **Menor** (`1.1.0`): piezas, estados o tokens nuevos; nada de lo que ya se usa cambia.
- **Corrección** (`1.0.1`): valores y arreglos que no cambian cómo se usa nada.

Cada sitio fija la versión en su `package.json` (la URL del `.tgz` del release) y la sube cuando quiere.

## 1.3.0 (sin publicar)

Lo que el hub necesita para pasar a su build propio y al sistema (spec 124). Nada de lo que ya se usa cambia de forma;
lo que cambia de comportamiento va marcado.

- `formulario({ ocultos, senuelo })`: los `<input type="hidden">` que el envío necesita también sin JavaScript
  (Web3Forms: `access_key`, `subject`, `redirect`, `src`, `from_name`) y la casilla oculta que delata a los robots
  (`senuelo: 'botcheck'`).
- `formulario`, validación sin JavaScript (**cambia**): el `<form>` ya no trae `novalidate` (lo pone `interaccion.js`
  al arrancar) y los radios obligatorios de `pildoras` y `tarjetas` llevan `required`. Sin JavaScript, el navegador
  no deja enviar un registro vacío. Con JavaScript, todo sigue igual.
- `interaccion.js` (**cambia**): en el estado `faltan`, el foco va al primer campo que falta en el orden de la
  página (antes, al último grupo de casillas o radios). Comprobación: `galeria/comprobaciones/interaccion/foco.mjs`.
- `columnas` sin `titulo`: los encabezados de las columnas van en `<h2>` con el mismo aspecto (así no se salta de h1
  a h3), sin margen arriba y con más aire entre columnas; y `parrafo`, un texto centrado y gris debajo (Outlook).
- `barraProducto` sin `secciones`: ni enlaces, ni el ⌄ de móvil, ni su panel (Outlook).
- `barraGlobal` sin `idioma`: ni el selector de escritorio, ni su desplegable, ni la capa de idiomas del ☰ (las
  páginas en un solo idioma).
- `pie({ legal: [líneas] })`: cada línea en su párrafo, en un bloque más ancho («Desarrollado por…» y el aviso de
  marcas del hub); por debajo de 1024 px ocupa su fila y las columnas van juntas debajo. Tras un bloque negro al final
  de la página, el pie va sin la línea de arriba y con 40 px de aire.
- `servicioDestacado`, pieza nueva: el servicio estrella de Servicios (tarjeta gris con el problema, el botón y lo
  que incluye) y las ofertas menores en dos columnas con su enlace.
- Movimiento: ficha 15, la captura de las tarjetas del hub sube 80 px (antes 32) y llega a opacidad 1 en el 40 %;
  ficha 16, en la lista de espera de Outlook el punto del radio crece de 0,4 a 1 en 200 ms, la píldora elegida se
  tiñe de índigo al 6 % y se hunde a 0,97 al pulsar, y el color cambia en 320 ms. Con «reducir movimiento», el punto
  solo se funde.
- `construirSitio({ piezasCss: 'usadas', piezasCssSiempre })`: hoja por sitio. Sigue siendo una sola hoja, pero solo con
  las piezas que salen en el HTML del sitio: una pieza entra si alguno de sus selectores empieza por clases que están
  todas en sus páginas (las clases de más adentro, como `.i-check` o `.enlace`, no cuentan). `piezasCssSiempre`, las
  que pinta entera un script del sitio (p. ej. `tiraOferta`). Por defecto, `'todas'`: la hoja de siempre. En el hub, de
  99 a 48 KB.
- `subtitulo-seccion--cuerpo`: el subtítulo corto de un bloque de contacto, en tamaño de texto (17 px, 46ch).
- Una dirección de correo enlazada se parte si no cabe (`a[href^="mailto:"]`, `overflow-wrap: break-word`), y el texto
  de `paginaGracias` no pasa del ancho de la página: a 320 px desbordaban.
- Los radios y casillas ocultos de `formulario` llevan `appearance: none`: con la de Chrome, su `border-radius: 50%`
  no es del sistema (lo marcaba la capa de sistema del arnés en la lista de espera de Outlook). No cambia nada visible.
- Barra flotante (ficha 3, **arreglo**): en ventanas bajas (móvil apaisado, zoom al 200 %), al bajar y volver arriba
  se quedaba visible y tapaba la barra global, porque salir del rango del disparador por abajo también contaba. El
  rango empieza ahora antes de la página; aparece en el mismo punto que antes. Afecta a las barras de los tres sitios.
- `formulario` con colores forzados (alto contraste de Windows): lo elegido se marca con los colores del sistema
  (borde de 2 px y punto del radio en `Highlight`, píldora rellena, casilla en `Highlight`). Antes no se distinguía.
- `interaccion.js` (**cambia**): mientras se envía, el botón lleva `aria-disabled="true"` en lugar de `disabled`,
  para que no suelte el foco (caía en `<body>` toda la espera) y el lector anuncie «Enviando…». El doble envío lo
  sigue frenando `data-estado`.
- Por debajo de 360 px, los titulares (`titulo-seccion`, `hero__titulo`, `hub-titular__titulo`,
  `producto-hub__titulo`, `gracias-pagina__titulo`) se parten con guion, y los botones de `productoHub` y de su tira
  pueden ir en dos líneas; la rejilla de productos en móvil es `minmax(0, 1fr)`. Con palabras alemanas largas o con
  el espaciado de texto de WCAG 1.4.12, desbordaban a 320 px.
- Galería: `piezas/hub.html` con las piezas nuevas o cambiadas, con los textos de los tableros del hub.

## 1.2.0 (sin publicar)

## 1.2.0 (13-dic-2026)

Lo que la web de Gmail necesita para migrar sus páginas al sistema (spec 123). Nada de lo que ya se usa cambia: la
galería y los ejemplos salen byte a byte igual que con la 1.1.0.

- `construirSitio({ cabecera })` acepta también una función `(datos) => string`, que recibe lo mismo que el documento
  (idioma, página, meta, canonical…) más `ctx` y `mod`: lo propio de cada página en el `<head>` (medición, favicon,
  verificación, preloads). Una cadena sigue valiendo para todas.
- `meta.robots`: si viene, es la única etiqueta `robots` de la página, en lugar del `noindex` de `indexar: false`.
- `precios`: en la vista Anual de Precios, los huecos de la oferta del primer año en grande (`data-oferta="cifra"`,
  `"importe"` y `"ahorro"`, este con `data-plantilla`), fuera de `[data-price]`/`[data-save]`. Los rellena
  `offers-web.js` del sitio y el CSS solo los enseña con `data-oferta-activa` en la tarjeta (tarjeta B de «Estados del
  precio»). Estilo de los enlaces que el script pone en la etiqueta de la oferta (`.offer-tag .enlace`).
- `precios({ h1, subtitulo })` y `cierre({ subtitulo })`: el título de Precios como título de la página, con el tamaño
  del hero, y los subtítulos de «Precios elegida» (clases `titulo-pagina` y `subtitulo-seccion`).
- Las líneas apiladas del hero en móvil: un segmento más largo que la pantalla se parte en lugar de desbordar.
- Rendimiento: la hoja de estilos va antes que la precarga de la fuente; una página puede no precargarla
  (`export const precargarFuente = false`, cuando su LCP es texto), y mientras llega Inter el texto usa «Inter Respaldo»
  (Arial con las métricas de Inter), para que el cambio no mueva nada. Los botones heredan la letra de la página.
- Piezas del plan de equipo de Gmail: `ilustracionEquipo`, `listaConCaptura` y `columnas`; el escenario del hero admite
  una figura (`claseEscenario: 'escenario--figura'`) y el botón del hero conserva sus atributos (`extra`).
- `franjaTeam({ anual, ahorro })`: la franja de Team con sus vistas Mensual y Anual (importe anual por asiento y su
  tachado) y la insignia del descuento por país, como las tarjetas.
- Prosa: los iconos de las notas (`ICON.info` e `ICON.aviso`) y la fecha bajo cada versión del historial
  (`.fecha-version`). `lecturaArticulo` sin `fecha` ni `firma` no pinta la línea de fecha.
- `paginaEncuesta({ titulo, aviso, formulario })` y `pieMinimo({ marca, legal, enlaces, copia })`: el título y el aviso
  de recargar Gmail (`ICON.recargar`) de la encuesta de desinstalación, y su pie sin columnas (tableros Des*).
- La validación de los formularios (`interaccion.js`) es más estricta en dos casos: un texto obligatorio con solo
  espacios no vale, y el campo de «Otro» (`.formulario__otro`) es obligatorio solo con su casilla marcada (desmarcarla
  quita su error). Para la encuesta de desinstalación y los formularios del hub.
- Solidez a 320 px (lo que el arnés de la web encontró al migrar): la barra de producto por debajo de 360 px (nombre a
  14 px, márgenes de 16 y puntos suspensivos si aun así no cabe), los segmentos de `.lineas` que no caben se parten
  dentro de su caja, la tarjeta de precio y la de tramos con menos relleno y cifras más pequeñas por debajo de 360, las
  tarjetas de comparación sin ancho mínimo, y en la prosa los correos y las palabras largas se parten (guiones en los
  títulos y la lista por debajo de 360 px). Nada cambia a 390 px ni más.
- Títulos sin saltos de nivel: con `precios({ h1 })` el nombre de cada plan es un <h2> (antes <h3>: de h1 a h3); las
  fichas de la prosa aceptan <h3>. Un script que busque `h3` en la tarjeta del plan debe aceptar también `h2`.
- Revisión de criterio (web-design-guidelines): `franjaTeam({ nivel })` (2 junto a planes <h2>); los campos de texto con
  `outline` transparente en lugar de `none` (se ve el foco en colores forzados); al fallar el envío, el foco vuelve al
  botón y el aviso se reescribe para que se anuncie; el error de un grupo de casillas va también en cada casilla
  (`aria-describedby`, `aria-invalid`); al volver del panel de idiomas del ☰ el foco va al botón «Idioma»; los giros de
  las flechas y del «+» quietos con «reducir movimiento»; sin JavaScript, el `<noscript>` deja ver los precios.
- Revisión de criterio (impeccable): sin desbordes con el descuento por país en ningún ancho: la tabla de tramos con
  columnas `minmax(0, 1fr)` y el precio anterior separado del nuevo (y con la clase `tramos__ancla` también el oculto);
  en la tabla de dos columnas (`tramos--doble`), el precio anterior siempre encima del nuevo, para que ninguna celda
  quede en una línea y la de al lado en dos;
  la franja de Team con `anual.ancla` mide el anual como la tarjeta de Plus (tachado de lista siempre visible e
  insignia anual con su texto fijo de respaldo), para que las dos, una junto a la otra, digan lo mismo, y sus dos
  vistas centradas en el alto que reservan;
  los segmentos de `.lineas` como cajas que bajan enteras, la franja de Team en dos filas entre 761 y 1024 px, las
  capturas de 920 px solo desde 968 px de ventana y los títulos de lectura que se parten (`overflow-wrap: break-word`) si una sola palabra no cabe y el
  sitio no le puso un guion opcional;
  una sola cara de respaldo de Inter (había dos con el mismo nombre). Los planes solo quitan su relleno de abajo si
  los sigue otra sección gris, y las cabeceras fijas de las tablas se pegan bajo lo que de verdad queda fijo
  (`--alto-pegado`: 64 px con barra flotante, 0 sin ella).
- Revisión de criterio (harden y accesibilidad): «Saltar al contenido» (`.saltar` en base.css; el documento pone
  `id="contenido"` al primer `<main>` sin id; el texto lo pone cada sitio); los precios se enseñan solos a los 4 s si el
  script no llega; la tabla de precios con nombre (`aria-labelledby` a su título); cifras tabulares solo en las celdas
  (en las filas los guiones se ensanchaban); el periodo elegido se ve en colores forzados; los desplegables se cierran
  cuando el Tab sale de ellos; en móvil, las capturas del visor dejan de ser botones; el aviso de error de red quita su
  `hidden`; la unidad de la franja de Team baja de línea en móvil.
- El índice de la guía marca la sección al desplazarse (antes, con IntersectionObserver, se quedaba en una anterior
  tras un salto largo).
- Barra flotante (ficha 3): en ventanas bajas (640×320, zoom al 400 %), si el botón del hero quedaba por debajo de la
  ventana al cargar, al bajar y volver arriba la barra se quedaba visible encima de la de la página. El rango del
  disparador empieza ahora antes de la página; la barra aparece en el mismo punto que antes.

## 1.1.0 (10-dic-2026)

Para que un sitio use el build sin cambiar de aspecto y migre al sistema página a página (spec 122). Nada de lo
que ya se usa cambia: la galería y los ejemplos salen byte a byte igual que con la 1.0.0.

- `construirSitio({ documento })`: función del sitio que arma el HTML completo de sus páginas. Recibe lo mismo
  que el `documento` del paquete más `ctx` y `mod` (el módulo de la página); la página escribe sus scripts.
  Una página con `export const sistema = true` usa el del paquete.
- Los recursos del sistema (`assets/ui/`) solo se escriben si alguna página usa el `documento` del paquete.
- `construirSitio({ comunes })` y `export const comunes` en la página: rutas cuyo último commit también cuenta
  para el `lastmod` del sitemap (las del sitio, para todas; las de la página, solo para ella).
- `lastmod` de una página sin commit (o sin git): la fecha de hoy en UTC. Antes la entrada salía sin `lastmod`.
- `vigilar(raiz, script, { ignorar })`: `(rutaRelativa) => boolean`, llamada en cada cambio del sitio; lo
  ignorado no relanza el build (lo que el propio build publica fuera de `dist/`).

## 1.0.0 (sin publicar)

Primera versión (spec 121): tokens medidos contra apple.com, piezas de la portada aprobada de Gmail y de las
páginas tipo, movimiento con su respaldo, marcado de precios para `regional-pricing.js` y `offers-web.js`, y el
build propio con las URLs de hoy. Con «Estados que faltaban» (aprobados el 10-dic): el ☰ y su capa de idiomas, el
idioma de escritorio bajo «ES», el ⌄ de secciones, el botón corto de la barra en móvil y los formularios de
Servicios, la lista de espera de Outlook (con su página de «Gracias») e «Informa de tu conector».
