/* "Lo último que publiqué": lee /data/latest.json y actualiza la tarjeta.
   Si falla, queda el contenido escrito en el HTML (que es lo que leen Google y las IAs). */
(function(){
  var $=function(id){return document.getElementById(id)};
  if(!$('lnCard')) return;
  var RED={
    instagram:['ig','Instagram','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>'],
    tiktok:['tt','TikTok','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.3c-1.5.1-2.8-.4-4-1.1v6.1c0 3.9-3.1 6-6.1 5.9-3.3-.1-5.6-2.7-5.5-5.9.1-3.4 3-5.9 6.5-5.4v3.4c-.4-.1-.8-.2-1.2-.2-1.5 0-2.6 1.1-2.6 2.4 0 1.4 1.1 2.4 2.5 2.4s2.6-1 2.6-2.6V3h3.8z"/></svg>'],
    youtube:['yt','YouTube','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>'],
    facebook:['fb','Facebook','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>']
  };
  var item=null;
  fetch('/data/latest.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
    item=d.ultimo; if(!item) return;
    var f=new Date(item.fecha+'T12:00:00');
    $('lnMeta').textContent=item.tipo+' · '+f.toLocaleDateString('es-DO',{day:'numeric',month:'long',year:'numeric'});
    $('lnTitle').textContent=item.titulo; $('lnText').textContent=item.resumen;
    $('lnCover').src=item.portada;
    /* formato: "9:16" (Reel/Short), "4:5" o "1:1" (foto/carrusel), "16:9" (video de YouTube) */
    var fm=item.formato||'9:16', m=$('lnMedia'), c=$('lnCard');
    m.dataset.formato=fm; c.classList.toggle('ancho',fm==='16:9'); c.classList.toggle('cuadro',fm==='1:1'||fm==='4:5');
    var old=m.querySelector('.ln-badge'); if(old) old.remove();
    if(item.fotos>1){var b=document.createElement('span');b.className='ln-badge';b.textContent='1/'+item.fotos;m.appendChild(b);}
    if(!item.video){$('lnPlay').hidden=true;}
    if(item.guia){$('lnGuia').href=item.guia.url;$('lnGuiaT').textContent=item.guia.titulo;$('lnGuia').hidden=false;}else{$('lnGuia').hidden=true;}
    var r=$('lnRedes'); r.innerHTML='';
    Object.keys(item.redes||{}).forEach(function(k){var x=RED[k]||['',k,''];var a=document.createElement('a');a.className=x[0];a.href=item.redes[k];a.target='_blank';a.rel='noopener noreferrer';a.innerHTML=x[2]+x[1];r.appendChild(a);});
  }).catch(function(){});
  $('lnPlay').addEventListener('click',function(){
    if(item&&!item.video) return;
    var v=document.createElement('video'); v.src=(item&&item.video)||$('lnMedia').dataset.video; v.controls=true; v.autoplay=true; v.playsInline=true; v.poster=$('lnCover').src;
    var m=$('lnMedia'); m.innerHTML=''; m.appendChild(v);
  });
})();
