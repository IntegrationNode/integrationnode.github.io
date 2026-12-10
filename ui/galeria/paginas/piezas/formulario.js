// Galería: la encuesta de desinstalación en sus estados aprobados (DesInicial, DesSinDatos, DesElegidas con
// «Otro» abierto, DesFaltan, DesEnviando, DesErrorRed, DesGracias). Cada estado lleva sus propios ids.
import { html } from '../../../src/piezas/index.js';
import { formulario } from '../../../src/piezas/formulario.js';

export const ruta = 'piezas/formulario.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · formulario', descripcion: 'Encuesta de desinstalación en sus estados.' });

const MOTIVOS = [
  ["It doesn't work properly / has bugs", 'No funciona bien / tiene errores'], ["It's too expensive", 'Es demasiado cara'],
  ['Missing features I need', 'Le faltan funciones que necesito'], ['Too difficult to set up or configure', 'Es muy difícil de instalar o configurar'],
  ['It slows down Gmail', 'Hace que Gmail vaya lento'], ['I was just trying it out', 'Solo la estaba probando'],
  ['Privacy or security concerns', 'Me preocupa la privacidad o la seguridad'],
];
const USO = [['Less than a day', 'Menos de un día'], ['Less than a week', 'Menos de una semana'], ['1–4 weeks', '1–4 semanas'], ['1–3 months', '1–3 meses'], ['More than 3 months', 'Más de 3 meses']];

const encuesta = (p, { sinDatos = false, estado, valores = {}, errores = {} } = {}) => formulario({
  id: `${p}-survey`,
  intro: 'Unas preguntas rápidas nos ayudan a mejorar Odoo Integration for Gmail. Te llevará menos de un minuto.',
  campos: [
    {
      tipo: 'casillas', id: `${p}-reasons`, nombre: 'reason', etiqueta: '¿Por qué desinstalaste la extensión?', obligatorio: true, textoObligatoria: '(obligatoria)',
      error: 'Elige al menos un motivo.', opciones: MOTIVOS.map(([valor, texto]) => ({ valor, texto })),
      otro: { valor: '__other_option__', texto: 'Otro:', id: `${p}-reason-other-text`, nombre: 'reason-other', etiqueta: 'Otro motivo', error: 'Cuéntanos el otro motivo.', maxlength: 500 },
    },
    { tipo: 'area', id: `${p}-improve`, nombre: 'improve', etiqueta: '¿Qué podríamos mejorar?', obligatorio: true, error: 'Cuéntanos qué podríamos mejorar.', maxlength: 2000 },
    { tipo: 'texto', id: `${p}-odoo-version`, nombre: 'odoo-version', etiqueta: '¿Qué versión de Odoo usas?', placeholder: 'p. ej., 17.0 Enterprise', maxlength: 40, corto: true, oculto: !sinDatos },
    { tipo: 'pildoras', id: `${p}-usage`, nombre: 'usage', etiqueta: '¿Cuánto tiempo usaste la extensión?', opciones: USO.map(([valor, texto]) => ({ valor, texto })), oculto: !sinDatos },
  ],
  enviar: { texto: 'Enviar', enviando: 'Enviando…' },
  errorRed: 'No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.',
  gracias: 'Gracias, ya recibimos tus respuestas.',
  estado, valores, errores,
});

const respondida = (p) => ({ reason: ['Missing features I need', '__other_option__'], [`${p}-reason-other-text`]: 'En la empresa pasamos a Outlook', [`${p}-improve`]: 'Que funcione también en Outlook. Con Gmail iba bien.' });

const ESTADOS = [
  ['DesInicial', 'ini', {}],
  ['DesSinDatos', 'sin', { sinDatos: true }],
  ['DesElegidas', 'ele', { valores: respondida('ele') }],
  ['DesFaltan', 'fal', { estado: 'faltan', errores: { 'fal-reasons': true, 'fal-improve': true } }],
  ['DesEnviando', 'env', { estado: 'enviando', valores: respondida('env') }],
  ['DesErrorRed', 'red', { estado: 'error', valores: respondida('red') }],
  ['DesGracias', 'gra', { estado: 'gracias' }],
];

export const cuerpo = () => html`<main><h1 class="sr-only">Galería · formulario</h1>${ESTADOS.map(([nombre, p, o]) => html`<section class="seccion" data-galeria="${nombre}" aria-label="${nombre}"><div class="contenedor contenedor--texto">${encuesta(p, o)}</div></section>`)}</main>`;
