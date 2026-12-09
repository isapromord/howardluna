/* Enlaces viejos de la portada (#proyectos, #simulador...) ahora viven en /alveare/ */
(function () {
  var old = ['#presentacion', '#metodo', '#proyectos', '#simulador', '#faq', '#manifiesto'];
  if (location.pathname === '/' && old.indexOf(location.hash) > -1) location.replace('/alveare/' + location.hash);
})();
/* Transición de tarjeta a página (View Transitions entre documentos) y enlaces viejos de la portada. */
(function () {
  var last = null;
  document.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('[data-vt-card]'); if (t) last = t; }, true);
  document.addEventListener('keydown', function (e) { var t = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-vt-card]'); if (t) last = t; }, true);
  function visible(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  var NAMES = { '/alveare/': 'alveare', '/wiseservices/': 'wise', '/isapromord/': 'isa' };
  // Página de salida: la tarjeta o el bloque que se tocó toma el nombre del negocio destino.
  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation) return;
    var to = new URL(e.activation.entry.url);
    var from = location.pathname;
    var name = NAMES[to.pathname] || (to.pathname === '/' ? NAMES[from] : null);
    if (!name) return;
    var el = to.pathname === '/' ? document.querySelector('[data-vt]') : (last && last.dataset.vtCard === name ? last : null);
    if (el && visible(el)) el.style.viewTransitionName = 'biz-' + name;
  });
})();

/* Escenas al bajar: tarjetas apiladas en la portada, reporte de Wise y navegador de ISAPromoRD. */
window.addEventListener('DOMContentLoaded', function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  // Altura visible de cada pantalla del navegador, para el paneo automático
  function sizeShots() {
    document.querySelectorAll('.br-screen').forEach(function (s) { s.style.setProperty('--sh', s.clientHeight + 'px'); });
  }
  sizeShots(); window.addEventListener('resize', sizeShots);

  // Reportes de Wise: se marcan solos (portada del negocio y tarjeta de la portada)
  function fillReport(rp, n) {
    var rows = rp.querySelectorAll('.rp-row');
    rows.forEach(function (r, i) { r.classList.toggle('on', i < n); });
    var bar = rp.querySelector('.rp-bar'); if (bar) bar.style.setProperty('--p', Math.round(n / rows.length * 100) + '%');
  }
  document.querySelectorAll('.rp-hero, .rp-ch').forEach(function (rp) {
    var total = rp.querySelectorAll('.rp-row').length;
    if (reduce) return fillReport(rp, total);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.disconnect();
        for (var i = 1; i <= total; i++) (function (k) { setTimeout(function () { fillReport(rp, k); }, 350 + k * 420); })(i);
      });
    }, { threshold: .4 });
    io.observe(rp);
  });

  // Escenas con pasos: el paso activo controla la pieza fija
  document.querySelectorAll('.bz-scene').forEach(function (scene) {
    var steps = [].slice.call(scene.querySelectorAll('.bz-step'));
    var rp = scene.querySelector('.rp');
    var shots = [].slice.call(scene.querySelectorAll('.br-shot'));
    function activate(i) {
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      if (rp) fillReport(rp, i + 1);
      if (shots.length) {
        shots.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
        var u = scene.querySelector('.br-url'); if (u && shots[i]) u.textContent = shots[i].dataset.url;
      }
    }
    if (reduce || !('IntersectionObserver' in window)) { activate(steps.length - 1); steps.forEach(function (s) { s.classList.add('is-on'); }); return; }
    activate(0);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) activate(steps.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
    // En ISAPromoRD la página de cada trabajo baja dentro de la pantalla mientras lees su paso
    if (shots.length && hasST) {
      var screen = scene.querySelector('.br-screen');
      steps.forEach(function (step, i) {
        ScrollTrigger.create({ trigger: step, start: 'top 75%', end: 'bottom 25%', scrub: true, onUpdate: function (self) {
          var img = shots[i]; if (!img) return;
          var max = Math.max(0, img.clientHeight - screen.clientHeight);
          img.style.transform = 'translateY(' + (-max * self.progress) + 'px)';
        } });
      });
    }
  });

  // Portada: cada negocio se apila y el anterior se aleja un poco
  if (!reduce && hasST) {
    var chs = [].slice.call(document.querySelectorAll('.hub-ch'));
    chs.forEach(function (ch, i) {
      var next = chs[i + 1]; if (!next) return;
      gsap.to(ch, { scale: .94, opacity: .55, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + (84 + (i + 1) * 16) + 'px', scrub: true } });
    });
  }
});
