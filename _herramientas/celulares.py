"""Escribe los celulares de "Lo último que publiqué" en howardluna.com (versión que leen Google y las IAs;
assets/contenido.js los refresca al abrir la página con data/latest*.json).
Uso:  python _herramientas/celulares.py <carpeta-del-sitio>
Inicio: los 3 negocios (Alveare · ISAPromoRD · Wise). Cada página de negocio: solo el suyo."""
import json, sys, pathlib, html, re
from datetime import date

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
MARCAS = [  # orden del inicio
    dict(id='alveare', nombre='Alveare Realty', tema='Bienes raíces', color='#fd8505', fuente='/data/latest.json',
         usuario='howard.alveare', avatar='/assets/images/howard-luna.webp', pagina='alveare'),
    dict(id='isapromord', nombre='ISAPromoRD', tema='Páginas web', color='#8b9bff', fuente='/data/latest-isapromord.json',
         usuario='isapromord', avatar='/media/avatar-isapromord.webp', pagina='isapromord'),
    dict(id='wise', nombre='Wise Services RD', tema='Administración', color='#2dd4bf', fuente='/data/latest-wise.json',
         usuario='wiseservicesrd', avatar='/media/avatar-wise.webp', pagina='wiseservices'),
]
MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
RED = {
 'instagram': ('ig', 'Instagram', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>'),
 'tiktok': ('tt', 'TikTok', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.3c-1.5.1-2.8-.4-4-1.1v6.1c0 3.9-3.1 6-6.1 5.9-3.3-.1-5.6-2.7-5.5-5.9.1-3.4 3-5.9 6.5-5.4v3.4c-.4-.1-.8-.2-1.2-.2-1.5 0-2.6 1.1-2.6 2.4 0 1.4 1.1 2.4 2.5 2.4s2.6-1 2.6-2.6V3h3.8z"/></svg>'),
 'youtube': ('yt', 'YouTube', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>'),
 'facebook': ('fb', 'Facebook', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>'),
}
e = html.escape

def meta(it):
    if not it.get('fecha'): return e(it.get('tipo', ''))
    y, m, d = it['fecha'].split('-')
    return f'{e(it.get("tipo",""))} · {int(d)} de {MESES[int(m)-1]} de {y}'

def card(m, mini, ind):
    it = json.loads((root / m['fuente'].lstrip('/')).read_text(encoding='utf-8'))['ultimo']
    g = it.get('guia')
    ext = g and g['url'].startswith('http')
    inv = e(g.get('invitacion') or 'Más detalles en la guía') if g else ''
    guia = (f'{ind}    <a class="ln-guia" href="{e(g["url"])}" aria-label="Leer la guía: {e(g["titulo"])}" title="{e(g["titulo"])}"{" target=\"_blank\" rel=\"noopener\"" if ext else ""}>\n'
            f'{ind}      <span style="font-size:1.6rem" aria-hidden="true">📘</span>\n'
            f'{ind}      <span><small>{inv}</small><strong>Leer la guía →</strong></span>\n'
            f'{ind}    </a>\n') if g else f'{ind}    <a class="ln-guia" hidden><span></span><span><small></small><strong></strong></span></a>\n'
    redes = ''.join(f'<a class="{RED[k][0]}" href="{e(u)}" target="_blank" rel="noopener noreferrer" aria-label="{e(m["nombre"])} en {RED[k][1]}" title="{RED[k][1]}">{RED[k][2]}{RED[k][1]}</a>'
                    for k, u in (it.get('redes') or {}).items() if k in RED)
    cab = (f'{ind}  <div class="ln-marca"><b>{e(m["nombre"])}</b><span>{e(m["tema"])}</span></div>\n') if mini else ''
    alt = e(('Portada: ' if not it.get('video') else 'Portada del Reel: ') + it['titulo'])
    return (f'{ind}<article class="ln-card{" mini" if mini else ""}" data-fuente="{m["fuente"]}" data-marca="{m["id"]}" style="--c:{m["color"]}">\n'
            f'{cab}'
            f'{ind}  <div class="ln-phone"><div class="ln-screen">\n'
            f'{ind}    <div class="ln-bar"><img src="{m["avatar"]}" alt="" width="26" height="26" loading="lazy" />{e(m["usuario"])}</div>\n'
            f'{ind}    <div class="ln-media" data-formato="{e(it.get("formato","9:16"))}">\n'
            f'{ind}      <img class="ln-cover" src="{e(it["portada"])}" alt="{alt}" loading="lazy" />\n'
            f'{ind}      <button class="ln-play" type="button"{"" if it.get("video") else " hidden"}>▶ Ver aquí</button>\n'
            f'{ind}    </div>\n'
            f'{ind}  </div></div>\n'
            f'{ind}  <div class="ln-body">\n'
            f'{ind}    <div class="ln-meta">{meta(it)}</div>\n'
            f'{ind}    <h3 class="ln-title">{e(it["titulo"])}</h3>\n'
            f'{ind}    <p class="ln-text">{e(it["resumen"])}</p>\n'
            f'{guia}'
            f'{ind}    <div class="redes">{redes}</div>\n'
            f'{ind}  </div>\n'
            f'{ind}</article>')

def put(path, cards):
    p = root / path
    s = p.read_text(encoding='utf-8')
    new, n = re.subn(r'(<!-- CELULARES:INICIO -->\n).*?(\s*<!-- CELULARES:FIN -->)',
                     lambda x: x.group(1) + '\n'.join(cards) + x.group(2), s, flags=re.S)
    assert n == 1, f'faltan los marcadores CELULARES en {path}'
    p.write_text(new, encoding='utf-8')
    print(f'{path}: {len(cards)} celular(es)')

put('index.html', [card(m, True, '          ') for m in MARCAS])
for m in MARCAS:
    put(f'{m["pagina"]}/index.html', [card(m, False, '        ')])
