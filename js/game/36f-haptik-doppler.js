/* ---------- Vibration auf dem Handy und Dopplerklang bei Vorbeiflügen ----------
   Vibration (Vibration API, auf Android-Browsern vorhanden; iPhone-Safari kennt sie nicht und bleibt still):
   Aufsetzen und Fanghaken nach Sinkrate, Katapultschuss, Kanonenfeuer (kurze, gedrosselte Stöße), Treffer, Explosionen in der Nähe,
   Schleudersitz, Absturz. Einstellung „Vibration: an/aus“, Standard an.
   Doppler: Das nächste fremde Flugzeug in 3 km bekommt ein eigenes Triebwerksgeräusch (Rauschen + Heulton), Lautstärke nach Entfernung,
   Tonhöhe nach Dopplerformel f' = f·(c + v_Hörer)/(c − v_Quelle) mit c = 340 m/s, links/rechts nach Lage zur Kamera.
   Nur eine Stimme gleichzeitig, eine Suche alle 0,25 s: kaum Rechenlast. */
const HAP={last:0,gunT:0,hp:null,gun:null,st:'',vy:0};
function vib(p){if(opt.vib===false||!navigator.vibrate||document.hidden)return;const t=performance.now();if(t-HAP.last<40&&!Array.isArray(p))return;HAP.last=t;try{navigator.vibrate(p)}catch(e){}}
function hapUp(dt){if(G.mode!=='fly'||!P)return;const st=P.st,s0=HAP.st;
 if(st!==s0){HAP.st=st;
  if((st==='gnd'||st==='trap'||st==='deck')&&s0==='air'){const vs=Math.abs(HAP.vy);vib(st==='trap'?[70,40,160]:Math.round(clamp(25+vs*18,30,160)))}
  else if(st==='cat'&&s0==='deck')vib(60);else if(st==='air'&&s0==='cat')vib([40,30,220]);
  else if(st==='gone')vib([300,80,500]);else if(st==='ejected')vib([120,60,200])}
 if(P.vel)HAP.vy=P.vel.y;
 if(HAP.hp!=null&&P.hp<HAP.hp-.5)vib([Math.round(clamp((HAP.hp-P.hp)*8,40,180))]);HAP.hp=P.hp;
 if(HAP.gun!=null&&P.gun<HAP.gun&&(HAP.gunT-=dt)<0){HAP.gunT=.12;vib(14)}HAP.gun=P.gun}
{const b0=bigBoom;bigBoom=function(p,sz=1,water){const r=b0.apply(this,arguments);try{if(G.mode==='fly'&&p){const d=cam.position.distanceTo(p);if(d<1500)vib(Math.round(clamp(sz*90*(1-d/1500),20,260)))}}catch(e){}return r}}
/* ---------- Doppler ---------- */
const DOP={on:false,g:null,bp:null,lp:null,osc:null,og:null,pan:null,src:null,tgt:null,prev:V(),cprev:V(),t:0,k:1};
function dopInit(){if(DOP.g||!AC||!nb)return;const g=AC.createGain();g.gain.value=0;const pan=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();
 const src=AC.createBufferSource();src.buffer=nb;src.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.7;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;
 const lg=AC.createGain();lg.gain.value=.9;src.connect(bp).connect(g);src.connect(lp).connect(lg).connect(g);
 const osc=AC.createOscillator();osc.type='sawtooth';osc.frequency.value=2400;const of=AC.createBiquadFilter();of.type='bandpass';of.frequency.value=2400;of.Q.value=6;const og=AC.createGain();og.gain.value=.05;osc.connect(of).connect(og).connect(g);
 g.connect(pan).connect(AC.destination);src.start(0,Math.random());osc.start();Object.assign(DOP,{g,bp,lp,osc,of,og,pan,src})}
