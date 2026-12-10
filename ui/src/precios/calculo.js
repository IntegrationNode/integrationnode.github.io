// Cálculo de referencia de los precios (research R8, SC-008): solo para la galería y las pruebas. En
// producción calcula regional-pricing.js; esta es su misma regla, para pintar los estados aprobados y
// comprobar que las cifras cuadran al céntimo.
//   mensual = 19 × (1 − país);  anual = mensual × 12 × 0,8;  ahorro anual = 1 − anual / 228 (12 meses de lista)
//   oferta del primer año = anual × (1 − oferta)
export const LISTA = { mensual: 19, descuentoAnual: 0.8 };

const centimos = (x) => Math.round(x * 100) / 100;
const pct = (x) => Math.round(x * 100);

/** calcular({ pais = 0, oferta = 0 }) con porcentajes 0–100. */
export function calcular({ pais = 0, oferta = 0 } = {}, lista = LISTA) {
  const m = 1 - pais / 100;
  const mensual = centimos(lista.mensual * m);
  const anual = centimos(lista.mensual * m * 12 * lista.descuentoAnual);
  const anclaAnual = centimos(lista.mensual * 12);
  const primerAno = centimos(anual * (1 - oferta / 100));
  return {
    mensual, anual, anclaMensual: lista.mensual, anclaAnual,
    ahorroMensual: pct(pais / 100),
    ahorroAnual: pct(1 - anual / anclaAnual),
    primerAno, ahorroPrimerAno: pct(1 - primerAno / anclaAnual),
  };
}

const SEPARADOR = { es: ',', de: ',', fr: ',', it: ',', pt: ',', nl: ',', pl: ',', en: '.' };

/** formatear(182.4, 'es') → «182,40»; formatear(19, 'es') → «19». Un único formato por página (FR-010). */
export function formatear(importe, idioma) {
  const entero = Math.trunc(importe);
  const cent = Math.round((importe - entero) * 100);
  if (cent === 0) return String(entero);
  return `${entero}${SEPARADOR[idioma] ?? '.'}${String(cent).padStart(2, '0')}`;
}
