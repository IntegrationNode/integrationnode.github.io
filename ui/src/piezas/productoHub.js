// Productos del hub (HubProdB con el titular de HubTitA): rejilla de dos tarjetas grises, cada una con su
// nombre, su frase, la acción en píldora, «Más información ›» y la captura de su panel saliendo por abajo;
// lo que aún no es producto (Outlook) va en una tira ancha al final. La captura sube desde el borde de su
// tarjeta al llegar (ficha 15): su clase mv-sube la anima movimiento.css.
import { html, cls } from '../html.js';
import { boton, enlace } from './boton.js';

/**
 * productoHub({ titulo, texto, accion: { texto, href }, enlace: { texto, href }, imagen, i })
 * `imagen` es HTML de imagen() con claseImg 'producto-hub__captura'; `i`, su orden (retrasa la segunda).
 */
export const productoHub = ({ titulo, texto, accion, enlace: mas, imagen, i = 0 }) => html`<article class="producto-hub">
<h2 class="producto-hub__titulo">${titulo}</h2>
<p class="producto-hub__texto">${texto}</p>
<div class="acciones producto-hub__acciones">${boton({ ...accion, clase: 'boton--nowrap' })}${mas ? enlace({ ...mas, clase: 'acciones__enlace' }) : ''}</div>
<div class="producto-hub__imagen"><div class="${cls('producto-hub__sube mv-sube', i && 'mv-d3')}">${imagen}</div></div>
</article>`;

/**
 * productosHub({ titular: { titulo, texto }, productos: [productoHub…], tira: { titulo, texto, accion } })
 * El titular de la marca (HubTitA) es opcional; la tira, también.
 */
export const productosHub = ({ titular, productos, tira }) => html`${titular ? html`<section class="hub-titular">
<h1 class="hub-titular__titulo">${titular.titulo}</h1>
${titular.texto ? html`<p class="hub-titular__texto">${titular.texto}</p>` : ''}
</section>` : ''}<section class="${cls('productos-hub', titular && 'productos-hub--con-titular')}"><div class="productos-hub__rejilla">
${productos.map((p, i) => productoHub({ ...p, i }))}
${tira ? html`<div class="producto-hub-tira"><div class="producto-hub-tira__texto"><h2 class="producto-hub-tira__titulo">${tira.titulo}</h2><p>${tira.texto}</p></div>${boton({ ...tira.accion, clase: 'boton--nowrap' })}</div>` : ''}
</div></section>`;
