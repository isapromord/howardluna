"""Genera las tarjetas de artículos de howardluna.com desde data/articulos.json.
Uso:  python _herramientas/articulos.py <carpeta-del-sitio>
Actualiza: index.html (todos; el filtro muestra 3 por tema), blog/index.html (todos)
y cada página de negocio solo con lo suyo: alveare (bienes), wiseservices (admin), isapromord (web)."""
import json, sys, pathlib, html, re

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
data = json.loads((root / 'data/articulos.json').read_text(encoding='utf-8'))
arts = sorted(data['articulos'], key=lambda a: a['fecha'], reverse=True)
CAT = {'bienes': 'Bienes raíces', 'admin': 'Administración', 'web': 'Páginas web'}
MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']

def fecha(f):
    y, m, d = f.split('-')
    return f'{int(d)} de {MESES[int(m)-1]} de {y}'

def card(a, ind='          '):
    ext = a['url'].startswith('http')
    tgt = ' target="_blank" rel="noopener"' if ext else ''
    sitio = f' · <em>{html.escape(a["sitio"])} ↗</em>' if ext and a.get('sitio') else ''
    e = html.escape
    return (f'{ind}<a class="bl-card" data-cat="{a["cat"]}" href="{e(a["url"])}"{tgt}>\n'
            f'{ind}  <span class="bl-img"><img src="{e(a["imagen"])}" alt="{e(a["titulo"])}" width="640" height="420" loading="lazy" /><b class="bl-pill">{CAT[a["cat"]]}</b></span>\n'
            f'{ind}  <span class="bl-meta"><time datetime="{a["fecha"]}">{fecha(a["fecha"])}</time>{sitio}</span>\n'
            f'{ind}  <strong>{e(a["titulo"])}</strong>\n'
            f'{ind}  <span class="bl-x">{e(a["resumen"])}</span>\n'
            f'{ind}</a>')

def put(path, cards):
    p = root / path
    s = p.read_text(encoding='utf-8')
    new, n = re.subn(r'(<!-- ARTICULOS:INICIO -->\n).*?(\s*<!-- ARTICULOS:FIN -->)',
                     lambda m: m.group(1) + '\n'.join(cards) + m.group(2), s, flags=re.S)
    assert n == 1, f'faltan los marcadores en {path}'
    p.write_text(new, encoding='utf-8')
    print(f'{path}: {len(cards)} artículos')

put('index.html', [card(a) for a in arts])
for page, cat in (('alveare', 'bienes'), ('wiseservices', 'admin'), ('isapromord', 'web')):
    put(f'{page}/index.html', [card(a) for a in arts if a['cat'] == cat][:3])
put('blog/index.html', [card(a) for a in arts])
