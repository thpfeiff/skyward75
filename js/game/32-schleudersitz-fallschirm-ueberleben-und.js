/* ---------- Schleudersitz, Fallschirm, Überleben und Rettung ---------- */
const ESC=ESC_;
function limbM(a,b,r1,r2,m){const A=V(...a),B=V(...b),d=B.clone().sub(A),c=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),10,1),m);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return c}
/* Pilot/Besatzung: Rumpf mit Schultern, Gurtzeug und Westentaschen, Hals, Helm mit Visier und Sauerstoffmaske,
   Arme aus Ober- und Unterarm mit Handschuh, Beine aus Ober- und Unterschenkel mit Knie und Stiefel. Gelenke wie bisher (aL, aR, lL, lR). */
function pilotModel(suit=0x55603f){const L=c=>new T.Color(c).convertSRGBToLinear(),g=new T.Group(),sm=new T.MeshStandardMaterial({color:L(suit),roughness:.92}),hm=new T.MeshStandardMaterial({color:L(0xcfcfc6),roughness:.35,metalness:.1}),vm=new T.MeshStandardMaterial({color:L(0x0e1113),roughness:.05,metalness:.85}),gm=new T.MeshStandardMaterial({color:L(0x2a2420),roughness:.8}),bm=new T.MeshStandardMaterial({color:L(0x1e2022),roughness:.7}),hv=new T.MeshStandardMaterial({color:L(0x3b3f33),roughness:.85}),sk=new T.MeshStandardMaterial({color:L(0xc28f6e),roughness:.7});
  /* Rumpf: Becken schmaler, Brust breiter */g.add(limbM([0,-.38,0],[0,-.05,0],.15,.17,sm));g.add(limbM([0,-.05,0],[0,.2,0],.17,.2,sm));{const sh=new T.Mesh(new T.SphereGeometry(.2,12,8),sm);sh.scale.set(1.25,.55,.8);sh.position.y=.2;g.add(sh)}
  /* Weste mit Taschen und Gurtzeug */{const v=new T.Mesh(new T.CylinderGeometry(.205,.185,.34,12,1,true),hv);v.position.y=.03;g.add(v);for(const[x,y]of[[-.1,-.02],[.1,-.02],[-.1,.1],[.1,.1]]){const pk=new T.Mesh(new T.BoxGeometry(.09,.09,.05),hv);pk.position.set(x,y,-.2);g.add(pk)}
   for(const s of[-1,1]){const st=limbM([s*.12,.22,-.15],[s*.06,-.3,-.17],.018,.018,bm);g.add(st)}g.add(limbM([-.17,-.3,-.05],[.17,-.3,-.05],.022,.022,bm))}
  /* Hals, Kopf mit Helm, Visier, Maske */g.add(limbM([0,.24,0],[0,.31,0],.06,.06,sk));const h=new T.Mesh(new T.SphereGeometry(.145,16,12),hm);h.position.y=.4;h.scale.set(1,1.05,1.08);g.add(h);
  const v=new T.Mesh(new T.SphereGeometry(.15,16,10,-Math.PI/2-1.0,2.0,1.05,.7),vm);v.position.y=.4;g.add(v);{const mk=new T.Mesh(new T.CylinderGeometry(.045,.06,.09,10).rotateX(Math.PI/2),bm);mk.position.set(0,.33,-.13);g.add(mk)}
  const vest=new T.Mesh(new T.TorusGeometry(.2,.075,8,18),new T.MeshStandardMaterial({color:L(0xffb21a),roughness:.6}));vest.rotation.x=Math.PI/2;vest.position.y=.16;vest.visible=false;g.add(vest);
  const arm=s=>{const a=new T.Group();a.position.set(s*.24,.16,0);a.add(limbM([0,0,0],[s*.02,-.3,.02],.062,.052,sm));const e=new T.Group();e.position.set(s*.02,-.3,.02);e.rotation.x=-.25;e.add(limbM([0,0,0],[0,-.27,0],.05,.042,sm));const hd=new T.Mesh(new T.SphereGeometry(.052,8,6),gm);hd.scale.set(1,1.3,.8);hd.position.y=-.31;e.add(hd);a.add(e);g.add(a);return a};
  const leg=s=>{const l=new T.Group();l.position.set(s*.1,-.38,0);l.add(limbM([0,0,0],[0,-.44,-.02],.085,.068,sm));const k=new T.Mesh(new T.SphereGeometry(.07,8,6),sm);k.position.set(0,-.44,-.02);l.add(k);l.add(limbM([0,-.44,-.02],[0,-.84,0],.066,.052,sm));
   const b=new T.Mesh(new T.BoxGeometry(.11,.12,.27),bm);b.position.set(0,-.89,-.05);l.add(b);g.add(l);return l};
  g.userData={aL:arm(-1),aR:arm(1),lL:leg(-1),lR:leg(1),vest};shade(g);return g}
function seatModel(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0x2b2e30,roughness:.7,metalness:.3}),y=new T.MeshStandardMaterial({color:0xd8b12a,roughness:.6});
  g.add(new T.Mesh(new T.BoxGeometry(.55,1.15,.22).translate(0,.55,.25),m));g.add(new T.Mesh(new T.BoxGeometry(.5,.14,.55).translate(0,-.02,-.02),m));g.add(new T.Mesh(new T.BoxGeometry(.42,.3,.25).translate(0,1.2,.25),m));
  g.add(new T.Mesh(new T.BoxGeometry(.06,.18,.06).translate(0,.1,-.3),y));for(const s of[-1,1])g.add(new T.Mesh(new T.BoxGeometry(.06,1.2,.08).translate(s*.3,.5,.38),m));shade(g);return g}
function chuteModel(){const g=new T.Group(),R0=4.6,geo=new T.SphereGeometry(R0,28,8,0,Math.PI*2,0,1.15),col=[],p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=Math.floor((a+Math.PI)/(Math.PI*2)*14)%2;const c=new T.Color(k?'#f4efe6':'#e8631f').convertSRGBToLinear();col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.scale(1,.55,1);const can=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));can.castShadow=true;g.add(can);
  const sw=new T.Group();g.add(sw);const L=[],rim=R0*Math.sin(1.15),ry=R0*Math.cos(1.15)*.55;for(let k=0;k<14;k++){const a=k/14*Math.PI*2;L.push(Math.cos(a)*rim,ry,Math.sin(a)*rim,(k%2?.12:-.12),-7.0,0)}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(L,3));const lines=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xd8d4c8,transparent:true,opacity:.85}));sw.add(lines);
  g.userData={can,sw,lines};return g}
function raftModel(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xffb21a,roughness:.7});const t=new T.Mesh(new T.TorusGeometry(.85,.2,8,20),m);t.rotation.x=Math.PI/2;g.add(t);const f=new T.Mesh(new T.CircleGeometry(.85,20).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x3a3326,roughness:.9}));f.position.y=-.05;g.add(f);shade(g);return g}
/* RHIB (Festrumpf-Schlauchboot, 7 m): V-Rumpf, umlaufender Schlauchkragen, Steuerkonsole mit Scheibe, Radarbügel mit Blaulicht,
   zwei Außenborder, Besatzung in Rettungswesten auf Sitzbänken */
