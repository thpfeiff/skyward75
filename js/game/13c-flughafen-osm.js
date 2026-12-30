/* ---------- Flughäfen nach OpenStreetMap-Daten (© OpenStreetMap-Mitwirkende, ODbL) ----------
   Nur wenn data/airports.json vorhanden ist (tools/import_osm_airports.py, Workflow „Flughafendaten laden“).
   Zeichnet Vorfelder, Rollwege mit gelber Mittellinie und Gebäude an den echten Stellen
   und baut je Flughafen den Rollweg-Graphen, auf dem der zivile Verkehr rollt (TXG).
   Gebäude in den hindernisfreien Zonen der Bahnen (rwyZone) werden weggelassen. */
const TXG={},OSMGLASS={mat:null,day:new T.Color(0x3e5262),night:new T.Color(0xffd9a0)};
/* Außenseite einer Wandkante: Normale (−dz, dx) zeigt vom Mittelpunkt weg? */function cwN(A,B,cx,cz){const ex=B.x-A.x,ez=B.y-A.y,mx=(A.x+B.x)/2-cx,mz=(A.y+B.y)/2-cz;return(-ez*mx+ex*mz)<0}
{const colB=new T.Color(),mats={ground:new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
  bld:new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.05})};
 /* Glasbänder der Terminals: tagsüber dunkles Glas, nachts warm beleuchtet (Farbe folgt der Dunkelheit, airUp in 13) */
 OSMGLASS.mat=new T.MeshBasicMaterial({color:0x3e5262,toneMapped:false,fog:true,polygonOffset:true,polygonOffsetFactor:-1});
 for(const a of AIRP){const D=OSMA[a.id];if(!D||a.closed)continue;const el=a.el,P=[],C=[],BP=[],BC=[],GP=[],GC=[];
  const gy=(x,z)=>Math.max(ground(x,z),el*.5,.3);
  const tri=(cs,pa,pb,pc,arr=P,carr=C)=>{arr.push(pa.x,pa.y,pa.z,pb.x,pb.y,pb.z,pc.x,pc.y,pc.z);for(let k=0;k<3;k++)carr.push(cs.r,cs.g,cs.b)};
  const quad=(cs,a0,a1,a2,a3,arr,carr)=>{tri(cs,a0,a1,a2,arr,carr);tri(cs,a0,a2,a3,arr,carr)};
  const lin=c=>new T.Color(c).convertSRGBToLinear();
  const cApr=lin('#7f8184'),cTw=lin('#54575b'),cTl=lin('#6c6f72'),cYel=lin('#d8ae32'),cEdge=lin('#3e4043');
  /* Vorfelder: Polygon triangulieren */
  for(const poly of D.apr){const pts=poly.map(([la,lo])=>{const[x,z]=geo(la,lo);return new T.Vector2(x,z)});if(pts.length>3&&pts[0].distanceTo(pts[pts.length-1])<.5)pts.pop();if(pts.length<3)continue;
   let tr;try{tr=T.ShapeUtils.triangulateShape(pts,[])}catch(e){continue}for(const[i,j,k]of tr){const v=[pts[i],pts[j],pts[k]].map(p=>V(p.x,gy(p.x,p.y)+.06,p.y));
    const n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(n.y<0)tri(cApr,v[0],v[2],v[1]);else tri(cApr,v[0],v[1],v[2])}}
  /* Rollwege: Band mit Breite aus OSM, Randlinie dunkel, gelbe Mittellinie */
  const nodes=new Map(),adj=new Map();
  const addE=(i,j,L)=>{if(!adj.has(i))adj.set(i,[]);if(!adj.has(j))adj.set(j,[]);adj.get(i).push([j,L]);adj.get(j).push([i,L])};
  for(const w of D.tw){const pts=w.p.map(([la,lo])=>{const[x,z]=geo(la,lo);return V(x,gy(x,z),z)}),hw=w.w/2;
   for(let i=0;i<pts.length;i++){const id=w.n[i]!==undefined?w.n[i]:('x'+w.p[i][0]+','+w.p[i][1]);if(!nodes.has(id))nodes.set(id,pts[i]);if(i>0){const pid=w.n[i-1]!==undefined?w.n[i-1]:('x'+w.p[i-1][0]+','+w.p[i-1][1]);addE(pid,id,pts[i].distanceTo(pts[i-1]))}}
   for(let i=0;i<pts.length-1;i++){const p0=pts[i],p1=pts[i+1],d=p1.clone().sub(p0);d.y=0;const L=d.length();if(L<.3)continue;d.normalize();const n=V(-d.z,0,d.x),e0=p0.clone().addScaledVector(d,-hw*.35),e1=p1.clone().addScaledVector(d,hw*.35);
    const at=(p,o,y)=>V(p.x+n.x*o,p.y+y,p.z+n.z*o);
    quad(w.k==='w'?cTw:cTl,at(e0,-hw,.1),at(e1,-hw,.1),at(e1,hw,.1),at(e0,hw,.1),P,C);
    quad(cYel,at(p0,-.2,.13),at(p1,-.2,.13),at(p1,.2,.13),at(p0,.2,.13),P,C);
    if(w.k==='w'&&hw>8){for(const s of[-1,1])quad(cYel,at(p0,s*(hw-.6)-.12,.13),at(p1,s*(hw-.6)-.12,.13),at(p1,s*(hw-.6)+.12,.13),at(p0,s*(hw-.6)+.12,.13),P,C)}}}
  /* Graph: Knoten auf Bahnen sperren wir nicht; die Wegsuche bevorzugt Rollwege durch Kosten */
  TXG[a.id]={nodes,adj};
  /* Gebäude */let cut=0;
  for(const b of D.bld){const pts=b.p.map(([la,lo])=>{const[x,z]=geo(la,lo);return new T.Vector2(x,z)});if(pts.length>3&&pts[0].distanceTo(pts[pts.length-1])<.5)pts.pop();if(pts.length<3)continue;
   let cx=0,cz=0;for(const p of pts){cx+=p.x;cz+=p.y}cx/=pts.length;cz/=pts.length;if(rwyZone(cx,cz)||pts.some(p=>rwyZone(p.x,p.y))){cut++;continue}
   let base=1e9;for(const p of pts)base=Math.min(base,gy(p.x,p.y));const h=b.h,top=base+h;
   const k=b.k,wallC=k==='t'?lin('#aeb4b8'):k==='h'?lin('#a2a9ae'):k==='p'?lin('#9e9c96'):lin(['#b5ae9f','#a9a69e','#9fa4a7','#b8b2a5'][(Math.abs(cx*7+cz*3)|0)%4]),glass=lin(k==='t'?'#3e5262':'#4a5258'),roofC=lin(k==='t'?'#8c9398':k==='h'?'#959a9e':'#7f8386');
   /* Wände: unten Wand, bei Terminals breites Glasband */const area=T.ShapeUtils.area(pts),cw=area<0;
   for(let i=0;i<pts.length;i++){const p0=pts[i],p1=pts[(i+1)%pts.length];/* Außenseite: Kantennormale zeigt vom Mittelpunkt weg */const ex=p1.x-p0.x,ez=p1.y-p0.y,mx=(p0.x+p1.x)/2-cx,mz=(p0.y+p1.y)/2-cz,sw_=(-ez*mx+ex*mz)<0;const A=sw_?p1:p0,Bp=sw_?p0:p1;
    const v=(p,y)=>V(p.x,y,p.y);
    if(k==='t'&&h>9){const g0=base+h*.28,g1=base+h*.82;quad(wallC,v(A,base),v(Bp,base),v(Bp,g0),v(A,g0),BP,BC);quad(glass,v(A,g0),v(Bp,g0),v(Bp,g1),v(A,g1),BP,BC);{const o=V(-(Bp.y-A.y),0,Bp.x-A.x).normalize().multiplyScalar(.08);if(cwN(A,Bp,cx,cz))o.negate();const w=(p,y)=>v(p,y).add(o);quad(glass,w(A,g0+1),w(Bp,g0+1),w(Bp,g1-1),w(A,g1-1),GP,GC)}quad(wallC,v(A,g1),v(Bp,g1),v(Bp,top),v(A,top),BP,BC)}
    else if(k==='h'){const g1=base+h*.7;quad(lin('#6a7076'),v(A,base),v(Bp,base),v(Bp,g1),v(A,g1),BP,BC);quad(wallC,v(A,g1),v(Bp,g1),v(Bp,top),v(A,top),BP,BC)}
    else{quad(wallC,v(A,base),v(Bp,base),v(Bp,top),v(A,top),BP,BC);if(h>7){const g0=base+h*.45,g1=g0+1.2;quad(glass,v(A,g0).add(V(0,0,0)),v(Bp,g0),v(Bp,g1),v(A,g1),BP,BC)}}}
   let tr;try{tr=T.ShapeUtils.triangulateShape(pts,[])}catch(e){continue}for(const[i,j,kk]of tr){const v=[pts[i],pts[j],pts[kk]].map(p=>V(p.x,top,p.y));const n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(n.y<0)tri(roofC,v[0],v[2],v[1],BP,BC);else tri(roofC,v[0],v[1],v[2],BP,BC)}}
  const grp=new T.Group();
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new T.BufferAttribute(N,3));g.computeBoundingSphere();const m=new T.Mesh(g,mats.ground);m.receiveShadow=true;grp.add(m)}
  if(GP.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(GP,3));g.computeBoundingSphere();const m=new T.Mesh(g,OSMGLASS.mat);m.material.side=T.DoubleSide;grp.add(m)}
  if(BP.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(BP,3));g.setAttribute('color',new T.Float32BufferAttribute(BC,3));g.computeVertexNormals();g.computeBoundingSphere();
   /* flache Normalen je Dreieck (non-indexed: computeVertexNormals liefert Flächennormalen) */const m=new T.Mesh(g,mats.bld);m.castShadow=m.receiveShadow=true;grp.add(m)}
  /* Kollision: Gebäude ins Raster der Stadtgebäude (buildingHit) */
  for(const b of D.bld){if(b.h<6)continue;const pts=b.p.map(([la,lo])=>geo(la,lo));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const cx=(x0+x1)/2,cz=(z0+z1)/2;if(rwyZone(cx,cz))continue;if(typeof bAdd==='function')bAdd(cx,cz,x1-x0,z1-z0,gy(cx,cz)+b.h,0)}
  S.add(grp);const ctr=(()=>{const[x,z]=geo((D.tw[0]||{p:[[0,0]]}).p[0][0],(D.tw[0]||{p:[[0,0]]}).p[0][1]);return V(x,0,z)})();
  OSMA[a.id].grp=grp;OSMA[a.id].cut=cut;OSMA[a.id].c=ctr}}