function dopFind(){/* nächstes fremdes Flugzeug in der Luft */const c=cam.position;let best=null,bd=3000*3000;const chk=(ref,p,k)=>{const dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;best={ref,p,k}}};
 for(const f of foes){if(f.ship||!f.mesh||!f.mesh.visible||f.dive)continue;chk(f,f.pos,f.kind==='af1'||f.kind==='cargo'?'big':'jet')}
 if(typeof PLANES!=='undefined')for(const q of PLANES){if(q.o&&q.o.visible)chk(q,q.o.position,q.k==='hi'?'big':'prop')}
 if(typeof AIRL!=='undefined')for(const A of AIRL)for(const o of A.ac)if(o.ph==='fin'||o.ph==='to'||o.ph==='climb'||o.ph==='roll')chk(o,o.p,'big');
 if(typeof DL!=='undefined'&&DL.init&&DL.jm&&DL.jm.visible)chk(DL.jm,DL.jm.position,'jet');
 return best}
function dopUp(dt){if(!AC||!opt.snd||G.mode!=='fly'){if(DOP.g)DOP.g.gain.setTargetAtTime(0,AC?AC.currentTime:0,.2);return}dopInit();if(!DOP.g)return;const t=AC.currentTime,c=cam.position;
 if((DOP.t-=dt)<0){DOP.t=.25;const b=dopFind();if(!b||!DOP.tgt||b.ref!==DOP.tgt.ref){DOP.tgt=b;if(b)DOP.prev.copy(b.p);DOP.k=1}}
 const b=DOP.tgt;if(!b||dt<=0){DOP.g.gain.setTargetAtTime(0,t,.3);DOP.cprev.copy(c);return}
 const p=b.p,vs=V().subVectors(p,DOP.prev).divideScalar(dt),vl=V().subVectors(c,DOP.cprev).divideScalar(dt);DOP.prev.copy(p);DOP.cprev.copy(c);
 const to=V().subVectors(c,p),d=Math.max(1,to.length());to.divideScalar(d);/* Geschwindigkeit der Quelle zum Hörer hin, des Hörers zur Quelle hin */
 const sv=clamp(vs.dot(to),-300,300),lv=clamp(-vl.dot(to),-300,300),k=clamp((340+lv)/(340-sv),.5,2.2);if(!Number.isFinite(k))return;DOP.k+=(k-DOP.k)*Math.min(1,dt*8);
 const base=b.k==='big'?620:b.k==='prop'?240:900,ck=view===0&&!surv?.45:1,vol=clamp(Math.pow(260/(d+80),1.4),0,1)*(b.k==='prop'?.25:.42)*ck;
 DOP.g.gain.setTargetAtTime(Number.isFinite(vol)?vol:0,t,.12);DOP.bp.frequency.setTargetAtTime(base*DOP.k,t,.05);DOP.lp.frequency.setTargetAtTime(220*DOP.k,t,.05);
 const wf=(b.k==='big'?1800:b.k==='prop'?110:2600)*DOP.k;DOP.osc.frequency.setTargetAtTime(wf,t,.05);DOP.of.frequency.setTargetAtTime(wf,t,.05);DOP.og.gain.setTargetAtTime(b.k==='prop'?.12:.05,t,.2);
 if(DOP.pan.pan){const l=p.clone().applyMatrix4(cam.matrixWorldInverse);DOP.pan.pan.setTargetAtTime(clamp(l.x/(Math.abs(l.z)+20),-1,1)*.8,t,.08)}}
{const f0=fly;fly=function(dt){f0(dt);try{hapUp(dt);dopUp(dt)}catch(e){}}}
/* Einstellung */{const o0=opts;opts=function(){o0();const b=$('o-vib');if(b){b.hidden=!navigator.vibrate;b.textContent='Vibration: '+(opt.vib===false?'aus':'an')}};const b=$('o-vib');if(b)b.onclick=()=>{opt.vib=opt.vib===false;save();opts();if(opt.vib!==false)vib(40)}}
setInterval(()=>{if(DOP.g&&AC&&(G.mode!=='fly'||!opt.snd))DOP.g.gain.setTargetAtTime(0,AC.currentTime,.1)},250);
window.__hap={HAP,DOP,dopFind,vib};
