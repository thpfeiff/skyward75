/* ---------- Lebendige Flughäfen: Terminals, Piers, Fluggastbrücken, Tower, Hallen, Vorfeld, Markierungen, Licht,
   Verkehrsflugzeuge (drei Größen) mit Landung, Rollen, Parken, Zurückschieben, Warten am Rollhalt und Start, Bodenfahrzeuge ----------
   Lage der Terminals, Piers und Hallen nach Kartenkenntnis geschätzt (nicht vermessen), Pisten und Betriebsrichtungen echt.
   Leistung: alle Flugzeuge und Fahrzeuge als Instanzen (je Typ ein Zeichenaufruf), Gebäude je Flughafen zusammengefasst,
   Simulation nur in der Nähe (25 km), Fahrzeuge nur bis 6 km sichtbar. */
const AL={
 SFO:{arr:['28L','28R'],dep:['1L','1R'],tw:[37.6163,-122.3860,67],hub:[37.6158,-122.3880],fire:[37.6215,-122.3800],
  piers:[[37.6148,-122.3912,37.6123,-122.3884,'A'],[37.6172,-122.3912,37.6197,-122.3886,'G'],[37.6136,-122.3858,37.6114,-122.3829,'B'],[37.6140,-122.3842,37.6127,-122.3815,'C'],
   [37.6157,-122.3842,37.6152,-122.3808,'D'],[37.6175,-122.3846,37.6187,-122.3818,'E'],[37.6188,-122.3860,37.6212,-122.3836,'F']],
  bld:[[37.6160,-122.3925,190,60,22,1.4,'t'],[37.6158,-122.3880,150,150,24,0,'g'],[37.6134,-122.3870,120,50,16,.7,'t'],[37.6154,-122.3853,110,45,16,1.55,'t'],[37.6182,-122.3858,130,50,16,2.3,'t'],
   [37.6330,-122.3895,140,90,28,.4,'h'],[37.6318,-122.3858,140,90,28,.4,'h'],[37.6305,-122.3822,120,80,24,.4,'h'],[37.6262,-122.3888,160,60,14,.4,'c'],[37.6243,-122.3871,140,55,14,.4,'c']],nWide:.45,ga:[]},
 OAK:{arr:['30'],dep:['30'],tw:[37.7180,-122.2190,72],hub:[37.7128,-122.2128],fire:[37.7160,-122.2160],
  piers:[[37.7138,-122.2138,37.7115,-122.2167,'1'],[37.7122,-122.2110,37.7097,-122.2138,'2']],
  bld:[[37.7135,-122.2118,130,55,18,-.75,'t'],[37.7148,-122.2098,110,90,18,0,'g'],[37.7168,-122.2268,170,80,22,-.85,'c'],[37.7150,-122.2228,120,80,26,-.85,'h'],[37.7277,-122.2150,90,60,18,.32,'h'],[37.7290,-122.2185,90,60,18,.32,'h']],nWide:.2,
  ga:[[37.7268,-122.2112,37.7296,-122.2196]]}};
/* ---------- Geometrie ---------- */
function geoMerge(list){/* [[geometry, matrix]] → eine Geometrie (Position, Normale, Farbe) */let n=0;for(const[g]of list)n+=g.attributes.position.count;
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;const v=V(),nm=new T.Matrix3();
 for(const[g,m]of list){const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.color;nm.getNormalMatrix(m);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.set([v.x,v.y,v.z],(o+i)*3);v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N.set([v.x,v.y,v.z],(o+i)*3);if(c)C.set([c.getX(i),c.getY(i),c.getZ(i)],(o+i)*3);else C.fill(1,(o+i)*3,(o+i)*3+3)}o+=p.count}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeBoundingSphere();return g}
const M4=(x=0,y=0,z=0,sx=1,sy=1,sz=1,ry=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),ry),V(sx,sy,sz));
/* Verkehrsflugzeug: Rumpf weiß, Leitwerk und Zierstreifen getrennt (Farbe je Instanz = Airline) */
/* Verkehrsflugzeuge jetzt aus 04b (glatte Formen, Bemalungstextur); Seitenleitwerk je Instanz eingefärbt */
/* Flughafen-Pools (viele Instanzen): Rumpf mit halber Rundung, auf „hoch“ 16×30 statt 28×56 Segmente */
function linerGeo(k){return jetGeos(k,{lo:1})}
function gaGeo(){const g=mesh([...loft('#f2f2ee','#c9ccd0',[[-3.5,.2,.2],[-2.8,.6,.6],[0,.7,.8],[4,.25,.35]]),...sym('#f2f2ee',[.3,1,-1.2],[5.5,1,-1.1],[5.5,1,.2],[.3,1,.3]),['#c8352b',[0,.6,3],[0,2,4],[0,2,4.6],[0,.6,4.4]],...sym('#f2f2ee',[0,.3,3.4],[1.8,.3,3.8],[1.8,.3,4.5],[0,.3,4.5]),
  ...box('#222',0,-1.3,-2.4,.3,.5,.3),...box('#222',1.1,-1.3,0,.3,.5,.4),...box('#222',-1.1,-1.3,0,.3,.5,.4),...box('#bbb',1.1,-.8,0,.12,.6,.12),...box('#bbb',-1.1,-.8,0,.12,.6,.12)]).geometry;return geoMerge([[g,M4(0,1.3,0)]])}
/* Bodenfahrzeuge (Nase −z) */
const VEH={
 tug:()=>[...box('#e8c22e',0,0,0,1.6,1,2.6,'#f0cc3a'),...box('#222',0,1,.5,1.2,.7,.9),...box('#9aa0a6',0,0,3.6,1.5,.9,2.6,'#b8bdc2'),...box('#9aa0a6',0,0,6.5,1.5,.9,2.6,'#b8bdc2'),...box('#333',0,.9,3.6,1.3,.5,2.2),...box('#36506a',0,.9,6.5,1.3,.5,2.2)],
 push:()=>[...box('#3c4248',0,0,0,3,1.3,6,'#4a5157'),...box('#d8b62a',0,1.3,1.6,2.4,.9,1.6),...box('#111',0,0,-3.4,1.2,.6,.8)],
 fuel:()=>[...box('#f0f0ec',0,0,-3,2.4,2.3,2.2,'#e4e4e0'),...box('#d63a2a',0,0,1.3,2.5,2.4,6.2,'#e04a3a'),...box('#2a2a2a',0,0,-4.1,2.2,1,.2)],
 cater:()=>[...box('#f2f2ef',0,0,-3,2.3,2.2,2,'#e6e6e2'),...box('#3b6aa8',0,1.2,1.2,2.4,2.8,5,'#e9edf2'),...box('#888',0,.3,1.2,2,.9,4.6)],
 bus:()=>[...box('#e8eaec',0,.3,0,2.6,2.9,12.5,'#c9cdd1'),...box('#2b3d4f',0,1.4,0,2.65,1.2,11.8),...box('#2f80c8',0,.3,0,2.62,.5,12.4),...box('#1a1a1a',0,0,-4.5,2.4,.6,1),...box('#1a1a1a',0,0,4.5,2.4,.6,1)],
 follow:()=>[...box('#e8c22e',0,0,0,1.9,1.1,4.4,'#e8c22e'),...box('#222',0,1.1,.4,1.7,.6,2.2),...box('#111',0,1.7,.4,1.5,.35,.5,'#f3e7a0'),...box('#d8d8d0',-.96,.3,0,.04,.4,4.2),...box('#202020',.96,.3,0,.04,.4,4.2)],
 /* Gepäckband-Wagen: Fahrgestell und schräges Förderband */belt:()=>{const p=[...box('#e8e8e4',0,0,1.2,2.1,1,5.6,'#d9d9d4'),...box('#2e3236',0,.9,3.4,1.9,1.1,1.4,'#3a4045')];for(let i=0;i<7;i++)p.push(...box('#30343a',0,1+i*.42,1.6-i*.95,1.3,.22,1.05,'#4a5058'));return p},
 /* Bodenstromaggregat */gpu:()=>[...box('#e6c229',0,0,0,1.6,1.4,2.6,'#f0d040'),...box('#1c1e20',0,.3,-1.4,.3,.3,.3)],
 /* Treppenwagen: Fahrerhaus hinten, Treppe steigt nach vorn an */stairs:()=>{const p=[...box('#f2f2ee',0,0,3.4,2.2,1.9,2,'#e4e4e0'),...box('#d8dadc',0,0,.6,2,.6,6.4)];for(let i=0;i<9;i++)p.push(...box('#c9ccd0',0,.6+i*.42,2.6-i*.6,1.4,.18,.62,'#e0e2e4'));p.push(...box('#9aa0a6',.72,.8,-.2,.08,3.4,4.8),...box('#9aa0a6',-.72,.8,-.2,.08,3.4,4.8),...box('#c9ccd0',0,4.3,-2.9,1.6,.2,1.6));return p},
 fire:()=>[...box('#c9201a',0,.3,0,3,3,10.5,'#d42a22'),...box('#e8e8e8',0,3.3,1.5,2.6,.5,5),...box('#2a2f35',0,1.6,-4.6,2.8,1.2,1.2),...box('#1a1a1a',0,0,-3.5,2.8,.7,1.2),...box('#1a1a1a',0,0,3.2,2.8,.7,1.2)]};
