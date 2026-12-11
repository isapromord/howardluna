/* Google Tag Manager + Analytics (G-4FTD2J4C7S), sin cookies de medición en Europa.
   Los eventos no llevan el enlace de WhatsApp, porque puede incluir datos que escribió el visitante. */
(function () {
  if (location.hostname !== 'howardluna.com') return;
  // Quien rechazó en el aviso anterior sigue sin medirse
  try { if (localStorage.getItem('hl_analytics_consent') === 'denied') return; } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  // Europa exige permiso previo para las cookies de medición
  window.gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    region: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
      'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH']
  });
  window.gtag('js', new Date());

  // Se carga al final para no frenar la página
  function load() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5F3JQG62';
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') load();
  else window.addEventListener('load', load);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var name = a.hostname === 'wa.me' ? 'whatsapp_click' : a.protocol === 'tel:' ? 'phone_click' : a.protocol === 'mailto:' ? 'email_click' : null;
    if (name) window.gtag('event', name, { ubicacion: lugar(a) });
  }, true);

  // Dónde estaba el botón: portada, menú, pie, botón flotante, tarjeta o la sección
  function lugar(el) {
    if (el.classList.contains('wa-fab')) return 'boton_flotante';
    if (el.closest('.hm-menu')) return 'menu';
    if (el.closest('footer')) return 'pie';
    if (el.closest('.ln-card')) return 'tarjeta';
    var s = el.closest('section');
    if (!s) return 'pagina';
    if (s.classList.contains('hh')) return 'portada';
    return s.id || s.className.split(' ')[0] || 'pagina';
  }
  window.hlLugar = lugar;
})();
