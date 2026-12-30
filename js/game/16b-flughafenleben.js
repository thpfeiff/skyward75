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
function linerGeo(k){const W='#f4f4f1',B='#c7cbd0',G='#9aa1a8',TL='#ffffff';
 const sc={n:[1,1,1],w:[1.62,1.5,1.66],r:[.8,.86,.82]}[k];
 const body=mesh([...ell(W,B,[[-19,.1,.1],[-18,1.4,1.4],[-14,2,2],[12,2,2],[17,1.1,1.4,.6],[19.5,.2,.3,1.3]],16)],mat,.3).geometry;
 const flat=mesh([...sym(B,[1.8,-.8,-3],[17,-.2,5],[17,-.2,6.6],[1.8,-.8,4]),...sym(B,[.8,1.1,14],[6.5,1.4,17.6],[6.5,1.4,19],[.8,1.1,19]),
  ...box('#3a3f45',0,.9,-17.2,2.6,.6,.9),...box('#d8dcdc',0,-3.6,-13,.3,1.6,.3),...box('#d8dcdc',3,-3.6,2,.4,1.8,.4),...box('#d8dcdc',-3,-3.6,2,.4,1.8,.4),...box('#1a1a1a',0,-4,-13,.6,.7,.9),...box('#1a1a1a',3,-4,2,.9,.9,1.6),...box('#1a1a1a',-3,-4,2,.9,.9,1.6),
  ...sym('#2a2f35',[2.02,.75,-12],[2.02,.75,10],[2.02,.45,10],[2.02,.45,-12])]).geometry;
 const eng=mesh(ell('#d8dadd','#aeb3b8',[[-2.6,.9,.9],[-2,1.25,1.25],[1.8,1.1,1.1],[2.4,.6,.6]],12),mat,.3).geometry;
 const tail=mesh([[TL,[0,1.6,11.5],[0,9,17.2],[0,9,19.6],[0,1.8,19.4]],...sym(TL,[2.03,1.05,-12],[2.03,1.05,12],[2.03,.95,12],[2.03,.95,-12])]).geometry;
 const S_=M4(0,0,0,...sc),ex=k==='w'?7.5:6;
 return{body:geoMerge([[body,S_],[flat,S_],[eng,M4(ex*sc[0],-1.8*sc[1],-1.5*sc[2],...sc)],[eng,M4(-ex*sc[0],-1.8*sc[1],-1.5*sc[2],...sc)]]),tail:geoMerge([[tail,S_]]),len:39*sc[2],span:34*sc[0],gh:4*sc[1]}}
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
 fire:()=>[...box('#c9201a',0,.3,0,3,3,10.5,'#d42a22'),...box('#e8e8e8',0,3.3,1.5,2.6,.5,5),...box('#2a2f35',0,1.6,-4.6,2.8,1.2,1.2),...box('#1a1a1a',0,0,-3.5,2.8,.7,1.2),...box('#1a1a1a',0,0,3.2,2.8,.7,1.2)]};
/* ---------- Instanzen ---------- */
const FL={};const instMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.1});
function pool(name,geo,n,col){const m=new T.InstancedMesh(geo,col?new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1}):instMat,n);m.count=n;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
 const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)m.setMatrixAt(i,z);if(col)for(let i=0;i<n;i++)m.setColorAt(i,new T.Color(1,1,1));m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);
 FL[name]={m,n,free:[...Array(n).keys()].reverse()};return FL[name]}
