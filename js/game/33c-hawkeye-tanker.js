/* ---------- E-2 Hawkeye und Luftbetankung ----------
   E-2 Hawkeye (selbst gebautes Modell nach Maßen: Länge 17,6 m, Spannweite 24,6 m, Radarscheibe 7,3 m): startet abwechselnd mit der
   KI-Hornet vom Katapult; ein zweiter Hawkeye kreist als Luftraumüberwachung in 4,5 km Höhe um die Truman. Je Modell 4 Zeichenaufrufe.
   Luftbetankung wie bei der Navy üblich: eine F/A-18 als Tanker („Texaco“) mit Tankbehälter unter dem Rumpf, Schlauch und Fangkorb.
   Neuer Einsatz „Luftbetankung“: aufschließen, Tankstutzen in den Korb, Position halten, bis 2500 kg übernommen sind, dann landen. */
function hawkeye(){const g=new T.Group(),G1='#aeb6bc',G2='#8f989e',D1='#4a5359',W='#1f2427',F=[];
 /* Rumpf mit Bug und Heck */F.push(...box(G1,0,.95,-.6,2.1,2.25,11.4,'#b9c0c5'),...box(G1,0,1.15,-7.2,1.7,1.85,1.9),...box(G2,0,1.45,-8.6,1.2,1.25,1.1),...box(G1,0,1.4,6.1,1.5,1.45,3.6));
 F.push(...box(W,0,2.55,-7.4,1.55,.5,1.5));/* Cockpitscheiben */
 /* Schulterdecker mit Triebwerksgondeln */F.push(...box(G1,0,3.15,-1.4,24.6,.36,2.7,'#bfc6cb'),...box(G2,0,3.1,-1.4,7,.42,3.1));
 for(const s of[-1,1]){F.push(...box(G1,s*4.25,1.85,-2.6,1.25,1.5,5.4),...box(D1,s*4.25,1.95,-5.35,.9,1.1,.25),...box(G2,s*4.25,1.55,.4,.9,.8,1.6));
  /* Hauptfahrwerk */F.push(...box(D1,s*4.25,.45,-1.6,.25,1.4,.25),...box('#151719',s*4.25,0,-1.6,.42,.9,.9))}
 /* Bugfahrwerk */F.push(...box(D1,0,.4,-6.9,.2,1.1,.2),...box('#151719',0,0,-6.9,.36,.7,.7));
 /* Höhenleitwerk mit vier Seitenflossen (Hawkeye-typisch) */F.push(...box(G1,0,2.05,7.35,7.9,.24,1.7));for(const x of[-3.95,-1.55,1.55,3.95])F.push(...box(G1,x,2.05,7.45,.22,Math.abs(x)>3?3.3:2.6,1.55,'#c5ccd0'));
 /* Stützen der Radarscheibe */F.push(...box(G2,0,2.1,1.0,.35,2.75,.5),...box(G2,0,2.1,2.6,.35,2.75,.5));
 g.add(mesh(F));
 const dome=new T.Mesh(new T.CylinderGeometry(3.66,3.66,.76,28),new T.MeshStandardMaterial({color:0xb8bfc4,roughness:.55}));dome.position.set(0,5.2,1.8);g.add(dome);
 const stripe=mesh([...box('#2a2f33',0,.37,0,7.2,.04,.6)]);stripe.position.y=-.37;dome.add(stripe);
 const props=[];for(const s of[-1,1]){const pg=new T.Group(),B=[];for(let k=0;k<8;k++){const a=k/8*Math.PI*2,o=new T.Object3D();o.rotation.z=a;o.updateMatrix();for(const f of box('#3b4146',0,.18,0,.22,1.85,.06))B.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrix).toArray())])}
  pg.add(mesh(B));pg.position.set(s*4.25,2.5,-5.5);g.add(pg);props.push(pg)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});/* Ursprung wie bei der Hornet 2,5 m über den Rädern */g.position.y=-2.5;const w=new T.Group();w.add(g);w.userData={dome,props};return w}