function rhibModel(){const g=new T.Group(),Lc=c=>new T.Color(c).convertSRGBToLinear(),o=new T.MeshStandardMaterial({color:Lc(0xd9541a),roughness:.75}),h=new T.MeshStandardMaterial({color:Lc(0x6b7378),roughness:.55});
  /* V-Rumpf aus Ellipsenschnitten (unten spitz) */g.add(part(ell('#3b4043','#59626a',[[-3.4,.1,.1,.15],[-2.9,.75,.45,.1,1.4],[-1.5,1.05,.55,.05,1.6],[1.5,1.05,.55,.05,1.6],[3.2,1.0,.5,.05,1.5]],12),mat));
  /* Schlauchkragen als Röhre */{const pts=[[-.95,3.0],[.95,3.0],[1.05,1.5],[1.05,-1.5],[.75,-2.9],[0,-3.45],[-.75,-2.9],[-1.05,-1.5],[-1.05,1.5]].map(([x,z])=>V(x,.32,z));const cu=new T.CatmullRomCurve3(pts,true);const t=new T.Mesh(new T.TubeGeometry(cu,48,.3,10,true),o);g.add(t);
   const st=new T.Mesh(new T.TubeGeometry(cu,48,.305,10,true),new T.MeshStandardMaterial({color:Lc(0x2b2d2f),roughness:.8}));st.scale.set(1.002,.25,1.002);st.position.y=.24;g.add(st)}
  g.add(mesh([/* Deck */...box('#4a5055',0,.12,0,1.7,.08,6,'#3e4448'),/* Konsole */...box('#d9dcdc',0,.2,-.5,.8,.9,.9,'#c9cccc'),...box('#1a2328',0,1.1,-.92,.75,.38,.04),/* Sitzbänke */...box('#202326',0,.2,.6,.6,.55,.7),...box('#202326',0,.2,1.5,.6,.55,.7),
   /* Radarbügel */...box('#c9cccc',-.7,.2,1.0,.08,1.9,.08),...box('#c9cccc',.7,.2,1.0,.08,1.9,.08),...box('#c9cccc',0,2.08,1.0,1.48,.08,.08),...box('#e8e8e2',0,2.16,1.0,.5,.12,.5),
   /* Außenborder */...box('#1d1f21',-.38,.0,3.25,.4,1.1,.5,'#2a2d30'),...box('#1d1f21',.38,.0,3.25,.4,1.1,.5,'#2a2d30'),...box('#141516',-.38,-.6,3.35,.12,.7,.18),...box('#141516',.38,-.6,3.35,.12,.7,.18)],h));
  const bl=glow('#3a7bff',1.1,{blink:[.7,.15]});bl.position.set(0,2.3,1.0);g.add(bl);
  g.userData.crew=[];for(const[x,z]of[[-.4,.6],[.4,1.4],[0,-.9]]){const c=pilotModel(0x24303c);c.scale.setScalar(.95);c.position.set(x,1.05,z);c.userData.lL.rotation.x=c.userData.lR.rotation.x=-1.3;c.userData.vest.visible=true;c.userData.vest.material.color.copy(Lc(0xff7a1a));g.add(c);g.userData.crew.push(c)}
  shade(g);g.userData.wk=wake(g,4,40,3.2,.75);return g}
/* Sanitäts-HMMWV (M997-ähnlich): breite Front mit Motorhaube und Kühlergrill, Fahrerhaus, Kofferaufbau mit rotem Kreuz,
   Reifen mit Felgen, Scheinwerfer und Rundumleuchten. Gelände-Rettung an Land. */
function jeepModel(){const g=new T.Group(),c='#5f6146',c2='#6d6f52';
  g.add(mesh([...box(c,0,.55,-1.6,2.18,.62,1.5,c2),...box('#2a2b22',0,.62,-2.36,1.6,.42,.04),...box(c,0,.55,.4,2.18,.5,3.2),...box(c,0,1.05,-.55,2.05,.85,.9,c2),
   ...box('#1c2326',-1.03,1.17,-.55,.03,.5,.62),...box('#1c2326',1.03,1.17,-.55,.03,.5,.62),...box('#1c2326',0,1.2,-1.01,1.85,.5,.04),
   /* Koffer */...box('#6a6c50',0,1.0,1.1,2.2,1.75,2.6,'#75775a'),...box('#f2f2ee',0,1.55,2.41,.9,.9,.03),...box('#c42a22',0,1.7,2.43,.22,.6,.02),...box('#c42a22',0,1.89,2.43,.6,.22,.02),
   ...box('#f2f2ee',1.11,1.4,1.1,.03,.9,.9),...box('#c42a22',1.12,1.55,1.1,.02,.6,.22),...box('#c42a22',1.12,1.74,1.1,.02,.22,.6),...box('#f2f2ee',-1.11,1.4,1.1,.03,.9,.9),...box('#c42a22',-1.12,1.55,1.1,.02,.6,.22),...box('#c42a22',-1.12,1.74,1.1,.02,.22,.6),
   ...box('#e8e6d8',-.75,.75,-2.37,.22,.16,.03),...box('#e8e6d8',.75,.75,-2.37,.22,.16,.03),...box('#c42a22',-.9,2.75,2.25,.2,.14,.2),...box('#2f5ccf',.9,2.75,2.25,.2,.14,.2)]));
  const tm=new T.MeshStandardMaterial({color:new T.Color(0x151617).convertSRGBToLinear(),roughness:.9}),rm=new T.MeshStandardMaterial({color:new T.Color(0x3e4032).convertSRGBToLinear(),roughness:.7});
  for(const[x,z]of[[-1.02,-1.65],[1.02,-1.65],[-1.02,1.55],[1.02,1.55]]){const w=new T.Mesh(new T.CylinderGeometry(.48,.48,.38,16).rotateZ(Math.PI/2),tm);w.position.set(x,.48,z);g.add(w);const r=new T.Mesh(new T.CylinderGeometry(.25,.25,.4,10).rotateZ(Math.PI/2),rm);r.position.copy(w.position);g.add(r)}
  const L=glow('#fff3d0',1.2,{night:1});L.position.set(0,.8,-2.4);g.add(L);const B=glow('#3a7bff',1.3,{blink:[.6,.2]});B.position.set(.9,2.85,2.25);g.add(B);const R=glow('#ff3020',1.3,{blink:[.6,.2]});R.position.set(-.9,2.85,2.25);g.add(R);shade(g);return g}
function heliModel(){const g=seahawk(),rot=g.userData.rotor;
  const tr=new T.Mesh(new T.CircleGeometry(1.4,16),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.35,side:T.DoubleSide}));tr.rotation.y=Math.PI/2;tr.position.set(.36,2.95,10.2);g.add(tr);
  const bl=glow('#ff3020',1.6,{night:1,blink:[1.1,.12]});bl.position.set(0,-.3,0);g.add(bl);const sl=new T.SpotLight(0xfff2d8,0,160,.45,.5,1);sl.position.set(0,-.4,-2.5);sl.target.position.set(0,-30,-6);g.add(sl,sl.target);
  const cab=new T.Line(new T.BufferGeometry().setFromPoints([V(),V(0,-1,0)]),new T.LineBasicMaterial({color:0x202020}));cab.position.set(1.2,.9,-.8);g.add(cab);const col=new T.Mesh(new T.TorusGeometry(.35,.08,6,14),new T.MeshStandardMaterial({color:0xffc21a}));cab.add(col);
  g.userData.rot=rot;g.userData.tr=tr;g.userData.cab=cab;g.userData.col=col;g.userData.sl=sl;g.rotation.order='YXZ';return g}

/* Signalrakete und Rauch */
const flareL=new T.PointLight(0xff3018,0,1400,1.6);S.add(flareL);
function fireFlare(p){const sp=spr('#ff3a1a',9);sp.position.copy(p);const f={sp,v:V(rnd(-3,3)+(G.windV?G.windV.x*.2:0),62,rnd(-3,3)),t:0};FLR.push(f);noise(.25,2600,.6);setTimeout(()=>noise(.12,900,1.8),120);return f}
const FLR=[];
function flaresUp(dt){let li=0,lp=null;for(const f of[...FLR]){f.t+=dt;if(f.v.y>-5)f.v.y-=22*dt;f.v.addScaledVector(G.windV||V(),dt*.15);f.sp.position.addScaledVector(f.v,dt);const k=f.t<11?1:Math.max(0,1-(f.t-11)/2);f.sp.scale.setScalar((7+Math.sin(f.t*31)*1.5)*k);if(Math.random()<.7)sp_(f.sp.position.clone(),f.t<1.4?'#ffd9b0':'#d8c8c4',1.2,f.t<1.4?1:2.4,V(0,1,0));if(k>li){li=k;lp=f.sp.position}if(f.t>13){drop(f.sp);FLR.splice(FLR.indexOf(f),1)}}
  flareL.intensity=li*(1.2+DK[G.env]*5)*(.85+.15*Math.sin(performance.now()*.05));if(lp)flareL.position.copy(lp)}