const LT={};for(const k of['n','w','r'])LT[k]=linerGeo(k);
for(const k of['n','w','r']){pool('b'+k,LT[k].body,k==='n'?40:k==='w'?18:14);pool('t'+k,LT[k].tail,k==='n'?40:k==='w'?18:14,true)}
pool('ga',gaGeo(),40);for(const k in VEH)pool(k,mesh(VEH[k]()).geometry,k==='bus'?6:k==='fire'?4:30);
const LIVERY=['#1f4f8a','#c8352b','#2b7a4b','#0d2f6b','#e3a21a','#5a2a82','#2a8fc8','#6b6f75','#b0122a','#0e5e5a'].map(c=>new T.Color(c).convertSRGBToLinear());
const _m4=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_s=V(),_p=V();
function slot(name){const f=FL[name];return f.free.length?f.free.pop():-1}
function unslot(name,i){if(i<0)return;const f=FL[name];f.m.setMatrixAt(i,_m4.makeScale(0,0,0));f.m.instanceMatrix.needsUpdate=true;f.free.push(i)}
function put(name,i,p,yaw,pitch=0,roll=0,sc=1){if(i<0)return;const f=FL[name];_e.set(pitch,yaw,roll,'YXZ');_q.setFromEuler(_e);_s.set(sc,sc,sc);f.m.setMatrixAt(i,_m4.compose(p,_q,_s));f.m.instanceMatrix.needsUpdate=true}
/* ---------- Aufbau je Flughafen ---------- */
const AIRL=[];const glassN=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:true});
for(const id in AL){const L=AL[id],a=AIRP.find(x=>x.id===id),el=a.el,F=[],WF=[],LP=[],LC=[],gates=[],rws=RWY.filter(r=>r.a===a);
 const dRw=(p)=>{let m=1e9;for(const r of rws){const dx=p.x-r.A.x,dz=p.z-r.A.z,s=dx*r.d.x+dz*r.d.z,c=Math.abs(dx*r.n.x+dz*r.n.z);if(s>-300&&s<r.L+300)m=Math.min(m,c)}return m};
 const addB=(x,z,yaw,parts,wparts)=>{const o=new T.Object3D();o.position.set(x,el,z);o.rotation.y=yaw;o.updateMatrixWorld();for(const f of parts)F.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())]);if(wparts)for(const f of wparts)WF.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())])};
 const hub=gv(L.hub[0],L.hub[1],el);
 /* Piers mit Gates beidseitig */
 for(const[la0,lo0,la1,lo1,nm]of L.piers){const A=gv(la0,lo0,el),B=gv(la1,lo1,el),d=B.clone().sub(A),len=d.length();d.normalize();const n=V(-d.z,0,d.x),yaw=Math.atan2(-d.x,-d.z),mid=A.clone().add(B).multiplyScalar(.5);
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
 for(const[la,lo,w,dp,h,ry,t]of L.bld){const p=gv(la,lo,el);
  if(t==='t')addB(p.x,p.z,ry,[...box('#d7d9d6',0,0,0,w,h,dp,'#aab0b5'),...box('#c9cdd0',0,h,0,w*.94,2,dp*.8,'#e1e4e6')],[...box('#ffe7b8',0,3,-dp/2-.06,w*.9,h*.55,.1),...box('#ffe7b8',0,3,dp/2+.06,w*.9,h*.55,.1)]);
  else if(t==='g'){const pp=[];for(let k=0;k<5;k++)pp.push(...box(k%2?'#a9acab':'#b9bcbb',0,k*3.2,0,w,3.2,dp,'#8f9493'));addB(p.x,p.z,ry,pp,[...box('#fff2cf',0,1.4,-dp/2-.05,w*.95,.5,.1),...box('#fff2cf',0,7.8,-dp/2-.05,w*.95,.5,.1)])}
  else if(t==='h'){const pp=[...box('#cfd3d4',0,0,0,w,h*.7,dp,'#bfc4c6'),...box('#bdc2c4',0,h*.7,0,w,h*.2,dp*.75,'#aeb3b5'),...box('#aeb3b5',0,h*.9,0,w,h*.1,dp*.4,'#9ea3a5'),...box('#5b6166',0,0,-dp/2-.05,w*.9,h*.62,.1)];addB(p.x,p.z,ry,pp,[...box('#fff2cf',0,h*.66,-dp/2-.08,w*.9,.5,.1)])}
  else addB(p.x,p.z,ry,[...box('#c3c6c4',0,0,0,w,h,dp,'#9ea2a3'),...box('#4a5054',0,0,-dp/2-.05,w*.9,h*.6,.1)],null)}
 /* Kontrollturm */{const p=gv(L.tw[0],L.tw[1],el),h=L.tw[2];const pp=[...box('#dfe1de',0,0,0,7,h-9,7,'#d0d3d0'),...box('#cfd2cf',0,h-9,0,11,1.2,11),...box('#25313a',0,h-7.8,0,12,5,12,'#c7cbcb'),...box('#e2e4e2',0,h-2.8,0,13,1,13),...box('#cfd2cf',0,h-1.8,0,3,4,3),...box('#c8352b',0,h+2.2,0,.4,4,.4)];
  addB(p.x,p.z,.3,pp,[...box('#bfe8ff',0,h-7.4,-6.06,11,3.6,.1),...box('#bfe8ff',0,h-7.4,6.06,11,3.6,.1),...box('#bfe8ff',-6.06,h-7.4,0,.1,3.6,11),...box('#bfe8ff',6.06,h-7.4,0,.1,3.6,11)]);LP.push(p.x,el+h+4.2,p.z);LC.push(1,.15,.1)}
 /* Feuerwache */{const p=gv(L.fire[0],L.fire[1],el);addB(p.x,p.z,0,[...box('#d8d3c8',0,0,0,40,9,22,'#b3aea4'),...box('#a8221b',0,0,-11.05,34,7,.1)],null);L.fireP=p}
 /* Rollhaltschilder an den Startbahnen */for(const r of rws){if(!L.dep.includes(r.id))continue;for(const s of[70])for(const sd of[-1,1]){const p=r.A.clone().addScaledVector(r.d,s).addScaledVector(r.n,sd*(r.w/2+60));addB(p.x,p.z,-r.hdg+Math.PI/2,[...box('#b5221b',0,.4,0,3.6,1,.4),...box('#e8e8e2',0,1.4,0,3.6,.15,.4),...box('#444',-1.5,0,0,.15,.4,.15),...box('#444',1.5,0,0,.15,.4,.15)],null)}}
 /* blaue Rollwegrandfeuer entlang der Startbahn-Rollwege */for(const r of rws){if(!L.dep.includes(r.id)&&!L.arr.includes(r.id))continue;const sd=Math.sign((hub.x-r.A.x)*r.n.x+(hub.z-r.A.z)*r.n.z)||1;for(let s=0;s<r.L;s+=60){const p=r.A.clone().addScaledVector(r.d,s).addScaledVector(r.n,sd*(r.w/2+(a.big?190:110)+13));LP.push(p.x,el+.5,p.z);LC.push(.25,.45,1)}}
 /* Rollwege vom Vorfeld zu den Bahnen (Asphalt mit gelber Mittellinie), entlang der Wege der Verkehrsflugzeuge */
 {const rib=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const p0=pts[i],p1=pts[i+1],dd=p1.clone().sub(p0);if(dd.lengthSq()<1)continue;dd.normalize();const nn=V(-dd.z,0,dd.x),q0=p0.clone().addScaledVector(dd,-w/2),q1=p1.clone().addScaledVector(dd,w/2);
   F.push(['#4a4c4f',...[q0.clone().addScaledVector(nn,w/2),q1.clone().addScaledVector(nn,w/2),q1.clone().addScaledVector(nn,-w/2),q0.clone().addScaledVector(nn,-w/2)].map(q=>[q.x,el+.16,q.z])]);
   F.push(['#d9b23a',...[q0.clone().addScaledVector(nn,.2),q1.clone().addScaledVector(nn,.2),q1.clone().addScaledVector(nn,-.2),q0.clone().addScaledVector(nn,-.2)].map(q=>[q.x,el+.2,q.z])])}};
  const sideOf=r=>Math.sign((hub.x-r.A.x)*r.n.x+(hub.z-r.A.z)*r.n.z)||1;
  for(const r of rws){const off=r.w/2+(a.big?190:110),sd=sideOf(r);
   if(L.arr.includes(r.id)){const sx=Math.min(r.L-400,Math.max(1500,r.L*.62));rib([r.A.clone().addScaledVector(r.d,sx+60).addScaledVector(r.n,sd*off*.5),r.A.clone().addScaledVector(r.d,sx+160).addScaledVector(r.n,sd*off),hub.clone()],23)}
   if(L.dep.includes(r.id))rib([hub.clone(),r.A.clone().addScaledVector(r.d,260).addScaledVector(r.n,sd*off),r.A.clone().addScaledVector(r.d,90).addScaledVector(r.n,sd*(r.w/2+60)),r.A.clone().addScaledVector(r.d,120)],23)}}
 const grp=new T.Group(),sm=mesh(F);sm.receiveShadow=true;sm.castShadow=true;grp.add(sm);
 const wm=WF.length?new T.Mesh(mesh(WF).geometry,glassN):null;if(wm)grp.add(wm);
 let lights=null;if(LP.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LP,3));g.setAttribute('color',new T.Float32BufferAttribute(LC,3));lights=new T.Points(g,new T.PointsMaterial({size:3,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));lights.visible=false;grp.add(lights)}
 S.add(grp);
 AIRL.push({id,L,a,el,grp,wm,lights,hub,gates,rws,ac:[],veh:[],nextArr:rnd(5,25),lastDep:-99,rwBusy:0,c:hub.clone(),fire:[]})}
