/* ---------- Lebendiges Flugdeck und VERTREP ----------
   KI-Jets rollen vom Aufzug 3 zu einem freien Bugkatapult, warten mit hochgeklapptem Strahlabweiser, starten mit Dampf und Nachbrenner.
   Deckpersonal läuft zwischen festen Punkten (Instanzen, ein Zeichenaufruf), ein Schlepper fährt an der Insel entlang.
   Versorgungsschiff steuerbord querab, ein Seahawk pendelt mit Lastnetz zur Truman und setzt Paletten am Bug ab (fern der Landebahn). */
const DL={init:0,t:0,ai:null,next:20,pal:[]};
function supplyShip(){const o=new T.Group(),L=210,B=16,HG='#7a858b',DG='#55606a';
 o.add(mesh([...hullF([[0,-L/2],[B*.7,-L*.36],[B,-L*.12],[B,L*.42],[B*.85,L/2],[-B*.85,L/2],[-B,L*.42],[-B,-L*.12],[-B*.7,-L*.36]],-7,12,'#4d565c',HG),
  /* Aufbau vorn, Brücke, Schornstein mit blau-gelbem Band */...box(HG,0,12,-62,26,14,22,'#8a959b'),...box('#8a959b',0,26,-64,22,5,16),...box('#1c2024',0,26.6,-72.1,20,1.6,.2),...box(DG,0,31,-60,4,5,4),...box('#2f5ca8',0,33,-60,4.1,1.2,4.1),...box('#e6c23a',0,34.2,-60,4.1,.6,4.1),
  /* Ladeluken und vier Kräne */...box(DG,0,12,-25,20,.6,26),...box(DG,0,12,10,20,.6,26),...box(DG,0,12,45,20,.6,26),
  ...[-38,-8,26,58].flatMap(z=>[...box('#c9a227',B*.6,12,z,1.2,13,1.2),...box('#c9a227',B*.6-5,23,z,11,.8,.8)]),
  /* Hubschrauberdeck achtern */...box('#3e464c',0,12,88,28,.4,28,'#40484e'),...box(HG,0,12,72,24,8,10,'#8a959b')],mat,.4));
 const pad=new T.Mesh(new T.CircleGeometry(8,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe8e6de,transparent:true,opacity:.6}));pad.position.set(0,12.45,88);o.add(pad);
 wake(o,B*3,420,L/2);shade(o);return o}
function deckInit(){DL.init=1;
 /* KI-Jet (ein Modell, wiederverwendet) */const j=jet(false);j.visible=false;S.add(j);DL.jm=j;
 /* Schlepper */const tug=mesh([...box('#d9b52a',0,0,0,2.4,1.1,4.2,'#e2c03a'),...box('#222',0,1.1,1.2,1.6,.5,1.2),...box('#111',-1.25,0,-1.3,.2,.6,.6),...box('#111',1.25,0,-1.3,.2,.6,.6),...box('#111',-1.25,0,1.3,.2,.6,.6),...box('#111',1.25,0,1.3,.2,.6,.6)]);tug.position.set(22,DECK,60);ship.add(tug);DL.tug={m:tug,a:V(22,DECK,58),b:V(22,DECK,104),k:0,dir:1,w:0};
 /* Versorgungsschiff steuerbord querab, gleicher Kurs */const sp=supplyShip(),pp=shipU.localToWorld(V(1250,0,-150));sp.position.set(pp.x,0,pp.z);sp.rotation.y=shipU.rotation.y;S.add(sp);DL.sup=sp;
 /* Seahawk für VERTREP */const h=heliModel();{const u=h.userData;if(u.sl){h.remove(u.sl);h.remove(u.sl.target);u.sl=null}}S.add(h);DL.h={m:h,st:'load',t:0,pal:null};
 const pad=sp.localToWorld(V(0,12.4,88));h.position.copy(pad).add(V(0,16,0));DL.pad=pad;
 const pal=()=>{const p=mesh([...box('#6a5a3a',0,0,0,1.8,.25,1.8),...box('#3f6a3a',0,.25,0,1.6,1.2,1.6,'#4a7a44')]);S.add(p);return p};DL.mkPal=pal;DL.h.pal=pal();
 DL.drop=toW(24,DECK,-38)}