/* Tanker: F/A-18 mit Tankbehälter, Schlauch und Korb */
function tankerModel(){const g=jet(false);if(g.userData.legs)g.userData.legs.visible=false;const pod=mesh([...box('#c9ced2',0,-.45,-.3,.75,.75,5.2,'#d3d8db'),...box('#e8b23a',0,-.45,2.4,.5,.5,.5)]);pod.position.set(0,-.3,.5);g.add(pod);
 const hose=new T.Mesh(new T.CylinderGeometry(.07,.07,1,6).translate(0,.5,0).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x2a2c2e,roughness:.7}));g.add(hose);
 const dr=new T.Group(),cone=new T.Mesh(new T.CylinderGeometry(.42,.32,.55,12,1,true).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xe5e8ea,roughness:.5,side:T.DoubleSide}));
 const ring=new T.Mesh(new T.TorusGeometry(.42,.06,6,16),new T.MeshStandardMaterial({color:0x2b2f33}));ring.position.z=.28;const hub=new T.Mesh(new T.CylinderGeometry(.14,.18,.5,8).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x8a9196,metalness:.5,roughness:.4}));hub.position.z=-.25;
 const lit=new T.Mesh(new T.TorusGeometry(.44,.025,4,16),new T.MeshBasicMaterial({color:0xbfffa8,toneMapped:false}));lit.position.z=.3;dr.add(cone,ring,hub,lit);g.add(dr);
 g.userData.tk={pod,hose,dr,lit,root:V(0,-.75,3.4)};return g}
/* ---------- Hawkeye auf dem Deck und im Orbit ---------- */
const HK={m:null,o:null,a:0,init:0};
function hkInit(){if(HK.init||!DL.init)return;HK.init=1;HK.m=hawkeye();HK.m.visible=false;S.add(HK.m);DL.jet0=DL.jm;HK.o=hawkeye();S.add(HK.o);HK.a=Math.random()*6.28}
{const a0=aiUp;aiUp=function(dt){hkInit();if(HK.init&&!DL.ai&&DL.next-dt<=0){/* nächster Start: abwechselnd Hornet und Hawkeye */DL.hk=!DL.hk;const nj=DL.hk?HK.m:DL.jet0;if(DL.jm!==nj){DL.jm.visible=false;DL.jm=nj}}
 a0(dt);const a=DL.ai;if(a&&DL.jm===HK.m){if(a.st==='fly'){a.v=Math.min(a.v,92);a.p=Math.min(a.p,.09)}const u=HK.m.userData,k=a.st==='taxi'?6:a.st==='hold'?14:30;for(const p of u.props)p.rotation.z+=dt*k;u.dome.rotation.y+=dt*(a.st==='fly'?.63:0)}}}
function hkOrbit(dt){if(!HK.o)return;HK.a+=dt*92/12000;const c=ship.position,o=HK.o,x=c.x+Math.cos(HK.a)*12000,z=c.z+Math.sin(HK.a)*12000;o.position.set(x,4500,z);o.rotation.set(0,-HK.a,-.22,'YXZ');
 const vis=cam.position.distanceToSquared(o.position)<2.25e8;o.visible=vis;if(vis){const u=o.userData;for(const p of u.props)p.rotation.z+=dt*30;u.dome.rotation.y+=dt*.63}}
/* ---------- Luftbetankung ---------- */
const TK={m:null,pos:V(),yaw:0,v:140,st:'',con:0,gave:0,need:2500,dr:V(),drV:V(),rest:V(),probe:V(),pLoc:null,warnT:0,t:0,cd:0};
function tkProbeLocal(){/* Tankstutzen rechts vorn am Bug des eigenen Jets, aus der Modellgröße bestimmt */const q=own.quaternion.clone(),p=own.position.clone();own.quaternion.identity();own.position.set(0,0,0);own.updateMatrixWorld(true);
 const bo=own.userData.body||own,b=new T.Box3().setFromObject(bo);own.quaternion.copy(q);own.position.copy(p);own.updateMatrixWorld(true);return V(.6,b.min.y+(b.max.y-b.min.y)*.62,b.min.z*.84)}