/* Rettungseinheiten */
const UNIT={heli:{n:'Seahawk 6-1-2',de:'Rettungshubschrauber'},boat:{n:'Truman Boat 1',de:'Rettungsboot der Truman'},tender:{n:'Warship 5-8',de:'Begleitschiff mit Beiboot'},sub:{n:'Steelhead',de:'U-Boot'},ground:{n:'Rescue 3',de:'Bodenrettung'}};
function landSpawn(p){for(let r=900;r<=2600;r+=400)for(let k=0;k<16;k++){const a=k/16*Math.PI*2,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;let ok=true;for(let i=0;i<=24;i++){const t=i/24;if(sdAt(p.x+(x-p.x)*t,p.z+(z-p.z)*t)<6){ok=false;break}}if(ok)return V(x,ground(x,z),z)}return null}
function nearEsc(p){let b=null,d=1e9;for(const e of ESC){const q=e.o.position.distanceTo(p);if(q<d){d=q;b=e}}return[b,d]}
function pickUnit(s){const p=s.pos;if(s.ph==='land'){const sp=landSpawn(p);return sp?{k:'ground',sp}:{k:'heli'}}
  const dc=Math.hypot(p.x-ship.position.x,p.z-ship.position.z),[e,de]=nearEsc(p),hostile=foes.some(f=>!f.calm),r=Math.random();
  if(dc<2600&&r<.75)return{k:'boat'};if(de<3800&&r<.7)return{k:'tender',e};if((hostile||G.night)&&dc>7000&&r<.6)return{k:'sub'};return{k:'heli'}}
function dispatch(s,fk){const u=fk?{k:fk,e:nearEsc(s.pos)[0],sp:landSpawn(s.pos)}:pickUnit(s),k=u.k,o={k,st:'enroute',t:0,est:s.pos.clone().add(s.radio?V():V(rnd(-180,180),0,rnd(-180,180)))};s.res=o;const home=ship.position.clone();
  if(k==='heli'){o.m=add(heliModel());o.m.position.copy(home).add(V(10,DECK+8,0));o.spd=72;o.hd=0;o.swm=add(pilotModel(0xff6a1a));o.swm.visible=false}
  else if(k==='boat'){o.m=add(rhibModel());const a=Math.atan2(s.pos.x-home.x,-(s.pos.z-home.z));o.m.position.copy(home).add(V(Math.cos(a)*30,0,Math.sin(a)*30));o.spd=17}
  else if(k==='tender'){o.ship=u.e.o;o.spd=9;o.m=null}
  else if(k==='sub'){o.m=add(sub());const a=rnd(0,6.28);o.m.position.copy(s.pos).add(V(Math.cos(a)*2200,-16,Math.sin(a)*2200));o.spd=13;const h=new T.Group();h.position.set(0,9.6,-4);const lid=new T.Mesh(new T.BoxGeometry(1.4,.15,1.4).translate(0,0,.7),new T.MeshStandardMaterial({color:0x1b1d1f}));h.add(lid);o.m.add(h);o.hatch=h;const cr=pilotModel(0x1d2a3a);cr.position.set(0,9.3,-4.7);cr.visible=false;o.m.add(cr);o.crew=cr;o.foam=wake(o.m,8,60,40,0);o.foamM=o.foam.material}
  else if(k==='ground'){o.m=add(jeepModel());o.m.position.copy(u.sp);o.spd=13}
  if(o.m)o.m.rotation.order='YXZ';
  const n=UNIT[k].n;setTimeout(()=>{if(surv!==s)return;say(n,{heli:`Mother, ${n}, lifting, vectoring to survivor.`,boat:`Mother, ${n}, boat in the water, heading for the survivor.`,tender:`${n}, copy SAR, coming about, stand by to launch the RHIB.`,sub:`${n}, copy distress beacon, closing at depth.`,ground:`${n}, copy beacon, rolling.`}[k]);radio(`Rettung kommt: ${UNIT[k].de}.`,6)},2200)}
function eta(s){const o=s.res;if(!o)return 0;const tp=o.m?o.m.position:o.ship?o.ship.position:s.pos,d=Math.hypot(tp.x-s.pos.x,tp.z-s.pos.z);
  return{heli:d/60+25,boat:d/15+12,tender:o.st==='enroute'?Math.max(0,d-300)/8+300/14+20:d/14+12,sub:d/11+30,ground:d/11+8}[o.k]+(s.found?0:Math.max(0,25-(o.srch||0)))}