function deckReset(){if(!DL.init)return;DL.ai=null;DL.jm.visible=false;DL.next=15+Math.random()*15}
function aiCat(){const pc=(P&&(P.st==='deck'||P.st==='cat'))?CAT1.n:0;const c=pc===1?CATS[1]:pc===2?CATS[0]:(DL.alt=!DL.alt)?CATS[0]:CATS[1];return c}
function deckLife(dt){if(!DL.init)deckInit();DL.t+=dt;const near=cam.position.distanceToSquared(ship.position)<8.1e7;
 /* Strahlabweiser */for(const c of CATS){const want=(P&&P.st==='deck'&&CAT1===c)||(DL.ai&&DL.ai.cat===c&&(DL.ai.st==='hold'||DL.ai.st==='run'))?1:0,u=c.jbd.userData;u.up+=clamp(want-u.up,-dt*.6,dt*.6);c.jbd.rotation.x=-.95*u.up}
 /* Personal nur in Kameranähe (< 2 km) zeichnen */{const cn=cam.position.distanceToSquared(ship.position)<4e6;crewIM.visible=cn;if(crewIM2)crewIM2.visible=cn}
 /* Startteam am gewählten Katapult */launchCrew(dt);
 /* Personal: Läufer gehen zwischen zwei Punkten, alle wippen leicht */if(near&&crewIM){const m=new T.Matrix4(),q=new T.Quaternion(),one=V(1,1,1);
  CREW.forEach((c,k)=>{if(c.b){c.t-=dt;if(c.t<0){const tg=c.go?c.a:c.b,d=tg.clone().sub(c.p);d.y=0;const L=d.length();if(L<.3){c.go=1-c.go;c.t=3+Math.random()*6}else{c.h=Math.atan2(-d.x,-d.z);c.p.addScaledVector(d.normalize(),Math.min(L,1.5*dt))}}}
   c.ph+=dt*(c.b&&c.t<0?7:1.2);const bob=c.b&&c.t<0?Math.abs(Math.sin(c.ph))*.06:0;q.setFromAxisAngle(V(0,1,0),c.h+(c.b?0:Math.sin(c.ph*.3)*.3));const p=c.p.clone();p.y+=bob;m.compose(p,q,one);crewPut(k,m,c.b&&c.t<0,c.ph)});crewFlush()}
 /* Schlepper */{const t=DL.tug;if(t.w>0)t.w-=dt;else{const tg=t.dir>0?t.b:t.a,d=tg.clone().sub(t.m.position);const L=d.length();if(L<.5){t.dir*=-1;t.w=8}else{t.m.position.addScaledVector(d.normalize(),Math.min(L,2.2*dt));t.m.rotation.y=Math.atan2(-d.x,-d.z)}}}
 /* Ferne Objekte ausblenden */DL.sup.visible=cam.position.distanceToSquared(DL.sup.position)<6.4e7;
 /* KI-Starts */aiUp(dt);if(DL.ai)DL.jm.visible=cam.position.distanceToSquared(DL.jm.position)<4.9e7;
 /* VERTREP */vertUp(dt,near)}
