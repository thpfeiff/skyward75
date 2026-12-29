#!/usr/bin/env python3
"""
SKYWARD 75 – Gebäudegrundrisse aus OpenStreetMap importieren.

Lädt alle Gebäude im Spielgebiet San Francisco über die Overpass-API und schreibt
data/buildings.json. Das Spiel nutzt die Datei automatisch beim nächsten Start:
Dort, wo echte Grundrisse vorliegen, ersetzen sie die erzeugten Gebäude.

Lizenz der Daten: © OpenStreetMap-Mitwirkende, Open Database License (ODbL 1.0).
Wenn du das Spiel öffentlich betreibst, musst du die Quelle nennen (das Spiel zeigt
den Hinweis im Menü an) und abgeleitete Datenbanken ebenfalls unter ODbL weitergeben.
https://www.openstreetmap.org/copyright

Aufruf:  python3 tools/import_osm_buildings.py [--bbox SÜD,WEST,NORD,OST]
Benötigt: Python 3.8+, Internetzugang (overpass-api.de). Keine weiteren Pakete.
"""
import json, sys, urllib.request, urllib.parse, argparse, os

ap = argparse.ArgumentParser()
ap.add_argument('--bbox', default='37.705,-122.525,37.835,-122.355', help='Süd,West,Nord,Ost (Standard: Stadt San Francisco)')
ap.add_argument('--server', default='https://overpass-api.de/api/interpreter')
ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'buildings.json'))
a = ap.parse_args()
def _mark():
    p = os.path.join(os.path.dirname(a.out), 'optional.json')
    try: o = json.load(open(p))
    except Exception: o = {}
    o['buildings'] = True
    json.dump(o, open(p, 'w'))

q = f'[out:json][timeout:300];(way["building"]({a.bbox}););out geom tags;'
print('Frage Overpass ab … (das kann einige Minuten dauern)')
data = urllib.request.urlopen(urllib.request.Request(a.server, data=urllib.parse.urlencode({'data': q}).encode(),
       headers={'User-Agent': 'SKYWARD75-importer'}), timeout=600).read()
els = json.loads(data)['elements']

def height(t):
    for k in ('height', 'building:height'):
        if k in t:
            try: return float(str(t[k]).replace('m', '').strip())
            except ValueError: pass
    if 'building:levels' in t:
        try: return float(t['building:levels']) * 3.2 + 1.5
        except ValueError: pass
    return {'house': 8, 'residential': 10, 'apartments': 14, 'commercial': 16, 'office': 30, 'industrial': 9, 'garage': 3}.get(t.get('building'), 10)

out = []
for e in els:
    g = e.get('geometry')
    if not g or len(g) < 4: continue
    p = [[round(v['lat'], 6), round(v['lon'], 6)] for v in g][:-1]
    out.append({'p': p, 'h': round(height(e.get('tags', {})), 1)})
json.dump({'_quelle': '© OpenStreetMap-Mitwirkende, ODbL 1.0', 'bbox': a.bbox, 'b': out}, open(a.out, 'w'), separators=(',', ':'))
_mark()
print(f'{len(out)} Gebäude geschrieben nach {a.out}')
