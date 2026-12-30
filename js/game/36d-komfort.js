/* ---------- Komfort: Landewetter und Sichtweite, ziviler Funk, Wiederholung der letzten 90 Sekunden, Freiflug fortsetzen ---------- */
/* Einstellungen */
const VISL=['normal','10','4','1.5'],VISN={normal:'normal','10':'10 km','4':'4 km','1.5':'1,5 km'},WXWL=['normal','stark'],WXWN={normal:'normal',stark:'stark und böig'};
{const o0=opts;opts=function(){o0();const v=$('o-vis'),w=$('o-wxw'),a=$('o-atc');if(v)v.textContent='Sichtweite: '+VISN[opt.vis||'normal'];if(w)w.textContent='Landewind: '+WXWN[opt.wxw||'normal'];if(a)a.textContent='Ziviler Funk: '+(opt.atc===false?'aus':'an');const tc=$('o-tcas');if(tc)tc.textContent='TCAS: '+(opt.tcas===false?'aus':'an')}}
$('o-vis').onclick=()=>{opt.vis=VISL[(VISL.indexOf(opt.vis||'normal')+1)%VISL.length];save();opts()};
$('o-wxw').onclick=()=>{opt.wxw=WXWL[(WXWL.indexOf(opt.wxw||'normal')+1)%WXWL.length];save();opts()};
$('o-atc').onclick=()=>{opt.atc=opt.atc===false;save();opts()};
$('o-tcas').onclick=()=>{opt.tcas=opt.tcas===false;save();opts()};
/* Sichtweite: Dunst so dicht, dass in der gewählten Entfernung noch 5 % Kontrast bleiben (exp²-Nebel: Dichte = 1,73 / Sicht) */
function visUp(){const v=opt.vis||'normal';if(v!=='normal'&&S.fog){const d=1.73/(+v*1000);if(S.fog.density<d)S.fog.density=d}}
/* Landewind „stark“: 2,6-facher Wind mit Böen (höchstens etwa 28 kt) */
{const w0=windInit;windInit=function(){w0();if(opt.wxw==='stark'){const sp=Math.min(14.5,WND.sp*2.6),k=sp/Math.max(WND.sp,.1);WND.base.multiplyScalar(k);WND.sp=sp;WND.storm=true;G.windV=WND.base.clone();G.wa=WND.base.clone();G.windTxt=G.windTxt.replace(/\d+ kt/,Math.round(sp*1.944)+' kt böig')}}}
/* ---------- Ziviler Funk: Tower spricht mit den Verkehrsflugzeugen ---------- */
const AIRLN=['United','Alaska','Delta','American','Southwest','JetBlue','Lufthansa','Air Canada','Hawaiian','Cathay'];
const CHATC={last:-99};
function acCall(o){if(!o.cs){o.cs=AIRLN[(Math.random()*AIRLN.length)|0]+' '+(100+((Math.random()*890)|0))}return o.cs}
function chatUp(){if(opt.atc===false||G.mode!=='fly'||!P||surv)return;for(const A of AIRL){const near=P.pos.distanceTo(A.c)<26000;for(const o of A.ac){const ph=o.ph;if(o.lastPh===ph)continue;const was=o.lastPh;o.lastPh=ph;if(!near||was===undefined)continue;
  if(G.t-CHATC.last<16||(G.ct2||0)>0)continue;const tw=TWRN[A.id]||(A.id+' Tower'),w=G.windTxt?G.windTxt.replace(' kt',' knots').replace('°','').replace(' böig',' gusting'):'calm';let t=null;
  if(ph==='roll'&&o.r)t=`${acCall(o)}, ${tw}, welcome, exit next taxiway, contact ground.`;
  else if(ph==='hold'&&o.dr)t=`${acCall(o)}, hold short runway ${o.dr.id}, traffic landing.`;
  else if(ph==='line'&&o.dr)t=`${acCall(o)}, runway ${o.dr.id}, line up and wait.`;
  else if(ph==='to'&&o.r)t=`${acCall(o)}, runway ${o.r.id}, wind ${w}, cleared for takeoff.`;
  else if(ph==='climb')t=`${acCall(o)}, contact NorCal Departure, good day.`;
  if(t){CHATC.last=G.t;say(tw,t)}}}}
{const f0=aptLife;aptLife=function(A,dt){f0(A,dt);for(const o of A.ac)if(o.ph==='fin'&&o.lastPh===undefined)o.lastPh='fin'}}
/* ---------- Wiederholung ---------- */
const RPL={buf:[],T:90,acc:0,on:false,t:0,cam:0,camT:0,camP:V(),last:null,objs:new Map(),ev:[],evI:0,snap:null};
/* Explosionen mitschreiben (nur im Flug, nicht beim Abspielen) */{const b0=bigBoom;bigBoom=function(p,sz,water){if(!RPL.on&&G.mode==='fly')RPL.ev.push({t:G.t,p:p.clone(),sz:sz??1,w:water});RPL.ev.length>200&&RPL.ev.shift();return b0(p,sz,water)};RPL.boom=b0}
function rplRec(dt){if(G.mode!=='fly'||!P||surv)return;if((RPL.acc+=dt)<1/15)return;RPL.acc=0;if(!['air','gnd','cat','trap','deck','ejected'].includes(P.st))return;
 const O=[];for(const f of foes){const m=f.mesh;if(!m||f.ship)continue;RPL.objs.set(m.id,m);O.push([m.id,m.position.clone(),m.quaternion.clone()])}
 for(const ms of msls){const m=ms.m;if(!m)continue;RPL.objs.set(m.id,m);O.push([m.id,m.position.clone(),m.quaternion.clone()])}
 RPL.buf.push({t:G.t,p:P.pos.clone(),q:P.q.clone(),v:P.v,ab:!!P.ab,o:O});while(RPL.buf.length&&RPL.buf[0].t<G.t-RPL.T)RPL.buf.shift();while(RPL.ev.length&&RPL.ev[0].t<G.t-RPL.T)RPL.ev.shift();if(RPL.buf.length%150===0){const live=new Set();for(const b of RPL.buf)for(const o of b.o)live.add(o[0]);for(const k of RPL.objs.keys())if(!live.has(k))RPL.objs.delete(k)}}