function aiUp(dt){const j=DL.jm;
 if(!DL.ai){DL.next-=dt;if(DL.next>0)return;const c=aiCat();if(!c){DL.next=10;return}
  const pts=[V(30,DECK,77),V(18,DECK,10),V(18,DECK,-40),V(c.x,DECK,-62),V(c.x,DECK,c.z)].map(p=>toW(p.x,DECK+2.5,p.z));DL.ai={cat:c,st:'taxi',pts,i:1,t:0,v:0,pos:pts[0].clone(),yaw:Math.atan2(-(pts[1].x-pts[0].x),-(pts[1].z-pts[0].z))};j.visible=true}
 const a=DL.ai;a.t+=dt;const ab=j.userData.ab;
 if(a.st==='taxi'){const tg=a.pts[a.i],d=tg.clone().sub(a.pos);d.y=0;const L=d.length();if(L<.6){a.i++;if(a.i>=a.pts.length){a.st='hold';a.t=0;a.pos.copy(a.c0=a.cat.start).setY(DECK+2.5)}}else{const want=Math.atan2(-d.x,-d.z);let dy=want-a.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.yaw+=clamp(dy,-.6*dt,.6*dt);a.pos.addScaledVector(V(-Math.sin(a.yaw),0,-Math.cos(a.yaw)),Math.min(L,(L<12?2.5:4.5)*dt))}}
 else if(a.st==='hold'){let dy=a.cat.yaw-a.yaw;a.yaw+=clamp(Math.atan2(Math.sin(dy),Math.cos(dy)),-.5*dt,.5*dt);if(a.t>7){a.st='run';a.t=0;a.v=0;if(cam.position.distanceTo(a.pos)<2500){const v=clamp(500/(cam.position.distanceTo(a.pos)+200),.05,.9);noise(v,700,2.6);noise(v*.6,180,3)}}}
 else if(a.st==='run'){a.v+=a.cat.acc*dt;a.pos.addScaledVector(a.cat.dir,a.v*dt);if(Math.random()<.6)puff(a.pos.clone().addScaledVector(a.cat.dir,-rnd(4,16)).setY(DECK+.6),'#f4f4f0',2.2,1.4,V(rnd(-1.5,1.5),rnd(.5,2),rnd(-1.5,1.5)));if(a.pos.clone().sub(a.c0).dot(a.cat.dir)>a.cat.L){a.st='fly';a.t=0;a.p=.02}}
 else if(a.st==='fly'){a.v=Math.min(175,a.v+14*dt);a.p=Math.min(.2,a.p+.05*dt);a.pos.addScaledVector(V(-Math.sin(a.yaw)*Math.cos(a.p),Math.sin(a.p),-Math.cos(a.yaw)*Math.cos(a.p)),a.v*dt);if(a.t>28){j.visible=false;DL.ai=null;DL.next=45+Math.random()*35;return}}
 j.position.copy(a.pos);j.rotation.set(a.st==='fly'?a.p:0,a.yaw,0,'YXZ');
 if(ab){const k=a.st==='run'||a.st==='fly'||(a.st==='hold'&&a.t>4)?1:0;ab.visible=k>0;for(const g of ab.children)if(g.material){g.material.opacity=k*(.8+.2*Math.random())}}}
