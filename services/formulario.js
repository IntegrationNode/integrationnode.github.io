// Envío del formulario de Servicios (spec 124, contracts/formularios-y-medicion.md). Valida interaccion.js del sistema,
// que lanza `formulario:valido`; aquí se envía a Web3Forms y se pone data-estado (enviando, gracias, error) en el
// <form>. Sin JavaScript, el POST normal lleva los mismos campos y Web3Forms redirige a la gracias del idioma.
(function () {
    'use strict';

    var PERMITIDOS = ['hub', 'gmail', 'shopify'];
    var pedido = new URLSearchParams(location.search).get('src');
    var src = PERMITIDOS.indexOf(pedido) !== -1 ? pedido : 'direct';

    var form = document.getElementById('contact-form');
    if (!form) return;
    document.getElementById('src-field').value = src;

    // El origen sigue al cambiar de idioma (hoy el selector conservaba location.search).
    if (src !== 'direct') {
        var idiomas = document.querySelectorAll('.menu-idioma a[hreflang], .menu-global__lista--idiomas a[hreflang]');
        Array.prototype.forEach.call(idiomas, function (a) {
            if (a.getAttribute('aria-current')) return; // el idioma actual, como antes, sin tocar
            a.setAttribute('href', a.getAttribute('href').split('?')[0] + '?src=' + src);
        });
    }

    form.addEventListener('formulario:valido', function (event) {
        event.preventDefault();
        if (form.getAttribute('data-estado') === 'enviando') return;
        form.setAttribute('data-estado', 'enviando');
        fetch(form.getAttribute('action'), {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        }).then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            form.reset();
            document.getElementById('src-field').value = src;
            form.setAttribute('data-estado', 'gracias');
        }).catch(function () {
            // Lo escrito se conserva y el botón vuelve a estar activo (interaccion.js).
            form.setAttribute('data-estado', 'error');
        });
    });
})();
