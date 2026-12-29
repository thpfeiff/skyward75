/* ---------- Hintergrundmusik (eigene Komposition, live erzeugt) ---------- */
const MF=m=>440*Math.pow(2,(m-69)/12),BEAT=60/66,BAR=BEAT*4;
const CH={Dm:[38,[50,53,57,62]],Bb:[34,[50,53,58,62]],F:[41,[48,53,57,60]],C:[36,[48,52,55,60]],Gm:[43,[50,55,58,62]],A:[45,[49,52,57,61]]};
const PROG=['Dm','Bb','F','C','Dm','Bb','F','C','Bb','F','C','Dm','Bb','F','Gm','A'];
const MEL=[[[69,2],[74,1],[76,1]],[[77,3],[74,1]],[[72,2],[69,1],[72,1]],[[67,3],[69,1]],[[69,2],[74,1],[76,1]],[[77,2],[79,1],[77,1]],[[81,2],[79,1],[77,1]],[[76,4]],
  [[74,2],[77,2]],[[72,3],[69,1]],[[67,2],[72,2]],[[74,4]],[[74,2],[77,1],[79,1]],[[81,3],[77,1]],[[79,2],[77,1],[74,1]],[[73,4]]];
function musicBus(A){const out=A.createGain(),rv=A.createConvolver(),wet=A.createGain(),dry=A.createGain(),L=A.sampleRate*3,b=A.createBuffer(2,L,A.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}rv.buffer=b;wet.gain.value=.5;dry.gain.value=.75;
  rv.connect(wet).connect(out);dry.connect(out);const nz=A.createBuffer(1,A.sampleRate,A.sampleRate),nd=nz.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const sh=A.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cu[i]=Math.tanh(x*2.6)}sh.curve=cu;
  const cr=A.createWaveShaper(),cc=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1023.5-1;cc[i]=Math.round(Math.tanh(x*1.6)*28)/28}cr.curve=cc;const crg=A.createGain();crg.gain.value=.9;cr.connect(crg);crg.connect(dry);const crw=A.createGain();crw.gain.value=.35;crg.connect(crw);crw.connect(rv);
  return{A,out,rv,dry,nz,sh,cr,bar:0,next:0}}
function tone(M,type,f,t,d,g,att,cut,det=0,to=[M.dry,M.rv]){const A=M.A,o=A.createOscillator(),v=A.createGain(),l=A.createBiquadFilter();o.type=type;o.frequency.value=f;o.detune.value=det;l.type='lowpass';l.frequency.value=cut;
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+att);v.gain.setValueAtTime(g,t+Math.max(att,d-.15));v.gain.exponentialRampToValueAtTime(.0005,t+d+.9);o.connect(l).connect(v);for(const x of to)v.connect(x);o.start(t);o.stop(t+d+1);return o}
function drum(M,t,f0,f1,d,g){const A=M.A,o=A.createOscillator(),v=A.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(v);v.connect(M.dry);v.connect(M.rv);o.start(t);o.stop(t+d+.05)}
function hiss(M,t,d,g,f,q=1){const A=M.A,s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=M.nz;b.type='bandpass';b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+d*.7);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(v);v.connect(M.rv);v.connect(M.dry);s.start(t,Math.random()*.4);s.stop(t+d+.05)}
function bar(M,t,i){const k=i%16,cyc=(i/16|0),[bs,ch]=CH[PROG[k]];
  for(const n of ch)for(const dt of[-6,6])tone(M,'sawtooth',MF(n),t,BAR,.013,1.6,650,dt);
  tone(M,'triangle',MF(ch[0]-12),t,BAR,.03,1.2,500);tone(M,'sine',MF(bs),t,BAR,.12,.3,220);tone(M,'sine',MF(bs-12),t,BAR,.07,.3,160);
  for(let e=0;e<4;e++)tone(M,'triangle',MF(bs+12),t+e*BEAT,BEAT*.6,.018,.05,320,0,[M.dry,M.rv]);
  if(cyc>0||k>=4){drum(M,t,80,38,1.1,.26);drum(M,t+BEAT*2,80,38,1.1,.18);if(k%2)drum(M,t+BEAT*3.5,110,50,.5,.08)}
  if(k===7||k===15)hiss(M,t+BAR*.2,BAR*.8,.035,380,.6);
  if(cyc>0){let p=t;for(const[n,len]of MEL[k]){const d=len*BEAT,f=MF(n-12);const o=tone(M,'triangle',f,p,d*.97,.07,.25,1300,0,[M.dry,M.rv]);tone(M,'sawtooth',f,p,d*.97,.018,.35,900,5,[M.dry,M.rv]);
    const lf=M.A.createOscillator(),lg=M.A.createGain();lf.frequency.value=4.5;lg.gain.setValueAtTime(0,p);lg.gain.linearRampToValueAtTime(6,p+d*.7);lf.connect(lg).connect(o.detune);lf.start(p);lf.stop(p+d+1);p+=d}}}
