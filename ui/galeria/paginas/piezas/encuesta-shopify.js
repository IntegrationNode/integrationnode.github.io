// Galería: la encuesta de desinstalación de Shopify (spec 036) con la 1.3.0 (T025 de la spec 037; Gmail sigue en la
// 1.2.0). Los textos, los ocho motivos y los campos de la 036 (diccionario `es` de uninstall/index.html de su rama):
// «¿Qué podríamos mejorar?» opcional y de 1000 caracteres, sin versión de Odoo ni tiempo de uso. Estados de
// S37DesInicial, S37DesElegidas, S37DesFaltan y S37DesGracias, cada uno con sus ids.
import { html, raw } from '../../../src/piezas/index.js';
import { formulario } from '../../../src/piezas/formulario.js';

export const ruta = 'piezas/encuesta-shopify.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · encuesta de Shopify', descripcion: 'La encuesta de desinstalación de Shopify con la 1.3.0.' });

const MOTIVOS = [
  ["It doesn't work properly / has bugs", 'No funciona bien / tiene errores'],
  ["The panel didn't show up on my orders", 'El panel no aparecía en mis pedidos'],
  ["My Shopify connector isn't supported", 'Mi conector de Shopify no es compatible'],
  ["It reported differences that weren't real", 'Mostraba diferencias que no eran reales'],
  ["It's too expensive", 'Es demasiado cara'],
  ['Missing features I need', 'Le faltan funciones que necesito'],
  ['I was just trying it out', 'Solo la estaba probando'],
  ['Privacy or security concerns', 'Me preocupa la privacidad o la seguridad'],
];

const encuesta = (p, { estado, valores = {}, errores = {} } = {}) => formulario({
  id: `${p}-survey`, variante: 'encuesta',
  intro: 'Dos preguntas rápidas nos ayudan a mejorar Odoo–Shopify Order Check. Te llevará menos de un minuto.',
  campos: [
    {
      tipo: 'casillas', id: `${p}-reasons`, nombre: 'reason', etiqueta: '¿Por qué desinstalaste la extensión?', obligatorio: true, textoObligatoria: '(obligatoria)',
      error: 'Elige al menos un motivo.', opciones: MOTIVOS.map(([valor, texto]) => ({ valor, texto })),
      otro: { valor: 'other', texto: 'Otro:', id: `${p}-reason-other-text`, nombre: 'reason-other', etiqueta: 'Otro motivo', maxlength: 500 },
    },
    // La pieza no tiene marca de «opcional»: va en la etiqueta, con la clase gris del asterisco (T025, anotado).
    { tipo: 'area', id: `${p}-improve`, nombre: 'improve', etiqueta: html`¿Qué podríamos mejorar? <span class="formulario__ast">(opcional)</span>`, maxlength: 1000 },
  ],
  enviar: { texto: 'Enviar', enviando: 'Enviando…' },
  errorRed: 'No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.',
  nota: raw('Cómo tratamos esta información: <a href="#">Política de privacidad</a>'),
  gracias: 'Gracias, ya recibimos tus respuestas.',
  estado, valores, errores,
});

const ESTADOS = [
  ['S37DesInicial', 'ini', {}],
  ['S37DesElegidas', 'ele', { valores: { reason: ["The panel didn't show up on my orders", "My Shopify connector isn't supported", 'other'], 'ele-reason-other-text': 'Usamos un conector propio', 'ele-improve': 'Que lea nuestro conector propio.' } }],
  ['S37DesFaltan', 'fal', { estado: 'faltan', errores: { 'fal-reasons': true } }],
  ['S37DesGracias', 'gra', { estado: 'gracias' }],
];

export const cuerpo = () => html`<main><h1 class="sr-only">Galería · encuesta de Shopify</h1>${ESTADOS.map(([nombre, p, o]) => html`<section class="seccion" data-galeria="${nombre}" aria-label="${nombre}"><div class="contenedor contenedor--texto">${encuesta(p, o)}</div></section>`)}</main>`;