/* Kürzester Weg im Rollweg-Graphen (Dijkstra mit kleinem Heap) */
function txNear(id,p,maxD=400,filt){const G_=TXG[id];if(!G_)return null;let best=null,bd=maxD*maxD;for(const[k,v]of G_.nodes){if(!G_.adj.has(k))continue;const dx=v.x-p.x,dz=v.z-p.z,d=dx*dx+dz*dz;if(d<bd&&(!filt||filt(v))){bd=d;best=k}}return best}
function txPath(id,from,to){const G_=TXG[id];if(!G_||from==null||to==null)return null;const dist=new Map([[from,0]]),prev=new Map(),H=[[0,from]];
 const push=e=>{H.push(e);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
 const pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
 while(H.length){const[d,u]=pop();if(u===to)break;if(d>(dist.get(u)??1e18))continue;for(const[v,L]of G_.adj.get(u)||[]){const nd=d+L+(rwHit(G_.nodes.get(v).x,G_.nodes.get(v).z)?L*3:0);if(nd<(dist.get(v)??1e18)){dist.set(v,nd);prev.set(v,u);push([nd,v])}}}
 if(!dist.has(to))return null;const out=[];let u=to;while(u!==undefined){out.push(G_.nodes.get(u).clone());if(u===from)break;u=prev.get(u)}out.reverse();
 /* Punkte unter 12 m Abstand zusammenfassen */const r=[out[0]];for(const p of out)if(p.distanceTo(r[r.length-1])>12)r.push(p);return r}