/* Zweiter Musikstil: eigenes Stück im Amiga-Tracker-Stil (C-Dur, 140 BPM) */
const STEP=60/140/4,BAR2=STEP*16;
const ACH=[[48,[60,64,67]],[51,[63,67,70]],[53,[65,69,72]],[48,[60,64,67]],[45,[57,60,64]],[53,[65,69,72]],[50,[62,66,69]],[43,[55,59,62,65]]];
const AMEL=[[[67,4],[72,2],[76,2],[79,6],[76,2]],[[79,4],[77,2],[75,2],[70,8]],[[69,2],[72,2],[77,4],[76,2],[77,2],[81,4]],[[79,8],[76,4],[72,4]],
  [[76,4],[81,4],[79,2],[76,2],[72,4]],[[74,2],[72,2],[69,4],[72,2],[77,6]],[[78,4],[81,4],[78,2],[74,2],[69,4]],[[79,6],[81,2],[83,4],[86,4]]];
function blip(M,type,f,t,d,g,cut,pan=0,to){const A=M.A,o=A.createOscillator(),v=A.createGain(),l=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null;o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.value=cut;
  v.gain.setValueAtTime(g,t);v.gain.setValueAtTime(g*.8,t+d*.6);v.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(l).connect(v);let n=v;if(p){p.pan.value=pan;v.connect(p);n=p}for(const x of to||[M.dry])n.connect(x);o.start(t);o.stop(t+d+.02);return o}
function nz(M,t,d,g,type,f){const A=M.A,s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=M.nz;b.type=type;b.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b).connect(v).connect(M.dry);s.start(t,Math.random()*.4);s.stop(t+d+.02)}
function barA(M,t,i){const k=i%8,cyc=(i/8|0),[bs,ch]=ACH[k],brk=cyc%4===3&&k>=6;
  for(let s=0;s<16;s++){const ts=t+s*STEP;
    for(let j=0;j<3;j++)blip(M,'square',MF(ch[(s*3+j)%ch.length]+12),ts+j*STEP/3,STEP/3*.95,.016,3200,.35);
    const bp={0:0,2:0,3:12,6:0,8:0,10:12,11:0,14:7}[s];if(bp!==undefined&&!brk)blip(M,'sawtooth',MF(bs+bp),ts,STEP*1.6,.06,700,-.1);
    if(!brk||s<8){if(s===0||s===8||(s===10&&k%2))drum(M,ts,140,45,.22,.45);if(s===4||s===12){nz(M,ts,.14,.16,'bandpass',1900);drum(M,ts,220,120,.08,.12)}if(s%2===1&&cyc>0)nz(M,ts,.035,.05,'highpass',7500)}}
  if(k===7&&cyc%2===1)for(let s=8;s<16;s++)drum(M,t+s*STEP,260-s*8,90,.12,.18);
  if(cyc>0){let p=t;for(const[n,len]of AMEL[k]){const d=len*STEP,o=blip(M,'square',MF(n),p,d*.92,.045,2600,-.25,[M.dry,M.rv]);
    const lf=M.A.createOscillator(),lg=M.A.createGain();lf.frequency.value=6;lg.gain.setValueAtTime(0,p);lg.gain.linearRampToValueAtTime(len>3?14:0,p+d*.7);lf.connect(lg).connect(o.detune);lf.start(p);lf.stop(p+d+.05);
    if(cyc>=2)blip(M,'square',MF(n),p+STEP*1.5,d*.8,.014,1800,.45,[M.dry]);p+=d}}}
