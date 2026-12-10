// Respaldo del movimiento B para navegadores sin disparadores de CSS ligados al desplazamiento
// (Safari, Firefox). Solo lo carga el <head> cuando CSS.supports() dice que faltan. Las animaciones siguen
// en CSS: aquí solo se ponen clases, con los mismos umbrales (25 % el escenario, 20 % el contenido) y una vez.
(function () {
  function iniciar() {
    var raiz = document.documentElement;
    raiz.classList.add('mv-io'); // esconde lo que va a entrar: sin este script, nada empieza oculto
    function unaVez(selector, umbral) {
      var io = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('mv-dentro'); io.unobserve(e.target); }
        });
      }, { threshold: umbral });
      document.querySelectorAll(selector).forEach(function (el) { io.observe(el); });
    }
    unaVez('.mv-escenario', 0.25);
    unaVez('.mv-t, .mv-b, .mv-c, .mv-sube', 0.2);
    // Barra flotante (ficha 3): visible mientras el botón del hero está por encima de la ventana.
    var barra = document.querySelector('.mv-barra');
    var ancla = document.querySelector('[data-umbral-barra]');
    if (barra && ancla) {
      new IntersectionObserver(function (e) {
        barra.classList.toggle('mv-visible', !e[0].isIntersecting && e[0].boundingClientRect.top < 0);
      }).observe(ancla);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
