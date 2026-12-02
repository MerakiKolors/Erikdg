#!/usr/bin/env python3
"""Copia al catálogo del asistente lo que ya está publicado en las páginas de barrios:
la guía de vida diaria (parques, traslados, tipo de vivienda) y el directorio de escuelas.

Uso (desde la raíz del repo):  python3 scripts/build-assistant-neighborhoods.py
Vuelve a ejecutarlo cada vez que cambie el texto o el directorio de escuelas de un barrio.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / 'assets' / 'assistant-catalog.json'

# Avisos y textos de formulario que no aportan al asistente
SKIP = (
    'The guide reports selected categories',
    'Reference figures retrieved',
    'Check school assignment by exact address',
)


def text(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', fragment))).strip()


def bilingual(fragment):
    en = re.search(r'<span lang="en">(.*?)</span>', fragment, re.S)
    es = re.search(r'<span lang="es">(.*?)</span>', fragment, re.S)
    if not (en and es):
        return None
    return {'en': text(en.group(1)), 'es': text(es.group(1))}


def guide(page):
    """Párrafos de la guía del barrio, con el subtítulo que los precede."""
    items, heading = [], None
    for tag, body in re.findall(r'<(h3|p)\b[^>]*>(.*?)</\1>', page, re.S):
        pair = bilingual(body)
        if not pair:
            continue
        if tag == 'h3':
            heading = pair
            continue
        if len(pair['en']) < 60 or pair['en'].startswith(SKIP):
            continue
        items.append({'topic': heading, 'text': pair})
    return items


def schools(page):
    start = page.find('aria-label="Directorio de escuelas"')
    if start < 0:
        return []
    table = page[start:page.find('</table>', start)]
    rows = []
    for row in re.findall(r'<tr>(.*?)</tr>', table, re.S):
        name = re.search(r'<th scope="row">(.*?)</th>', row, re.S)
        if not name:
            continue
        cells = re.findall(r'<td>(.*?)</td>', row, re.S)
        kind = bilingual(cells[0]) if cells else None
        rows.append({
            'name': text(name.group(1)),
            'type': kind['en'] if kind else (text(cells[0]) if cells else ''),
            'grades': text(cells[1]) if len(cells) > 1 else '',
            'reportedRating': text(cells[2]) if len(cells) > 2 else '',
        })
    return rows


def featured_schools(page):
    """Escuelas destacadas fuera de la tabla (p. ej. DASH en Design District)."""
    start = page.find('<span lang="en">Schools</span>')
    end = page.find('Check school assignment', start)
    if start < 0 or end < 0:
        return []
    block = page[start:end]
    found = []
    for body in re.findall(r'<p\b[^>]*>(.*?)</p>', block, re.S):
        name = re.search(r'<a [^>]*>(.*?)</a>', body, re.S)
        note = bilingual(body)
        if name and note:
            found.append({'name': text(name.group(1)), 'note': note['en']})
    return found


def main():
    catalog = json.loads(CATALOG.read_text())
    for area in catalog['neighborhoods']:
        page = (ROOT / area['page']).read_text()
        area['guide'] = guide(page)
        area['schools'] = schools(page) or featured_schools(page)
        area['schoolsNote'] = (
            'Published directory from a reference guide. It does not confirm school assignment, '
            'enrollment eligibility, availability or daycare services. Assignment depends on the exact '
            'address: https://gisweb.miamidade.gov/communityservices/?ShowWhat=district'
        )
        area['schoolsPage'] = area['page'] + '#local-data'
        print(f"{area['name']}: {len(area['guide'])} párrafos, {len(area['schools'])} escuelas")
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
