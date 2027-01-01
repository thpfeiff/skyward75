/* ---------- Schleife ---------- */
function step(dt){if(G.cine&&G.ff){G.ff=false;btns()}if(G.mode==='fly'&&surv&&G.ff&&!step.in){step.in=1;for(let i=0;i<3;i++)step(dt);step.in=0}if(G.mode==='fly'){G.t+=dt;opt.log=opt.log||{};opt.log.time=(opt.log.time||0)+dt;fly(dt);if(P.st!=='gone'&&P.st!=='trap'&&G.mode==='fly'&&!surv)G.m.up(dt);fxUp(dt);flaresUp(dt);debUp(dt);vaporUp(dt);for(const f of foes)foeUp(f,dt);ciwsUp(dt);ssUp(dt);deckLife(dt);things(dt);sonicUp(dt);chatter(dt);if(G.rt>0&&(G.rt-=dt)<=0)$('m-r').textContent='';$('msg').classList.toggle('ap',P.gear&&P.st==='air'&&P.pos.z<6000&&P.pos.z>0);glide.visible=false;
    const throttlePct=Math.round(P.thr*100);
    if(step.lastThrottle!==throttlePct){step.lastThrottle=throttlePct;$('thr-f').style.height=throttlePct+'%';$('thr-t').textContent=throttlePct;$('thr').setAttribute('aria-valuenow',throttlePct)}}
  life(dt);
  if(eng&&SND.ab){const fl=G.mode==='fly'&&opt.snd,air=fl&&P&&['air','cat','deck'].includes(P.st),ck=view===0&&air&&!surv,en=P?(P.eng[0]+P.eng[1])/2:0,t=AC.currentTime,s=surv;
    eng.gain.setTargetAtTime(air?(.035+P.thr*.11)*Math.max(.15,en)*(ck?.55:1):0,t,.1);engF.frequency.setTargetAtTime((110+(P?P.thr*430:0))*(ck?.65:1),t,.1);SND.ab.gain.setTargetAtTime(air&&P.ab?(ck?.07:.16):0,t,.15);
    const v0=s?s.vel.length():P?P.v:0,v=Number.isFinite(v0)?v0:0,wv=!fl?0:s?(['seat','free'].includes(s.ph)?clamp(v/55,0,1)*.13:s.ph==='chute'?.02+clamp(v/12,0,1)*.03:0):air&&P.st==='air'?Math.pow(clamp(P.v/350,0,1),2)*(ck?.035:.08)+(P.brkK||0)*clamp(P.v/220,0,1)*(ck?.05:.09):0;SND.wind.gain.setTargetAtTime(wv,t,.2);SND.wf.frequency.setTargetAtTime(350+v*(s?14:4),t,.2);
    SND.wave.gain.setTargetAtTime(fl&&s&&(s.ph==='water'||s.ph==='land'&&sdAt(s.pos.x,s.pos.z)<40)?.07:0,t,.5);
    let rv=0,pn=0;if(fl&&s&&s.res&&s.res.k==='heli'){const hp=s.res.m.position,d=hp.distanceTo(cam.position),l=hp.clone().applyMatrix4(cam.matrixWorldInverse);rv=clamp(260/(d+80),0,1)*.4;pn=clamp(l.x/(Math.abs(l.z)+15),-1,1)}SND.rot.gain.setTargetAtTime(rv,t,.3);if(SND.pan.pan)SND.pan.pan.setTargetAtTime(pn,t,.1)}
  if(G.mode==='fly'&&P){if((G.mkT=(G.mkT||0)-dt)<0){G.mkT=1;const c=foes.some(f=>!f.calm&&f.pos.distanceTo(P.pos)<9000)||msls.some(m=>m.target===P),k=surv?.4:c?1:.72;if(k!==G.musK){G.musK=k;musGain()}}
    if(P.st==='air'&&opt.snd&&AC){if((P.gl>5.5||P.gl<-1.5||(P.gs||0)>.25)&&!(P.gloc>0)&&(G.brT=(G.brT||0)-dt)<0){G.brT=Math.max(.6,1.6-(P.gl-5)*.15);noise((view===0?.1:.05)+(P.gs||0)*.08,650,.5);if((P.gs||0)>.4)setTimeout(()=>noise(.07,420,.35),260)}if(P.stall&&(G.swT=(G.swT||0)-dt)<0){G.swT=.25;beep(880,.08,.04)}}}}
/* „Zum Landeanflug“ nur zeigen, wenn er hilft: in der Luft, nicht im Endanflug (ILS aktiv oder mit Fahrwerk näher als 12 km am Landeziel) */
let jvT=0;function jumpVis(){if((jvT+=1)%15)return;const b=$('b-jump');if(!b||b.hidden||!P)return;let weg=P.st!=='air'||!!(G.ILS&&G.ILS.on);
 if(!weg&&P.gear){const sd=Math.hypot(P.pos.x-ship.position.x,P.pos.z-ship.position.z);weg=sd<12000||(APT.on&&APT.rw&&Math.hypot(P.pos.x-APT.rw.A.x,P.pos.z-APT.rw.A.z)<12000)}b.classList.toggle('weg',weg)}
