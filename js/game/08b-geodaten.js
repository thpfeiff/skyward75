/* ---------- Optionale echte Geodaten (Höhenmodell, OSM-Gebäude) ---------- */
/* Werden nur genutzt, wenn data/dem.json bzw. data/buildings.json vorhanden sind (erzeugt mit tools/).
   Ohne diese Dateien bleibt das selbst modellierte Gelände und die erzeugte Stadt. */
const OSMB=DATA.buildings?(()=>{const L=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const b of DATA.buildings.b){const p=b.p.map(([la,lo])=>geo(la,lo));if(p.length<3)continue;for(const[x,z]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}L.push({p,h:b.h||10})}
  const cell=new Set();for(const b of L)for(const[x,z]of b.p)cell.add(Math.floor(x/200)+','+Math.floor(z/200));
  return{L,bb:[x0,x1,z0,z1],covered:(x,z)=>cell.has(Math.floor(x/200)+','+Math.floor(z/200))}})():null;
/* Wo eigene Wahrzeichen-Modelle stehen, keine OSM-Klötze (sonst doppelt): [Breite, Länge, Radius m] */
const OSMX=[[37.7898,-122.3969,32],[37.7952,-122.4028,32],[37.7929,-122.3981,30],[37.7955,-122.3935,120],[37.8024,-122.4058,18],[37.7793,-122.4193,75],[37.7786,-122.3893,130]].map(([a,b,r])=>{const[x,z]=geo(a,b);return[x,z,r]});
const _oc=new T.Color(),OSMCOL={res:['#e9dcc6','#d9c9a8','#c9d2d6','#e6cfa4','#d9b9b4','#c3cfb8','#e0d6bf','#b9c3cb','#e9cf98','#d4d0c8'],mid:['#d8d2c4','#cfc9bd','#c9c2b4','#bdb8ae','#d9cdb8','#b8b2a8'],off:['#d8d2c4','#cfc9bd','#e2ddd2','#bdb8ae','#a9a49b','#8f8a83'],tow:['#a9b8c4','#d8d0bf','#c0c8cc','#7c93a3','#e4ded2','#9aa0a2','#6f8796']};
/* Speicher sparen: nach dem Hochladen zur Grafikkarte brauchen die Gebäudegeometrien ihre Zahlenfelder nicht mehr */
function osmFree(g){for(const k in g.attributes){const a=g.attributes[k];if(a.onUpload)a.onUpload(function(){this.array=new Float32Array(0)})}}
function buildOSM(){if(!OSMB)return;for(const k in FAC)for(const t of FAC[k]){t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true}const TILE={res:[10,9],mid:[20,26],off:[26,60],tow:[30,95]},CH={};
  for(const b of OSMB.L){{let cx=0,cz=0;for(const[x,z]of b.p){cx+=x;cz+=z}cx/=b.p.length;cz/=b.p.length;if(OSMX.some(([x,z,r])=>Math.hypot(cx-x,cz-z)<r))continue;if(rwyZone(cx,cz)||b.p.some(([x,z])=>rwyZone(x,z))){OSMB.cut=(OSMB.cut||0)+1;continue}}const kind=b.h<14?'res':b.h<40?'mid':b.h<90?'off':'tow',[tw,th]=TILE[kind];let cx=0,cz=0;for(const[x,z]of b.p){cx+=x;cz+=z}cx/=b.p.length;cz/=b.p.length;const gg=ground(cx,cz),hb=gg<1&&b.h>25?12:b.h;/* Fehler in den Daten: hohe „Gebäude“ im Wasser */const y0=gg-1,y1=y0+1+hb;
    const k=kind+'|'+Math.floor(cx/2000)+'|'+Math.floor(cz/2000),c=CH[k]||(CH[k]={kind,P:[],U:[],C:[],R:[],cx:0,cz:0,n:0});
    /* Farbe je Gebäude (Putz, Stein, Glas) */const hh=Math.abs(Math.sin(cx*12.9898+cz*78.233)*43758.5453)%1,pal=OSMCOL[kind],bc=_oc.set(pal[(hh*pal.length)|0]).convertSRGBToLinear(),cr=bc.r,cg=bc.g,cb=bc.b;c.cx+=cx;c.cz+=cz;c.n++;
    let s=0;let area=0;for(let i=0;i<b.p.length;i++){const[a,bz]=b.p[i],[c2,d]=b.p[(i+1)%b.p.length];area+=a*d-c2*bz}const cw=area>0;
    for(let i=0;i<b.p.length;i++){let[a,az]=b.p[i],[e,ez]=b.p[(i+1)%b.p.length];if(cw){[a,az,e,ez]=[e,ez,a,az]}const L=Math.hypot(e-a,ez-az),u0=s/tw,u1=(s+L)/tw;s+=L;
      c.P.push(a,y0,az,e,y0,ez,e,y1,ez,a,y0,az,e,y1,ez,a,y1,az);for(let q=0;q<6;q++)c.C.push(cr,cg,cb);c.U.push(u0,0,u1,0,u1,(y1-y0)/th,u0,0,u1,(y1-y0)/th,u0,(y1-y0)/th)}
    const sh=new T.Shape(b.p.map(([x,z])=>new T.Vector2(x,z))),tg=new T.ShapeGeometry(sh),tp=tg.attributes.position;for(let i=0;i<(tg.index?tg.index.count:tp.count);i++){const j=tg.index?tg.index.getX(i):i;c.R.push(tp.getX(j),y1,tp.getY(j))}
    let mx=1e9,Mx=-1e9,mz=1e9,Mz=-1e9;for(const[x,z]of b.p){mx=Math.min(mx,x);Mx=Math.max(Mx,x);mz=Math.min(mz,z);Mz=Math.max(Mz,z)}bAdd((mx+Mx)/2,(mz+Mz)/2,Mx-mx,Mz-mz,y1,0)}
  for(const k in CH){const c=CH[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(c.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(c.U,2));g.setAttribute('color',new T.Float32BufferAttribute(c.C,3));g.computeVertexNormals();
    g.computeBoundingSphere();osmFree(g);const mk=c.kind+'V';if(!bMats[mk]){bMats[mk]=bMats[c.kind].clone();bMats[mk].vertexColors=true}const m=new T.Mesh(g,bMats[mk]);m.castShadow=c.kind!=='res';m.receiveShadow=true;S.add(m);const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(c.R,3));rg.computeVertexNormals();rg.computeBoundingSphere();osmFree(rg);const r=new T.Mesh(rg,roofMat);r.material.side=T.DoubleSide;S.add(r);
    const ctr=V(c.cx/c.n,0,c.cz/c.n);BMESH.push({m,c:ctr,far:c.kind==='res'?9000:c.kind==='mid'?14000:30000});BMESH.push({m:r,c:ctr,far:c.kind==='res'?9000:14000})}
  OSMB.L=null;if(window.DATA)DATA.buildings=null}

/* Quellenangaben im Menü einblenden, wenn echte Geodaten geladen sind (Pflicht nach ODbL bzw. Bitte der Anbieter) */
{const a=$('mapAttribution');if(a&&(OSMB||DATA.dem)){a.hidden=false;if(OSMB&&$('mapOSM'))$('mapOSM').hidden=false;if(DATA.dem&&$('mapDEM'))$('mapDEM').hidden=false}}