function vertUp(dt,near){const H=DL.h,m=H.m,u=m.userData;m.visible=cam.position.distanceToSquared(m.position)<4.9e7;u.rot.rotation.y+=dt*28;u.tr.rotation.x+=dt*40;if(u.trot)u.trot.rotation.x+=dt*60;if(u.sl)u.sl.intensity=0;H.t+=dt;
 const pad=DL.pad,drop=DL.drop,cabLen=H.st==='drop'?Math.min(14,4+H.t*3):H.pal?10:5;u.cab.scale.y=cabLen;
 if(H.st==='load'){m.position.lerp(pad.clone().add(V(0,16,0)),Math.min(1,dt*.8));m.rotation.x*=.9;if(H.t>7){H.st='go';H.t=0;if(!H.pal)H.pal=DL.mkPal()}}
 else if(H.st==='go'){const tg=drop.clone();const d=Math.hypot(m.position.x-tg.x,m.position.z-tg.z),alt=d>250?DECK+70:DECK+24;m.position.y+=clamp(alt-m.position.y,-6*dt,6*dt);const sp=d<200?Math.max(4,d*.15):38;steer(m,tg,sp,dt,.5);m.rotation.x=-clamp(sp/38,0,1)*.16;if(d<5){H.st='drop';H.t=0}}
 else if(H.st==='drop'){m.rotation.x*=.9;m.position.y+=clamp(DECK+16.5-m.position.y,-3*dt,3*dt);if(H.t>4&&H.pal){const p=H.pal;p.position.copy(drop).add(V(rnd(-4,4),.05,rnd(-4,4)));DL.pal.push({m:p,t:0});H.pal=null;radio('Truman: VERTREP-Palette an Deck.',3)}if(H.t>6.5){H.st='back';H.t=0}}
 else if(H.st==='back'){const d=Math.hypot(m.position.x-pad.x,m.position.z-pad.z),alt=d>250?DECK+60:pad.y+16;m.position.y+=clamp(alt-m.position.y,-6*dt,6*dt);const sp=d<200?Math.max(4,d*.15):40;steer(m,pad,sp,dt,.5);m.rotation.x=-clamp(sp/40,0,1)*.16;if(d<4){H.st='load';H.t=0}}
 if(H.pal){const e=m.localToWorld(u.cab.position.clone().add(V(0,-cabLen,0)));H.pal.position.copy(e).add(V(0,-1.4,0))}
 /* abgesetzte Paletten werden nach einer Weile vom Deckpersonal weggeräumt */for(let i=DL.pal.length-1;i>=0;i--){const p=DL.pal[i];p.t+=dt;if(p.t>45){drop2(p.m);DL.pal.splice(i,1)}}}
function drop2(o){if(o.parent)o.parent.remove(o);o.traverse(x=>{if(x.geometry)x.geometry.dispose()})}

/* ---------- Startteam: Einweiser (gelb) vor dem Jet, Shooter seitlich am Katapult ----------
   Schub unter 80 %: Einweiser winkt ein, Shooter steht. Schub voll: Shooter grüßt 1,2 s, dann Startzeichen (Arm nach vorn).
   Während des Katapultstarts und 4 s danach bleibt das Zeichen; sonst ist das Team nicht zu sehen. */
const LCH={t:0,ready:0,launchT:-99};
function launchCrew(dt){const HS=window.__crewHS;if(!HS)return;const D=CREW[HS.DIR],Sh=CREW[HS.SHO],c=CAT1,onDeck=P&&(P.st==='deck'||P.st==='cat');
 if(P&&P.st==='cat')LCH.launchT=G.t;const after=G.t-LCH.launchT<4;
 if(!c||!(onDeck||after)||G.mode!=='fly'){D.hide=Sh.hide=true;D.sig=false;Sh.spose=null;LCH.ready=0;LCH.said=0;return}D.hide=Sh.hide=false;
 const fx=-Math.sin(c.a),fz=-Math.cos(c.a),side=[1,-1,1,-1][c.n-1],px=-fz*side,pz=fx*side;
 D.p.set(c.x+fx*34+px*5,DECK,c.z+fz*34+pz*5);D.h=Math.atan2(fx,fz);/* schaut zum Jet zurück */
 Sh.p.set(c.x+fx*9+px*14,DECK,c.z+fz*9+pz*14);Sh.h=Math.atan2(-fx,-fz);/* schaut in Startrichtung */
 if(P.st==='deck'&&P.thr<.8){D.sig=true;Sh.spose=null;LCH.ready=0;LCH.said=0}
 else{D.sig=false;if(P.st==='deck'){if(!LCH.ready)LCH.ready=G.t;const w=G.t-LCH.ready;Sh.spose=w<1.6?'salute':'point';if(w>=1.6&&!LCH.said){LCH.said=1;say('Shooter','Hornet, you are ready. Launch.',false)}}else Sh.spose='point'}
 D.b=null;Sh.b=null}