function steer(m,to,spd,dt,rate=.8){const d=to.clone().sub(m.position);d.y=0;const L=d.length(),h=Math.atan2(d.x,-d.z);let dh=h-(m.userData.h??m.rotation.y*-1);dh=Math.atan2(Math.sin(dh),Math.cos(dh));m.userData.h=(m.userData.h??-m.rotation.y)+clamp(dh,-rate*dt,rate*dt);const hh=m.userData.h,st=Math.min(spd*dt,L);m.position.x+=Math.sin(hh)*st;m.position.z-=Math.cos(hh)*st;m.rotation.y=-hh;return L}
function resUp(s,dt){const o=s.res;if(!o)return;o.t+=dt;const tp=s.found?s.pos:o.est,pp=s.pos;
  if(!s.found){const um=o.m||o.ship,d=um?Math.hypot(um.position.x-pp.x,um.position.z-pp.z):1e9;if(d<(G.night?900:600)||(o.srch||0)>35||(s.sigT>0&&d<(G.night?4500:2500))||(s.lampOn&&G.night&&d<1400)||(s.radioT>0&&d<2500)){s.found=1;say(UNIT[o.k].n,['Tally survivor! Inbound.','Got eyes on you, survivor, inbound now.','Visual on the survivor, moving in.'][Math.random()*3|0]);radio('Die Retter haben dich entdeckt.',5)}}
  if(o.k==='heli'){const m=o.m,u=m.userData;u.rot.rotation.y+=dt*28;u.tr.rotation.x+=dt*40;if(u.trot)u.trot.rotation.x+=dt*60;u.sl.intensity=DK[G.env]>.3?6:0;const hov=pp.clone().add(V(-1.2,15,.8));
    if(o.st==='enroute'){const d=Math.hypot(m.position.x-tp.x,m.position.z-tp.z),alt=d>600?90:40;m.position.y+=clamp(alt-m.position.y,-8*dt,8*dt);const sp=d<400?Math.max(8,d*.12):o.spd;steer(m,tp,sp,dt,.6);m.rotation.x=-clamp(sp/o.spd,0,1)*.18;
      if(d<300&&!s.found){o.srch=(o.srch||0)+dt;o.ang=(o.ang||0)+dt*.25;o.est.add(V(Math.cos(o.ang)*14*dt,0,Math.sin(o.ang)*14*dt))}if(s.found&&d<60){o.st='hover';G.cine={t:0}}}
    else if(o.st==='hover'){m.position.lerp(hov,Math.min(1,dt*.8));m.rotation.x*=.95;if(m.position.distanceTo(hov)<2.5){o.st='hoist';o.c=0;say(UNIT.heli.n,'In the hover, swimmer going down. Hoisting.');radio('Die Rettungswinde kommt herunter.',5)}}
    else if(o.st==='hoist'){m.position.lerp(hov,Math.min(1,dt*2));o.c=Math.min(o.c+dt*2.2,13.8);u.cab.scale.y=Math.max(.01,o.c);u.col.position.y=-1;u.col.scale.set(1,1/Math.max(.01,o.c),1);if(o.c>=13.8){o.st='lift'}o.swm.visible=true;o.swm.position.copy(u.cab.localToWorld(V(0,-1,0))).add(V(0,-1.2,0));o.swm.rotation.y+=dt*.4;const sw=o.swm.userData;sw.aL.rotation.z=-2.9;sw.aR.rotation.z=2.9;if(o.c>12)say.sw||(say.sw=1,radio('Der Rettungsschwimmer ist bei dir.',4))}
    else if(o.st==='lift'){o.c=Math.max(.3,o.c-dt*1.8);u.cab.scale.y=o.c;u.col.scale.set(1,1/o.c,1);s.hang=u.cab;o.swm.position.copy(u.cab.localToWorld(V(0,-1,0))).add(V(.55,-1.2,.2));o.swm.rotation.y+=dt*.5;if(o.c<=.3){o.st='away';s.pil.visible=false;o.swm.visible=false;say.sw=0;say(UNIT.heli.n,'Survivor aboard. RTB, mother.');}}
    else if(o.st==='away'){m.position.y+=10*dt;steer(m,ship.position,30+o.t*0,dt,.5);if((o.aw=(o.aw||0)+dt)>6)return rescued(s,'Der Seahawk hat dich mit der Winde aufgenommen.')}
    for(let i=0;i<2;i++)if(m.position.y-0<35&&Math.random()<.6){const a=rnd(0,6.28),r=rnd(4,14);sp_(V(m.position.x+Math.cos(a)*r,.5,m.position.z+Math.sin(a)*r),'#eef3f5',1.6,1.1,V(Math.cos(a)*8,3,Math.sin(a)*8))}}
  else if(o.k==='boat'||(o.k==='tender'&&o.st!=='enroute')){const m=o.m;if(!m)return;m.position.y=Math.sin(o.t*2.1)*.12;if(m.userData.crew){const near=Math.hypot(m.position.x-pp.x,m.position.z-pp.z)<90,c0=m.userData.crew[0].userData,c1=m.userData.crew[1].userData;c0.aR.rotation.z=near?2.4+Math.sin(o.t*7)*.5:.2;c1.aL.rotation.x=near&&o.st==='board'?-1.5:0;c1.aR.rotation.x=near&&o.st==='board'?-1.5:0}m.rotation.x=Math.sin(o.t*1.7)*.03;const d=Math.hypot(m.position.x-tp.x,m.position.z-tp.z);
    if(o.st==='enroute'||o.st==='rhib'){const sp=s.found?(d<70?Math.max(1.5,d*.09):o.spd):(d<250?6:o.spd);if(d>4.5)steer(m,tp,sp,dt,.9);if(m.userData.wk)m.userData.wk.material.opacity=sp/o.spd*.75;if(!s.found&&d<260)o.srch=(o.srch||0)+dt;if(s.found&&d<5){o.st='board';o.b=0;say(UNIT[o.k].n,'Alongside. Grab the line, we got you.');G.cine={t:0}}}
    else if(o.st==='board'){o.b+=dt;const sd=m.localToWorld(V(0,.9,.6));s.pos.lerp(sd,Math.min(1,dt*.9));if(o.b>4){o.st='away';s.pil.visible=false}}
    else if(o.st==='away'){steer(m,ship.position,12,dt,.6);if((o.aw=(o.aw||0)+dt)>5)return rescued(s,o.k==='boat'?'Das Rettungsboot der Truman hat dich aus dem Wasser gezogen.':'Das Beiboot des Begleitschiffs hat dich aufgenommen.')}}
  if(o.k==='tender'&&o.st==='enroute'){const e=o.ship,d=Math.hypot(e.position.x-tp.x,e.position.z-tp.z);if(d>320)steer(e,tp,o.spd,dt,.12);else if(s.found||d<330){const m=add(rhibModel());m.rotation.order='YXZ';m.position.copy(e.localToWorld(V(14,0,10)));m.position.y=0;o.m=m;o.spd=14;o.st='rhib';say(UNIT.tender.n,'RHIB away, survivor bearing in sight.');radio('Das Begleitschiff setzt ein Beiboot aus.',5)}}
  if(o.k==='sub'){const m=o.m,d=Math.hypot(m.position.x-tp.x,m.position.z-tp.z);
    if(o.st==='enroute'){if(d>70)steer(m,tp,o.spd,dt,.3);if(Math.random()<.3)sp_(m.position.clone().setY(.4),'#e4f0f2',1.2,1.2);if(!s.found&&d<200)o.srch=(o.srch||0)+dt;if(s.found&&d<75){o.st='surf';say(UNIT.sub.n,'Surfacing. Stand by, survivor.');radio('Das U-Boot taucht auf.',5)}}
    else if(o.st==='surf'){m.position.y=Math.min(-2.8,m.position.y+dt*1.6);o.foamM.opacity=Math.min(.8,o.foamM.opacity+dt*.2);for(let i=0;i<3;i++)sp_(m.position.clone().add(V(rnd(-5,5),3.5,rnd(-45,45))),'#f2f6f7',2,1.4,V(rnd(-3,3),4,rnd(-3,3)));if(m.position.y>=-2.8){o.st='hatch';o.h=0}}
    else if(o.st==='hatch'){o.h+=dt;o.hatch.rotation.x=-Math.min(1.9,o.h*.9);o.crew.visible=o.h>1.6;o.crew.userData.aR.rotation.z=2.4+Math.sin(o.t*7)*.5;if(o.h>2.2){o.st='board';o.b=0;G.cine={t:0};say(UNIT.sub.n,'Hatch is open. Swim to the sail, we have a line out.')}}
    else if(o.st==='board'){o.b+=dt;o.crew.userData.aR.rotation.z=1.2;o.crew.userData.aR.rotation.x=-1.2;const sd=m.localToWorld(V(5.5,3,-4));s.pos.lerp(sd,Math.min(1,dt*.5));if(o.b>6){s.pil.visible=false;return rescued(s,'Das U-Boot Steelhead hat dich an Bord genommen.')}}}
  if(o.k==='ground'){const m=o.m,d=Math.hypot(m.position.x-tp.x,m.position.z-tp.z);m.position.y=ground(m.position.x,m.position.z);
    if(o.st==='enroute'){if(d>7)steer(m,tp,s.found?Math.min(o.spd,d*.3+2):(d<200?5:o.spd),dt,1);else if(s.found){o.st='board';o.b=0;G.cine={t:0};say(UNIT.ground.n,'Got you. Climb in, we are rolling.')}if(!s.found&&d<220)o.srch=(o.srch||0)+dt}
    else if(o.st==='board'){o.b+=dt;s.pos.lerp(m.localToWorld(V(.6,1,1)),Math.min(1,dt*.8));if(o.b>4){s.pil.visible=false;return rescued(s,'Die Bodenrettung hat dich abgeholt.')}}}}
function rescued(s,t){if(s.done)return;s.done=1;LG2('rescued');const rn=G.run;setTimeout(()=>{if(G.run===rn)end('rescue',t+`\nGerettet nach ${Math.floor(s.T/60)}:${String(Math.round(s.T%60)).padStart(2,'0')} min.\nDein Karrierefortschritt bleibt erhalten. Der Verlust der F/A-18 steht im Flugbuch.`)},2600)}