/* ---------- Instanzen ---------- */
const FL={};const instMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.1});
function pool(name,geo,n,col,mt){const m=new T.InstancedMesh(geo,mt||(col?new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1}):instMat),n);m.count=n;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
 const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)m.setMatrixAt(i,z);if(col)for(let i=0;i<n;i++)m.setColorAt(i,new T.Color(1,1,1));m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);
 FL[name]={m,n,free:[...Array(n).keys()].reverse(),used:new Set()};m.count=0;return FL[name]}
const LT={};for(const k of['n','w','r'])LT[k]=linerGeo(k);
for(const k of['n','w','r']){pool('b'+k,LT[k].body,k==='n'?40:k==='w'?18:14,false,jetMat(k));pool('t'+k,LT[k].tail,k==='n'?40:k==='w'?18:14,true,new T.MeshStandardMaterial({roughness:.4,metalness:.05}))}
pool('ga',gaGeo(),40);for(const k in VEH)pool(k,mesh(VEH[k]()).geometry,k==='bus'?6:k==='fire'?4:k==='stairs'?24:k==='belt'||k==='gpu'?44:30);
const LIVERY=['#1f4f8a','#c8352b','#2b7a4b','#0d2f6b','#e3a21a','#5a2a82','#2a8fc8','#6b6f75','#b0122a','#0e5e5a'].map(c=>new T.Color(c).convertSRGBToLinear());
const _m4=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_s=V(),_p=V();
/* nur belegte Plätze zeichnen: count = höchster belegter Index + 1 */
function flCount(f){let m=-1;for(const i of f.used)if(i>m)m=i;f.m.count=m+1}
function slot(name){const f=FL[name];if(!f.free.length)return -1;const i=f.free.pop();f.used.add(i);if(i>=f.m.count)f.m.count=i+1;return i}
function unslot(name,i){if(i<0)return;const f=FL[name];f.m.setMatrixAt(i,_m4.makeScale(0,0,0));f.m.instanceMatrix.needsUpdate=true;f.free.push(i);f.free.sort((a,b)=>b-a);f.used.delete(i);flCount(f)}
function put(name,i,p,yaw,pitch=0,roll=0,sc=1){if(i<0)return;const f=FL[name];_e.set(pitch,yaw,roll,'YXZ');_q.setFromEuler(_e);_s.set(sc,sc,sc);f.m.setMatrixAt(i,_m4.compose(p,_q,_s));f.m.instanceMatrix.needsUpdate=true}
/* ---------- Aufbau je Flughafen ---------- */
const AIRL=[],OSMPOOL={},BRG={L:[],m:null};const POOLTEX=new T.CanvasTexture(cv(128,(c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.45,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}));const glassN=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:true});
for(const id in AL){const L=AL[id],a=AIRP.find(x=>x.id===id),el=a.el,F=[],WF=[],LP=[],LC=[],gates=[],rws=RWY.filter(r=>r.a===a);
 const dRw=(p)=>{let m=1e9;for(const r of rws){const dx=p.x-r.A.x,dz=p.z-r.A.z,s=dx*r.d.x+dz*r.d.z,c=Math.abs(dx*r.n.x+dz*r.n.z);if(s>-300&&s<r.L+300)m=Math.min(m,c)}return m};
 const addB=(x,z,yaw,parts,wparts)=>{const o=new T.Object3D();o.position.set(x,el,z);o.rotation.y=yaw;o.updateMatrixWorld();for(const f of parts)F.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())]);if(wparts)for(const f of wparts)WF.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())])};
 const hub=gv(L.hub[0],L.hub[1],el);
 /* Piers mit Gates beidseitig (nur ohne echte Flughafendaten) */
 const OS=OSMA[id];
 for(const[la0,lo0,la1,lo1,nm]of OS?[]:L.piers){const A=gv(la0,lo0,el),B=gv(la1,lo1,el),d=B.clone().sub(A),len=d.length();d.normalize();const n=V(-d.z,0,d.x),yaw=Math.atan2(-d.x,-d.z),mid=A.clone().add(B).multiplyScalar(.5);
  addB(mid.x,mid.z,yaw,[...box('#d9dbd8',0,0,0,24,11,len,'#b9bec2'),...box('#9da6ad',0,11,0,18,2.5,len*.96,'#c9ced2')],[...box('#ffe2a6',-12.05,5,0,.1,3.2,len*.94),...box('#ffe2a6',12.05,5,0,.1,3.2,len*.94)]);
  /* Vorfeld (Beton) rund um den Pier */{const w=130,p=(s,o)=>A.clone().addScaledVector(d,s).addScaledVector(n,o);F.push(['#86878a',...[p(-40,-w),p(len+90,-w),p(len+90,w),p(-40,w)].map(q=>[q.x,el+.18,q.z])])}
  for(const side of[-1,1])for(let s=30;s<len-15;){const wide=Math.random()<L.nWide&&s>60,sp=wide?78:56,gs=s+sp/2;if(gs>len-10)break;
   const g=A.clone().addScaledVector(d,gs).addScaledVector(n,side*12),k=wide?'w':Math.random()<.18?'r':'n',ln=LT[k].len,out=n.clone().multiplyScalar(side),pos=g.clone().addScaledVector(out,6+ln*.49),E=g.clone().addScaledVector(out,ln+70);
   if(dRw(pos)>150+LT[k].len*.5&&dRw(E)>120){gates.push({g,out,pos,E,k,yaw:Math.atan2(out.x,out.z),busy:0,pier:nm});
    /* Fluggastbrücke: Rotunde am Pier, Tunnel zur Vordertür (links vorne) */const door=pos.clone().addScaledVector(out,-(ln*.49-6)).addScaledVector(V(out.z,0,-out.x),-2.2*(k==='w'?1.5:1)),mid2=g.clone().add(door).multiplyScalar(.5),bl=g.distanceTo(door);
    addB(mid2.x,mid2.z,Math.atan2(door.x-g.x,door.z-g.z),[...box('#c9ccc8',0,3.2,0,2.6,2.8,bl,'#d6d9d6'),...box('#6c7176',0,0,bl*.3,.6,3.2,.6)]);
    /* gelbe Einfahrlinie */{const w2=.25,q0=E,q1=pos.clone().addScaledVector(out,-ln*.45),dd=q1.clone().sub(q0).normalize(),nn=V(-dd.z,0,dd.x).multiplyScalar(w2);F.push(['#e1b52c',...[q0.clone().add(nn),q1.clone().add(nn),q1.clone().sub(nn),q0.clone().sub(nn)].map(q=>[q.x,el+.22,q.z])])}
    /* Vorfeldmast mit Strahlern */if(gates.length%3===0){const mp=E.clone().addScaledVector(d,sp*.5);addB(mp.x,mp.z,0,[...box('#8d9399',0,0,0,.6,24,.6),...box('#cfd3d6',0,24,0,2.4,.8,1.2)]);LP.push(mp.x,el+24.5,mp.z);LC.push(1,.86,.62)}}
   s+=sp}}
 /* Terminals, Parkhaus, Hallen, Fracht */
 for(const[la,lo,w,dp,h,ry,t]of OS?[]:L.bld){const p=gv(la,lo,el);if(rwyZone(p.x,p.z,Math.hypot(w,dp)/2))continue;
  if(t==='t')addB(p.x,p.z,ry,[...box('#d7d9d6',0,0,0,w,h,dp,'#aab0b5'),...box('#c9cdd0',0,h,0,w*.94,2,dp*.8,'#e1e4e6')],[...box('#ffe7b8',0,3,-dp/2-.06,w*.9,h*.55,.1),...box('#ffe7b8',0,3,dp/2+.06,w*.9,h*.55,.1)]);
  else if(t==='g'){const pp=[];for(let k=0;k<5;k++)pp.push(...box(k%2?'#a9acab':'#b9bcbb',0,k*3.2,0,w,3.2,dp,'#8f9493'));addB(p.x,p.z,ry,pp,[...box('#fff2cf',0,1.4,-dp/2-.05,w*.95,.5,.1),...box('#fff2cf',0,7.8,-dp/2-.05,w*.95,.5,.1)])}
  else if(t==='h'){const pp=[...box('#cfd3d4',0,0,0,w,h*.7,dp,'#bfc4c6'),...box('#bdc2c4',0,h*.7,0,w,h*.2,dp*.75,'#aeb3b5'),...box('#aeb3b5',0,h*.9,0,w,h*.1,dp*.4,'#9ea3a5'),...box('#5b6166',0,0,-dp/2-.05,w*.9,h*.62,.1)];addB(p.x,p.z,ry,pp,[...box('#fff2cf',0,h*.66,-dp/2-.08,w*.9,.5,.1)])}
  else addB(p.x,p.z,ry,[...box('#c3c6c4',0,0,0,w,h,dp,'#9ea2a3'),...box('#4a5054',0,0,-dp/2-.05,w*.9,h*.6,.1)],null)}
 /* Kontrollturm */{const p=gv(L.tw[0],L.tw[1],el),h=L.tw[2];const pp=[...box('#dfe1de',0,0,0,7,h-9,7,'#d0d3d0'),...box('#cfd2cf',0,h-9,0,11,1.2,11),...box('#25313a',0,h-7.8,0,12,5,12,'#c7cbcb'),...box('#e2e4e2',0,h-2.8,0,13,1,13),...box('#cfd2cf',0,h-1.8,0,3,4,3),...box('#c8352b',0,h+2.2,0,.4,4,.4)];
  addB(p.x,p.z,.3,pp,[...box('#bfe8ff',0,h-7.4,-6.06,11,3.6,.1),...box('#bfe8ff',0,h-7.4,6.06,11,3.6,.1),...box('#bfe8ff',-6.06,h-7.4,0,.1,3.6,11),...box('#bfe8ff',6.06,h-7.4,0,.1,3.6,11)]);LP.push(p.x,el+h+4.2,p.z);LC.push(1,.15,.1)}
 /* Feuerwache */{const p=gv(L.fire[0],L.fire[1],el);addB(p.x,p.z,0,[...box('#d8d3c8',0,0,0,40,9,22,'#b3aea4'),...box('#a8221b',0,0,-11.05,34,7,.1)],null);L.fireP=p}
 /* Rollhaltschilder an den Startbahnen */for(const r of rws){if(!L.dep.includes(r.id))continue;for(const s of[70])for(const sd of[-1,1]){const p=r.A.clone().addScaledVector(r.d,s).addScaledVector(r.n,sd*(r.w/2+60));addB(p.x,p.z,-r.hdg+Math.PI/2,[...box('#b5221b',0,.4,0,3.6,1,.4),...box('#e8e8e2',0,1.4,0,3.6,.15,.4),...box('#444',-1.5,0,0,.15,.4,.15),...box('#444',1.5,0,0,.15,.4,.15)],null)}}
 /* blaue Rollwegrandfeuer entlang der Startbahn-Rollwege */for(const r of OS?[]:rws){if(!L.dep.includes(r.id)&&!L.arr.includes(r.id))continue;const sd=Math.sign((hub.x-r.A.x)*r.n.x+(hub.z-r.A.z)*r.n.z)||1;for(let s=0;s<r.L;s+=60){const p=r.A.clone().addScaledVector(r.d,s).addScaledVector(r.n,sd*(r.w/2+(a.big?190:110)+13));LP.push(p.x,el+.5,p.z);LC.push(.25,.45,1)}}
 /* Rollwege vom Vorfeld zu den Bahnen (Asphalt mit gelber Mittellinie), entlang der Wege der Verkehrsflugzeuge */
 if(!OS){const rib=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const p0=pts[i],p1=pts[i+1],dd=p1.clone().sub(p0);if(dd.lengthSq()<1)continue;dd.normalize();const nn=V(-dd.z,0,dd.x),q0=p0.clone().addScaledVector(dd,-w/2),q1=p1.clone().addScaledVector(dd,w/2);
   F.push(['#4a4c4f',...[q0.clone().addScaledVector(nn,w/2),q1.clone().addScaledVector(nn,w/2),q1.clone().addScaledVector(nn,-w/2),q0.clone().addScaledVector(nn,-w/2)].map(q=>[q.x,el+.16,q.z])]);
   F.push(['#d9b23a',...[q0.clone().addScaledVector(nn,.2),q1.clone().addScaledVector(nn,.2),q1.clone().addScaledVector(nn,-.2),q0.clone().addScaledVector(nn,-.2)].map(q=>[q.x,el+.2,q.z])])}};
  const sideOf=r=>Math.sign((hub.x-r.A.x)*r.n.x+(hub.z-r.A.z)*r.n.z)||1;
  for(const r of rws){const off=r.w/2+(a.big?190:110),sd=sideOf(r);
   if(L.arr.includes(r.id)){const sx=Math.min(r.L-400,Math.max(1500,r.L*.62));rib([r.A.clone().addScaledVector(r.d,sx+60).addScaledVector(r.n,sd*off*.5),r.A.clone().addScaledVector(r.d,sx+160).addScaledVector(r.n,sd*off),hub.clone()],23)}
   if(L.dep.includes(r.id))rib([hub.clone(),r.A.clone().addScaledVector(r.d,260).addScaledVector(r.n,sd*off),r.A.clone().addScaledVector(r.d,90).addScaledVector(r.n,sd*(r.w/2+60)),r.A.clone().addScaledVector(r.d,120)],23)}}
 if(OS)osmGates(id,OS,el,gates,LP,LC,F);
 const grp=new T.Group(),sm=mesh(F);sm.receiveShadow=true;sm.castShadow=true;grp.add(sm);
 const wm=WF.length?new T.Mesh(mesh(WF).geometry,glassN):null;if(wm)grp.add(wm);
 let lights=null;if(LP.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LP,3));g.setAttribute('color',new T.Float32BufferAttribute(LC,3));lights=new T.Points(g,new T.PointsMaterial({size:3,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));lights.visible=false;grp.add(lights)}
 S.add(grp);
 let pools=null;if(OSMPOOL[id]){/* Lichtkegel der Vorfeldmasten: flache Kreise mit weichem Rand, additiv, nur nachts */const P_=[],U=[];for(const p of OSMPOOL[id]){const r=38;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P_.push(p.x+a*r,el+.25,p.z+b*r);U.push((a+1)/2,(b+1)/2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeBoundingSphere();
  pools=new T.Mesh(g,new T.MeshBasicMaterial({map:POOLTEX,color:0xffd7a0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4}));pools.visible=false;grp.add(pools)}
 AIRL.push({id,L,a,el,grp,wm,lights,pools,hub,gates,rws,ac:[],veh:[],nextArr:rnd(5,25),lastDep:-99,rwBusy:0,c:hub.clone(),fire:[]})}
/* Fensterfarbe: tagsüber dunkles Glas, nachts warm beleuchtet */
{const c=glassN;c.userData.day=new T.Color('#4c5a66'),c.userData.night=new T.Color('#ffd9a0')}
/* ---------- Verkehr ---------- */
const ACPH={fin:'Endanflug',roll:'Ausrollen',taxiIn:'Rollt zum Gate',park:'Am Gate',push:'Zurückschieben',taxiOut:'Rollt zur Startbahn',hold:'Wartet am Rollhalt',line:'Rollt auf die Bahn',to:'Startlauf',climb:'Steigflug'};
function acNew(A,k,ph){const i=slot('b'+k),j=slot('t'+k);if(i<0||j<0){unslot('b'+k,i);unslot('t'+k,j);return null}FL['t'+k].m.setColorAt(j,LIVERY[(Math.random()*LIVERY.length)|0]);FL['t'+k].m.instanceColor.needsUpdate=true;
 const o={A,k,i,j,ph,p:V(),yaw:0,pit:0,v:0,t:0,path:null,pi:0,gate:null,veh:[]};A.ac.push(o);return o}
function acDel(A,o){pplFree(o);unslot('b'+o.k,o.i);unslot('t'+o.k,o.j);A.ac.splice(A.ac.indexOf(o),1);if(o.gate)o.gate.busy=0;for(const v of o.veh)v.ret=1}
function acPut(o){const gh=LT[o.k].gh;_p.copy(o.p);_p.y+=gh;put('b'+o.k,o.i,_p,o.yaw,o.pit);put('t'+o.k,o.j,_p,o.yaw,o.pit)}
const rwOf=(A,id)=>A.rws.find(r=>r.id===id);
function tside(A,r){return Math.sign((A.hub.x-r.A.x)*r.n.x+(A.hub.z-r.A.z)*r.n.z)||1}
function freeGate(A,k){const c=A.gates.filter(g=>!g.busy&&(g.k===k||(k!=='w'&&g.k!=='w')));return c.length?c[(Math.random()*c.length)|0]:null}
/* Weg entlang Wegpunkten fahren; liefert true am Ende */
function follow(o,dt,vmax){const P_=o.path;if(!P_||o.pi>=P_.length)return true;const tg=P_[o.pi],dx=tg.x-o.p.x,dz=tg.z-o.p.z,dd=Math.hypot(dx,dz);
 const want=Math.atan2(-dx,-dz),dy=wrap(want-o.yaw),turn=Math.abs(dy)>.3;o.yaw+=clamp(dy,-dt*.5,dt*.5);const vt=turn?Math.min(vmax,5):(o.pi===P_.length-1?Math.min(vmax,Math.max(2,dd*.25)):vmax);
 o.v+=clamp(vt-o.v,-dt*2,dt*1.2);const st=o.v*dt;if(dd<Math.max(4,st*1.5)){o.pi++;return o.pi>=P_.length}o.p.x-=Math.sin(o.yaw)*st;o.p.z-=Math.cos(o.yaw)*st;return false}
function spawnArr(A){const r=rwOf(A,A.L.arr[(Math.random()*A.L.arr.length)|0]);const k=Math.random()<A.L.nWide?'w':Math.random()<.2?'r':'n',g=freeGate(A,k);if(!g)return;const o=acNew(A,k,'fin');if(!o)return;o.r=r;o.s=-14000;o.v=72;g.busy=1;o.gate=g}
function arrPath(A,o){const gp=TXG[A.id]&&osmArr(A,o);if(gp)return gp;const r=o.r,sd=tside(A,r),off=r.w/2+(A.a.big?190:110),sx=Math.min(r.L-400,Math.max(1500,r.L*.62));
 return[r.A.clone().addScaledVector(r.d,sx+60).addScaledVector(r.n,sd*off*.5),r.A.clone().addScaledVector(r.d,sx+160).addScaledVector(r.n,sd*off),A.hub.clone().lerp(o.gate.E,.55),o.gate.E.clone(),o.gate.pos.clone()]}
function depPath(A,o,r){const gp=TXG[A.id]&&osmDep(A,o,r);if(gp)return gp;const sd=tside(A,r),off=r.w/2+(A.a.big?190:110),g=o.gate;return[g.E.clone().lerp(A.hub,.35),r.A.clone().addScaledVector(r.d,260).addScaledVector(r.n,sd*off),r.A.clone().addScaledVector(r.d,90).addScaledVector(r.n,sd*(r.w/2+60))]}
/* ---------- Fahrzeuge ---------- */
function vehNew(A,k,p,yaw){const i=slot(k);if(i<0)return null;const v={k,i,p:p.clone(),yaw,v:0,path:null,pi:0,w:0,ret:0,home:p.clone()};A.veh.push(v);return v}
function vehDel(A,v){unslot(v.k,v.i);A.veh.splice(A.veh.indexOf(v),1)}
/* ---------- Vorfeldpersonal: Warnwesten, Gehörschutz; Einweiser mit erhobenen Armen ---------- */
/* Vorfeldpersonal: aus der Luft nur wenige Pixel groß. Deshalb einfache Figuren (wie Stufe „mobil“) auch auf „hoch“:
   vorher 110 Figuren × ~3500 Dreiecke, dazu Schattenpass = 1,45 Mio. Dreiecke über SFO (Messflug Samsung). Schatten nur in der Nähe. */
const PPL=(()=>{const ph=PHI;PHI=false;const st=humanIM('stand','apron',ph?110:60),sg=humanIM('signal','apron',16);PHI=ph;const g=new T.Group();for(const h of[st,sg]){g.add(h.a,h.b,h.c);for(const m of[h.a,h.b,h.c]){m.count=0;m.castShadow=false}}S.add(g);
 return{g,st,sg,sh:false,fs:[...Array(PHI?110:60).keys()].reverse(),fg:[...Array(16).keys()].reverse(),us:new Set(),ug:new Set()}})();
const VESTC=['#ff7a1a','#d8ff2a','#ffb000'].map(c=>new T.Color(c).convertSRGBToLinear());
function pplCnt(H,U){let m=-1;for(const i of U)if(i>m)m=i;for(const x of[H.a,H.b,H.c])x.count=m+1}
function pplAdd(A,o,kind,p,yaw){const sg=kind==='sg',H=sg?PPL.sg:PPL.st,F=sg?PPL.fg:PPL.fs,U=sg?PPL.ug:PPL.us;if(!F.length)return;const i=F.pop();U.add(i);
 _e.set(0,yaw,0,'YXZ');_q.setFromEuler(_e);_s.set(1,1,1);H.set(i,_m4.compose(V(p.x,A.el+.02,p.z),_q,_s));H.color(i,VESTC[(Math.random()*3)|0],SKINS[(Math.random()*SKINS.length)|0]);H.flush();pplCnt(H,U);(o.ppl=o.ppl||[]).push([kind,i])}
function pplFree(o,only){if(!o.ppl)return;const keep=[];for(const e of o.ppl){const[k,i]=e;if(only&&k!==only){keep.push(e);continue}const sg=k==='sg',H=sg?PPL.sg:PPL.st;H.set(i,_m4.makeScale(0,0,0));H.flush();(sg?PPL.fg:PPL.fs).push(i);(sg?PPL.ug:PPL.us).delete(i);pplCnt(H,sg?PPL.ug:PPL.us)}o.ppl=keep}
/* Abfertigung am Stand: Gepäckband hinten rechts, Bodenstrom vorn, Treppe an der Tür ohne Brücke */
function standVeh(A,o,g,keep){if(!g.door)return;const ln=LT[o.k].len,R={n:1.98,w:2.95,r:1.5}[o.k],nd=g.nd,left=g.left,right=left.clone().negate(),yawTo=v=>Math.atan2(-v.x,-v.z),L=[];
 const add=(k,p,yaw)=>{const v=vehNew(A,k,p,yaw);if(!v)return;v.static=keep?1:0;v.wait=1e9;_p.copy(v.p);_p.y=A.el+.05;put(v.k,v.i,_p,v.yaw);L.push(v)};
 add('belt',g.pos.clone().addScaledVector(nd,-ln*.22).addScaledVector(right,R+3.6),yawTo(left));
 if(o.k==='w')add('belt',g.pos.clone().addScaledVector(nd,ln*.2).addScaledVector(right,R+3.6),yawTo(left));
 add('gpu',g.pos.clone().addScaledVector(nd,ln*.36).addScaledVector(right,4),yawTo(nd));
 if(!g.bridge)add('stairs',g.door.clone().addScaledVector(left,4.6),yawTo(right));
 /* Personal: zwei am Gepäckband, einer am Bug, einer an der Treppe */const bp=g.pos.clone().addScaledVector(nd,-ln*.22).addScaledVector(right,R+1.4);
 pplAdd(A,o,'st',bp.clone().addScaledVector(nd,-2.6),yawTo(left)+.4);pplAdd(A,o,'st',bp.clone().addScaledVector(right,1.6).addScaledVector(nd,-4.5),yawTo(nd)+2.6);
 pplAdd(A,o,'st',g.pos.clone().addScaledVector(nd,ln*.5+2.5).addScaledVector(right,2),yawTo(left.clone().negate().add(nd)));if(!g.bridge)pplAdd(A,o,'st',g.door.clone().addScaledVector(left,2.2).addScaledVector(nd,1.5),yawTo(right));
 return L}
function serve(A,o){/* Tankwagen, Gepäckschlepper, Catering zum geparkten Flugzeug */const g=o.gate;{const sv=standVeh(A,o,g,0);if(sv)o.veh.push(...sv)}const ac=g.out,sd=V(ac.z,0,-ac.x),ln=LT[o.k].len,base=A.hub.clone().lerp(g.g,.4);
 for(const[k,dx,dz]of[['fuel',8,.15],['tug',-6,.55],['cater',5,.12]]){const v=vehNew(A,k,base.clone().add(V(rnd(-20,20),0,rnd(-20,20))),0);if(!v)continue;const tgt=g.pos.clone().addScaledVector(ac,-ln*.5+ln*dz*2).addScaledVector(sd,dx*(LT[o.k].span/34));v.path=[g.E.clone().addScaledVector(sd,dx*2),tgt];v.pi=0;v.wait=1e9;o.veh.push(v)}}
/* ---------- Simulation je Flughafen ---------- */
function aptLife(A,dt){const L=A.L,el=A.el;
 /* belegt der Spieler eine Bahn dieses Flughafens? */const pl=P&&G.mode==='fly'&&((APT.on&&APT.rw&&APT.rw.a===A.a&&P.st==='air'&&P.pos.distanceTo(APT.rw.A)<10000)||(P.st==='gnd'&&rwHit(P.pos.x,P.pos.z)&&rwHit(P.pos.x,P.pos.z).a===A.a));
 let busy=pl?1:0;for(const o of A.ac)if((o.ph==='fin'&&o.s>-4500)||o.ph==='roll'||o.ph==='line'||(o.ph==='to'))busy=1;A.rwBusy=busy;
 if((A.nextArr-=dt)<0){A.nextArr=rnd(70,130);if(!pl&&A.ac.filter(o=>o.ph==='fin').length<2)spawnArr(A)}
 for(const o of [...A.ac]){o.t+=dt;const r=o.r;
  if(o.ph==='fin'){o.s+=o.v*dt;const gp=el+Math.max(0,(350-o.s))*Math.tan(3*D);o.p.copy(r.A).addScaledVector(r.d,o.s);o.p.y=Math.max(el,gp);o.yaw=Math.atan2(-r.d.x,-r.d.z);o.pit=-.02;if(o.s>=350){o.ph='roll';o.pit=0}}
  else if(o.ph==='roll'){o.v=Math.max(17,o.v-2.6*dt);o.s+=o.v*dt;o.p.copy(r.A).addScaledVector(r.d,o.s);o.p.y=el;if(o.v<=17.5){o.ph='taxiIn';o.path=arrPath(A,o);o.pi=0;if(Math.random()<.4){const v=vehNew(A,'follow',o.path[1].clone(),o.yaw);if(v){v.lead=o;o.veh.push(v)}}}}
  else if(o.ph==='taxiIn'){if(!o.msh&&o.gate&&o.gate.nd&&o.pi>=o.path.length-3){o.msh=1;const g=o.gate;pplAdd(A,o,'sg',g.pos.clone().addScaledVector(g.nd,LT[o.k].len*.5+14),Math.atan2(g.nd.x,g.nd.z))}if(follow(o,dt,o.pi<2?14:9)){o.ph='park';o.t=0;o.gate.occ=o;setTimeout(()=>pplFree(o,'sg'),6000);o.yaw=o.gate.yaw;o.v=0;o.p.copy(o.gate.pos);o.stay=rnd(80,170);serve(A,o)}}
  else if(o.ph==='park'){if(o.t>o.stay-25)for(const v of o.veh)v.ret=1;if(o.t>o.stay){o.ph='push';o.t=0;if(o.gate)o.gate.occ=null;pplFree(o);const v=vehNew(A,'push',o.p.clone(),o.yaw);if(v){v.att=o;o.veh.push(v)}}}
  else if(o.ph==='push'){const ac=o.gate.out;o.p.addScaledVector(ac,1.6*dt);o.yaw+=dt*.02;if(o.t>32){o.ph='taxiOut';o.dr=rwOf(A,L.dep[(Math.random()*L.dep.length)|0]);o.path=depPath(A,o,o.dr);o.pi=0;o.gate.busy=0;o.gate=null;for(const v of o.veh)if(v.att===o){v.att=null;v.ret=1}}}
  else if(o.ph==='taxiOut'){if(follow(o,dt,10)){o.ph='hold';o.t=0;o.v=0}}
  else if(o.ph==='hold'){const r2=o.dr;const sd2=tside(A,r2),want=Math.atan2(r2.n.x*sd2,r2.n.z*sd2);o.yaw+=clamp(wrap(want-o.yaw),-dt*.4,dt*.4);
   if(!A.rwBusy&&G.t-A.lastDep>55&&o.t>12&&A.ac.filter(x=>x.ph==='hold'&&x.dr===o.dr)[0]===o){o.ph='line';{const s0=o.lineS||120;o.path=[o.dr.A.clone().addScaledVector(o.dr.d,s0),o.dr.A.clone().addScaledVector(o.dr.d,s0+140)];o.lineS2=s0+140}o.pi=0;A.lastDep=G.t;A.rwBusy=1}}
  else if(o.ph==='line'){if(follow(o,dt,6)){o.ph='to';o.s=o.lineS2||260;o.v=4;o.r=o.dr}}
  else if(o.ph==='to'){o.v=Math.min(o.k==='w'?84:78,o.v+2.1*dt);o.s+=o.v*dt;const rot=o.v>=(o.k==='w'?82:76);o.p.copy(r.A).addScaledVector(r.d,o.s);o.yaw=Math.atan2(-r.d.x,-r.d.z);if(rot){o.ph='climb';o.h=0}else o.p.y=el}
  else if(o.ph==='climb'){o.v=Math.min(120,o.v+1.2*dt);o.s+=o.v*dt;o.h+=o.v*.13*dt;o.p.copy(r.A).addScaledVector(r.d,o.s);o.p.y=el+o.h;o.pit=Math.min(.16,o.pit+dt*.06);if(o.s>r.L+15000){acDel(A,o);continue}}
  /* Landeklappen/Schlepper */if(o.ph==='push'||o.ph==='park'){}
  acPut(o)}
 /* Fahrzeuge */
 for(const v of [...A.veh]){
  if(v.lead){const o=v.lead;if(!A.ac.includes(o)||o.ph!=='taxiIn'||o.pi>=o.path.length-1){v.lead=null;v.ret=1}else{const tg=o.path[Math.min(o.pi,o.path.length-1)],dd=V().subVectors(tg,o.p);const ahead=o.p.clone().addScaledVector(dd.normalize(),70);v.yaw+=clamp(wrap(Math.atan2(-(ahead.x-v.p.x),-(ahead.z-v.p.z))-v.yaw),-dt*1.5,dt*1.5);v.p.lerp(ahead,Math.min(1,dt*1.2))}}
  else if(v.att){const o=v.att;v.yaw=o.yaw;v.p.copy(o.p).addScaledVector(V(-Math.sin(o.yaw),0,-Math.cos(o.yaw)),LT[o.k].len*.5+3)}
  else if(v.ret===1){v.ret=2;v.path=[A.hub.clone().add(V(rnd(-60,60),0,rnd(-60,60)))];v.pi=0}
  else if(v.ret===2){if(follow(v,dt,8)){vehDel(A,v);continue}}
  else if(v.k==='fire'&&v.go){v.path=[v.go];v.pi=0;v.go=null;v.ret=0}
  else if(v.path)follow(v,dt,v.k==='fire'?18:8);
  _p.copy(v.p);_p.y=el+.05;put(v.k,v.i,_p,v.yaw)}
 /* Busse pendeln zwischen Terminal und Vorfeld, Feuerwehr steht an der Wache */
 if(!A.bus){A.bus=[];for(let k=0;k<2;k++){const v=vehNew(A,'bus',A.hub.clone(),0);if(v){v.loop=[A.hub.clone(),A.gates[(k*7)%Math.max(1,A.gates.length)]?A.gates[(k*7)%A.gates.length].E.clone():A.hub.clone()];v.path=[v.loop[1]];v.pi=0;v.li=1;A.bus.push(v)}}
  for(let k=0;k<2;k++){const v=vehNew(A,'fire',L.fireP.clone().add(V(k*8-4,0,-16)),0);if(v){v.home=v.p.clone();A.fire.push(v)}}}
 for(const v of A.bus)if(v.path&&v.pi>=v.path.length){v.li=1-v.li;v.path=[v.loop[v.li]];v.pi=0;v.w=8}
}
/* statische Belegung: einige Gates mit parkenden Flugzeugen und Fahrzeugen, Kleinflugzeuge auf den GA-Plätzen */
function aptStatic(){const pr=JHI?.55:.3;for(const A of AIRL){for(const g of A.gates){if(Math.random()<pr){const o=acNew(A,g.k,'static');if(!o)continue;o.p.copy(g.pos);o.yaw=g.yaw;g.busy=2;o.gate=g;g.occ=o;acPut(o);if(g.door&&Math.random()<.75){const sv=standVeh(A,o,g,1);if(sv)o.veh.push(...sv)}
   if(Math.random()<.6){/* Catering an der hinteren rechten Tür bzw. Schlepper mit Gepäckwagen hinter dem Flügel, nicht unter Flügel und Triebwerk */const ln_=LT[g.k].len,R_={n:1.98,w:2.95,r:1.5}[g.k],rt=V(g.out.z,0,-g.out.x),ct=Math.random()<.5,vp=ct?g.pos.clone().addScaledVector(g.out,ln_*.36).addScaledVector(rt,R_+2.4):g.pos.clone().addScaledVector(g.out,ln_*.3).addScaledVector(rt,R_+9);const v=vehNew(A,ct?'cater':'tug',vp,ct?Math.atan2(rt.x,rt.z):g.yaw+Math.PI/2);if(v){v.static=1;_p.copy(v.p);_p.y=A.el+.05;put(v.k,v.i,_p,v.yaw)}}}}
  for(const[la0,lo0,la1,lo1]of A.L.ga){const p0=gv(la0,lo0,A.el),p1=gv(la1,lo1,A.el),d=p1.clone().sub(p0),n=Math.max(1,d.length()/16|0);for(let k=0;k<n;k++){if(Math.random()<.25)continue;const i=slot('ga');put('ga',i,p0.clone().lerp(p1,k/n).setY(A.el),Math.atan2(-d.z,d.x)+Math.PI/2)}}}
 /* kleine Plätze: Reihen von Kleinflugzeugen am Vorfeld des ersten Rollwegs */
 for(const a of AIRP){if(a.closed||AL[a.id])continue;const r=a.rw[0],A0=gv(r[0][1],r[0][2],a.el),B0=gv(r[1][1],r[1][2],a.el),d=B0.clone().sub(A0),L=d.length();d.normalize();const n=V(-d.z,0,d.x),side=a.rw.length>2?-1:1,off=side*(r[2]/2+110),ao=off+side*(15/2+90);
  for(let k=0;k<14;k++){if(Math.random()<.3)continue;const p=A0.clone().addScaledVector(d,L*(a.big?.62:.32)+k*13-40).addScaledVector(n,ao-side*55);p.y=a.el;put('ga',slot('ga'),p,Math.atan2(-n.x*side,-n.z*side))}}}
aptStatic();
/* einige geparkte Maschinen sind schon fast abfertigungsbereit, damit gleich Starts zu sehen sind */
for(const A of AIRL){const st=A.ac.filter(o=>o.ph==='static');for(let k=0;k<Math.min(st.length,A.id==='SFO'?4:2);k++){const o=st.splice((Math.random()*st.length)|0,1)[0];o.ph='park';o.t=0;o.stay=rnd(15,110)+k*40;o.gate.busy=1;serve(A,o)}}
/* Not- und Feuerwehreinsatz bei Unfällen auf oder neben einem Flughafen */
function aptEmergency(p){for(const A of AIRL){if(A.c.distanceTo(p)>4500)continue;for(const v of A.fire){const g=p.clone();g.y=A.el;v.go=g.add(V(rnd(-30,30),0,rnd(-30,30)));v.ret=0;v.siren=1}radio(`${A.a.n}: Flughafenfeuerwehr rückt aus.`,5)}}
{const c0=crash;crash=function(t){const p=P&&P.pos.clone();c0(t);if(p)aptEmergency(p)}}
/* Positionslichter der Verkehrsflugzeuge: ein Punktwolken-Aufruf für alle */
const ACL=(()=>{const n=3*72,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));const m=new T.Points(g,new T.PointsMaterial({size:2.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));m.frustumCulled=false;S.add(m);return m})();
function aptLifeUp(dt){brgUp(Math.min(dt,.1));if(BRG.m){const v=AIRL.some(A=>cam.position.distanceTo(A.c)<11000);BRG.m.tun.visible=BRG.m.cab.visible=BRG.m.leg.visible=v}const c=cam.position,dk=DK[G.env]||0;let any=false;const ap=ACL.geometry.attributes.position,ac=ACL.geometry.attributes.color;let li=0;const bl=(performance.now()/1000)%1.2<.1;
 for(const A of AIRL){const d=c.distanceTo(A.c),near=d<25000;A.grp.visible=d<34000;if(A.lights)A.lights.visible=A.grp.visible&&dk>.25;if(A.pools){A.pools.visible=A.grp.visible&&dk>.2;A.pools.material.opacity=clamp((dk-.2)/.5,0,1)*.55}
  if(A.wm){A.wm.material.color.copy(A.wm.material.userData.day).lerp(A.wm.material.userData.night,clamp((dk-.15)/.5,0,1))}
  if(near){any=true;if(G.mode!=='pause')aptLife(A,Math.min(dt,.1))}
  for(const o of A.ac){if(li>=72)break;if(o.ph==='static'&&dk<.25)continue;const y=o.p.y+LT[o.k].gh,s=LT[o.k].span/2,cy=Math.cos(o.yaw),sy=Math.sin(o.yaw);
   for(const[x,z,r,g,b]of[[-s,0,1,.1,.08],[s,0,.15,1,.3],[0,LT[o.k].len*.5,bl?1:0,bl?1:0,bl?1:0]]){ap.setXYZ(li*3+(x<0?0:x>0?1:2),o.p.x+x*cy+z*sy,y+.5,o.p.z-x*sy+z*cy);ac.setXYZ(li*3+(x<0?0:x>0?1:2),r,g,b)}li++}}
 for(let k=li*3;k<216;k++){ap.setXYZ(k,0,-999,0)}ap.needsUpdate=ac.needsUpdate=true;ACL.visible=any;
 const dmin=Math.min(...AIRL.map(A=>c.distanceTo(A.c)));PPL.g.visible=any&&dmin<3000;{const sh=dmin<700;if(PPL.sh!==sh){PPL.sh=sh;for(const h of[PPL.st,PPL.sg])for(const m of[h.a,h.b,h.c])m.castShadow=sh}}for(const k in FL){FL[k].m.visible=any&&(k[0]==='b'||k[0]==='t'||k==='ga'?dmin<11000:dmin<6500)}}