function tkProbeMesh(on){if(!own.userData.probe){const m=mesh([...box('#9aa2a8',0,0,0,.12,.12,1.6),...box('#3a3f43',0,-.04,-.8,.2,.2,.18)]);own.add(m);own.userData.probe=m}const m=own.userData.probe;if(on){TK.pLoc=TK.pLoc||tkProbeLocal();m.position.copy(TK.pLoc).add(V(0,0,.7))}m.visible=!!on}
function tkStart(){if(!TK.m){TK.m=tankerModel();S.add(TK.m)}TK.m.visible=true;const f=fwd(P.q);TK.yaw=Math.atan2(f.x,-f.z);TK.pos.copy(P.pos).addScaledVector(V(f.x,0,f.z).normalize(),1400).setY(P.pos.y+180);TK.v=140;TK.st='join';TK.con=0;TK.gave=0;TK.t=0;
 TK.rest.set(0,-4.2,TK.m.userData.tk.root.z+16);TK.dr.copy(TK.rest);TK.drV.set(0,0,0);TK.lastZ=undefined;TK.cd=0;tkProbeMesh(true)}
function tkStop(){if(TK.m)TK.m.visible=false;TK.st='';tkProbeMesh(false)}
function tkUp(dt){if(!TK.st||!TK.m)return;TK.t+=dt;const m=TK.m,u=m.userData.tk;
 /* Tanker fliegt geradeaus, leichte Böen */TK.pos.x+=Math.sin(TK.yaw)*TK.v*dt;TK.pos.z-=Math.cos(TK.yaw)*TK.v*dt;m.position.copy(TK.pos);m.rotation.set(0,-TK.yaw,Math.sin(TK.t*.3)*.015,'YXZ');m.updateMatrixWorld();
 /* Ruhelage des Korbs: 16 m hinter und 3,5 m unter dem Behälter, leicht pendelnd */const tw=(G.windV?G.windV.length():5)*.02+.12;TK.rest.set(Math.sin(TK.t*1.1)*tw+Math.sin(TK.t*2.7)*tw*.4,-4.2+Math.sin(TK.t*.8)*tw*.6,u.root.z+16);
 const pw=own.localToWorld(TK.pLoc?TK.pLoc.clone():V()),pl=m.worldToLocal(pw.clone());/* Tankstutzen in Tanker-Koordinaten */
 if(TK.con){/* angekoppelt: Korb sitzt auf dem Stutzen; Schlauch spult nach, solange der Stutzen 6 m um die Ruhelage bleibt */TK.dr.copy(pl);const off=pl.clone().sub(TK.rest);
  if(off.length()>6.5||off.z>3){TK.con=0;TK.cd=3;say('Texaco 5-1','Disconnect, disconnect.');radio('Abgerissen! Zurück hinter den Korb und neu ansetzen.',4);vib&&vib(80)}
  else{const r=Math.min(TK.need-TK.gave,65*dt);TK.gave+=r;P.fuel=Math.min(4900,P.fuel+r);if(TK.gave>=TK.need){TK.con=0;TK.st='done';say('Texaco 5-1',`${CS}, you received two point five, cleared to disconnect, good luck.`);vib&&vib([40,40,40])}}}
 else{/* frei hängend: federnd zur Ruhelage */const k=TK.dr.clone().sub(TK.rest);TK.drV.addScaledVector(k,-6*dt).multiplyScalar(Math.pow(.2,dt));TK.dr.addScaledVector(TK.drV,dt);
  /* Bugwelle des eigenen Jets drückt den Korb kurz vor dem Kontakt weg */const dd=pl.distanceTo(TK.dr);if(dd<4&&dd>1)TK.dr.addScaledVector(TK.dr.clone().sub(pl).normalize(),dt*.35*(4-dd));
  TK.cd-=dt;if(TK.st==='pre'){const vr=pl.z-(TK.lastZ??pl.z);const close=-vr/dt;if(dd<(opt.fm==='easy'?2.4:1.4)&&close>.3&&close<4.5&&TK.cd<0){TK.con=1;beep(1200,.08,.05);say('Texaco 5-1',`${CS}, contact, fuel flowing.`);radio('Kontakt! Position halten, bis 2500 kg übernommen sind.',5);vib&&vib(60)}
   else if(dd<1.8&&close>=4.5&&TK.cd<0){TK.cd=2;radio('Zu schnell! Der Korb ist abgeprallt. Nur 1–3 m/s schneller als der Tanker.',4);TK.drV.set(rnd(-2,2),rnd(1,2),2)}}}
 TK.lastZ=pl.z;
 /* Schlauch und Korb zeichnen */u.dr.position.copy(TK.dr);u.dr.lookAt(m.localToWorld(TK.dr.clone().multiplyScalar(2).sub(u.root)));const hv=TK.dr.clone().sub(u.root),hl=hv.length();u.hose.position.copy(u.root);u.hose.scale.set(1,1,hl);u.hose.lookAt(m.localToWorld(TK.dr.clone()));
 u.lit.visible=(DK[G.env]??0)>.3||TK.con;u.lit.material.color.setHex(TK.con?0x7dff6a:0xffc45a);
 /* Zusammenstoß mit dem Tanker */const body=m.worldToLocal(P.pos.clone());if(Math.abs(body.x)<5.5&&Math.abs(body.y)<2.2&&Math.abs(body.z)<9&&P.st==='air'){crash&&crash('Zusammenstoß mit dem Tanker');return}
 TK.st=TK.st==='done'?'done':pl.distanceTo(TK.rest)<60?'pre':'join'}
