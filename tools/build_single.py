#!/usr/bin/env python3
"""
SKYWARD 75 – Einzeldatei bauen.

Erzeugt aus dem Webprojekt eine direkt spielbare HTML-Datei (Doppelklick, ohne Webserver):
Grafikbibliothek, Schriften, Musik, Landschaftsdaten, Shader und Spielmodule werden eingebettet.
Die Reihenfolge der Module kommt aus js/boot.js (Liste MODS).

Aufruf:  python3 tools/build_single.py [Ausgabedatei]     (Standard: SKYWARD75.html im Projektordner)
Benötigt nur Python 3.
"""
import re, json, base64, os, sys
P = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
rd = lambda f: open(os.path.join(P, f), encoding='utf-8').read()
args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else os.path.join(P, 'SKYWARD75.html')
boot = rd('js/boot.js')
mods = json.loads(re.search(r'const MODS=(\[.*?\])', boot).group(1))
vendor = json.loads('[' + re.search(r"const VENDOR=\[(.*?)\]", boot).group(1).replace("'", '"') + ']')
shf = dict(re.findall(r"(\w+):'(shaders/[^']+)'", re.search(r'const SHADERF=\{(.*?)\};', boot).group(1)))
html = rd('index.html')
css = rd('css/style.css')
def font(m):
    f = m.group(1)
    return 'url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(P, 'assets/fonts', f), 'rb').read()).decode() + ')'
css = re.sub(r'url\(\.\./assets/fonts/([^)]+)\)', font, css)
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>' + css + '</style>')
html = html.replace('<script src="js/boot.js"></script>', '')
credits = rd('js/vendor/three188/LICENSE') + '\n\n' + rd('assets/fonts/OFL-Saira.txt')
mp3 = base64.b64encode(open(os.path.join(P, 'assets/sounds/blue-water-seven.mp3'), 'rb').read()).decode()
vend = '\n;\n'.join(rd('js/vendor/' + f) for f in vendor) + '\n;\n'
data = {'coast': json.loads(rd('data/coast.json'))}
# Optionale Daten (Höhenmodell, OSM-Gebäude, OSM-Flughäfen) einbetten, soweit vorhanden und in optional.json eingeschaltet.
# Mit --ohne-osm entsteht die kleine Fassung ohne Gebäude- und Flughafendaten.
lite = '--ohne-osm' in sys.argv
try: opt_ = json.loads(rd('data/optional.json'))
except Exception: opt_ = {}
for k in ('dem', 'buildings', 'airports'):
    if not opt_.get(k) or (lite and k != 'dem'): continue
    try: data[k] = json.loads(rd('data/' + k + '.json'))
    except Exception: pass
shaders = {k: rd(v) for k, v in shf.items()}
tex = {f: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(P, 'assets/textures', f), 'rb').read()).decode() for f in sorted(os.listdir(os.path.join(P, 'assets/textures'))) if f.startswith('boden_')}
maps = 'window.TEXDATA=' + json.dumps(tex) + ';window.DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';window.SHADERS=' + json.dumps(shaders) + ';\n' + rd('js/skymaps.js')
sim = '\n'.join(rd('js/game/' + f) for f in mods)
for tag in ('</script', '<!--'):
    assert tag not in sim.lower() or tag == '<!--', 'Spielcode enthält ' + tag
blocks = ('<script type="text/plain" id="credits">' + credits + '</script>\n'
          '<script type="text/plain" id="bws">' + mp3 + '</script>\n'
          '<script id="vendor">\n' + vend + '</script>\n'
          '<script id="maps">\n' + maps + '</script>\n'
          '<script id="simulator">\n' + sim + '</script>\n')
html = html.replace('</body>', blocks + '\n</body>')
open(out, 'w', encoding='utf-8').write(html)
print(f'{out}: {os.path.getsize(out)/1e6:.1f} MB, {len(mods)} Module, Daten: {", ".join(data)}')