/* Zusammenstoß mit Verkehrsflugzeugen */
function aptHit(p){for(const A of AIRL){if(A.c.distanceTo(p)>20000)continue;for(const o of A.ac){const r=LT[o.k].span*.45,dx=p.x-o.p.x,dz=p.z-o.p.z,dy=p.y-(o.p.y+LT[o.k].gh);if(dx*dx+dz*dz<r*r&&Math.abs(dy)<6)return true}}return false}

/* ---------- Echte Abstellplätze und Rollwege (OpenStreetMap) ---------- */
/* Terminalkanten für Fluggastbrücken (Terminals und große, hohe Gebäude) */
function termEdges(OS){const E=[];for(const b of OS.bld){if(!(b.k==='t'||(b.h>=9&&b.p.length>5)))continue;const pts=b.p.map(([la,lo])=>geo(la,lo));let A_=0;for(let i=0;i<pts.length;i++){const[a,c]=pts[i],[d,e]=pts[(i+1)%pts.length];A_+=a*e-d*c}if(b.k!=='t'&&Math.abs(A_)/2<2500)continue;
 for(let i=0;i<pts.length;i++){const[a,c]=pts[i],[d,e]=pts[(i+1)%pts.length];if(Math.hypot(d-a,e-c)>.5)E.push([a,c,d,e])}}return E}
