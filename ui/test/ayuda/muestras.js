// Entradas de muestra para las pruebas de las piezas, con texto peligroso para comprobar el escapado.
export const MALO = '<img src=x onerror="alert(1)">';
export const enl = (texto, href = '#') => ({ texto, href });

export const muestraPrecios = (pagina, estado) => ({
  pagina, id: 'precios', titulo: `Precios ${MALO}`,
  selector: { leyenda: 'Periodo de facturación', mensual: 'Mensual', anual: 'Anual' },
  gratis: { nombre: 'Gratis', precio: '$0', per: '/mes', nota: 'Sin tarjeta', accion: enl('Instalar gratis'), items: ['Uno'] },
  plus: {
    nombre: 'Plus', mensual: '$19', anual: '$182,40', anclaAnual: '228', per: '/mes', perAnual: '/año',
    notaAnual: 'O {anual} al año, un 20 % menos.', impuestos: 'Impuestos no incluidos.',
    ahorro: 'Ahorra {pct}%', ahorroAnual: 'Ahorra 20%', anterior: 'Precio anterior',
    accion: enl('Probar Plus 14 días'), items: ['Todo'], prueba: 'Activas la prueba',
  },
  enlaces: [enl('Ver la comparación')],
  estado,
});
