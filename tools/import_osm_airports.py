#!/usr/bin/env python3
"""Flughafendaten aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL 1.0) für SKYWARD 75.

Lädt für die Flughäfen der Bucht Rollwege (mit Knoten für den Rollweg-Graphen), Vorfelder,
Abstellpositionen, Halteplätze und Gebäude (Terminals, Hallen, sonstige) und schreibt data/airports.json.
Das Spiel zeichnet damit Rollwege, Vorfelder und Gebäude an den echten Stellen
und lässt den zivilen Verkehr auf den echten Rollwegen fahren.

Aufruf:  python3 tools/import_osm_airports.py
Benötigt: Python 3.8+, Internetzugang (overpass-api.de). Keine weiteren Pakete.
"""
import json, os, sys, time, urllib.request, urllib.parse, argparse

AIRPORTS = {
    'SFO': (37.596, -122.405, 37.640, -122.350),
    'OAK': (37.695, -122.250, 37.745, -122.190),
    'HWD': (37.650, -122.135, 37.667, -122.108),
    'SQL': (37.505, -122.257, 37.518, -122.243),
    'HAF': (37.505, -122.510, 37.522, -122.492),
    'CCR': (37.980, -122.066, 38.000, -122.048),
}
ap = argparse.ArgumentParser()
ap.add_argument('--server', default='https://overpass-api.de/api/interpreter')
ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'airports.json'))
a = ap.parse_args()

R6 = lambda v: round(v, 6)

def fetch(q):
    data = urllib.parse.urlencode({'data': q}).encode()
    for k in range(4):
        try:
            req = urllib.request.Request(a.server, data=data, headers={'User-Agent': 'skyward75-import/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except Exception as e:
            print('  Versuch', k + 1, 'fehlgeschlagen:', e, file=sys.stderr)
            time.sleep(20 * (k + 1))
    raise SystemExit('Overpass nicht erreichbar')

def num(s, d):
    try:
        return float(str(s).split(';')[0].replace('m', '').strip())
    except Exception:
        return d

out = {'_quelle': '© OpenStreetMap-Mitwirkende, ODbL 1.0', 'ap': {}}
for aid, (s, w, n, e) in AIRPORTS.items():
    bb = f'{s},{w},{n},{e}'
    q = (f'[out:json][timeout:240];('
         f'way["aeroway"~"^(taxiway|taxilane|apron|parking_position|holding_position)$"]({bb});'
         f'node["aeroway"~"^(parking_position|gate|holding_position)$"]({bb});'
         f'way["building"]({bb});'
         f');out body geom;')
    print('Lade', aid, file=sys.stderr)
    js = fetch(q)
    tw, apr, bld, pp, hp = [], [], [], [], []
    for el in js.get('elements', []):
        t = el.get('tags', {})
        aw = t.get('aeroway', '')
        if el['type'] == 'node':
            if aw in ('parking_position', 'gate'):
                pp.append([R6(el['lat']), R6(el['lon']), t.get('ref', ''), aw[0]])
            elif aw == 'holding_position':
                hp.append([R6(el['lat']), R6(el['lon']), t.get('ref', '')])
            continue
        g = el.get('geometry') or []
        pts = [[R6(p['lat']), R6(p['lon'])] for p in g if p]
        if len(pts) < 2:
            continue
        if aw in ('taxiway', 'taxilane'):
            wd = num(t.get('width'), 23 if aw == 'taxiway' else 15)
            tw.append({'k': aw[4], 'w': max(8, min(wd, 60)), 'r': t.get('ref', ''), 'n': el.get('nodes', []), 'p': pts})
        elif aw == 'apron' and len(pts) >= 4:
            apr.append(pts)
        elif aw == 'parking_position':
            # Abstelllinie: letzter Punkt = Halteposition, Richtung = letzte Strecke
            pp.append([pts[-1][0], pts[-1][1], t.get('ref', ''), 'l', pts[-2][0], pts[-2][1]])
        elif aw == 'holding_position':
            hp.append([pts[0][0], pts[0][1], t.get('ref', '')])
        elif 'building' in t and len(pts) >= 4:
            kind = 't' if (aw == 'terminal' or t.get('building') in ('terminal', 'transportation')) else 'h' if (aw == 'hangar' or t.get('building') == 'hangar') else 'p' if t.get('building') in ('parking',) or t.get('amenity') == 'parking' else 'b'
            h = num(t.get('height') or t.get('building:height'), 0)
            if not h and 'building:levels' in t:
                h = num(t['building:levels'], 2) * 3.6
            if not h:
                h = {'t': 20, 'h': 18, 'p': 14, 'b': 8}[kind]
            nm = t.get('name', '')
            if 'tower' in nm.lower() or t.get('man_made') == 'tower':
                kind = 'c'
            bld.append({'p': pts, 'h': round(min(h, 120), 1), 'k': kind})
    out['ap'][aid] = {'tw': tw, 'apr': apr, 'bld': bld, 'pp': pp, 'hp': hp}
    print(f'  {aid}: {len(tw)} Rollwege, {len(apr)} Vorfelder, {len(bld)} Gebäude, {len(pp)} Abstellplätze, {len(hp)} Halteplätze', file=sys.stderr)
    time.sleep(5)

os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
with open(a.out, 'w') as f:
    json.dump(out, f, separators=(',', ':'))
print('geschrieben:', a.out, os.path.getsize(a.out) // 1024, 'kB', file=sys.stderr)
opt = os.path.join(os.path.dirname(os.path.abspath(a.out)), 'optional.json')
try:
    o = json.load(open(opt))
except Exception:
    o = {}
o['airports'] = True
json.dump(o, open(opt, 'w'))