function nearEdge(E,p){let best=null,bd=1e9;for(const[a,c,d,e]of E){const ex=d-a,ez=e-c,L2=ex*ex+ez*ez,t=clamp(((p.x-a)*ex+(p.z-c)*ez)/L2,0,1),x=a+ex*t,z=c+ez*t,dd=Math.hypot(p.x-x,p.z-z);if(dd<bd){bd=dd;best=V(x,0,z)}}return best&&{p:best,d:bd}}
/* Fluggastbrücke: Rotunde am Terminal, Tunnel, Kabine an der vorderen linken Tür, Stützbein mit Rädern */
/* Fluggastbrücke: Rotunde fest im Flughafen-Mesh; Tunnel, Kabine und Stützbein beweglich (BRG, Instanzen) */
function jetBridge(F,el,root,door,dh,gate){const d=door.clone().sub(root);d.y=0;const L=d.length();if(L<6)return;d.normalize();const yaw=Math.atan2(d.x,d.z),o=new T.Object3D();o.position.set(root.x,el,root.z);o.rotation.y=yaw;o.updateMatrixWorld();
 for(const f of[...box('#aeb4b8',0,0,0,4.6,dh+3.4,4.6,'#8e9599'),...box('#5d646a',0,dh-.3,0,4.8,.3,4.8)])F.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())]);
 BRG.L.push({root:root.clone().setY(el),d,yaw,L,dh,gate,e:0,i:BRG.L.length})}
