/* "Lo último que publiqué": cada .ln-card[data-fuente] lee su JSON (Alveare: /data/latest.json, que escribe Blast;
   ISAPromoRD y Wise: /data/latest-*.json) y se actualiza. Si falla, queda el HTML escrito (lo que leen Google y las IAs). */
(function(){
  var RED={
    instagram:['ig','Instagram','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>'],
    tiktok:['tt','TikTok','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.3c-1.5.1-2.8-.4-4-1.1v6.1c0 3.9-3.1 6-6.1 5.9-3.3-.1-5.6-2.7-5.5-5.9.1-3.4 3-5.9 6.5-5.4v3.4c-.4-.1-.8-.2-1.2-.2-1.5 0-2.6 1.1-2.6 2.4 0 1.4 1.1 2.4 2.5 2.4s2.6-1 2.6-2.6V3h3.8z"/></svg>'],
    youtube:['yt','YouTube','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>'],
    facebook:['fb','Facebook','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>']
  };
  function q(c,s){return c.querySelector(s);}
  /* Carrusel: "imagenes": ["/media/a.webp", ...] */
  function carrusel(m,fotos){
    [].forEach.call(m.querySelectorAll('.ln-badge,.ln-arrow,.ln-dots'),function(e){e.remove();});
    if(!fotos) return;
    var i=0, img=q(m,'.ln-cover');
    var badge=document.createElement('span'); badge.className='ln-badge';
    var prev=document.createElement('button'); prev.type='button'; prev.className='ln-arrow prev'; prev.setAttribute('aria-label','Foto anterior'); prev.textContent='‹';
    var next=document.createElement('button'); next.type='button'; next.className='ln-arrow next'; next.setAttribute('aria-label','Foto siguiente'); next.textContent='›';
    var dots=document.createElement('div'); dots.className='ln-dots'; dots.innerHTML=fotos.map(function(){return '<i></i>';}).join('');
    function ir(n){i=Math.max(0,Math.min(fotos.length-1,n)); img.src=fotos[i]; badge.textContent=(i+1)+'/'+fotos.length; prev.hidden=i===0; next.hidden=i===fotos.length-1; [].forEach.call(dots.children,function(d,k){d.className=k===i?'on':'';});}
    prev.addEventListener('click',function(){ir(i-1);}); next.addEventListener('click',function(){ir(i+1);});
    var x0=null; m.addEventListener('pointerdown',function(e){x0=e.clientX;}); m.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)ir(i+(dx<0?1:-1));});
    fotos.forEach(function(u){var p=new Image();p.src=u;});
    m.appendChild(badge); m.appendChild(prev); m.appendChild(next); m.appendChild(dots); ir(0);
  }
  function pinta(c,item){
    var meta=item.tipo||'';
    if(item.fecha){var f=new Date(item.fecha+'T12:00:00'); meta+=' · '+f.toLocaleDateString('es-DO',{day:'numeric',month:'long',year:'numeric'});}
    q(c,'.ln-meta').textContent=meta;
    q(c,'.ln-title').textContent=item.titulo; q(c,'.ln-text').textContent=item.resumen;
    var m=q(c,'.ln-media'); q(m,'.ln-cover').src=item.portada;
    /* formato: "9:16", "4:5", "3:4", "1:1" o "16:9" */
    m.dataset.formato=item.formato||'9:16';
    carrusel(m,item.imagenes&&item.imagenes.length>1?item.imagenes:null);
    q(c,'.ln-play').hidden=!item.video;
    var g=q(c,'.ln-guia');
    if(item.guia){g.href=item.guia.url; q(g,'small').textContent=item.guia.invitacion||'Más detalles en la guía'; q(g,'strong').textContent='Leer la guía →'; g.title=item.guia.titulo; g.setAttribute('aria-label','Leer la guía: '+item.guia.titulo); g.hidden=false;
      if(/^https?:/.test(item.guia.url)){g.target='_blank';g.rel='noopener';}else{g.removeAttribute('target');}}
    else g.hidden=true;
    var r=q(c,'.redes'); r.innerHTML='';
    Object.keys(item.redes||{}).forEach(function(k){var x=RED[k]||['',k,''];var a=document.createElement('a');a.className=x[0];a.href=item.redes[k];a.target='_blank';a.rel='noopener noreferrer';a.title=x[1];a.innerHTML=x[2]+x[1];r.appendChild(a);});
  }
  [].forEach.call(document.querySelectorAll('.ln-card[data-fuente]'),function(c){
    var item=null;
    fetch(c.dataset.fuente,{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){item=d.ultimo; if(item) pinta(c,item);}).catch(function(){});
    q(c,'.ln-play').addEventListener('click',function(){
      if(!item||!item.video) return;
      var m=q(c,'.ln-media'), v=document.createElement('video'); v.src=item.video; v.controls=true; v.autoplay=true; v.playsInline=true; v.poster=q(m,'.ln-cover').src;
      m.innerHTML=''; m.appendChild(v);
    });
  });
  /* Inicio en el celular: pestañas que llevan a cada negocio en el carrusel de lado */
  var tabs=document.querySelector('.ln-tabs'), trio=document.querySelector('.ln-trio');
  if(tabs&&trio){
    var bs=[].slice.call(tabs.querySelectorAll('button'));
    function marca(id){bs.forEach(function(b){b.classList.toggle('on',b.dataset.ir===id);});}
    bs.forEach(function(b){b.addEventListener('click',function(){var c=q(trio,'[data-marca="'+b.dataset.ir+'"]'); trio.scrollTo({left:c.offsetLeft-trio.offsetLeft,behavior:'smooth'}); marca(b.dataset.ir);});});
    var t; trio.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){
      if(trio.scrollLeft>=trio.scrollWidth-trio.clientWidth-4){marca(trio.lastElementChild.dataset.marca);return;}
      var best=null,d=1e9; [].forEach.call(trio.children,function(c){var x=Math.abs(c.offsetLeft-trio.offsetLeft-trio.scrollLeft); if(x<d){d=x;best=c;}}); if(best) marca(best.dataset.marca);},80);});
  }
})();

// Filtro de artículos del inicio: 3 por tema; «Ver todos» lleva a /blog/ con el mismo tema.
(function () {
  var chips = document.querySelector('.bl-chips[data-limite]');
  if (!chips) return;
  var lim = +chips.dataset.limite, sec = chips.closest('section');
  var cards = [].slice.call(sec.querySelectorAll('.bl-card'));
  var links = [].slice.call(sec.querySelectorAll('.bl-all, .bl-more'));
  function filtra(f) {
    var n = 0;
    cards.forEach(function (c) { var ok = (f === 'todos' || c.dataset.cat === f) && n < lim; c.hidden = !ok; if (ok) n++; });
    links.forEach(function (a) { a.href = f === 'todos' ? '/blog/' : '/blog/#' + f; });
  }
  [].forEach.call(chips.querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () { chips.querySelector('.on').classList.remove('on'); b.classList.add('on'); filtra(b.dataset.f); });
  });
  filtra('todos');
})();
