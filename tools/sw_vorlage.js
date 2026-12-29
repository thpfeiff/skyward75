/* SKYWARD 75 – Service Worker (erzeugt von tools/build_sw.py, nicht von Hand ändern)
   Online zuerst: mit Verbindung immer die neueste Fassung vom Server, sonst die gespeicherte Kopie.
   Bei jeder neuen Version wird die Offline-Kopie im Hintergrund komplett erneuert. */
const VERSION='__VERSION__',CACHE='skyward75-'+VERSION,FILES=__FILES__;
/* Installation nur, wenn ALLE Dateien geladen wurden; sonst wird die neue Kopie verworfen und die letzte vollständige bleibt aktiv */
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})))))
 .then(()=>self.skipWaiting()).catch(err=>caches.delete(CACHE).then(()=>{throw err})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('skyward75-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);const n=await fetch(r,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);if(n.ok)c.put(r,n.clone());return n}
  catch(_){const m=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./'):null);return m||new Response('Offline und nicht gespeichert: '+r.url,{status:503})}})())});
