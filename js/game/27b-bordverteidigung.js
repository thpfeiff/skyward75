/* Bordverteidigung der Truman: drei Nahbereichs-Waffensysteme Phalanx (Mk 15 CIWS) auf Sponsons.
   Sie suchen selbständig nach feindlichen Flugzeugen, Marschflugkörpern und Booten, schwenken auf das Ziel
   und feuern in Feuerstößen mit Leuchtspur. Eigener Jet und nicht feindliche Maschinen werden nie beschossen.
   Kosten: 6 Zeichenaufrufe für die Lafetten, 1 für alle Leuchtspurgeschosse (instanziert). */
const CIWS=[];
{const st=[],pos=[[34.5,-112,1],[-31,128,-1],[35,140,1]];
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.18});
 const WH='#e6e7e2',GR='#9aa2a6',DK='#3a3f43';
 for(const[x,z,s]of pos){
  /* Sponson, Stützen und Sockel (fest, für alle Lafetten ein Netz) */
  st.push(...box('#6f7a7f',x-s*1.6,DECK-3.6,z,8,.6,7.5,'#7d888d'),...box('#5d676d',x-s*3,DECK-8.5,z-2,1,5,1),...box('#5d676d',x-s*3,DECK-8.5,z+2,1,5,1),
   ...box('#c6c9c4',x,DECK-3,z,1.7,1.5,1.7,'#d4d7d2'),...box('#ecebe4',x-s*1.6,DECK-3.05,z+3.6,8,.08,.12));
  /* Drehteil: Lafette mit Seitenrichtantrieb */
  const yaw=new T.Group();yaw.position.set(x*SKX,DECK-1.5,z);
  const yg=mergeG([[new T.CylinderGeometry(.95,1.05,.5,14).translate(0,.25,0),GR],[new T.BoxGeometry(2.1,1.1,1.5).translate(0,1.05,.15),WH],[new T.BoxGeometry(.35,1.3,1.1).translate(-1.15,1.2,0),GR],[new T.BoxGeometry(.35,1.3,1.1).translate(1.15,1.2,0),GR]]);
  yaw.add(new T.Mesh(yg,mat));
  /* Höhenrichtteil: Radarkuppel, Kanone (sechs Rohre), Munitionstrommel; schwenkt als Einheit wie beim echten System */
  const pit=new T.Group();pit.position.set(0,1.45,0);
  const L=[[new T.CylinderGeometry(.66,.66,1.5,14).translate(0,1.25,.25),WH],[new T.SphereGeometry(.66,14,8,0,Math.PI*2,0,Math.PI/2).translate(0,2,.25),WH],
   [new T.BoxGeometry(.5,.32,.3).translate(0,1.6,-.48),DK],[new T.CylinderGeometry(.42,.42,1.15,12).rotateX(Math.PI/2).translate(0,.05,.45),GR],
   [new T.CylinderGeometry(.24,.24,.5,10).rotateX(Math.PI/2).translate(0,.05,-.35),DK]];
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2;L.push([new T.CylinderGeometry(.045,.045,1.9,5).rotateX(Math.PI/2).translate(Math.cos(a)*.13,.05+Math.sin(a)*.13,-1.5),DK])}
  L.push([new T.CylinderGeometry(.2,.2,.12,10).rotateX(Math.PI/2).translate(0,.05,-1.9),DK],[new T.CylinderGeometry(.2,.2,.12,10).rotateX(Math.PI/2).translate(0,.05,-2.4),DK]);
  pit.add(new T.Mesh(mergeG(L),mat));yaw.add(pit);shipU.add(yaw);shade(yaw);
  const rest=s>0?-Math.PI/2:Math.PI/2;yaw.rotation.y=rest;
  CIWS.push({yaw,pit,s,rest,tg:null,cd:0,bt:0,cool:0,ev:0,snd:0,mz:V()})}
 const sm=mesh(st,shipMat,.4);ship.add(sm)}