function rplStart(){const b=RPL.buf;if(b.length<30)return;
 /* Zustand aller mitgeschriebenen Objekte merken; zerstörte wieder in die Szene holen */RPL.snap=[];for(const[id,m]of RPL.objs){RPL.snap.push([m,m.parent,m.visible,m.position.clone(),m.quaternion.clone()]);if(!m.parent)S.add(m);m.visible=false}RPL.evI=0;
 RPL.on=true;RPL.t=b[0].t;RPL.cam=-1;RPL.camT=0;RPL.mode0=G.mode;G.mode='replay';$('panel').hidden=true;$('ui').hidden=true;$('rpl').hidden=false;own.visible=true;RPL.wasVis=own.visible}
function rplStop(){if(!RPL.on)return;RPL.on=false;if(RPL.snap){for(const[m,par,vis,p,q]of RPL.snap){m.position.copy(p);m.quaternion.copy(q);m.visible=vis;if(!par)S.remove(m)}RPL.snap=null}G.mode='end';$('rpl').hidden=true;$('panel').hidden=false;if(P&&(P.st==='gone'||P.st==='wreck'))own.visible=false}
function rplUp(dt){const b=RPL.buf;RPL.t+=dt;if(RPL.t>=b[b.length-1].t){rplStop();return}let i=0;while(i<b.length-2&&b[i+1].t<RPL.t)i++;const a=b[i],c=b[i+1];RPL.cur=a;const f=clamp((RPL.t-a.t)/Math.max(c.t-a.t,1e-3),0,1);
 own.position.copy(a.p).lerp(c.p,f);own.quaternion.copy(a.q).slerp(c.q,f);P.ab=a.ab;
 /* andere Flugzeuge und Raketen: zwischen den Proben gleiten, sonst ausblenden */{const cm=new Map(c.o.map(o=>[o[0],o]));for(const[id,m]of RPL.objs)m.visible=false;for(const o of a.o){const m=RPL.objs.get(o[0]);if(!m)continue;const o2=cm.get(o[0]);m.visible=true;m.position.copy(o[1]);m.quaternion.copy(o[2]);if(o2){m.position.lerp(o2[1],f);m.quaternion.slerp(o2[2],f)}}}
 /* Explosionen zur passenden Zeit erneut zünden */while(RPL.evI<RPL.ev.length&&RPL.ev[RPL.evI].t<=RPL.t){const e=RPL.ev[RPL.evI++];if(e.t>=b[0].t)RPL.boom(e.p.clone(),e.sz,e.w)}$('rpl-t').textContent=`Wiederholung · ${Math.round(b[b.length-1].t-RPL.t)} s · antippen zum Beenden`}
