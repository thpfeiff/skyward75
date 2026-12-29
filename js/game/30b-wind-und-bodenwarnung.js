/* ---------- Wind, Böen, Turbulenz und Bodenwarnung (GPWS) ----------
   Wind: Grundwind je Einsatz aus 330°–010° (der Träger liegt im Spiel fest; ein echter Träger dreht in den Wind, daher Wind über Deck von vorn),
   3–9 m/s, bei Gewitter 10–14 m/s; in Bodennähe schwächer (Grenzschicht). Böen und Turbulenz als gefiltertes Zufallsrauschen
   (Ornstein-Uhlenbeck), Turbulenz stärker unter 300 m, in Wolken und bei Gewitter. Das Flugmodell rechnet mit der Fahrt gegenüber der Luft.
   GPWS: Sinkrate (Mode 1), Gelände voraus nach 3/6/10 s Vorausschau (Annäherung), zu tief bei Sinken. Gebäude und Brücken sind nicht enthalten. */
const WND={base:V(),g:V(),t:V(),sp:0,storm:false},ZW=V();
const gauss=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.73;
function windInit(){const e=ENV[G.env]||{},storm=(e.rain||0)>1,dir=rnd(-30,10)*Math.PI/180,sp=storm?rnd(10,14):rnd(3,9);
 WND.base.set(-Math.sin(dir)*sp,0,Math.cos(dir)*sp);WND.sp=sp;WND.storm=storm;WND.g.set(0,0,0);WND.t.set(0,0,0);G.windV=WND.base.clone();G.wa=WND.base.clone();
 G.windTxt=`${String(Math.round(((dir*180/Math.PI)+360)%360)).padStart(3,'0')}° ${Math.round(sp*1.944)} kt`}
function windUp(dt,p){const h=Math.max(0,p.y-ground(p.x,p.z)),sp=WND.sp;
 /* Grenzschicht: unten weniger Wind */const f=clamp(.55+.16*Math.log(1+h/10),.55,1.35);
 /* Böen: langsam (τ 2,5 s) */const tg=2.5,sg=.22*sp,kg=Math.sqrt(2*dt/tg);WND.g.x+=-WND.g.x*dt/tg+sg*kg*gauss();WND.g.z+=-WND.g.z*dt/tg+sg*kg*gauss();WND.g.y+=-WND.g.y*dt/tg+.3*sg*kg*gauss();
 /* Turbulenz: schnell (τ 0,45 s), Stärke nach Höhe, Wolken, Gewitter */const tt=.45,st=(h<300?.9:h<1500?.9-.5*(h-300)/1200:.4)*(.5+sp/9)+(G.cloudT?2.4:0)+(WND.storm?2.2:0)+(G.turb?G.turb*.25:0),kt=Math.sqrt(2*dt/tt);
 for(const a of['x','y','z'])WND.t[a]+=-WND.t[a]*dt/tt+st*kt*gauss();
 G.wa=(G.wa||V()).copy(WND.base).multiplyScalar(f).add(WND.g).add(WND.t);G.windV=WND.base;return G.wa}
/* Bodenwarnung */
const GP={lvl:0,msg:'',tone:0};
function gpwsUp(dt){GP.tone-=dt;let lvl=0,msg='';
 if(P.st==='air'&&!surv&&P.vel){const p=P.pos,v=P.vel,h=p.y-ground(p.x,p.z),sink=-v.y,land=P.gear&&(Math.hypot(p.x-ship.position.x,p.z-ship.position.z)<9000||APT.on&&Math.hypot(p.x-APT.rw.A.x,p.z-APT.rw.A.z)<14000);
  if(h<760&&sink>0){const l1=land?14+h*.03:18+h*.06,l2=land?20+h*.05:26+h*.09;if(sink>l2){lvl=2;msg='PULL UP'}else if(sink>l1){lvl=1;msg='SINK RATE'}}
  for(const t of[3,6,10]){const q=p.clone().addScaledVector(v,t),tg=ground(q.x,q.z);if(land&&(tg<2||APT.on&&q.distanceTo(APT.rw.A)<APT.rw.L+3000))continue;const c=q.y-tg;if(c<45&&c<h-4){if(t<=6){lvl=2;msg='PULL UP'}else if(lvl<1){lvl=1;msg='TERRAIN'}break}}
  if(!land&&!P.gear&&h<30&&sink>1.5&&lvl<1){lvl=1;msg='TOO LOW'}}
 GP.lvl=lvl;GP.msg=msg;
 if(lvl===2){if(GP.tone<=0){GP.tone=1.6;gpwsTone()}warn('Pull up, pull up')}else if(lvl===1)warn(msg==='TOO LOW'?'Too low, terrain':msg==='TERRAIN'?'Terrain, terrain':'Sink rate')}
function gpwsTone(){if(!AC||!opt.snd)return;const n=AC.currentTime;for(const s of[0,.55]){const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(320,n+s);o.frequency.exponentialRampToValueAtTime(980,n+s+.42);
 g.gain.setValueAtTime(.0001,n+s);g.gain.exponentialRampToValueAtTime(.06,n+s+.04);g.gain.exponentialRampToValueAtTime(.0001,n+s+.46);o.connect(g).connect(AC.destination);o.start(n+s);o.stop(n+s+.5)}}