/* Leuchtspurgeschosse: ein instanziertes Netz für alle Lafetten */
const CWT=new T.InstancedMesh(new T.BoxGeometry(.5,.5,14),new T.MeshBasicMaterial({color:0xffc27a,toneMapped:false,fog:false}),48);
CWT.count=0;CWT.frustumCulled=false;CWT.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(CWT);
const CWB=[];let ciwsTalk=-99;
const CWK={cruise:.12,drone:.5,fighter:.32,hornet:.32,cargo:.4,csub:.55};
function ciwsReset(){CWB.length=0;CWT.count=0;ciwsTalk=-99;for(const c of CIWS){c.tg=null;c.bt=c.cool=c.cd=0;c.yaw.rotation.y=c.rest;c.pit.rotation.x=0}}
function ciwsKill(f){G.cwK=(G.cwK||0)+1;boom(f.pos,f.ship?40:16);drop(f.mesh);foes.splice(foes.indexOf(f),1);radio('Truman: Die Nahbereichsabwehr hat das Ziel zerstört.',4);say('Truman','Splash, CIWS kill.');if(tgt===f){tgt=null;tgtNext()}}
const _cq=new T.Quaternion(),_cm=new T.Matrix4(),_cs=V(1,1,1),_cz=V(0,0,-1);
function ciwsUp(dt){
 const far=cam.position.distanceToSquared(ship.position)>6.4e7;
 for(const c of CIWS){c.yaw.visible=!far;
  c.yaw.updateMatrixWorld();const mw=c.yaw.localToWorld(V(0,1.5,0));
  /* Zielsuche: nächstes feindliches Ziel unter 2,6 km */
  if(!c.tg||!foes.includes(c.tg)||c.tg.calm||c.tg.dive||c.tg.pos.distanceTo(mw)>2800){c.tg=null;let bd=2600;for(const f of foes){if(f.calm||f.dive||f.kind==='drone')continue;const d=f.pos.distanceTo(mw);if(d<bd){bd=d;c.tg=f}}/* Übungsdrohnen sind Ziele des Piloten */}
  let wy=c.rest,wp=0,aim=null,d=0;
  if(c.tg){const f=c.tg;d=f.pos.distanceTo(mw);aim=f.pos.clone().addScaledVector(f.vel||V(),d/1100);
   const l=shipU.worldToLocal(aim.clone()).sub(c.yaw.position);const hz=Math.hypot(l.x,l.z);
   if(c.s*l.x<-.35*hz||l.y<-.3*hz){c.tg=null;aim=null}/* nicht quer über das eigene Deck schießen */
   else{wy=Math.atan2(-l.x,-l.z);wp=clamp(Math.atan2(l.y-1.5,hz),-.2,1.4)}}
  /* Richten mit begrenzter Schwenkgeschwindigkeit */
  let dy=wy-c.yaw.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));c.yaw.rotation.y+=clamp(dy,-2*dt,2*dt);
  c.pit.rotation.x+=clamp(wp-c.pit.rotation.x,-1.6*dt,1.6*dt);
  c.cool-=dt;c.cd-=dt;c.ev-=dt;c.snd-=dt;
  const ok=aim&&Math.abs(dy)<.05&&Math.abs(wp-c.pit.rotation.x)<.05&&d<1800&&c.cool<=0;
  if(!ok){if(c.bt>0)c.cool=.8;c.bt=0;continue}
  /* Sicherheitssperre: eigener Jet in der Schusslinie */
  const dir=aim.clone().sub(mw).normalize();
  if(P.st==='air'||P.st==='cat'){const dp=P.pos.clone().sub(mw);if(dp.length()<d+300&&dp.angleTo(dir)<.12){c.bt=0;continue}}
  c.bt+=dt;if(c.bt>2.6){c.bt=0;c.cool=1.2;continue}/* Feuerstoß höchstens 2,6 s, dann Pause */
  if(G.t-ciwsTalk>20){ciwsTalk=G.t;radio('Truman: Nahbereichsabwehr feuert!',4);say('Truman','CIWS engaging, stand clear!',true)}
  c.mz.copy(c.pit.localToWorld(V(0,.05,-2.5)));
  if(c.cd<=0){c.cd=.045;if(CWB.length<48){const q=dir.clone();q.x+=rnd(-.006,.006);q.y+=rnd(-.006,.006);q.z+=rnd(-.006,.006);CWB.push({p:c.mz.clone(),v:q.normalize().multiplyScalar(1100),t:0})}
   if(Math.random()<.5)puff(c.mz,'#ffe08a',.9,.07)}
  if(c.snd<=0){c.snd=.45;const cd=cam.position.distanceTo(mw),v=clamp(1.5*300/(cd+300),.03,1);noise(v,2600,.5);noise(v*.7,420,.55)}
  /* Trefferwirkung je halbe Sekunde, abhängig von Entfernung und Zielart */
  if(c.ev<=0){c.ev=.5;const f=c.tg,p=(CWK[f.kind]||.3)*clamp(1.15-d/1800,0,1);
   if(Math.random()<p){f.hp-=f.ship?2:1;puff(f.pos.clone().add(V(rnd(-3,3),rnd(-2,2),rnd(-3,3))),'#ffd66b',4,.4);if(f.hp<=0)ciwsKill(f)}}}
 /* Leuchtspur bewegen */
 let n=0;for(let i=CWB.length-1;i>=0;i--){const b=CWB[i];b.t+=dt;b.p.addScaledVector(b.v,dt);if(b.t>1.8||b.p.y<0){if(b.p.y<0&&b.t<1.8)puff(b.p.clone().setY(.5),'#e8eef2',2,.8);CWB.splice(i,1)}}
 for(const b of CWB){_cq.setFromUnitVectors(_cz,_cw1.copy(b.v).normalize());_cm.compose(b.p,_cq,_cs);CWT.setMatrixAt(n++,_cm)}
 CWT.count=n;if(n)CWT.instanceMatrix.needsUpdate=true}