function osmGates(id,OS,el,gates,LP,LC,F){const S=[];const TE=termEdges(OS);for(const q of OS.pp){const p=gv(q[0],q[1],el);if(rwyZone(p.x,p.z,30))continue;S.push({q,p})}
 for(const s of S){let d=1e9;for(const t of S)if(t!==s)d=Math.min(d,s.p.distanceTo(t.p));s.sp=d}
 for(const s of S){if(s.sp<30)continue;let out;if(s.q[3]==='l'&&s.q.length>5){/* Abstelllinie: Ende näher am Rollweg = Einfahrt, anderes Ende = Halteposition der Bugnase */const b=gv(s.q[4],s.q[5],el),na=txNear(id,s.p,300),nb=txNear(id,b,300);
   if(na!=null&&nb!=null){const da=TXG[id].nodes.get(na).distanceTo(s.p),db=TXG[id].nodes.get(nb).distanceTo(b);if(da<db){const t=s.p.clone();s.p.copy(b);b.copy(t)}}out=b.sub(s.p);out.y=0;if(out.lengthSq()<1)out=null;else out.normalize()}
  const en=txNear(id,s.p,220);if(en==null)continue;const E0=TXG[id].nodes.get(en);if(!out){out=E0.clone().sub(s.p);out.y=0;if(out.lengthSq()<4)continue;out.normalize()}
  const k=s.sp>64?'w':s.sp>36?(Math.random()<.15?'r':'n'):'r',ln=LT[k].len,pos=s.p.clone().addScaledVector(out,ln*.42);pos.y=el;if(rwyZone(pos.x,pos.z,ln*.5))continue;
  const en2=txNear(id,s.p.clone().addScaledVector(out,ln+25),260)??en,E=TXG[id].nodes.get(en2).clone();E.y=el;
  const gate={g:s.p.clone().addScaledVector(out,-8),out,pos,E,en:en2,k,yaw:Math.atan2(out.x,out.z),busy:0,pier:s.q[2]||''};gates.push(gate);
  /* Tür vorn links; Brücke nur, wenn ein Terminal links der Maschine in Reichweite ist */{const nd=out.clone().negate(),left=V(-out.z,0,out.x),R={n:1.98,w:2.95,r:1.5}[k],dh=LT[k].gh-.6;
   const door=pos.clone().addScaledVector(nd,ln*.5-(k==='w'?9:5.8)).addScaledVector(left,R+.15);gate.door=door;gate.left=left;gate.nd=nd;gate.dh=dh;
   const ne=TE.length?nearEdge(TE,door):null;if(ne&&ne.d>6&&ne.d<52&&ne.p.clone().sub(pos).dot(left)>1.5&&ne.p.clone().sub(door).dot(nd)>-4){const root=ne.p.clone().addScaledVector(ne.p.clone().sub(door).setY(0).normalize(),-2);jetBridge(F,el,root,door.clone().addScaledVector(left,1.2),dh,gate);gate.bridge=1}}
  /* Betonfläche unter der Abstellposition */{const sd=V(out.z,0,-out.x),hl=ln*.6+6,hw=LT[k].span*.5+5,c=pos.clone();const q=[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]].map(([a_,b_])=>c.clone().addScaledVector(sd,a_).addScaledVector(out,b_));F.push(['#808286',...q.map(v=>[v.x,el+.09,v.z])]);F.push(['#d9b23a',...[[-.2,-hl],[.2,-hl],[.2,hl],[-.2,hl]].map(([a_,b_])=>c.clone().addScaledVector(sd,a_).addScaledVector(out,b_)).map(v=>[v.x,el+.11,v.z])])}
  if(gates.length%3===0){const mp=s.p.clone().addScaledVector(V(out.z,0,-out.x),s.sp*.5).addScaledVector(out,-6);LP.push(mp.x,el+22.5,mp.z);LC.push(1,.86,.62);
   /* Vorfeldmast mit Strahlerkopf und Lichtkegel am Boden (nachts) */F.push(...box('#8d9399',mp.x,el,mp.z,.6,22,.6).map(f=>[f[0],...f.slice(1)]),...box('#cfd3d6',mp.x,el+22,mp.z,3,.8,1.4).map(f=>[f[0],...f.slice(1)]));(OSMPOOL[id]=OSMPOOL[id]||[]).push(mp.clone().addScaledVector(out,14))}}
 /* blaue Rollwegrandfeuer entlang der echten Rollwege (alle 60 m) */for(const w of OS.tw){if(w.k!=='w')continue;let acc=0;for(let i=0;i<w.p.length-1;i++){const[x0,z0]=geo(w.p[i][0],w.p[i][1]),[x1,z1]=geo(w.p[i+1][0],w.p[i+1][1]),L=Math.hypot(x1-x0,z1-z0);if(L<1)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;
  for(;acc<L;acc+=60){const x=x0+(x1-x0)*acc/L,z=z0+(z1-z0)*acc/L;for(const sd of[-1,1]){const px=x+nx*sd*(w.w/2+1.5),pz=z+nz*sd*(w.w/2+1.5);if(rwHit(px,pz))continue;LP.push(px,el+.6,pz);LC.push(.15,.3,1)}}acc-=L}}}
