/* SKYWARD 75 – optionaler, privater Einmal-Import echter Geodaten im Browser (IndexedDB). */
/* Privater, optionaler Einmal-Import. Keine Netzabfrage beim Öffnen, Starten oder Fliegen. */
window.skyMaps=(()=>{
const el=id=>document.getElementById(id);
const demSource="Terrain Tiles · Mapzen / Tilezen · AWS Open Data. United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration.";
const bldSource="© OpenStreetMap-Mitwirkende · ODbL 1.0 · https://www.openstreetmap.org/copyright";
const region=[37.775,-122.416,37.807,-122.387], date=()=>new Date().toISOString().slice(0,10);
function local(mode,pack){
 return new Promise((ok,no)=>{
 const req=indexedDB.open('skyward75.sf.map.v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('sf');
 req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('Speicher belegt'));
 req.onsuccess=()=>{const db=req.result;try{const tx=db.transaction('sf',mode==='read'?'readonly':'readwrite'),st=tx.objectStore('sf');
 const q=mode==='read'?st.get('pack'):mode==='save'?st.put(pack,'pack'):st.delete('pack');
 tx.oncomplete=()=>{db.close();ok(q.result||{})};tx.onabort=()=>{db.close();no(tx.error)};
 }catch(e){db.close();no(e)}};
 })}
let controller, busy=false, state={}, active={}, saved=false;
async function request(url,ms){
 const ctrl=new AbortController(),cancel=()=>ctrl.abort(),parent=controller.signal;
 if(parent.aborted)throw Error('Abgebrochen');
 parent.addEventListener('abort',cancel,{once:true});const timer=setTimeout(cancel,ms);
 try{const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});if(!r.ok)throw Error('HTTP '+r.status);return await r.blob()}
 finally{clearTimeout(timer);parent.removeEventListener('abort',cancel)}
}
function project(lat,lon,z){const n=2**z;return [(lon+180)/360*n,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n]}
async function terrain(progress){
 const lat0=38.04,lat1=37.55,lon0=-122.73,lon1=-122.165,z=11;
 const [x0,y0]=project(lat0,lon0,z),[x1,y1]=project(lat1,lon1,z);
 const left=Math.floor(x0),top=Math.floor(y0),wid=Math.floor(x1)+1-left,high=Math.floor(y1)+1-top;
 const cv=document.createElement('canvas');cv.width=wid*256;cv.height=high*256;const c=cv.getContext('2d',{willReadFrequently:true});
 for(let j=0;j<high;j++)for(let i=0;i<wid;i++){
   progress('Gelände · Kachel '+(j*wid+i+1)+' von '+(wid*high));
   const b=await request('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+z+'/'+(left+i)+'/'+(top+j)+'.png',18000);
   if(b.size>1400000)throw Error('Ungültige Kachel');
   const pic=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
   if(pic.width!==256||pic.height!==256){pic.close();throw Error('Falsche Größe')}
   c.drawImage(pic,i*256,j*256);pic.close();
 }
 const pixels=c.getImageData(0,0,cv.width,cv.height).data;
 const nx=Math.ceil((lon1-lon0)*87960/64)+1,ny=Math.ceil((lat0-lat1)*111050/64)+1;
 const bytes=new Uint8Array(nx*ny*2), dv=new DataView(bytes.buffer);
 const xs=Array.from({length:nx},(_,i)=>Math.floor((x0-left+(x1-x0)*i/(nx-1))*256));
 let peak=-10000,low=9999;
 for(let j=0;j<ny;j++){
   const sy=Math.floor((project(lat0+(lat1-lat0)*j/(ny-1),lon0,z)[1]-top)*256);
   for(let i=0;i<nx;i++){
     const ix=(sy*cv.width+xs[i])*4;
     if(pixels[ix+3]!==255)throw Error('Unvollständige Höhenkarte');
     const h=pixels[ix]*256+pixels[ix+1]+pixels[ix+2]/256-32768;
     peak=Math.max(peak,h);low=Math.min(low,h);dv.setInt16((j*nx+i)*2,Math.max(-32768,Math.min(32767,Math.round(h*10))),true)
   }
 }
 if(peak<300||peak>2000||low>5)throw Error('Unplausible Höhen');
 let ascii='';for(let i=0;i<bytes.length;i+=16384)ascii+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return {_quelle:demSource,datum:date(),lat0,lat1,lon0,lon1,nx,ny,scale:.1,b64:btoa(ascii)};
}
function height(tags){
 const value=String(tags.height||tags['building:height']||'').trim().replace(',','.');
 let h=0;
 if(/^\d+(\.\d+)?\s*m?$/.test(value))h=parseFloat(value);
 else if(/^\d+(\.\d+)?\s*(ft|')/.test(value))h=parseFloat(value)*.3048;
 if(!(h>0)&&Number(tags['building:levels'])>0)h=Number(tags['building:levels'])*3.2+1.5;
 if(!(h>0))h=({house:8,residential:10,apartments:14,commercial:16,office:30,industrial:9,garage:3})[tags.building]||10;
 return Math.min(420,Math.max(1,Math.round(h*10)/10))
}
function footprints(raw){
 if(raw.remark||!Array.isArray(raw.elements))throw Error('Unvollständige Antwort');
 const b=[],known=new Set();
 for(const e of raw.elements){
   const g=e.geometry,t=e.tags||{};
   if(e.type!=='way'||known.has(e.id)||!t.building||t.building==='no'||!Array.isArray(g)||g.length<4||g.length>500)continue;
   if(g.some(p=>!p||!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||p.lat<37.74||p.lat>37.84||p.lon< -122.44||p.lon> -122.36))continue;
   if(g[0].lat!==g[g.length-1].lat||g[0].lon!==g[g.length-1].lon)continue;
   const pts=g.slice(0,-1).map(a=>[+a.lat.toFixed(6),+a.lon.toFixed(6)]);
   const p=pts.filter(([a,c],i)=>{let r=pts[(i+pts.length-1)%pts.length];return a!==r[0]||c!==r[1]});
   if(p.length<3)continue;
   const la=p.reduce((s,v)=>s+v[0],0)/p.length,lo=p.reduce((s,v)=>s+v[1],0)/p.length;
   if([[37.7898,-122.3969,45],[37.7952,-122.4028,45],[37.8024,-122.4058,25],[37.7955,-122.3935,58],[37.7786,-122.3893,104]].some(([x,y,d])=>Math.hypot((x-la)*111050,(y-lo)*87960)<d))continue;
   known.add(e.id);b.push({p,h:height(t)});
 }
 if(!b.length||b.length>30000)throw Error('Keine verwendbaren Grundrisse');
 return {_quelle:bldSource,datum:date(),bbox:region.join(','),b}
}
async function buildings(progress){
 progress('Innenstadt · Grundrisse abrufen …');
 const query='[out:json][timeout:85];way["building"]('+region.join(',')+');out body geom;';
 const blob=await request('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query),105000);
 if(blob.size>55000000)throw Error('Antwort zu groß');
 return footprints(JSON.parse(await blob.text()));
}
// ZIP im Store-Format. Die Eingabedateien stammen aus dem Import, keine Daten aus dem Flugbuch.
function archive(pack){
 const te=new TextEncoder(),chunks=[],dirs=[],table=Array.from({length:256},(_,c)=>{for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
 let offset=0,ds=0;
 function add(name,s){
   const n=te.encode(name),data=te.encode(s);let crc=-1;for(let b of data)crc=table[(crc^b)&255]^(crc>>>8);crc=~crc;
   const h=new Uint8Array(30+n.length),v=new DataView(h.buffer),set=(i,num)=>v.setUint16(i,num,true),big=(i,num)=>v.setUint32(i,num,true);
   const now=new Date();big(0,0x04034b50);set(4,20);set(6,2048);set(12,((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate());big(14,crc);big(18,data.length);big(22,data.length);set(26,n.length);h.set(n,30);
   const c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);c.set(h.subarray(4,30),6);cv.setUint32(42,offset,true);c.set(n,46);
   chunks.push(h,data);dirs.push(c);offset+=h.length+data.length;ds+=c.length;
 }
 let desc='SKYWARD 75 | San Francisco\r\n\r\nOrdner data in das Projekt skyward75 integrieren. coast.json erhalten. optional.json enthält den Stand dieses Exports. Bei vorhandenen Datensätzen zuerst sichern.\r\n';
 for(let k of ['dem','buildings'])if(pack[k]){add('data/'+k+'.json',JSON.stringify(pack[k]));desc+='\r\n'+k+'.json · '+pack[k].datum+'\r\n'+pack[k]._quelle+'\r\n'+(k==='dem'?'https://registry.opendata.aws/terrain-tiles/ · https://github.com/tilezen/joerd/blob/master/docs/attribution.md\r\nRaster ca. 64 m. Höhen als vorzeichenbehaftete 16-Bit-Werte, little endian, Dezimeter, Base64.':'https://opendatacommons.org/licenses/odbl/1-0/\r\nAbgeleitete Gebäudedaten unter ODbL 1.0. Geschlossene Gebäudewege der Innenstadt, ohne Innenhöfe und ohne einige separat modellierte Wahrzeichen. Fehlende Höhen geschätzt. Abfrage über Overpass. Die Datenbank ist als data/buildings.json enthalten.')+'\r\n'}
 add('data/optional.json',JSON.stringify({dem:!!pack.dem,buildings:!!pack.buildings}));add('QUELLEN.txt',desc);
 const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,dirs.length,true);ev.setUint16(10,dirs.length,true);ev.setUint32(12,ds,true);ev.setUint32(16,offset,true);
 return new Blob([...chunks,...dirs,end],{type:'application/zip'});
}
const available=o=>!!(o.dem||o.buildings);
const display=(pack,k)=>k==='dem'?pack.dem?'Gelände · '+pack.dem.nx+' × '+pack.dem.ny+' Höhenwerte':'Gelände · modelliert':pack.buildings?'Innenstadt · '+pack.buildings.b.length.toLocaleString('de-DE')+(pack.buildings.b.length===1?' Grundriss':' Grundrisse'):'Innenstadt · modelliert';
const info=txt=>el('mapInfo').textContent=txt;
let pending=false;
function refresh(){
  el('statusA').textContent=display(state,'dem');el('statusB').textContent=display(state,'buildings');
  el('mapZip').hidden=!available(state);el('mapClear').hidden=!available(state);
  el('mapApply').hidden=!(pending&&saved);el('mapLoad').hidden=!!(state.dem&&state.buildings&&!busy);
  el('mapLoad').textContent=busy?'Abbrechen':available(state)?'Fehlende Daten laden':'Daten laden';
  for(let id of ['mapZip','mapClear','mapApply'])el(id).disabled=busy;
  el('mapDots').hidden=!busy;
  el('mapButton').textContent='Kartendaten'+(available(active)?' · aktiv':'');
  el('mapAttribution').hidden=!available(active);el('mapOSM').hidden=!active.buildings;el('mapDEM').hidden=!active.dem;
}
function failure(e){
 if(controller.signal.aborted)return 'abgebrochen';
 if(e.name==='AbortError')return 'Zeit abgelaufen';
 if(e instanceof TypeError || e.name==='SyntaxError')return 'Dienst nicht erreichbar oder Anfrage blockiert';
 return String(e.message||'Fehler beim Einlesen').slice(0,75)
}
async function load(){
 if(busy){controller.abort();return}
 busy=true;controller=new AbortController();refresh();const bad=[];let changed=false;
 for(const [k,name,fn]of [['dem','Gelände',terrain],['buildings','Innenstadt',buildings]]){
   if(state[k]||controller.signal.aborted)continue;
   try{const item=await fn(info);state[k]=item;changed=true}
   catch(e){bad.push(name+' – '+failure(e))}
   refresh()
 }
 if(changed){
  pending=true;saved=false;try{await local('save',state);saved=true}catch(e){}
 }
 busy=false;refresh();
 let msg=bad.join('. ')+(bad.length?'. ':'');
 if(pending)msg+=saved?'„Karte anwenden“ startet das Spiel mit den geladenen Daten neu.':'Der Browser konnte die Daten nicht speichern. Du kannst sie als ZIP sichern.';
 else if(bad.length)msg+='Das Spiel funktioniert weiterhin. Versuche es später erneut.';
 else msg+='Keine Änderung.';
 info(msg);
}
async function init(){
 try{const a=await Promise.race([local('read'),new Promise(r=>setTimeout(()=>r({}),1800))]);
 if(a?.dem?.nx>1&&a.dem.ny>1&&a.dem.nx*a.dem.ny<=900000&&a.dem.b64?.length===4*Math.ceil(a.dem.nx*a.dem.ny*2/3))state.dem=a.dem;
 if(Array.isArray(a?.buildings?.b)&&a.buildings.b.length>0&&a.buildings.b.length<=30000)state.buildings=a.buildings;
 }catch(e){}
 if(location.hash!=='#basis')Object.assign(active,state);
 else if(available(state)){saved=pending=true;info('Basiskarte aktiv. Du kannst die gespeicherten Karten anwenden oder entfernen.')}
 Object.assign(window.DATA,active);
 el('mapButton').onclick=()=>el('mapDialog').showModal();
 el('mapClose').onclick=()=>el('mapDialog').close();
 el('mapDialog').addEventListener('close',()=>{if(busy)controller.abort()});
 el('mapLoad').onclick=load;
 el('mapApply').onclick=()=>{location.hash='';location.reload()};
 el('mapClear').onclick=async()=>{if(!confirm('Nur die zusätzlich geladenen Kartendaten in diesem Browser entfernen? Dein Flugbuch bleibt erhalten.'))return;
 try{await local('delete');location.reload()}catch(e){info('Lokaler Speicher nicht verfügbar. Öffne das Spiel erneut.')}};
 el('mapZip').onclick=()=>{const a=document.createElement('a');a.download='SKYWARD75-Kartendaten.zip';a.href=URL.createObjectURL(archive(state));document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
 refresh();
}
return {init};
})();
