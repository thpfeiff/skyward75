/* ---------- Optionale echte Geodaten (Höhenmodell, OSM-Gebäude) ---------- */
/* Werden nur genutzt, wenn data/dem.json bzw. data/buildings.json vorhanden sind (erzeugt mit tools/).
   Ohne diese Dateien bleibt das selbst modellierte Gelände und die erzeugte Stadt. */
const OSMB=DATA.buildings?(()=>{const L=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const b of DATA.buildings.b){const p=b.p.map(([la,lo])=>geo(la,lo));if(p.length<3)continue;for(const[x,z]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}L.push({p,h:b.h||10})}
  const cell=new Set();for(const b of L)for(const[x,z]of b.p)cell.add(Math.floor(x/200)+','+Math.floor(z/200));
  return{L,bb:[x0,x1,z0,z1],covered:(x,z)=>cell.has(Math.floor(x/200)+','+Math.floor(z/200))}})():null;
function buildOSM(){if(!OSMB)return;for(const k in FAC)for(const t of FAC[k]){t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true}const TILE={res:[10,9],mid:[20,26],off:[26,60],tow:[30,95]},CH={};
  for(const b of OSMB.L){const kind=b.h<14?'res':b.h<40?'mid':b.h<90?'off':'tow',[tw,th]=TILE[kind];let cx=0,cz=0;for(const[x,z]of b.p){cx+=x;cz+=z}cx/=b.p.length;cz/=b.p.length;const y0=ground(cx,cz)-1,y1=y0+1+b.h;
    const k=kind+'|'+Math.floor(cx/2000)+'|'+Math.floor(cz/2000),c=CH[k]||(CH[k]={kind,P:[],U:[],R:[],cx:0,cz:0,n:0});c.cx+=cx;c.cz+=cz;c.n++;
    let s=0;let area=0;for(let i=0;i<b.p.length;i++){const[a,bz]=b.p[i],[c2,d]=b.p[(i+1)%b.p.length];area+=a*d-c2*bz}const cw=area>0;
    for(let i=0;i<b.p.length;i++){let[a,az]=b.p[i],[e,ez]=b.p[(i+1)%b.p.length];if(cw){[a,az,e,ez]=[e,ez,a,az]}const L=Math.hypot(e-a,ez-az),u0=s/tw,u1=(s+L)/tw;s+=L;
      c.P.push(a,y0,az,e,y0,ez,e,y1,ez,a,y0,az,e,y1,ez,a,y1,az);c.U.push(u0,0,u1,0,u1,(y1-y0)/th,u0,0,u1,(y1-y0)/th,u0,(y1-y0)/th)}
    const sh=new T.Shape(b.p.map(([x,z])=>new T.Vector2(x,z))),tg=new T.ShapeGeometry(sh),tp=tg.attributes.position;for(let i=0;i<(tg.index?tg.index.count:tp.count);i++){const j=tg.index?tg.index.getX(i):i;c.R.push(tp.getX(j),y1,tp.getY(j))}
    let mx=1e9,Mx=-1e9,mz=1e9,Mz=-1e9;for(const[x,z]of b.p){mx=Math.min(mx,x);Mx=Math.max(Mx,x);mz=Math.min(mz,z);Mz=Math.max(Mz,z)}bAdd((mx+Mx)/2,(mz+Mz)/2,Mx-mx,Mz-mz,y1,0)}
  for(const k in CH){const c=CH[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(c.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(c.U,2));g.computeVertexNormals();
    const m=new T.Mesh(g,bMats[c.kind]);m.castShadow=c.kind!=='res';m.receiveShadow=true;S.add(m);const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(c.R,3));rg.computeVertexNormals();const r=new T.Mesh(rg,roofMat);r.material.side=T.DoubleSide;S.add(r);
    const ctr=V(c.cx/c.n,0,c.cz/c.n);BMESH.push({m,c:ctr,far:c.kind==='res'?9000:c.kind==='mid'?14000:30000});BMESH.push({m:r,c:ctr,far:c.kind==='res'?9000:14000})}}