function osmArr(A,o){const id=A.id,r=o.r,g=o.gate;if(!g)return null;const sd=Math.sign((g.pos.x-r.A.x)*r.n.x+(g.pos.z-r.A.z)*r.n.z)||1;
 const off=v=>{const dx=v.x-r.A.x,dz=v.z-r.A.z,s_=dx*r.d.x+dz*r.d.z,c=(dx*r.n.x+dz*r.n.z)*sd;return{s_,c}};
 const ex=txNear(id,o.p.clone().addScaledVector(r.d,180).addScaledVector(r.n,sd*(r.w/2+60)),450,v=>{const q=off(v);return q.c>r.w/2+25&&q.c<260&&q.s_>o.s-30&&!rwHit(v.x,v.z)});if(ex==null)return null;
 const ge=g.en!=null?g.en:txNear(id,g.E,200);const P_=txPath(id,ex,ge);if(!P_)return null;
 /* Abrollen: schräg von der Bahn zum Ausfahrtknoten */const first=P_[0],q=off(first);const turn=r.A.clone().addScaledVector(r.d,Math.max(o.s+60,q.s_-90)).addScaledVector(r.n,sd*(r.w*.25));turn.y=A.el;
 return[turn,...P_.map(p=>p.setY(A.el)),g.pos.clone()]}