/* Heldenhafter Stil: eigenes Stück im Stil der Amiga-Demoszene, vier Kanäle (Blechbläser-Lead, Arpeggio, Bass, Marschtrommeln), 132 BPM */
const HB=60/132,HBAR=HB*4,E8=HB/2;
const HC={D:[38,[62,66,69]],A:[45,[61,64,69]],Bm:[47,[62,66,71]],G:[43,[62,67,71]],C:[36,[60,64,67]],Bb:[46,[62,65,70]],Dm:[38,[62,65,69]],Em:[40,[64,67,71]]};
const H_INTRO=['Dm','Dm','Bb','Bb','C','C','A','A'],H_A=['D','A','Bm','G','D','A','G','A','D','A','Bm','G','Em','G','A','D'],H_B=['Bm','G','D','A','Bm','G','Em','A'];
const MA=[[[69,2],[74,1],[76,1],[78,3],[81,1]],[[76,4],[73,2],[69,2]],[[71,2],[74,1],[78,1],[83,3],[81,1]],[[79,4],[78,2],[74,2]],[[69,1],[69,1],[74,2],[78,2],[81,2]],[[76,3],[78,1],[76,2],[73,2]],[[74,2],[71,2],[67,2],[71,2]],[[69,6],[0,2]],
  [[69,2],[74,1],[76,1],[78,3],[81,1]],[[76,4],[73,2],[69,2]],[[71,2],[74,1],[78,1],[83,3],[81,1]],[[79,4],[78,2],[74,2]],[[79,2],[78,2],[76,2],[71,2]],[[74,3],[76,1],[79,4]],[[81,4],[79,2],[76,2]],[[74,6],[0,2]]];
const MB=[[[66,4],[71,4]],[[74,4],[71,2],[67,2]],[[69,4],[66,2],[69,2]],[[76,6],[73,2]],[[78,4],[74,4]],[[79,3],[78,1],[76,2],[74,2]],[[76,2],[79,2],[83,4]],[[81,8]]];
function brass(M,f,t,d,g,pan=0,bright=2600){const A=M.A,v=A.createGain(),l=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():null;l.type='lowpass';l.Q.value=2;
  l.frequency.setValueAtTime(500,t);l.frequency.linearRampToValueAtTime(bright,t+.07);l.frequency.exponentialRampToValueAtTime(bright*.55,t+Math.min(d,.6));
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.03);v.gain.setValueAtTime(g*.85,t+Math.max(.04,d-.06));v.gain.exponentialRampToValueAtTime(.0004,t+d+.12);
  for(const[ty,m,dt]of[['sawtooth',1,-9],['sawtooth',1,9],['square',.5,0]]){const o=A.createOscillator();o.type=ty;o.frequency.value=f*m;o.detune.value=dt;o.connect(l);o.start(t);o.stop(t+d+.15)}
  l.connect(v);let n=v;if(p){p.pan.value=pan;v.connect(p);n=p}n.connect(M.cr)}
function snare(M,t,g){nz(M,t,.16,g,'bandpass',1800);drum(M,t,230,140,.07,g*.6)}
function barH(M,t,i){const intro=i<8,j=intro?0:(i-8)%40,sec=intro?'I':j<16?'A':j<24?'B':'A2',k=intro?i:sec==='A'?j:sec==='B'?j-16:j-24;
  const name=intro?H_INTRO[k]:sec==='B'?H_B[k]:H_A[k],[bs,ch]=HC[name];
  if(intro){for(const n of ch)brass(M,MF(n-12),t,HBAR*.98,.022*(.5+k/8),-.3,900+k*180);for(let q=0;q<4;q++)drum(M,t+q*HB,95,62,.45,.12+.03*k);
    if(k>=4)for(let s=0;s<16;s++)blip(M,'square',MF(ch[s%3]+12),t+s*E8/2,E8/2*.8,.012*(k-3)/4,2600,.4,[M.cr]);
    if(k>=6)for(let s=0;s<16;s++)snare(M,t+s*E8/2,.03+.05*(s/16)*(k-5));if(k===7)brass(M,MF(ch[0]),t+HBAR*.75,HBAR*.25,.03,0,2200);return}
  /* Kanal 3: pulsierender Bass */const BP=[0,0,12,0,0,12,0,7];for(let e=0;e<8;e++)blip(M,'square',MF(bs+BP[e]),t+e*E8,E8*.85,.05,700,-.05,[M.cr]);
  /* Kanal 2: Arpeggio */for(let s=0;s<16;s++)blip(M,'square',MF(ch[s%3]+12),t+s*E8/2,E8/2*.75,.011,2400,.45,[M.cr]);
  /* Kanal 4: Marschtrommeln */for(let e=0;e<8;e++){if(e===0||e===4||(e===6&&k%2))drum(M,t+e*E8,130,44,.22,.42);if(e===2||e===6)snare(M,t+e*E8,.15);if(e%2===1)nz(M,t+e*E8,.03,.035,'highpass',7800)}
  if(k%4===3)for(let s=12;s<16;s++)snare(M,t+s*E8/2,.06+.02*(s-12));
  /* Blechbläser-Akkord auf der Eins */brass(M,MF(ch[0]-12),t,E8*1.5,.016,-.35,1500);brass(M,MF(ch[1]-12),t,E8*1.5,.014,-.25,1500);
  /* Kanal 1: Hauptthema */const mel=sec==='B'?MB[k]:MA[k];let p=t;for(const[n,len]of mel){const d=len*E8;if(n){brass(M,MF(n),p,d*.92,.042,.1,sec==='B'?2000:2800);if(sec==='A2')blip(M,'square',MF(n-12),p+E8*1.5,d*.8,.012,1600,-.45,[M.cr])}p+=d}}
