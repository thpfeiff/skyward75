#!/usr/bin/env python3
"""SKYWARD 75 – CC0-Bodentexturen von Poly Haven laden (Lizenz CC0, https://polyhaven.com/license).
Wählt je Bodenart eine passende Textur (Vorzugsliste, sonst Suche nach Stichworten), lädt Farbe (Diffuse) und
Normalenkarte (OpenGL) in 1K, verkleinert auf 512 × 512 und schreibt assets/textures/boden_<art>_{farbe,normal}.jpg.
Quellen und Namen landen in assets/textures/quellen.json.
Aufruf: python3 tools/import_polyhaven.py      Benötigt: Pillow, Internetzugang."""
import json, io, os, urllib.request
from PIL import Image
OUT=os.path.join(os.path.dirname(__file__),'..','assets','textures')
UA={'User-Agent':'SKYWARD75-texture-importer (github.com/thpfeiff/skyward75)'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read()
assets=json.loads(get('https://api.polyhaven.com/assets?t=textures'))
WANT={'gras':(['aerial_grass_rock','grass_meadow','sparse_grass','forrest_ground_01','leafy_grass'],['grass','meadow']),
      'trocken':(['dry_ground_01','dry_ground_rocks','aerial_ground_rock','brown_mud','dirt'],['dry','dirt','soil','ground']),
      'fels':(['rock_face','aerial_rocks_02','rocky_terrain_02','rock_boulder_dry','cliff_side'],['rock','cliff','stone']),
      'sand':(['coast_sand_01','coast_sand_rocks_02','sand_01','aerial_beach_01','beach_sand'],['sand','beach'])}
src={}
for art,(pref,tags) in WANT.items():
    pick=next((p for p in pref if p in assets),None)
    if not pick:
        for k,v in assets.items():
            t=' '.join(v.get('tags',[])+v.get('categories',[])+[k]).lower()
            if any(x in t for x in tags) and 'terrain' in ' '.join(v.get('categories',[])).lower(): pick=k;break
    if not pick: raise SystemExit('keine Textur gefunden für '+art)
    f=json.loads(get('https://api.polyhaven.com/files/'+pick))
    def url(key):
        for kk in [key]+[k for k in f if k.lower().startswith(key.lower()[:3])]:
            if kk in f and '1k' in f[kk] and 'jpg' in f[kk]['1k']: return f[kk]['1k']['jpg']['url']
        raise KeyError(key)
    for key,suf in [('Diffuse','farbe'),('nor_gl','normal')]:
        im=Image.open(io.BytesIO(get(url(key)))).convert('RGB').resize((512,512),Image.LANCZOS)
        im.save(os.path.join(OUT,f'boden_{art}_{suf}.jpg'),quality=88)
    src[art]={'asset':pick,'name':assets[pick].get('name',pick),'quelle':'https://polyhaven.com/a/'+pick,'lizenz':'CC0','autoren':list(assets[pick].get('authors',{}).keys())}
    print(art,'←',pick)
json.dump(src,open(os.path.join(OUT,'quellen.json'),'w'),ensure_ascii=False,indent=1)