/* Ausstieg */
function eject(){if(surv||(P.st!=='air'&&P.st!=='cat'))return;LG2('eject');LG2('lost');const was=P.st;P.st='ejected';G.ejH=0;I.ej=false;if(P.vel==null)P.vel=fwd(P.q).multiplyScalar(P.v);if(was==='cat'){P.vel=fwd(P.q).multiplyScalar(P.v);P.w=V()}
  P.drift=rnd(-.25,.25);own.updateMatrixWorld(true);const cn=own.userData.canopy,cm=cn.clone();cm.applyMatrix4(own.matrixWorld);add(cm);G.noCan=1;cn.visible=false;
  const up=V(0,1,0).applyQuaternion(P.q);DEB.push({m:cm,v:P.vel.clone().add(up.clone().multiplyScalar(22)).add(fwd(P.q).multiplyScalar(-8)),w:V(rnd(-3,3),rnd(-1,1),rnd(-2,2)),t:0,life:30});
  const cp=own.localToWorld(V(0,1.3,-4.6));for(let i=0;i<14;i++)sp_(cp.clone(),i%2?'#ffe2a0':'#c9c3b8',rnd(.6,1.6),rnd(.4,1),up.clone().multiplyScalar(rnd(10,30)).add(V(rnd(-8,8),rnd(-8,8),rnd(-8,8))));noise(.7,1800,.5);noise(.6,300,.8);
  const seat=add(seatModel()),pil=pilotModel();seat.add(pil);pil.position.set(0,.62,-.05);pil.userData.lL.rotation.x=pil.userData.lR.rotation.x=1.45;pil.userData.aL.rotation.x=pil.userData.aR.rotation.x=.9;
  seat.position.copy(own.localToWorld(V(0,.55,-3.95)));seat.quaternion.copy(P.q);seat.visible=false;
  surv={ph:'canopy',t:0,T:0,pos:seat.position.clone(),vel:P.vel.clone(),q:P.q.clone(),hd:Math.atan2(fwd(P.q).x,-fwd(P.q).z),seat,pil,ch:null,flr:4,smk:2,ammo:15,kit:2,hp:100,lamp:false,raft:null,radio:0,res:null,found:0,sw:V(),swv:V(),sigT:0,radioT:0,shotCd:0};
  surv.mayday=1;say('Hornet '+CS,`Mayday, mayday, mayday, ${CS}, ejecting!`,true);setTimeout(()=>surv&&say('Strike',`Copy mayday, ${CS}. Beacon is up. Launching SAR.`),3000);survActs(surv);radio('Schleudersitz ausgelöst! Tasten: Pfeile steuern · Z Zeitraffer · S Signal · X Rauch · O Funk · K Lampe · Q Floß · Leertaste Aktion · V Sicht',12);view=1;G.lkX=G.lkY=0;btns()}
const DEB=[];
function debUp(dt){for(const d of[...DEB]){d.t+=dt;if(!d.wet){d.v.y-=9.81*dt;d.v.multiplyScalar(Math.exp(-(d.k??.25)*dt))}d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;d.m.rotation.z+=d.w.z*dt;
  if(d.smoke&&Math.random()<.5)sp_(d.m.position.clone(),'#3a3633',1.3,1.6,V(0,2,0));const g=ground(d.m.position.x,d.m.position.z);
  if(d.m.position.y<g+.2){if(g<.5&&!d.wet){d.wet=1;splash(d.m.position.clone().setY(0),.4);d.v.set(0,-.6,0);d.w.multiplyScalar(.1)}else if(g>=.5){d.m.position.y=g+.2;d.v.multiplyScalar(-.25);d.v.y=Math.abs(d.v.y);d.w.multiplyScalar(.5)}}
  if(d.t>d.life){drop(d.m);DEB.splice(DEB.indexOf(d),1)}}}