const _cw1=V();
/* Sea Sparrow (RIM-7/ESSM) aus zwei Starter-Lafetten Mk 29 mit je 8 Zellen: Backbord vorn und Backbord achtern.
   Engagiert feindliche Flugzeuge und Marschflugkörper zwischen 1,8 und 5 km (spielerisch verkürzt), je Ziel höchstens eine Rakete, Starter schwenkt, Rakete steigt aus der Zelle,
   kippt ins Ziel und fliegt mit Zielverfolgung und Rauchspur; Annäherungszünder mit Trefferwahrscheinlichkeit je Zielart. */
const SSL=[],SSM=[];
{const st=[],mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15});
 for(const[x,z,s]of[[-44,-108,-1],[-26,152,-1]]){
  st.push(...box('#6f7a7f',x-s*1.6,DECK-3.6,z,8.5,.6,8,'#7d888d'),...box('#5d676d',x-s*3,DECK-8.5,z,1,5,1),...box('#9aa2a6',x,DECK-3,z,1.8,1.4,1.8));
  const yaw=new T.Group();yaw.position.set(x*SKX,DECK-1.6,z);yaw.add(new T.Mesh(mergeG([[new T.CylinderGeometry(1.1,1.2,.5,14).translate(0,.25,0),'#9aa2a6'],[new T.BoxGeometry(.4,1.6,1.4).translate(-1.6,1.2,0),'#c9cdcf'],[new T.BoxGeometry(.4,1.6,1.4).translate(1.6,1.2,0),'#c9cdcf']]),mat));
  const pit=new T.Group();pit.position.set(0,1.7,0);const cells=[[new T.BoxGeometry(2.6,1.4,4.4),'#d7dadb']];for(let k=0;k<8;k++)cells.push([new T.BoxGeometry(.5,.5,.06).translate(-.96+(k%4)*.64,(k<4?.33:-.33),-2.22),'#3b4043']);
  pit.add(new T.Mesh(mergeG(cells),mat));yaw.add(pit);shipU.add(yaw);shade(yaw);
  yaw.rotation.y=s>0?-Math.PI/2:Math.PI/2;SSL.push({yaw,pit,s,rest:yaw.rotation.y,n:8,cd:0,tg:null})}
 ship.add(mesh(st,shipMat,.4))}