function rplCam(dt){own.visible=true;{const u=own.userData;if(u.ck)u.ck.visible=false;for(const k of['canopy','seat','body'])if(u[k])u[k].visible=true}/* wechselnde Kameras: Verfolger, Vorbeiflug von einem festen Punkt, Seitenansicht */const p=own.position,fw=V(0,0,-1).applyQuaternion(own.quaternion);RPL.camT-=dt;
 if(RPL.camT<=0){RPL.cam=(RPL.cam+1)%3;RPL.camT=6;if(RPL.cam===1){const vv=Math.max(60,(RPL.cur&&RPL.cur.v)||100);RPL.camP.copy(p).addScaledVector(fw,clamp(vv*1.6,90,320)).add(V(rnd(-60,60),rnd(8,40),rnd(-60,60)));RPL.camP.y=Math.max(RPL.camP.y,ground(RPL.camP.x,RPL.camP.z)+6)}}
 if(RPL.cam===0)cam.position.copy(p).addScaledVector(fw,-38).add(V(0,9,0));else if(RPL.cam===1)cam.position.copy(RPL.camP);else{const r=V(1,0,0).applyQuaternion(own.quaternion);cam.position.copy(p).addScaledVector(r,45).add(V(0,6,0))}
 cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+2);cam.up.set(0,1,0);cam.lookAt(p);if(cam.near!==1.5||cam.fov!==60){cam.near=1.5;cam.fov=60;cam.updateProjectionMatrix()}cam.updateMatrixWorld()}
{const e0=end;end=function(ok,text,grade){const was=G.mode;e0(ok,text,grade);if(was==='fly'&&G.mode==='end')$('p-r').hidden=RPL.buf.length<30}}
$('p-r').onclick=rplStart;$('rpl').onclick=rplStop;
{const s0=start;start=function(i){RPL.buf.length=0;RPL.ev.length=0;RPL.objs.clear();$('p-r').hidden=true;s0(i)}}
/* ---------- Freiflug fortsetzen ---------- */
const RSK='skyward75_freiflug';
function rsSave(){if(!P||G.mode==='menu'||!G.m||G.m.id!=='free'||!(P.st==='air'||P.st==='gnd'))return;try{localStorage.setItem(RSK,JSON.stringify({t:Date.now(),st:P.st,p:P.pos.toArray(),q:P.q.toArray(),v:P.v,thr:P.thr,gear:P.gear,fuel:P.fuel,gH:P.gH||0,flap:!!P.flapM}))}catch(e){}}
function rsLoad(){try{const s=JSON.parse(localStorage.getItem(RSK)||'null');return s&&Date.now()-s.t<14*864e5?s:null}catch(e){return null}}
let rsT=0;function rsUp(dt){if(G.mode==='fly'&&G.m&&G.m.id==='free'&&(rsT+=dt)>5){rsT=0;rsSave()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)rsSave()});
{const p0=pause;pause=function(){rsSave();p0()}}
function rsResume(){const s=rsLoad();if(!s)return;start(idx('free'));if(s.st==='gnd'){P.st='gnd';P.pos.fromArray(s.p);P.gH=s.gH;P.v=0;P.gear=true;P.stopped=true;P.td=null;P.q.fromArray(s.q)}else{P.st='air';P.pos.fromArray(s.p);P.q.fromArray(s.q);P.v=s.v;P.vel=null;P.w=V();P.born=-99;P.gear=s.gear}
 P.thr=s.thr;P.fuel=s.fuel;P.flapM=s.flap||null;camP.copy(P.pos).add(V(0,10,40));btns();radio('Freiflug fortgesetzt.',4)}
{const m0=menu;menu=function(){m0();const s=rsLoad(),L=$('list');if(!s||!L)return;const b=document.createElement('button');b.className='next';b.innerHTML=`<b>Freiflug fortsetzen</b>Gespeichert ${new Date(s.t).toLocaleString('de-DE',{weekday:'short',hour:'2-digit',minute:'2-digit'})} · ${s.st==='gnd'?'am Boden':Math.round(s.p[1])+' m Höhe'}`;b.onclick=e=>{e.stopPropagation();rsResume()};L.prepend(b)}}
window.__komf={trafficList:()=>trafficList(),trafficHit:()=>trafficHit(),TCAS,tcasUp:d=>tcasUp(d),TXG,txNear:(i,p,m)=>txNear(i,p,m),rwyZone:(x,z,p)=>rwyZone(x,z,p),RZN,RPL,get WND(){return WND},rsSave:()=>rsSave(),end:(a,b,c)=>end(a,b,c),menu:()=>menu(),get own(){return own},AIRL,chatUp:()=>chatUp(),aptLifeUp:d=>aptLifeUp(d)};
addEventListener('keydown',e=>{if(RPL.on&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();rplStop()}});
window.__jg=(k,c)=>jetGroup(k,c);window.__hp=(p,l)=>humanParts(p,l);window.__af1=()=>af1Group();