/* Fensterfarbe: tagsüber dunkles Glas, nachts warm beleuchtet */
{const c=glassN;c.userData.day=new T.Color('#4c5a66'),c.userData.night=new T.Color('#ffd9a0')}
/* ---------- Verkehr ---------- */
const ACPH={fin:'Endanflug',roll:'Ausrollen',taxiIn:'Rollt zum Gate',park:'Am Gate',push:'Zurückschieben',taxiOut:'Rollt zur Startbahn',hold:'Wartet am Rollhalt',line:'Rollt auf die Bahn',to:'Startlauf',climb:'Steigflug'};
function acNew(A,k,ph){const i=slot('b'+k),j=slot('t'+k);if(i<0||j<0){unslot('b'+k,i);unslot('t'+k,j);return null}FL['t'+k].m.setColorAt(j,LIVERY[(Math.random()*LIVERY.length)|0]);FL['t'+k].m.instanceColor.needsUpdate=true;
 const o={A,k,i,j,ph,p:V(),yaw:0,pit:0,v:0,t:0,path:null,pi:0,gate:null,veh:[]};A.ac.push(o);return o}
function acDel(A,o){unslot('b'+o.k,o.i);unslot('t'+o.k,o.j);A.ac.splice(A.ac.indexOf(o),1);if(o.gate)o.gate.busy=0;for(const v of o.veh)v.ret=1}
function acPut(o){const gh=LT[o.k].gh;_p.copy(o.p);_p.y+=gh;put('b'+o.k,o.i,_p,o.yaw,o.pit);put('t'+o.k,o.j,_p,o.yaw,o.pit)}
const rwOf=(A,id)=>A.rws.find(r=>r.id===id);
function tside(A,r){return Math.sign((A.hub.x-r.A.x)*r.n.x+(A.hub.z-r.A.z)*r.n.z)||1}
function freeGate(A,k){const c=A.gates.filter(g=>!g.busy&&(g.k===k||(k!=='w'&&g.k!=='w')));return c.length?c[(Math.random()*c.length)|0]:null}
/* Weg entlang Wegpunkten fahren; liefert true am Ende */
function follow(o,dt,vmax){const P_=o.path;if(!P_||o.pi>=P_.length)return true;const tg=P_[o.pi],dx=tg.x-o.p.x,dz=tg.z-o.p.z,dd=Math.hypot(dx,dz);
 const want=Math.atan2(-dx,-dz),dy=wrap(want-o.yaw),turn=Math.abs(dy)>.3;o.yaw+=clamp(dy,-dt*.5,dt*.5);const vt=turn?Math.min(vmax,5):(o.pi===P_.length-1?Math.min(vmax,Math.max(2,dd*.25)):vmax);
 o.v+=clamp(vt-o.v,-dt*2,dt*1.2);const st=o.v*dt;if(dd<Math.max(4,st*1.5)){o.pi++;return o.pi>=P_.length}o.p.x-=Math.sin(o.yaw)*st;o.p.z-=Math.cos(o.yaw)*st;return false}