const ssGeo=new T.CylinderGeometry(.11,.11,3.7,8).rotateX(Math.PI/2),ssMat=new T.MeshStandardMaterial({color:0xeeeeea,roughness:.5});
const SSK={cruise:.45,drone:.75,fighter:.55,hornet:.55};let ssTalk=-99;
function ssReset(){for(const m of SSM)drop(m.m);SSM.length=0;for(const l of SSL){l.n=8;l.cd=0;l.tg=null;l.yaw.rotation.y=l.rest;l.pit.rotation.x=0}}
function ssUp(dt){
 const far=cam.position.distanceToSquared(ship.position)>6.4e7;
 for(const l of SSL){l.yaw.visible=!far;l.cd-=dt;l.yaw.updateMatrixWorld();const mw=l.yaw.localToWorld(V(0,1.7,0));
  /* Ziel: feindlich, 2–10 km, nicht schon von einer Rakete verfolgt, nicht nahe am eigenen Jet */
  if(!l.tg||!foes.includes(l.tg)||l.tg.calm){l.tg=null;let bd=5000;for(const f of foes){if(f.calm||f.dive||f.ship||f.kind==='cargo'||f.kind==='drone'||f.ssShot)continue;const d=f.pos.distanceTo(mw);if(d<1800||d>=bd)continue;if(P&&P.st==='air'&&P.pos.distanceTo(f.pos)<1200)continue;bd=d;l.tg=f}}
  let wy=l.rest,wp=0;if(l.tg){const lo=shipU.worldToLocal(l.tg.pos.clone()).sub(l.yaw.position);wy=Math.atan2(-lo.x,-lo.z);wp=.75}
  let dy=wy-l.yaw.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));l.yaw.rotation.y+=clamp(dy,-1.2*dt,1.2*dt);l.pit.rotation.x+=clamp(wp-l.pit.rotation.x,-.8*dt,.8*dt);
  if(l.tg&&l.tg.ssShot)l.tg=null;if(l.tg&&l.n>0&&l.cd<=0&&Math.abs(dy)<.06&&Math.abs(wp-l.pit.rotation.x)<.05){l.n--;l.cd=7;const k=8-l.n,o=l.pit.localToWorld(V(-.96+((k-1)%4)*.64,(k<=4?.33:-.33),-2.4)),dir=o.clone().sub(l.pit.localToWorld(V(0,0,0))).normalize();
   const m=add(new T.Mesh(ssGeo,ssMat));m.position.copy(o);l.tg.ssShot=1;SSM.push({m,p:o.clone(),d:dir,v:40,t:0,tg:l.tg,sm:0});missileSnd(o,false);
   if(G.t-ssTalk>12){ssTalk=G.t;radio('Truman: Sea Sparrow abgefeuert!',4);say('Truman','Bird away, Sea Sparrow!',true)}l.tg=null}}
 for(let i=SSM.length-1;i>=0;i--){const s=SSM[i];s.t+=dt;s.v=Math.min(820,s.v+(s.t<3.5?260:0)*dt);
  const f=s.tg&&foes.includes(s.tg)?s.tg:null;if(f&&s.t>.6){const lead=f.pos.clone().addScaledVector(f.vel||V(),Math.min(4,f.pos.distanceTo(s.p)/Math.max(200,s.v))),want=lead.sub(s.p).normalize();const ang=s.d.angleTo(want),mx=(s.t<1.5?1.2:2.6)*dt;if(ang>1e-4)s.d.lerp(want,Math.min(1,mx/ang)).normalize()}
  s.p.addScaledVector(s.d,s.v*dt);s.m.position.copy(s.p);s.m.quaternion.setFromUnitVectors(V(0,0,-1),s.d);
  s.sm-=dt;if(s.sm<=0&&s.t<6){s.sm=.05;puff(s.p.clone().addScaledVector(s.d,-2.5),'#ffd8a0',.9,.12);puff(s.p.clone().addScaledVector(s.d,-3),'#eeeeea',1.6,2.6,V(rnd(-1,1),rnd(0,1.5),rnd(-1,1)))}
  let gone=s.t>16||s.p.y<1;if(f&&f.pos.distanceTo(s.p)<(f.kind==='cruise'?18:28)){gone=true;boom(s.p,8);if(Math.random()<(SSK[f.kind]||.65))ciwsKill(f);else radio('Truman: Sea Sparrow verfehlt.',3)}
  if(gone){drop(s.m);SSM.splice(i,1)}}}
