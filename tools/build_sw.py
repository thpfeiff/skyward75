#!/usr/bin/env python3
"""Erzeugt sw.js (Service Worker) mit Dateiliste und Versionskennung aus dem Inhalt aller App-Dateien.
Aufruf im Projektordner: python3 tools/build_sw.py   (läuft auf GitHub bei jedem Hochladen automatisch)"""
import hashlib,json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INCL=['index.html','manifest.webmanifest','css','js','data','shaders','assets']
SKIP=('LIESMICH','.txt','.md','.py')
files=[]
for e in INCL:
    p=os.path.join(ROOT,e)
    if os.path.isfile(p):files.append(e);continue
    for d,_,fs in os.walk(p):
        for f in sorted(fs):
            if f.endswith(SKIP) or f.startswith('LIESMICH'):continue
            files.append(os.path.relpath(os.path.join(d,f),ROOT).replace(os.sep,'/'))
files.sort();h=hashlib.sha1()
for f in files:h.update(f.encode());h.update(open(os.path.join(ROOT,f),'rb').read())
ver=h.hexdigest()[:12]
tpl=open(os.path.join(ROOT,'tools','sw_vorlage.js'),encoding='utf-8').read()
out=tpl.replace('__VERSION__',ver).replace('__FILES__',json.dumps(['./']+files,ensure_ascii=False))
open(os.path.join(ROOT,'sw.js'),'w',encoding='utf-8').write(out)
print('sw.js: Version',ver,'·',len(files),'Dateien')