function spawnArr(A){const r=rwOf(A,A.L.arr[(Math.random()*A.L.arr.length)|0]);const k=Math.random()<A.L.nWide?'w':Math.random()<.2?'r':'n',g=freeGate(A,k);if(!g)return;const o=acNew(A,k,'fin');if(!o)return;o.r=r;o.s=-14000;o.v=72;g.busy=1;o.gate=g}
function arrPath(A,o){const r=o.r,sd=tside(A,r),off=r.w/2+(A.a.big?190:110),sx=Math.min(r.L-400,Math.max(1500,r.L*.62));
 return[r.A.clone().addScaledVector(r.d,sx+60).addScaledVector(r.n,sd*off*.5),r.A.clone().addScaledVector(r.d,sx+160).addScaledVector(r.n,sd*off),A.hub.clone().lerp(o.gate.E,.55),o.gate.E.clone(),o.gate.pos.clone()]}
function depPath(A,o,r){const sd=tside(A,r),off=r.w/2+(A.a.big?190:110),g=o.gate;return[g.E.clone().lerp(A.hub,.35),r.A.clone().addScaledVector(r.d,260).addScaledVector(r.n,sd*off),r.A.clone().addScaledVector(r.d,90).addScaledVector(r.n,sd*(r.w/2+60))]}
/* ---------- Fahrzeuge ---------- */
function vehNew(A,k,p,yaw){const i=slot(k);if(i<0)return null;const v={k,i,p:p.clone(),yaw,v:0,path:null,pi:0,w:0,ret:0,home:p.clone()};A.veh.push(v);return v}
function vehDel(A,v){unslot(v.k,v.i);A.veh.splice(A.veh.indexOf(v),1)}
function serve(A,o){/* Tankwagen, Gepäckschlepper, Catering zum geparkten Flugzeug */const g=o.gate,ac=g.out,sd=V(ac.z,0,-ac.x),ln=LT[o.k].len,base=A.hub.clone().lerp(g.g,.4);
 for(const[k,dx,dz]of[['fuel',8,.15],['tug',-6,.55],['cater',5,.12]]){const v=vehNew(A,k,base.clone().add(V(rnd(-20,20),0,rnd(-20,20))),0);if(!v)continue;const tgt=g.pos.clone().addScaledVector(ac,-ln*.5+ln*dz*2).addScaledVector(sd,dx*(LT[o.k].span/34));v.path=[g.E.clone().addScaledVector(sd,dx*2),tgt];v.pi=0;v.wait=1e9;o.veh.push(v)}}