function osmDep(A,o,r){const id=A.id,g=o.gate;if(!g)return null;const sd=tside(A,r);
 const hold=txNear(id,r.A.clone().addScaledVector(r.d,70).addScaledVector(r.n,sd*(r.w/2+75)),400,v=>{const dx=v.x-r.A.x,dz=v.z-r.A.z,c=Math.abs(dx*r.n.x+dz*r.n.z),s_=dx*r.d.x+dz*r.d.z;return c>r.w/2+30&&c<220&&s_>-60&&s_<500&&!rwHit(v.x,v.z)});
 const ge=g.en!=null?g.en:txNear(id,g.E,200);if(hold==null||ge==null)return null;const P_=txPath(id,ge,hold);if(!P_)return null;
 const h=TXG[id].nodes.get(hold),dx=h.x-r.A.x,dz=h.z-r.A.z,s_=dx*r.d.x+dz*r.d.z;o.lineS=Math.max(60,s_+40);return P_.map(p=>p.setY(A.el))}

/* Bewegliche Brückenteile: ausgefahren, solange eine Maschine am Stand steht (abgestellt oder in Abfertigung), sonst eingezogen.
   Tunnel als Einheitsquader in der Länge skaliert, Kabine und Stützbein folgen. Drei Zeichenaufrufe für alle Brücken. */
{const n=BRG.L.length;if(n){const tun=mesh([...box('#c3c8cb',0,0,.5,3,3,1,'#a9afb3'),...box('#3a4650',1.52,1,.5,.04,.9,.94),...box('#3a4650',-1.52,1,.5,.04,.9,.94)]).geometry,
  cab=mesh([...box('#6e757b',0,0,0,4.2,3.3,3.2,'#5a6166'),...box('#2b2f33',0,0,1.65,3.6,3,.3)]).geometry,leg=mesh([...box('#5d6368',0,.9,0,.5,1,.5),...box('#5d6368',0,.5,0,2.8,.5,1),...box('#1d1f21',-1.1,0,0,.6,.9,.9),...box('#1d1f21',1.1,0,0,.6,.9,.9)]).geometry;
  const mk=g=>{const m=new T.InstancedMesh(g,instMat,n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);return m};BRG.m={tun:mk(tun),cab:mk(cab),leg:mk(leg)};for(const b of BRG.L){b.e=b.gate.occ?1:0;brgPut(b)}}}