function tkInfo(){const m=TK.m,pl=m.worldToLocal(own.localToWorld(TK.pLoc?TK.pLoc.clone():V())),d=pl.clone().sub(TK.dr);const cl=P.v-TK.v;
 return `Korb: ${Math.round(Math.max(0,d.z))} m · Annäherung ${cl>=0?'+':''}${cl.toFixed(1)} m/s · seitlich ${(-d.x).toFixed(1)} m · Höhe ${(-d.y).toFixed(1)} m`}
MIS.push({id:'tank',sec:'W',n:'Luftbetankung',env:'mittag',d:'Hinter dem Tanker „Texaco“ aufschließen, Tankstutzen in den Korb, 2500 kg tanken, dann landen.',
 b:'Dein Treibstoff reicht nicht mehr bis zur Truman. Über der Bucht wartet „Texaco 5-1“, eine F/A-18 mit Tankbehälter, Schlauch und Fangkorb.\nSchließ von hinten auf, bring den Tankstutzen rechts vorn am Bug genau hinter den Korb und fahr mit 1–3 m/s mehr als der Tanker hinein. Halte danach die Position, bis 2500 kg übernommen sind.\nZu schnell prallt der Korb ab; zu weit nach vorn oder zur Seite reißt die Verbindung. Danach auf der Truman landen.',
 go(){P.st='air';P.gear=false;P.born=-99;P.pos.set(-3000,4300,9000);P.v=150;P.vel=null;P.thr=.55;P.q.setFromEuler(new T.Euler(0,0,0,'YXZ'));P.fuel=650;btns();tkStart();G.home=false;
  goal('Zum Tanker aufschließen');radio('Bingo Fuel! Texaco 5-1 liegt 1,4 km vor dir, 180 m höher. Aufschließen und betanken.',9);setTimeout(()=>G.mode==='fly'&&say('Texaco 5-1',`${CS}, Texaco five-one, basket is out, cleared pre-contact.`),3500)},
 up(dt){if(!TK.st)return;tkUp(dt);if(G.mode!=='fly')return;if(TK.st==='done'){if(!G.home){tkProbeMesh(false);home(`Getankt: ${Math.round(TK.gave)} kg. Sauber geflogen.`);setTimeout(()=>{if(TK.st==='done'){TK.m.visible=false;TK.st=''}},60000)}return}
  goal(TK.con?`Tanken: ${Math.round(TK.gave)} / ${TK.need} kg · Position halten`:TK.st==='pre'?tkInfo():`Zum Tanker: ${(P.pos.distanceTo(TK.pos)/1000).toFixed(1)} km`);
  if(P.fuel<=0&&!TK.con)return end(false,'Treibstoff alle. Die Hornet ist ins Meer gestürzt.')}});
/* in den Spielablauf einhängen */{const f0=fly;fly=function(dt){f0(dt);try{if(DL.init)hkOrbit(dt)}catch(e){}}}
{const mn=menu;menu=function(){tkStop();return mn.apply(this,arguments)}}
window.__hk={HK,TK,hawkeye,tkInfo};
