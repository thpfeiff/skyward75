#!/usr/bin/env python3
"""
SKYWARD 75 – Höhenmodell für die Bucht von San Francisco importieren.

Lädt Terrain-Kacheln im Terrarium-Format (Tilezen/Mapzen, auf AWS Open Data) und schreibt
data/dem.json. Das Spiel nutzt die Datei automatisch: Landhöhen kommen dann aus dem echten
Höhenmodell, die Küstenlinie bleibt aus data/coast.json.

Datenquelle und Lizenz: https://registry.opendata.aws/terrain-tiles/
Enthaltene Daten u. a. USGS NED/3DEP (gemeinfrei) und SRTM (gemeinfrei). Der Anbieter bittet um
Nennung, z. B. „Terrain Tiles: Mapzen/Tilezen, Daten: USGS, NASA SRTM“.

Aufruf:  python3 tools/import_dem.py [--zoom 12]
Benötigt: Python 3.8+, Pillow (pip install pillow), Internetzugang.
"""
import json, math, io, os, struct, base64, argparse, urllib.request
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--zoom', type=int, default=12)
ap.add_argument('--bbox', default='37.45,-122.75,38.05,-122.15', help='Süd,West,Nord,Ost')
ap.add_argument('--res', type=float, default=40.0, help='Rasterweite in Metern')
ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'dem.json'))
a = ap.parse_args()
def _mark():
    p = os.path.join(os.path.dirname(a.out), 'optional.json')
    try: o = json.load(open(p))
    except Exception: o = {}
    o['dem'] = True
    json.dump(o, open(p, 'w'))
S, Wl, N, E = map(float, a.bbox.split(','))
z = a.zoom

def tile(lat, lon):
    n = 2 ** z; x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y

x0, y0 = tile(N, Wl); x1, y1 = tile(S, E)
cache = {}
def get(tx, ty):
    if (tx, ty) not in cache:
        u = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png'
        print('lade', u)
        cache[(tx, ty)] = Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=60).read())).convert('RGB').load()
    return cache[(tx, ty)]

def elev(lat, lon):
    x, y = tile(lat, lon); tx, ty = int(x), int(y); px = min(255, int((x - tx) * 256)); py = min(255, int((y - ty) * 256))
    r, g, b = get(tx, ty)[px, py]
    return r * 256 + g + b / 256 - 32768

KZ = 111050; KX = 87960
ny = int((N - S) * KZ / a.res) + 1; nx = int((E - Wl) * KX / a.res) + 1
vals = []
for j in range(ny):
    lat = N - (N - S) * j / (ny - 1)
    for i in range(nx):
        lon = Wl + (E - Wl) * i / (nx - 1)
        vals.append(max(-3276, min(32767, int(round(elev(lat, lon) * 10)))))
b = struct.pack('<%dh' % len(vals), *vals)
json.dump({'_quelle': 'Terrain Tiles (Mapzen/Tilezen, AWS Open Data); Daten: USGS 3DEP/NED, NASA SRTM', 'lat0': N, 'lat1': S, 'lon0': Wl, 'lon1': E,
           'nx': nx, 'ny': ny, 'scale': 0.1, 'b64': base64.b64encode(b).decode()}, open(a.out, 'w'))
_mark()
print(f'{nx}×{ny} Höhenwerte geschrieben nach {a.out}')