const _lw=V();function lamps(){const t=performance.now()/1000,dk=DK[G.env]??0;
  for(const L of LG){let on=1;if(L.blink){const[p,d,ph=0]=L.blink;on=((t+ph)%p)<d?1:0}L.sp.visible=!!on;L.sp.material.opacity=L.day?Math.max(L.day,.12+.88*dk):L.night?(dk>.25?dk:0):L.dayO&&dk<.2?L.dayO:.12+.88*dk;let sc=L.s*(L.screen||L.day?1:.55+.45*dk);if(L.min){L.sp.getWorldPosition(_lw);sc=Math.max(sc,cam.position.distanceTo(_lw)*L.min*(.4+.6*Math.max(dk,L.day||0)))}L.sp.scale.setScalar(sc)}
  winMat.color.set(0x26323a).lerp(new T.Color(0xffc56a),dk);for(const k in bMats)bMats[k].emissiveIntensity=dk*1.1;cityPts.material.opacity=dk;LM.gg.pts.material.opacity=dk;LM.bbw.bp.material.opacity=dk;LM.cars.pts.material.opacity=Math.max(.0,dk);if(LM.sfCrown)LM.sfCrown.emissiveIntensity=dk*.8;ship.userData.flood.intensity=dk*.3;
  const u=own.userData;u.land.intensity=P&&P.st==='air'&&P.gear?1.1*dk:0;u.ll.visible=!!(P&&P.gear&&dk>.2&&view!==0);
  const b=ship.userData.ball;let e=0;if(P&&P.st==='air'&&P.pos.z>60){e=(P.pos.y-PATH(P.pos.z))/(4+P.pos.z*.012)}b.position.y=DECK+4+clamp(e,-1.5,1.5)*1.6;b.material.color.set(e<-1.4?'#ff2a1a':'#ffb020')}
let last=0,loop=true,flightStats=null;
function beginStats(demo){
 last=0;rate.mode='';FPS.v=0;
 flightStats=demo?Array.from({length:3},()=>({secs:0,frames:0})):null;
}
function demoSummary(){
 if(!flightStats||opt.fps===false)return '';
 const s=flightStats.reduce((n,f)=>n+f.secs,0);
 if(s<3)return '';
 const n=flightStats.reduce((n,f)=>n+f.frames,0);
 const parts=flightStats.map((f,i)=>f.secs>.4?['Start','Flug','Anflug'][i]+' '+Math.round(f.frames/f.secs):'').filter(Boolean);
 return '\n\nØ '+Math.round(n/s)+' FPS\n'+parts.join(' · ')+(n/s<28&&opt.gq!=='niedrig'?'\nTipp für den nächsten Flug\nIm Hauptmenü „Mobil Lite wählen“ antippen.':'')
}
const rate={t:0,n:0,good:0,wait:1,mode:''};
function mobileRatio(){let q=GQ();return Math.min(devicePixelRatio||1,q.pr,Math.sqrt((q.pixels||1850000)/Math.max(1,innerWidth*innerHeight)))}
function performanceWindow(dt){
 const key=G.mode+'|'+opt.gq+'|'+(bayIndex>=0);
 if(rate.mode!==key||dt>.48){
  rate.mode=key;rate.t=rate.n=rate.good=0;rate.wait=.55;FPS.v=0;return
 }
 if(rate.wait>0){rate.wait-=dt;return}
 rate.n++;rate.t+=dt;if(dt>.04)rate.sp=(rate.sp||0)+1;
 if(rate.t<.8)return;
 const hz=rate.n/rate.t,sp=rate.sp||0;rate.sp=0;
 FPS.v=hz;rate.t=rate.n=0;
 /* Ruckler zählen mit: Der Durchschnitt allein war trotz vieler Bilder über 40 ms oft noch „gut“, die Auflösung stieg dann bis 1,35 (Messflug Golden Gate: 96 Ruckler) */
 rate.calm=sp?0:(rate.calm||0)+1;
 const q=GQ(),limit=mobileRatio(),cur=R.getPixelRatio(),floor=Math.min(limit,opt.gq==='niedrig'?.56:q.fast?.68:.72);
 let target=cur;
 if(sp>=3&&hz>=32){rate.good=0;target=Math.max(floor,cur*.9)}
 else if(hz<32){
  rate.good=0;target=Math.max(floor,cur*(hz<23?.76:.87));
  if(q.fast&&hz<27)leanMode=true
 }else if(hz>52&&rate.calm>=4){
   if(++rate.good>=3){
    if(leanMode&&q.fast&&opt.gq!=='niedrig')leanMode=false;
    else if(opt.gq!=='niedrig')target=Math.min(limit,cur+.09);
    rate.good=0
   }
 }else rate.good=0;
 if(Math.abs(cur-target)>.035){R.setPixelRatio(target);onResizePost();rate.wait=.38}
}
function frame(dt){padPoll();mstickUp();
 const n=G.mode==='fly'?Math.max(1,Math.min(5,Math.ceil(dt/.0334))):1;
 if(G.mode!=='replay')for(let a=0;a<n;a++)step(dt/n);else fxUp(dt);
 if(G.mode==='replay')rplUp(dt);camera(dt);if(G.mode==='replay')rplCam(dt);rplRec(dt);tcasUp(dt);chatUp();rsUp(dt);tzUp();aptLifeUp(dt);jumpVis();pipUp(dt);lamps();tuneScene();visUp();renderMain();pipRender();drawHud();fpsHud()
}
function tick(t){
 if(!loop)return;
 requestAnimationFrame(tick);
 if(document.hidden){last=0;return}
 if(G.mode==='pause'||G.mode==='end'||!$('panel').hidden||$('mapDialog').open){last=0;return}
 if(last&&t-last<13.2)return;
 const dt=last?Math.max(.0005,(t-last)*.001):1/60;
 if(last&&flightStats&&G.mode==='fly'){
   const bucket=flightStats[G.apph?2:P.st==='air'?1:0];
   bucket.frames++;bucket.secs+=dt
 }
 last=t;
 performanceWindow(dt);
 frame(dt>.32?1/60:Math.min(.1667,dt))
}