/* ---------- Simulation je Flughafen ---------- */
function aptLife(A,dt){const L=A.L,el=A.el;
 /* belegt der Spieler eine Bahn dieses Flughafens? */const pl=P&&G.mode==='fly'&&((APT.on&&APT.rw&&APT.rw.a===A.a&&P.st==='air'&&P.pos.distanceTo(APT.rw.A)<10000)||(P.st==='gnd'&&rwHit(P.pos.x,P.pos.z)&&rwHit(P.pos.x,P.pos.z).a===A.a));
 let busy=pl?1:0;for(const o of A.ac)if((o.ph==='fin'&&o.s>-4500)||o.ph==='roll'||o.ph==='line'||(o.ph==='to'))busy=1;A.rwBusy=busy;
 if((A.nextArr-=dt)<0){A.nextArr=rnd(70,130);if(!pl&&A.ac.filter(o=>o.ph==='fin').length<2)spawnArr(A)}
 for(const o of [...A.ac]){o.t+=dt;const r=o.r;
  if(o.ph==='fin'){o.s+=o.v*dt;const gp=el+Math.max(0,(350-o.s))*Math.tan(3*D);o.p.copy(r.A).addScaledVector(r.d,o.s);o.p.y=Math.max(el,gp);o.yaw=Math.atan2(-r.d.x,-r.d.z);o.pit=-.02;if(o.s>=350){o.ph='roll';o.pit=0}}
  else if(o.ph==='roll'){o.v=Math.max(17,o.v-2.6*dt);o.s+=o.v*dt;o.p.copy(r.A).addScaledVector(r.d,o.s);o.p.y=el;if(o.v<=17.5){o.ph='taxiIn';o.path=arrPath(A,o);o.pi=0;if(Math.random()<.4){const v=vehNew(A,'follow',o.path[1].clone(),o.yaw);if(v){v.lead=o;o.veh.push(v)}}}}
  else if(o.ph==='taxiIn'){if(follow(o,dt,o.pi<2?14:9)){o.ph='park';o.t=0;o.yaw=o.gate.yaw;o.v=0;o.p.copy(o.gate.pos);o.stay=rnd(80,170);serve(A,o)}}
  else if(o.ph==='park'){if(o.t>o.stay-25)for(const v of o.veh)v.ret=1;if(o.t>o.stay){o.ph='push';o.t=0;const v=vehNew(A,'push',o.p.clone(),o.yaw);if(v){v.att=o;o.veh.push(v)}}}
  else if(o.ph==='push'){const ac=o.gate.out;o.p.addScaledVector(ac,1.6*dt);o.yaw+=dt*.02;if(o.t>32){o.ph='taxiOut';o.dr=rwOf(A,L.dep[(Math.random()*L.dep.length)|0]);o.path=depPath(A,o,o.dr);o.pi=0;o.gate.busy=0;o.gate=null;for(const v of o.veh)if(v.att===o){v.att=null;v.ret=1}}}
  else if(o.ph==='taxiOut'){if(follow(o,dt,10)){o.ph='hold';o.t=0;o.v=0}}
  else if(o.ph==='hold'){const r2=o.dr;const sd2=tside(A,r2),want=Math.atan2(r2.n.x*sd2,r2.n.z*sd2);o.yaw+=clamp(wrap(want-o.yaw),-dt*.4,dt*.4);
   if(!A.rwBusy&&G.t-A.lastDep>55&&o.t>12&&A.ac.filter(x=>x.ph==='hold'&&x.dr===o.dr)[0]===o){o.ph='line';o.path=[o.dr.A.clone().addScaledVector(o.dr.d,120),o.dr.A.clone().addScaledVector(o.dr.d,260)];o.pi=0;A.lastDep=G.t;A.rwBusy=1}}
  else if(o.ph==='line'){if(follow(o,dt,6)){o.ph='to';o.s=260;o.v=4;o.r=o.dr}}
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
function aptStatic(){for(const A of AIRL){for(const g of A.gates){if(Math.random()<.55){const o=acNew(A,g.k,'static');if(!o)continue;o.p.copy(g.pos);o.yaw=g.yaw;g.busy=2;o.gate=g;acPut(o);
   if(Math.random()<.6){const v=vehNew(A,Math.random()<.5?'tug':'cater',g.pos.clone().addScaledVector(V(g.out.z,0,-g.out.x),7),g.yaw+1.2);if(v){v.static=1;_p.copy(v.p);_p.y=A.el+.05;put(v.k,v.i,_p,v.yaw)}}}}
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
function aptLifeUp(dt){const c=cam.position,dk=DK[G.env]||0;let any=false;const ap=ACL.geometry.attributes.position,ac=ACL.geometry.attributes.color;let li=0;const bl=(performance.now()/1000)%1.2<.1;
 for(const A of AIRL){const d=c.distanceTo(A.c),near=d<25000;A.grp.visible=d<34000;if(A.lights)A.lights.visible=A.grp.visible&&dk>.25;
  if(A.wm){A.wm.material.color.copy(A.wm.material.userData.day).lerp(A.wm.material.userData.night,clamp((dk-.15)/.5,0,1))}
  if(near){any=true;if(G.mode!=='pause')aptLife(A,Math.min(dt,.1))}
  for(const o of A.ac){if(li>=72)break;if(o.ph==='static'&&dk<.25)continue;const y=o.p.y+LT[o.k].gh,s=LT[o.k].span/2,cy=Math.cos(o.yaw),sy=Math.sin(o.yaw);
   for(const[x,z,r,g,b]of[[-s,0,1,.1,.08],[s,0,.15,1,.3],[0,LT[o.k].len*.5,bl?1:0,bl?1:0,bl?1:0]]){ap.setXYZ(li*3+(x<0?0:x>0?1:2),o.p.x+x*cy+z*sy,y+.5,o.p.z-x*sy+z*cy);ac.setXYZ(li*3+(x<0?0:x>0?1:2),r,g,b)}li++}}
 for(let k=li*3;k<216;k++){ap.setXYZ(k,0,-999,0)}ap.needsUpdate=ac.needsUpdate=true;ACL.visible=any;
 for(const k in FL){FL[k].m.visible=any&&(k[0]==='b'||k[0]==='t'||k==='ga'?true:Math.min(...AIRL.map(A=>c.distanceTo(A.c)))<6500)}}
/* Zusammenstoß mit Verkehrsflugzeugen */
function aptHit(p){for(const A of AIRL){if(A.c.distanceTo(p)>20000)continue;for(const o of A.ac){const r=LT[o.k].span*.45,dx=p.x-o.p.x,dz=p.z-o.p.z,dy=p.y-(o.p.y+LT[o.k].gh);if(dx*dx+dz*dz<r*r&&Math.abs(dy)<6)return true}}return false}
