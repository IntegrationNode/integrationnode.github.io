/* Comportamiento de las piezas interactivas (research R13). Script clásico, sin dependencias: solo hace lo
   que el navegador no hace solo. Lo carga `documento` en las páginas con alguna pieza marcada con
   data-interaccion. Fuentes: los tableros de «Estados que faltaban» y las fichas 30-38. */
(function () {
  'use strict';

  var REDUCIR = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ESCRITORIO = window.matchMedia('(min-width: 761px)');

  function cerrarAlPulsarEnlace(contenedor, cerrar) {
    contenedor.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && contenedor.contains(a)) cerrar();
    });
  }

  /* Diálogos modales abiertos con commandfor/command="show-modal" (☰ global). Si el navegador no tiene
     `command` (iOS 18 y anteriores), se abren con showModal(). Se cierran al pulsar un enlace de dentro y
     al pasar a escritorio (un modal oculto con CSS dejaría la página inerte). */
  function dialogos() {
    var conComando = 'command' in HTMLButtonElement.prototype;
    document.querySelectorAll('button[commandfor]').forEach(function (b) {
      var d = document.getElementById(b.getAttribute('commandfor'));
      if (!d || d.tagName !== 'DIALOG' || conComando) return;
      b.addEventListener('click', function () {
        var orden = b.getAttribute('command');
        if (orden === 'show-modal' && !d.open) d.showModal();
        else if (orden === 'close' && d.open) d.close();
      });
    });
    document.querySelectorAll('dialog').forEach(function (d) {
      if (d.hasAttribute('data-visor-dialogo')) return;
      cerrarAlPulsarEnlace(d, function () { if (d.open) d.close(); });
      // Panel de idiomas dentro del ☰: botones con data-panel="<id>" muestran ese panel y ocultan los demás.
      d.addEventListener('click', function (e) {
        var b = e.target.closest('[data-panel]');
        if (!b) return;
        d.querySelectorAll('[data-panel-contenido]').forEach(function (p) {
          p.hidden = p.getAttribute('data-panel-contenido') !== b.getAttribute('data-panel');
        });
        // Al volver a un panel, el foco va al botón que llevó al que se deja (el de «Idioma»), no a la marca.
        var visible = d.querySelector('[data-panel-contenido]:not([hidden])');
        var origen = b.closest('[data-panel-contenido]');
        var vuelta = origen && visible && visible.querySelector('[data-panel="' + origen.getAttribute('data-panel-contenido') + '"]');
        var foco = vuelta || (visible && visible.querySelector('a, button'));
        if (foco) foco.focus();
      });
      // Al cerrar, la próxima vez abre por el primer panel (el menú, no los idiomas).
      d.addEventListener('close', function () {
        d.querySelectorAll('[data-panel-contenido]').forEach(function (p, i) { p.hidden = i !== 0; });
      });
    });
    ESCRITORIO.addEventListener('change', function (e) {
      if (!e.matches) return;
      document.querySelectorAll('dialog[open]:not([data-visor-dialogo])').forEach(function (d) { d.close(); });
    });
  }

  /* Desplegables no modales (popover: ⌄ de secciones, idioma): el navegador da Esc, clic fuera y foco; aquí
     solo se cierran al pulsar una de sus entradas (./#features está en el ⌄). */
  function desplegables() {
    document.querySelectorAll('[popover]').forEach(function (p) {
      cerrarAlPulsarEnlace(p, function () { if (p.hidePopover) p.hidePopover(); });
      // Si el Tab sale del desplegable (ni a él ni a su botón), se cierra: así no queda abierto tapando la página.
      p.addEventListener('focusout', function (e) {
        var a = e.relatedTarget;
        if (!a || p.contains(a) || a.getAttribute('popovertarget') === p.id) return;
        if (p.matches(':popover-open') && p.hidePopover) p.hidePopover();
      });
    });
  }

  /* Índice lateral de la guía (ficha 30): la sección activa es la última cuyo título ha pasado bajo la
     barra; el script marca el enlace (aria-current) y pone --fila en el <nav> para que el CSS deslice la
     marca. «Navegación rápida» (ficha 32): se cierra al elegir una entrada. */
  function indice() {
    document.querySelectorAll('[data-indice]').forEach(function (nav) {
      var enlaces = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
      var secciones = enlaces.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
      var pendiente = false;
      function marcar() {
        pendiente = false;
        var activa = 0;
        secciones.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < 120) activa = i; });
        enlaces.forEach(function (a, i) {
          if (i === activa) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
        nav.style.setProperty('--fila', String(activa));
      }
      // Con el desplazamiento, no con IntersectionObserver: tras un salto largo (un enlace del índice, el ancla
      // de la URL) ninguna sección cambia de estado al final y la marca se quedaba en una anterior.
      function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(marcar); } }
      window.addEventListener('scroll', pedir, { passive: true });
      window.addEventListener('resize', pedir, { passive: true });
      marcar();
    });
    document.querySelectorAll('details[data-navegacion]').forEach(function (d) {
      cerrarAlPulsarEnlace(d, function () { d.open = false; });
    });
  }

  /* Visor de capturas (ficha 33): un <dialog data-visor-dialogo> por página; cada [data-visor] abre en él una
     copia de su imagen, creciendo desde su tamaño en el texto. Se cierra con un clic en cualquier sitio o
     Esc, y la página no se desplaza mientras está abierto. */
  function visor() {
    var dialogo = document.querySelector('dialog[data-visor-dialogo]');
    if (!dialogo) return;
    var origen = null;
    // En móvil la captura no se amplía: deja de ser un botón (ni foco ni anuncio de algo que no hace nada).
    var segunTamano = function () {
      document.querySelectorAll('[data-visor]').forEach(function (b) {
        if (ESCRITORIO.matches) { b.removeAttribute('tabindex'); b.removeAttribute('role'); }
        else { b.setAttribute('tabindex', '-1'); b.setAttribute('role', 'presentation'); }
      });
    };
    segunTamano();
    ESCRITORIO.addEventListener('change', segunTamano);
    document.querySelectorAll('[data-visor]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!ESCRITORIO.matches) return; // en móvil la captura ya ocupa el ancho: no se amplía
        var img = b.querySelector('img');
        if (!img) return;
        origen = b;
        var fuente = img.closest('picture') || img;
        dialogo.replaceChildren(fuente.cloneNode(true));
        document.documentElement.style.overflow = 'hidden';
        dialogo.showModal();
        var copia = dialogo.querySelector('img');
        if (copia && !REDUCIR.matches) {
          var escala = img.getBoundingClientRect().width / Math.max(1, copia.getBoundingClientRect().width);
          dialogo.style.setProperty('--visor-escala', String(Math.min(1, escala)));
        }
      });
    });
    dialogo.addEventListener('click', function () { dialogo.close(); });
    dialogo.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      if (origen) origen.focus();
    });
  }

  /* Formularios (fichas 34-38, R13): validación al enviar con mensajes propios, un error se quita en cuanto
     su campo queda bien, y data-estado en el <form>. El envío lo hace la página: escucha
     `formulario:valido` (cancelable), pone data-estado="enviando" al empezar y "error" o "gracias" al acabar.
     Con "gracias", el formulario se quita al terminar su fundido y la vista va al mensaje (data-gracias). */
  function formularios() {
    document.querySelectorAll('form[data-formulario]').forEach(function (f) {
      f.setAttribute('novalidate', '');
      var campos = function () {
        return Array.prototype.slice.call(f.querySelectorAll('input, select, textarea')).filter(function (c) { return c.willValidate; });
      };
      // Grupos de casillas obligatorios: <fieldset data-obligatorio data-error="…"> con al menos una marcada.
      var grupos = function () { return Array.prototype.slice.call(f.querySelectorAll('fieldset[data-obligatorio]')); };
      var grupoBien = function (g) { return !!g.querySelector('input:checked'); };
      // Un texto con solo espacios no vale como respuesta (1.2.0). El campo de «Otro» (dentro de
      // .formulario__otro, junto a su casilla) solo es obligatorio cuando su casilla está marcada.
      var esTexto = function (c) { return c.tagName === 'TEXTAREA' || /^(text|email|search|url|tel)$/.test(c.type); };
      var vacio = function (c) { return esTexto(c) && !c.value.trim(); };
      var casillaDeOtro = function (c) {
        var o = c.closest('.formulario__otro');
        var m = o && o.querySelector('input[type="checkbox"]');
        return m && m !== c ? m : null;
      };
      function malo(c) {
        // Las casillas y los radios de un grupo obligatorio los juzga su grupo (1.3.0: los radios llevan `required`).
        if ((c.type === 'checkbox' || c.type === 'radio') && c.closest('fieldset[data-obligatorio]')) return false;
        var casilla = casillaDeOtro(c);
        if (casilla) return casilla.checked && vacio(c);
        return !c.checkValidity() || (c.required && vacio(c));
      }
      function error(c, mostrar) {
        // El mensaje de error es el primer id de aria-describedby (detrás puede ir una pista).
        var p = document.getElementById((c.getAttribute('aria-describedby') || '').split(/\s+/)[0]);
        if (mostrar) {
          c.setAttribute('aria-invalid', 'true');
          if (p) { p.textContent = c.getAttribute('data-error') || c.validationMessage; p.hidden = false; }
        } else {
          c.removeAttribute('aria-invalid');
          if (p) { p.hidden = true; p.textContent = ''; }
        }
      }
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (f.getAttribute('data-estado') === 'enviando') return;
        var malos = campos().filter(malo);
        campos().forEach(function (c) { error(c, malos.indexOf(c) !== -1); });
        grupos().forEach(function (g) {
          var bien = grupoBien(g);
          error(g, !bien);
          // El error del grupo, también en cada casilla (los lectores no leen la descripción del <fieldset>).
          var idError = (g.getAttribute('aria-describedby') || '').split(/\s+/)[0];
          g.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(function (c) {
            if (c.closest('.formulario__otro-campo')) return;
            if (bien) c.removeAttribute('aria-invalid'); else c.setAttribute('aria-invalid', 'true');
            var d = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== idError; });
            if (!bien && idError) d.unshift(idError);
            if (d.length) c.setAttribute('aria-describedby', d.join(' ')); else c.removeAttribute('aria-describedby');
          });
          if (!bien) malos.push(g.querySelector('input') || g);
        });
        // El foco va al primero que falta en el orden de la página (1.3.0; antes, al último grupo).
        malos.sort(function (a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; });
        if (malos.length) {
          f.setAttribute('data-estado', 'faltan');
          malos[0].focus();
          return;
        }
        f.removeAttribute('data-estado');
        f.dispatchEvent(new CustomEvent('formulario:valido', { cancelable: true, bubbles: true, detail: { datos: new FormData(f) } }));
      });
      f.addEventListener('input', function (e) {
        var c = e.target;
        if (c.getAttribute('aria-invalid') === 'true' && !malo(c)) error(c, false);
        // Desmarcar «Otro» quita el error de su campo.
        var o = c.type === 'checkbox' && c.closest('.formulario__otro');
        var campoOtro = o && o.querySelector('.formulario__otro-campo input');
        if (campoOtro && campoOtro.getAttribute('aria-invalid') === 'true' && !malo(campoOtro)) error(campoOtro, false);
        var g = c.closest('fieldset[data-obligatorio]');
        if (g && g.getAttribute('aria-invalid') === 'true' && grupoBien(g)) {
          error(g, false);
          g.querySelectorAll('input[aria-invalid="true"]').forEach(function (c) { if (!c.closest('.formulario__otro-campo')) c.removeAttribute('aria-invalid'); });
        }
        if (f.getAttribute('data-estado') === 'faltan' && !f.querySelector('[aria-invalid="true"]')) f.removeAttribute('data-estado');
      });
      new MutationObserver(function () {
        var enviando = f.getAttribute('data-estado') === 'enviando';
        var redAviso = f.querySelector('.formulario__red');
        if (redAviso && f.getAttribute('data-estado') !== 'error') redAviso.hidden = true;
        var botones = f.querySelectorAll('button[type="submit"], button:not([type])');
        // aria-disabled y no disabled (1.3.0): un botón desactivado suelta el foco, que caía en <body> toda la espera; así
        // el foco se queda en él y el lector anuncia «Enviando…». El doble envío lo frena data-estado en el submit.
        botones.forEach(function (b) { if (enviando) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
        if (f.getAttribute('data-estado') === 'error') {
          // Si el foco se fue a <body> (un clic fuera, por ejemplo), vuelve al botón; el aviso se reescribe para que se anuncie.
          var red = f.querySelector('.formulario__red');
          if (red) { red.hidden = false; var texto = red.innerHTML; red.innerHTML = ''; setTimeout(function () { red.innerHTML = texto; }, 60); }
          if (botones[0] && (!document.activeElement || document.activeElement === document.body)) botones[0].focus();
        }
        if (f.getAttribute('data-estado') !== 'gracias') return;
        var gracias = document.getElementById(f.getAttribute('data-gracias') || '');
        var terminar = function () {
          f.hidden = true;
          if (!gracias) return;
          gracias.hidden = false;
          gracias.setAttribute('tabindex', '-1');
          gracias.focus({ preventScroll: true });
          gracias.scrollIntoView({ block: 'center', behavior: REDUCIR.matches ? 'auto' : 'smooth' });
        };
        var animaciones = f.getAnimations ? f.getAnimations() : [];
        if (REDUCIR.matches || !animaciones.length) terminar();
        else Promise.all(animaciones.map(function (a) { return a.finished; })).then(terminar, terminar);
      }).observe(f, { attributes: true, attributeFilter: ['data-estado'] });
    });
  }

  function iniciar() { dialogos(); desplegables(); indice(); visor(); formularios(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
