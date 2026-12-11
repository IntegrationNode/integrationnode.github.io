// Piezas de la página del plan de equipo de Gmail («Planes para equipos», Equipos y EquiposMovil; 1.2.0, spec 123).
import { html } from '../html.js';
import { ICON } from '../icons.js';

/**
 * ilustracionEquipo({ titulo, asientos: { etiqueta, valor }, personas: [{ inicial, nombre, correo, estado, activo }],
 *   quitar, invitar: { placeholder, boton }, factura: { texto, importe }, pie })
 * Un dibujo del portal donde se gestionan los asientos: no es un formulario (nada se pulsa) y va como figura con su pie.
 * `importe` llega hecho (con el marcado de regional-pricing.js si cambia con el país).
 */
export const ilustracionEquipo = ({ titulo, asientos, personas, quitar, invitar, factura, pie }) => html`<figure class="equipo-ilus">
<div class="equipo-ilus__tarjeta">
<div class="equipo-ilus__cabeza"><b>${titulo}</b><span class="equipo-ilus__asientos">${asientos.etiqueta}<span class="equipo-ilus__paso" aria-hidden="true">−</span><b>${asientos.valor}</b><span class="equipo-ilus__paso" aria-hidden="true">+</span></span></div>
<ul class="equipo-ilus__gente">${personas.map((p) => html`<li><span class="equipo-ilus__avatar" aria-hidden="true">${p.inicial}</span><span class="equipo-ilus__quien"><b>${p.nombre}</b><span>${p.correo}</span></span><span class="${p.activo ? 'equipo-ilus__estado equipo-ilus__estado--activo' : 'equipo-ilus__estado'}">${p.estado}</span><span class="equipo-ilus__quitar">${quitar}</span></li>`)}</ul>
<div class="equipo-ilus__invitar"><span class="equipo-ilus__campo">${invitar.placeholder}</span><span class="equipo-ilus__boton">${invitar.boton}</span></div>
<div class="equipo-ilus__factura"><span>${factura.texto}</span><b>${factura.importe}</b></div>
</div>
<figcaption>${pie}</figcaption>
</figure>`;

/**
 * listaConCaptura({ titulo, items, imagen }): el bloque gris con un titular, una lista con marcas y una captura que se
 * funde por abajo («Lo mismo que ya has visto en Plus»).
 */
export const listaConCaptura = ({ titulo, items, imagen }) => html`<section class="seccion"><div class="contenedor">
<div class="lista-captura mv-b">
<div class="lista-captura__texto"><h2 class="tile__h3 tile__h3--grande">${titulo}</h2>
<ul class="lista-captura__lista">${items.map((i) => html`<li>${ICON.check}<span>${i}</span></li>`)}</ul></div>
<div class="lista-captura__img">${imagen}</div>
</div>
</div></section>`;

/**
 * columnas({ titulo, subtitulo, items: [[titulo, texto]] }): tres columnas con su línea arriba, titular a la izquierda
 * («Lo que ganas frente a un Plus por persona»).
 */
export const columnas = ({ titulo, subtitulo, items }) => html`<section class="seccion"><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
${subtitulo ? html`<p class="columnas__sub mv-t">${subtitulo}</p>` : ''}
<div class="columnas mv-b">${items.map(([t, x]) => html`<div class="columnas__col"><h3>${t}</h3><p>${x}</p></div>`)}</div>
</div></section>`;