function survUp(dt,sx,sy){const s=surv;if(!s||s.done&&s.ph!=='done'&&false)return;s.t+=dt;s.T+=dt;s.sigT-=dt;s.radioT-=dt;s.shotCd-=dt;const W0=G.windV||V();
  if(s.ph==='canopy'){s.pos.copy(own.localToWorld(V(0,.55,-3.95)));s.vel.copy(P.vel||V());if(s.t>.3){s.ph='seat';s.t=0;s.seat.visible=true;const up=V(0,1,0).applyQuaternion(s.q);s.up=up;noise(.9,700,1.2);s.rock=spr('#ffb560',5);}}
  else if(s.ph==='seat'){const sp=s.vel.length();if(s.t<.3){s.vel.addScaledVector(s.up,140*dt);s.rock.position.copy(s.seat.localToWorld(V(0,-.3,.1)));s.rock.scale.setScalar(4+rnd(0,2));for(let i=0;i<3;i++)sp_(s.rock.position.clone(),i?'#cfc8bd':'#ffcf80',rnd(.8,1.6),rnd(.8,1.6),s.up.clone().multiplyScalar(-rnd(5,20)))}else if(s.rock){drop(s.rock);s.rock=null}
    s.vel.y-=9.81*dt;s.vel.addScaledVector(s.vel,-.004*sp*dt);s.pos.addScaledVector(s.vel,dt);s.seat.position.copy(s.pos);s.seat.rotateX(-.9*dt);
    if(s.t>1.3&&(sp<95||s.t>3.5)){s.ph=s.pos.y>1500?'free':'open';s.t=0;const sm=s.seat;sm.remove(s.pil);DEB.push({m:sm,v:s.vel.clone().add(V(rnd(-4,4),-3,rnd(-4,4))),w:V(rnd(-2,2),rnd(-2,2),rnd(-2,2)),t:0,life:40,k:.05});s.seat=null;add(s.pil);s.pil.position.copy(s.pos);noise(.3,500,.4);
      if(s.ph==='free')radio('Freier Fall. Der Schirm öffnet automatisch in 1200 m – Leertaste öffnet sofort.',8)}}
  else if(s.ph==='free'){const sp=s.vel.length();s.vel.y-=9.81*dt;s.vel.addScaledVector(s.vel,-.0032*sp*dt);s.vel.x+=(W0.x-s.vel.x)*dt*.3+sx*dt*3;s.vel.z+=(W0.z-s.vel.z)*dt*.3;s.hd+=sx*.8*dt;s.pos.addScaledVector(s.vel,dt);s.pil.position.copy(s.pos);s.pil.rotation.set(-1.4,-s.hd,0,'YXZ');
    const u=s.pil.userData;u.aL.rotation.z=-1.2;u.aR.rotation.z=1.2;if(s.pos.y<1200||s.open){s.ph='open';s.t=0}}
  if(s.ph==='open'&&!s.ch){s.ch=add(chuteModel());s.ch.rotation.order='YXZ';s.chT=0;noise(.5,600,.9);noise(.4,200,1.4);s.swv.x+=1.4;s.pil.rotation.set(0,0,0);const u=s.pil.userData;u.aL.rotation.set(0,0,-.35);u.aR.rotation.set(0,0,.35);u.lL.rotation.x=u.lR.rotation.x=0;s.ch.userData.sw.add(s.pil);s.pil.position.set(0,-7.6,0);s.pil.rotation.y=0;s.ph='chute';say('Hornet '+CS,'Good chute, good chute.');btns()}
  if(s.ph==='chute'){s.chT+=dt;const c=s.ch,k=Math.min(1,s.chT/1.3),e=k<1?1-Math.pow(1-k,3)*(1+Math.sin(k*9)*.15):1+Math.sin(s.T*1.7)*.025;c.userData.can.scale.set(.2+.8*e,.5+.5*e,.2+.8*e);
    const br=clamp(sy,-1,1),fs=7.2-br*3,sk=(k<1?18-12*k:6)+(-br>0?-br*1.6:br*-.9)+Math.abs(sx)*1.6;s.hd+=sx*.55*dt*k;const tv=V(Math.sin(s.hd)*fs*k,-sk,-Math.cos(s.hd)*fs*k).add(W0);s.vel.lerp(tv,Math.min(1,dt*(k<1?1.2:1.8)));s.pos.addScaledVector(s.vel,dt);
    const eq=Math.atan(fs*sx*.55/9.81),om=1.15;s.swv.z+=(-(om*om)*(s.sw.z-eq)-.55*s.swv.z)*dt;s.swv.x+=(-(om*om)*(s.sw.x+br*.12)-.5*s.swv.x)*dt;s.sw.addScaledVector(s.swv,dt);
    c.position.copy(s.pos).add(V(0,7.6,0));c.rotation.set(.12-br*.08,-s.hd,-s.sw.z*.3);c.userData.sw.rotation.set(s.sw.x,0,s.sw.z-(-s.sw.z*.3));
    const u=s.pil.userData;u.aL.rotation.z=-(2.6-Math.max(0,br)*1.1-Math.max(0,-sx)*.9);u.aR.rotation.z=2.6-Math.max(0,br)*1.1-Math.max(0,sx)*.9;u.lL.rotation.x=u.lR.rotation.x=Math.sin(s.T*.9)*.06;s.sink=sk}
  if(s.ph==='seat'||s.ph==='free'||s.ph==='chute'){const g=ground(s.pos.x,s.pos.z),sl=ship.worldToLocal(s.pos.clone()),onD=inPoly(sl.x,sl.z,DP);
    if(onD&&s.pos.y<DECK+.4&&s.pos.y>DECK-3)return landed(s,'deck');for(const b of boats){if(b.sub)continue;const l=b.o.worldToLocal(s.pos.clone());if(Math.abs(l.x)<b.B*.8&&Math.abs(l.z)<b.L*.4&&s.pos.y<b.h*.6&&s.pos.y>2){return landed(s,'ship')}}
    if(s.pos.y<=g+.05){if((s.ph==='seat'||s.ph==='free')&&s.vel.length()>25){s.ph='dead';P.st='gone';const rn=G.run;splash(s.pos.clone(),.3);setTimeout(()=>G.run===rn&&end(false,'Der Schirm hatte keine Zeit mehr, sich zu öffnen. Nächstes Mal früher aussteigen.'),1500);return}
      landed(s,g>.4?'land':'water')}}
  else if(s.ph==='water'||s.ph==='land'){const u=s.pil.userData,mv=V(sx,0,sy),m=mv.length(),bd=s.res&&!['enroute','rhib'].includes(s.res.st);if(bd){}else if(m>.08){const sp=s.ph==='land'?(s.hp<50?1.1:1.9):(s.raft?.7:s.hp<50?.6:1.0),cf=fwd(cam.quaternion);cf.y=0;cf.normalize();const cr=V(-cf.z,0,cf.x),dir=cf.multiplyScalar(-sy).add(cr.multiplyScalar(sx)).normalize();s.pos.addScaledVector(dir,sp*Math.min(1,m)*dt);s.hd=Math.atan2(dir.x,-dir.z)}
    if(s.ph==='water'){if(s.raft)s.pos.addScaledVector(W0,dt*.06);s.pos.y=Math.sin(s.T*1.3)*.18-(s.raft?0:.55);if(!bd&&sdAt(s.pos.x,s.pos.z)>3&&ground(s.pos.x,s.pos.z)>.5&&!s.raft){s.ph='land';radio('Du bist an Land.',3);btns()}
      const sw=m>.08?s.T*3.2:s.T*1.2;u.aL.rotation.x=Math.sin(sw)*1.1-.4;u.aR.rotation.x=Math.sin(sw+Math.PI)*1.1-.4;u.lL.rotation.x=Math.sin(sw)*.4;u.lR.rotation.x=-Math.sin(sw)*.4;
      if(s.raft){s.raft.position.set(s.pos.x,Math.sin(s.T*1.3)*.18+.15,s.pos.z);s.raft.rotation.z=Math.sin(s.T*.9)*.06;u.lL.rotation.x=u.lR.rotation.x=-1.4;s.pos.y=s.raft.position.y+.55}
      s.pil.rotation.set(s.raft?0:(m>.08?-.9:-.25),-s.hd,0,'YXZ');if(Math.random()<.04)sp_(s.pos.clone().setY(.2),'#f2f6f7',.6,1.4,V(0,.5,0))}
    else{const g=ground(s.pos.x,s.pos.z);if(!bd&&g<.3&&sdAt(s.pos.x,s.pos.z)<0){s.ph='water';s.pil.userData.vest.visible=true;btns();radio('Du bist im Wasser. Die Rettungsweste hat sich aufgeblasen.',4)}if(!bd)s.pos.y=visGround(s.pos.x,s.pos.z)+1.38;const wk=m>.08?s.T*6:0;u.lL.rotation.x=Math.sin(wk)*.6;u.lR.rotation.x=-Math.sin(wk)*.6;u.aL.rotation.x=-Math.sin(wk)*.5;u.aR.rotation.x=Math.sin(wk)*.5;s.pil.rotation.set(0,-s.hd,0,'YXZ')}
    s.pil.position.copy(s.pos);if(s.hang){s.hang.updateMatrixWorld(true);s.pil.position.copy(s.hang.localToWorld(V(0,-1,0))).add(V(0,-1.1,0));s.pil.rotation.set(0,s.pil.rotation.y+dt*.5,0)}
    if(s.ch&&s.chW!==undefined){s.chW+=dt;const c=s.ch;c.userData.can.scale.y=Math.max(.06,c.userData.can.scale.y-dt*.4);c.position.y=Math.max(.3,c.position.y-dt*1.6);c.position.x+=W0.x*dt*.25;c.position.z+=W0.z*dt*.25;c.userData.lines.visible=false;c.position.y-=s.chW>8?dt*.5:0;if(s.chW>14){drop(c);s.ch=null}}
    resUp(s,dt)}
  /* Lampe, Signale, Geräusche */
  if(s.lampL){s.lampL.intensity=s.lampOn?9:0;s.lampL.position.copy(s.pil.position).add(V(0,.4,0));s.lampL.target.position.copy(s.pil.position).add(V(Math.sin(s.hd)*12,-3,-Math.cos(s.hd)*12))}
  if(s.smkT>0){s.smkT-=dt;if(Math.random()<.8)sp_(s.pos.clone().setY(Math.max(s.pos.y,.4)),Math.random()<.5?'#ff7a1e':'#ff9a40',1.4,9,V(W0.x*.6+rnd(-.5,.5),3.2,W0.z*.6+rnd(-.5,.5)))}
  enemyUp(s,dt);if(I.gun&&!s.gunH){s.act.gun()}s.gunH=I.gun}
function landed(s,where){const sp=s.vel.length();s.chW=0;s.vel.set(0,0,0);if(s.ch){}const u=s.pil.userData;if(s.ch){const wp=V();s.pil.getWorldPosition(wp);s.ch.userData.sw.remove(s.pil);add(s.pil);s.pil.position.copy(wp)}s.pil.rotation.set(0,0,0);
  if(sp>9){s.hp=Math.max(25,100-(sp-9)*12);radio('Harte Landung, du bist verletzt. Erste Hilfe mit der Leertaste.',6)}
  if(where==='deck'||where==='ship'){s.ph='deckL';s.pos.y=where==='deck'?DECK+1.4:s.pos.y;s.pil.position.copy(s.pos);if(s.ch)s.chW=0;say('Air Boss',where==='deck'?'Well, that is one way to trap. Somebody get that man a coffee.':'Survivor landed on our deck, medical team to the fantail.');G.cine={t:0};return rescued(s,where==='deck'?'Du bist mit dem Fallschirm direkt auf der Truman gelandet.':'Du bist mit dem Fallschirm auf einem Schiff gelandet.')}
  s.ph=where;if(where==='water'){u.vest.visible=true;splash(s.pos.clone().setY(0),.25);noise(.4,500,.8);radio('Im Wasser. Die Rettungsweste hat sich aufgeblasen. Notsender aktiv.',6)}else{noise(.3,300,.4);radio('Gelandet. Notsender aktiv.',5)}
  s.pos.y=where==='land'?visGround(s.pos.x,s.pos.z)+1.38:0;dispatch(s);btns()}