function brgPut(b){const M=BRG.m,f=.42+.58*b.e,tl=(b.L-3.2)*f,yq=new T.Quaternion().setFromAxisAngle(V(0,1,0),b.yaw),p=b.root.clone().addScaledVector(b.d,1.2);p.y+=b.dh-.1;
 M.tun.setMatrixAt(b.i,_m4.compose(p,yq,V(1,1,tl)));const c=b.root.clone().addScaledVector(b.d,1.2+tl+1.6);c.y+=b.dh-.3;M.cab.setMatrixAt(b.i,_m4.compose(c,yq,V(1,1,1)));
 const l=b.root.clone().addScaledVector(b.d,1.2+tl*.72);M.leg.setMatrixAt(b.i,_m4.compose(l,yq,V(1,(b.dh-.2)/1.9,1)));M.tun.instanceMatrix.needsUpdate=M.cab.instanceMatrix.needsUpdate=M.leg.instanceMatrix.needsUpdate=true}
function brgUp(dt){if(!BRG.m)return;for(const b of BRG.L){const o=b.gate.occ,want=o&&(o.ph==='park'||o.ph==='static')?1:0;if(Math.abs(b.e-want)<.001)continue;b.e+=clamp(want-b.e,-dt/9,dt/9);brgPut(b)}}
