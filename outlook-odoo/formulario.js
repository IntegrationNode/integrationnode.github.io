// Envío de la lista de espera de Outlook (spec 104; en el sistema de diseño desde la spec 124,
// contracts/formularios-y-medicion.md). Es el <script> que vivía en outlook-odoo/index.html, con el mismo contrato:
// el src permitido, 15 s de tiempo máximo, un solo error por intento con `waitlist_error { src, reason }`, y el éxito
// lleva a /outlook-odoo/thanks/?src=…, la conversión del recuento. Valida interaccion.js del sistema, que lanza
// `formulario:valido`; aquí se envía y se pone data-estado (enviando, error) en el <form>. ES5 a propósito.
(function () {
    'use strict';

    var PERMITIDOS = ['menu', 'home', 'comparison', 'cws', 'email', 'forum'];
    var pedido = new URLSearchParams(location.search).get('src');
    var src = PERMITIDOS.indexOf(pedido) !== -1 ? pedido : 'direct';

    var form = document.getElementById('contact-form');
    if (!form) return;
    document.getElementById('src-field').value = src;
    var intento = 0;

    form.addEventListener('formulario:valido', function (event) {
        event.preventDefault();
        if (form.getAttribute('data-estado') === 'enviando') return;
        var mio = ++intento;
        var resuelto = false;
        var reloj;
        form.setAttribute('data-estado', 'enviando');

        // Un error por intento; lo que llegue tarde se ignora, salvo un envío correcto.
        function fallar(motivo) {
            if (resuelto || mio !== intento) return;
            resuelto = true;
            clearTimeout(reloj);
            form.setAttribute('data-estado', 'error');
            if (typeof gtag === 'function') gtag('event', 'waitlist_error', { src: src, reason: motivo });
        }
        reloj = setTimeout(function () { fallar('timeout'); }, 15000);

        fetch(form.getAttribute('action'), {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        }).then(function (res) {
            return res.json().then(
                function (j) { return { ok: res.ok, j: j }; },
                function () { return { ok: false }; }
            );
        }).then(function (r) {
            if (r.ok && r.j && r.j.success === true) {
                // El registro entró: siempre a la gracias, aunque ya hubiera saltado el tiempo máximo.
                resuelto = true;
                clearTimeout(reloj);
                location.assign('/outlook-odoo/thanks/?src=' + src);
            } else {
                fallar('http');
            }
        }, function () {
            fallar('network');
        });
    });

    // Al volver de la gracias con «atrás» (caché de ida y vuelta): se olvida el intento pendiente y el botón vuelve.
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) {
            intento++;
            form.removeAttribute('data-estado');
        }
    });
})();