function enemyUp(s,dt){if(s.ph!=='water'&&s.ph!=='land')return;const host=G.m&&(G.m.id||'').startsWith('e')||foes.some(f=>!f.calm);
  if(!s.en&&host&&!s.done&&!s.enChk&&(s.sigT>30||s.T>90)){s.enChk=1;if(Math.random()<(s.sigT>30?.6:.35)){const a=rnd(0,6.28),m=add(rhibModel());m.rotation.order='YXZ';m.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===0xe8601c){o.material=o.material.clone();o.material.color.set(0x30342e)}});m.position.copy(s.pos).add(V(Math.cos(a)*1400,0,Math.sin(a)*1400));m.position.y=0;s.en={m,hp:3,st:'in',t:0};radio('Achtung: Feindliches Boot nähert sich! Leertaste oder Pistole – die Signale haben dich verraten.',8);warn('Hostile boat')}}
  const e=s.en;if(!e)return;e.t+=dt;const m=e.m,d=Math.hypot(m.position.x-s.pos.x,m.position.z-s.pos.z);m.position.y=Math.sin(e.t*2)*.12;const r=s.res,rm=r&&(r.m||r.ship);
  if(e.st==='in'){if(rm&&rm.position.distanceTo(m.position)<700||e.hp<=0){e.st='out';radio(e.hp<=0?'Das feindliche Boot dreht ab!':'Das feindliche Boot flieht vor den Rettern.',5);say(r?UNIT[r.k].n:'Strike','Hostile boat bugging out.')}else{steer(m,s.pos,d<120?4:8.5,dt,.7);if(d<9&&s.ph==='water'||d<12&&s.ph==='land'){s.done=1;s.ph='dead';P.st='gone';const rn=G.run;radio('Gefangen genommen.',6);setTimeout(()=>G.run===rn&&end(false,'Ein feindliches Boot hat dich aufgegriffen, bevor die Retter da waren.\nNächstes Mal Signale vorsichtiger einsetzen oder dich wehren.'),2500)}}}
  else{const aw=m.position.clone().add(m.position.clone().sub(s.pos).setY(0).normalize().multiplyScalar(500));steer(m,aw,11,dt,.9);if(d>1800){drop(m);s.en=null}}
  if(m.userData.wk)m.userData.wk.material.opacity=e.st==='in'&&d<120?.25:.7}
function survActs(s){s.act={
  sig(){if(!s.flr||s.ph==='seat'||s.ph==='canopy')return radio(s.flr?'Erst nach dem Ausstieg.':'Keine Signalraketen mehr.',3);s.flr--;fireFlare(s.pos.clone().add(V(0,1.5,0)));s.sigT=14;if(s.res&&!s.found)setTimeout(()=>surv===s&&!s.found&&s.res&&say(UNIT[s.res.k].n,'I see a flare, checking.'),2500);btns()},
  smk(){if(!s.smk||!(s.ph==='water'||s.ph==='land'))return radio(s.smk?'Rauch erst im Wasser oder an Land.':'Kein Rauch mehr.',3);s.smk--;s.smkT=40;s.sigT=40;noise(.2,1200,1.5);btns()},
  sos(){if(s.radioT>0)return;s.radioT=30;s.radio=1;const o=s.res,n=o?UNIT[o.k].n:'Strike';if(o)o.est.copy(s.pos);const d=o?Math.round(eta(s)/60):0;
    say('Hornet '+CS,o?`${n}, ${CS}, I hear you, I'm ${s.ph==='land'?'on the ground':'in the water'}, ${s.hp<60?'injured, ':''}request pickup.`:`Strike, ${CS}, survivor, ${s.ph==='land'?'on the ground':s.ph==='water'?'in the water':'under canopy'}, beacon on.`);
    setTimeout(()=>surv===s&&say(n,o?`Copy, ${CS}, we have your position. ${d<1?'Almost on you.':'Time to pickup about '+d+' minute'+(d>1?'s':'')+'.'} Pop smoke when you hear us.`:`Copy ${CS}, help is on the way. Stay with your chute.`),2600)},
  lamp(){if(s.ph==='seat'||s.ph==='canopy')return;if(!s.lampL){s.lampL=new T.SpotLight(0xfff0d0,0,90,.35,.5,1.5);add(s.lampL);add(s.lampL.target)}s.lampOn=!s.lampOn;beep(1800,.03,.03);btns()},
  raft(){if(s.ph!=='water'||s.raft)return radio(s.raft?'Das Floß ist schon draußen.':'Das Floß geht nur im Wasser.',3);s.raft=add(raftModel());noise(.5,2000,1.6);radio('Rettungsfloß aufgeblasen.',4);btns()},
  gun(){if(s.ph==='seat'||s.ph==='canopy')return;if(!s.ammo)return radio('Magazin leer.',2);if(s.shotCd>0)return;s.shotCd=.35;s.ammo--;const o=s.pil.position.clone().add(V(0,.4,0)),en=s.en&&s.en.st==='in'&&s.en.m.position.distanceTo(s.pos)<170?s.en:null,d=en?en.m.position.clone().add(V(rnd(-1.5,1.5),1+rnd(-.5,.5),rnd(-1.5,1.5))).sub(o).normalize():V(Math.sin(s.hd),.05,-Math.cos(s.hd));if(en){s.hd=Math.atan2(d.x,-d.z);const dd=en.m.position.distanceTo(s.pos);if(Math.random()<clamp(1.45-dd/110,.25,.9)){en.hp--;setTimeout(()=>{fx(en.m.position.clone().add(V(rnd(-1,1),1.2,rnd(-1,1))),{c:'#ffd27a',s:.8,life:.15})},dd/350*1000)}}const fl=spr('#ffd890',1.4);fl.position.copy(o).addScaledVector(d,.8);setTimeout(()=>drop(fl),60);bullet(o,new T.Quaternion().setFromUnitVectors(V(0,0,-1),d),40,true);noise(.5,2400,.18);noise(.3,500,.3);btns()},
  aid(){if(!s.kit||s.hp>=100)return radio(s.kit?'Du bist nicht verletzt.':'Kein Verbandszeug mehr.',3);s.kit--;s.hp=Math.min(100,s.hp+45);radio('Erste Hilfe angelegt.',3);btns()},
  ff(){G.ff=!G.ff;radio(G.ff?'Zeitraffer ×4':'Normale Geschwindigkeit',2);btns()},
  ctx(){if(s.ph==='free'){s.open=1;return}if(s.en&&s.en.st==='in')return s.act.gun();if(s.ph==='chute')return s.act.ff();if(s.hp<100&&s.kit)return s.act.aid();if(s.ph==='water'&&!s.raft)return s.act.raft();s.act.gun()}};
}