size();menu();
window.nordwacht={visG:visGround,get menu(){return menu},get end(){return end},PTS,ptCount,bigBoom,puff,GTX,get BMESH(){return BMESH},__life:(dt)=>{for(const A of AIRL)aptLife(A,dt)},AIRL,FL,LT,aptHit,APT,RWY,surfAt,rwHit,aptSet,aptBest,gndContact,TZ,FOGQ,sunCalc,sfParts,tzBuild,get ENVZ(){return ENV.zeit},PIP,missile,graphicLevel,get msls(){return msls},GP,WND,EX,MS,keyhelp,gv,ground,height,AIRG,seahawk,heliModel,rhibModel,jeepModel,pilotModel,DL,CREW,SSL,get SSM(){return SSM},foe,CIWS,CATS,get CAT1(){return CAT1},get CWB(){return CWB},get trk(){return trkState},ship,DP,inPoly,PHASE,PHN,get G2(){return G},MIS,idx,kill,opt,get foes2(){return foes},clouds,cam,R,async musicTest(sec){const A=new OfflineAudioContext(2,44100*sec,44100),M=musicBus(A),l=A.createGain();l.gain.value=.55;M.sh.connect(l);l.connect(M.dry);l.connect(M.rv);M.out.gain.value=.5;M.out.connect(A.destination);M.next=.1;while(M.next<sec)barH(M,M.next,M.bar++),M.next+=HBAR;const b=await A.startRendering(),d=b.getChannelData(0);let q=0,pk=0,w=[];for(let i=0;i<d.length;i++){q+=d[i]*d[i];pk=Math.max(pk,Math.abs(d[i]))}for(let k=0;k<sec;k+=2){let z=0;for(let i=k*44100;i<(k+2)*44100;i++)z+=d[i]*d[i];w.push(+Math.sqrt(z/88200).toFixed(4))}return{rms:Math.sqrt(q/d.length),pk,w}},scene:S,movers,G,MIS,act,start,step,frame,get I(){return I},get P(){return P},get surv(){return surv},get I(){return I},PATH:z=>PATH(z),eject,dispatch,get ESC(){return ESC},act,get FX(){return FX},get foes(){return foes},get tgt(){return tgt},set tgt(v){tgt=v},stop(){loop=false},setView(v){view=v}};
const h=window.claude?.hot;h?.snapshot(()=>({i:G.mode==='menu'?-1:G.i}));const boot=d=>{if(d&&d.i>=0)start(d.i);requestAnimationFrame(tick)};h?.ready?h.ready(boot):boot(h?.data);


};
(async()=>{
 const loader=document.getElementById('bootmsg'),story=document.getElementById('loadStory'),extra=document.getElementById('loadNote');
 const fail=e=>{
   console.error(e);document.body.classList.remove('loading');
   story.textContent='Der Start hat nicht geklappt.';
   extra.textContent='Öffne die heruntergeladene HTML-Datei in Chrome oder Edge auf einem PC mit WebGL. '+String(e.message||'').slice(0,110);
   const button=document.createElement('button');button.textContent='Mit Basiskarte und niedriger Grafik neu starten';button.onclick=()=>{location.hash='basis';location.reload()};loader.appendChild(button)
 };
 try{
  await skyMaps.init();
  story.textContent='Die Bucht von San Francisco wird aufgebaut …';
  await new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,35)));
  window.launchSkyward();
  document.body.classList.remove('loading');loader.remove()
 }catch(e){fail(e)}
})();