function musicPump(M,ahead=1.2){const st=opt.mstyle==='orch'?'orch':'hero';if(opt.mstyle==='track'&&trkState!==3&&M===MUS){M.next=Math.max(M.next,M.A.currentTime);return}if(M.style!==st){M.style=st;M.bar=0}while(M.next<M.A.currentTime+ahead){if(st==='hero'){barH(M,M.next,M.bar++);M.next+=HBAR}else if(st==='amiga'){barA(M,M.next,M.bar++);M.next+=BAR2}else{bar(M,M.next,M.bar++);M.next+=BAR}}}
/* Eigene Musik: bleibt im Browser des Nutzers (IndexedDB), wird nicht mit der Seite geteilt */
let ownBuf=null,ownSrc=null,ownGain=null,ownName='',ownRaw=null;
const idb=f=>{try{const q=indexedDB.open('nordwacht',1);q.onupgradeneeded=()=>q.result.createObjectStore('m');q.onsuccess=()=>f(q.result.transaction('m','readwrite').objectStore('m'))}catch(e){}};
idb(st=>{const g=st.get('own');g.onsuccess=()=>{if(g.result){ownRaw=g.result.data;ownName=g.result.name;opts()}}});
function ownStart(){if(!AC)return;const go=buf=>{ownBuf=buf;if(ownSrc)try{ownSrc.stop()}catch(e){}if(!ownGain){ownGain=AC.createGain();ownGain.gain.value=0;ownGain.connect(AC.destination)}ownSrc=AC.createBufferSource();ownSrc.buffer=buf;ownSrc.loop=true;ownSrc.connect(ownGain);ownSrc.start();musGain()};
  if(ownBuf)return go(ownBuf);if(ownRaw)AC.decodeAudioData(ownRaw.slice(0)).then(go).catch(()=>{$('o-own').textContent='Diese Datei kann der Browser nicht abspielen.';$('o-own').hidden=false})}
/* Titel „Blue Water Seven (Heavy Flight)“, vom Nutzer selbst komponiert, als Datei neben der Seite */
let trkSrc=null,trkGain=null,trkState=0;
function trackStart(){if(!AC||trkState)return;trkState=1;(document.getElementById('bws')?Promise.resolve().then(()=>{const a=atob(document.getElementById('bws').textContent);const b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer}):fetch('assets/sounds/blue-water-seven.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})).then(b=>AC.decodeAudioData(b)).then(buf=>{trkGain=AC.createGain();trkGain.gain.value=0;trkGain.connect(AC.destination);trkSrc=AC.createBufferSource();trkSrc.buffer=buf;trkSrc.loop=true;trkSrc.connect(trkGain);trkSrc.start();trkState=2;musGain()}).catch(()=>{trkState=3;musGain()})}
function musGain(){if(!AC)return;const mk=G.musK??1,on=opt.snd&&opt.mus,tk=opt.mstyle==='track'&&trkState!==3;if(MUS)MUS.out.gain.setTargetAtTime(on&&!ownBuf&&!tk?(opt.mstyle==='orch'?.36:.55)*mk:0,AC.currentTime,.3);if(trkGain)trkGain.gain.setTargetAtTime(on&&!ownBuf&&tk?.17*mk:0,AC.currentTime,.4);if(ownGain)ownGain.gain.setTargetAtTime(on&&ownBuf?.5*mk:0,AC.currentTime,.3)}
let MUS=null;function music(){if(ownRaw&&!ownBuf)ownStart();trackStart();if(!AC||MUS)return;MUS=musicBus(AC);const lead=AC.createGain();lead.gain.value=.55;MUS.sh.connect(lead);lead.connect(MUS.dry);lead.connect(MUS.rv);MUS.out.gain.value=0;MUS.out.connect(AC.destination);MUS.next=AC.currentTime+.2;setInterval(()=>{musicPump(MUS);musGain()},250)}
for(const ev of ['pointerdown','keydown'])addEventListener(ev,e=>{if($('mapDialog').open||e.target===$('mapButton'))return;audio();music()});