function survCam(dt){const s=surv,u=own.userData;own.visible=P.st!=='wreck'&&P.st!=='gone';u.ck.visible=false;u.canopy.visible=false;u.seat.visible=s.ph==='canopy';u.body.visible=true;u.ab.visible=!!P.ab;
  {const nn=view===0?.05:1,fv=view===0?72:60;if(cam.near!==nn||cam.fov!==fv){cam.near=nn;cam.fov=fv;cam.updateProjectionMatrix()}}
  const pp=V();if(s.ph==='canopy')pp.copy(P.pos);else(s.seat||s.pil).getWorldPosition(pp);const hd=s.ph==='canopy'?Math.atan2(fwd(P.q).x,-fwd(P.q).z):s.hd,back=V(-Math.sin(hd),0,Math.cos(hd));
  if(G.cine&&s.res&&(s.res.m||s.res.ship)){G.cine.t+=dt;const um=(s.res.m||s.res.ship).position,c=pp.clone().lerp(um,.35),a=G.cine.t*.2+hd+.8,r=s.res.k==='heli'?40:s.res.k==='sub'?55:30;cam.position.set(c.x+Math.cos(a)*r,Math.max(c.y,0)+(s.res.k==='heli'?5:8),c.z+Math.sin(a)*r);cam.up.set(0,1,0);cam.lookAt(c);return}
  if(G.cine&&!s.res){G.cine.t+=dt;const a=G.cine.t*.25+hd;cam.position.set(pp.x+Math.cos(a)*24,pp.y+9,pp.z+Math.sin(a)*24);cam.up.set(0,1,0);cam.lookAt(pp);return}
  if(view===0&&s.ph!=='canopy'){cam.position.copy(pp).add(V(0,s.ph==='water'?.45:.4,0));cam.quaternion.setFromEuler(new T.Euler((s.ph==='chute'||s.ph==='free'?-.35:-.08)+(G.lkX||0),-hd+(G.lkY||0),0,'YXZ'));return}
  if(view===2){const a=s.T*.15;cam.position.set(pp.x+Math.cos(a)*22,pp.y+6,pp.z+Math.sin(a)*22);cam.up.set(0,1,0);cam.lookAt(pp);return}
  const D0={canopy:45,seat:24,free:14,chute:18,water:9,land:8}[s.ph]||10,U0={canopy:9,seat:5,free:3,chute:1.5,water:3.2,land:2.6}[s.ph]||3,w=pp.clone().addScaledVector(back,D0).add(V(0,U0,0));
  camP.lerp(w,G.snapCam?1:1-Math.exp(-dt*(s.ph==='seat'?8:3.5)));camP.y=Math.max(camP.y,ground(camP.x,camP.z)+1.2);cam.position.copy(camP);cam.up.set(0,1,0);cam.lookAt(pp.clone().add(V(0,s.ph==='chute'?3.2:.4,0)))}
function survHud(){const s=surv,cx=W/2,land=W>Hh,my=land?Hh*.46:Hh*.4,W0=G.windV||V(),Y='#ffd66b';
  const nm={canopy:'Haube abgesprengt',seat:'Schleudersitz',free:'Freier Fall',chute:'Am Fallschirm',water:'Im Wasser',land:'An Land',deckL:'An Deck',dead:''}[s.ph]||'';const ty=land?106:196;txt(nm,cx,ty,'center',18,Y);
  let y=my;const L=(t,c=G1,z=15)=>{txt(t,14,y,'left',z,c);y+=19};const air=['seat','free','chute','canopy'].includes(s.ph);
  if(air){L(`${Math.max(0,Math.round(s.pos.y))} m Höhe`,G1,22);y+=4;L(`Sinken ${Math.max(0,-s.vel.y).toFixed(1)} m/s`);L(`Fahrt ${Math.hypot(s.vel.x,s.vel.z).toFixed(1)} m/s`)}
  L(`Wind ${W0.length().toFixed(0)} m/s aus ${String((Math.round(Math.atan2(-W0.x,W0.z)/D)+360)%360).padStart(3,'0')}°`);
  const tr=ship.position.clone().sub(s.pos),br=v=>String((Math.round(Math.atan2(v.x,-v.z)/D)+360)%360).padStart(3,'0');L(`Träger ${(Math.hypot(tr.x,tr.z)/1000).toFixed(1)} km · ${br(tr)}°`);
  const sd=sdAt(s.pos.x,s.pos.z);if(sd<0)L(`Küste ${(-sd/1000).toFixed(1)} km`);if(s.hp<100)L(`Zustand ${Math.round(s.hp)} %`,s.hp<50?'#ff8a6c':G1);
  if(s.res){const e=eta(s),u=UNIT[s.res.k];txt(`${u.de}: ${s.res.st==='enroute'||s.res.st==='rhib'?(s.found?'im Anflug':'sucht dich')+' · noch ca. '+Math.floor(e/60)+':'+String(Math.round(e%60)).padStart(2,'0'):'bei dir'}`,cx,ty+20,'center',15,'#fff1de')}
  else if(!air||s.ph==='chute')txt('Notsender aktiv',cx,ty+20,'center',15,'#fff1de');
  if(s.ph==='free')txt('Leertaste: Schirm öffnen',cx,my+40,'center',17,'#fff1de');if(G.ff)txt('Zeitraffer ×4 (Z)',cx,ty+58,'center',16,Y);
  y+=6;L(`Signal ${s.flr} · Rauch ${s.smk} · Pistole ${s.ammo}`,'#fff1de',13);L(`Erste Hilfe ${s.kit}${s.raft?' · Floß':''}${s.lampOn?' · Lampe an':''}`,'#fff1de',13);
  const mk=(p,n,c)=>{const q=prj(p);if(!q.ok||q.x<20||q.x>W-20||q.y<60||q.y>Hh-120)return;H.strokeStyle=c;H.lineWidth=2;H.strokeRect(q.x-10,q.y-10,20,20);txt(`${n} ${(p.distanceTo(s.pos)/1000).toFixed(1)} km`,q.x,q.y+26,'center',13,c)};
  mk(ship.position.clone().setY(DECK),'Träger','#7fe0ff');if(s.en&&s.en.st==='in'){mk(s.en.m.position,'Feindboot','#ff6a4a');txt(`Feindliches Boot: ${Math.round(s.en.m.position.distanceTo(s.pos))} m`,W/2,(W>Hh?106:196)+76,'center',16,'#ff8a6c')}if(s.res&&(s.res.m||s.res.ship))mk((s.res.m||s.res.ship).position,UNIT[s.res.k].de,'#ffd66b');
  const r=42,rx=W-14-r,ry=12+r,rg=6000;H.fillStyle='#0c2830b8';H.strokeStyle='#fff1de80';H.lineWidth=1.5;H.beginPath();H.arc(rx,ry,r,0,7);H.fill();H.stroke();const hd=s.hd;
  const bl=(p,c,z)=>{const dx=p.x-s.pos.x,dz=p.z-s.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-hd,q=Math.min(1,d/rg)*(r-4);H.fillStyle=c;H.beginPath();H.arc(rx+Math.sin(a)*q,ry-Math.cos(a)*q,z,0,7);H.fill()};
  H.save();H.beginPath();H.arc(rx,ry,r-1,0,7);H.clip();H.fillStyle='#6f8a4877';for(const key in CP){H.beginPath();CP[key].forEach(([x,z],j)=>{const dx=x-s.pos.x,dz=z-s.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-hd,q=d/rg*(r-4);const px=rx+Math.sin(a)*q,py=ry-Math.cos(a)*q;j?H.lineTo(px,py):H.moveTo(px,py)});H.closePath();H.fill()}H.restore();
  bl(ship.position,'#7fe0ff',3.5);for(const e of ESC)bl(e.o.position,'#9fb8c8',2.5);if(s.res&&(s.res.m||s.res.ship))bl((s.res.m||s.res.ship).position,'#ffd66b',3.5);H.fillStyle='#fff1de';H.beginPath();H.moveTo(rx,ry-5);H.lineTo(rx+4,ry+4);H.lineTo(rx-4,ry+4);H.fill()}



/* Höhe des gezeichneten Geländes: Die Kacheln haben ein 100-m-Raster (weiter weg gröber), ground() rechnet fein.
   An Kuppen liegt die gezeichnete Fläche deshalb über ground() und die Figur versank. Strahl von oben auf die Kachel unter dem Punkt. */
const _vgr=new T.Raycaster(),_vgd=V(0,-1,0),_vgo=V(),_vgb=new T.Box3();
function visGround(x,z){const g0=ground(x,z);if(typeof TILES==='undefined')return g0;let best=-1e9;_vgo.set(x,g0+800,z);_vgr.set(_vgo,_vgd);_vgr.far=1600;
 for(const t of TILES){const g=t.geometry;if(!g.boundingBox)g.computeBoundingBox();_vgb.copy(g.boundingBox).translate(t.position);if(x<_vgb.min.x||x>_vgb.max.x||z<_vgb.min.z||z>_vgb.max.z)continue;
  const h=_vgr.intersectObject(t,false);if(h.length&&h[0].point.y>best)best=h[0].point.y}
 return best>-1e8&&Math.abs(best-g0)<40?best:g0}
