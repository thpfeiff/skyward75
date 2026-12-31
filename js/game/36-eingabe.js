/* ---------- Eingabe ---------- */
$('o-tz').onclick=()=>{opt.tz=TZL[(TZL.indexOf(opt.tz||'einsatz')+1)%TZL.length];save();opts()};$('o-wx').onclick=()=>{opt.wx=WXL[(WXL.indexOf(opt.wx||'auto')+1)%WXL.length];save();opts()};
$('o-fps').onclick=()=>{opt.fps=opt.fps===false;save();opts()};
const TILT={x:0,y:0,p0:null,on:false};
/* Touch-Stick → Steuerbefehl. Kreis wird auf ein Quadrat gestreckt (schräg = beide Achsen voll), sanftere Kennlinie als vorher,
   und wer fast gerade zieht, rollt nicht versehentlich mit. */
function stickMap(x,y){const l=Math.min(1,Math.hypot(x,y)),mx=Math.max(Math.abs(x),Math.abs(y));if(mx>1e-4){const k=l/mx;x*=k;y*=k}
  if(Math.abs(y)>.2&&Math.abs(x)<.32*Math.abs(y))x*=clamp((Math.abs(x)/Math.abs(y)-.12)/.2,0,1);
  const c=v=>{const a=Math.max(0,Math.abs(v)-.05)/.95;return Math.sign(v)*(opt.fm==='easy'?a:a*(.45+.55*a*a))};return [c(clamp(x,-1,1)),c(clamp(y,-1,1))]}
window.stickMap=stickMap;
function tiltEv(e){if(e.beta==null||!opt.tilt)return;const b=e.beta*D,g=e.gamma*D,dx=Math.sin(g)*Math.cos(b),dy=-Math.sin(b),dz=-Math.cos(g)*Math.cos(b),a=((screen.orientation&&screen.orientation.angle)??window.orientation??0)*D,qx=dx*Math.cos(a)-dy*Math.sin(a),qy=dx*Math.sin(a)+dy*Math.cos(a),roll=Math.atan2(qx,Math.hypot(qy,dz)),th=Math.atan2(-qy,-dz);
  if(TILT.p0==null)TILT.p0=th;const dz_=v=>Math.sign(v)*Math.max(0,Math.abs(v)-3*D);TILT.x=clamp(dz_(roll)/(26*D),-1,1);TILT.y=clamp(dz_(th-TILT.p0)/(20*D),-1,1)}
function tiltOn(){const go=()=>{if(!TILT.on){addEventListener('deviceorientation',tiltEv);TILT.on=true}TILT.p0=null};const RP=window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission;if(RP)RP.call(DeviceOrientationEvent).then(r=>{if(r==='granted')go();else{opt.tilt=false;save();opts()}}).catch(()=>{opt.tilt=false;save();opts()});else go()}

{const st=$('stick'),kn=$('knob');let id=null;const mv=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/52,y=(e.clientY-r.top-r.height/2)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}kn.style.transform=`translate(${x*43}px,${y*43}px)`;const m=stickMap(x,y);I.x=m[0];I.y=m[1]};
 st.onpointerdown=e=>{id=e.pointerId;st.setPointerCapture(id);mv(e)};st.onpointermove=e=>e.pointerId===id&&mv(e);st.onpointerup=st.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;I.x=I.y=0;I.st=0;kn.style.transform='';st.style.left=st.style.top=st.style.bottom='';st.classList.remove('fl')};
  const zn=$('zone');zn.onpointerdown=e=>{if(G.mode!=='fly')return;const w=st.offsetWidth;st.classList.add('fl');st.style.left=clamp(e.clientX-w/2,4,innerWidth-w-4)+'px';st.style.top=clamp(e.clientY-w/2,60,innerHeight-w-4)+'px';st.style.bottom='auto';id=e.pointerId;zn.setPointerCapture(id);I.st=1;mv(e)};zn.onpointermove=e=>e.pointerId===id&&mv(e);zn.onpointerup=zn.onpointercancel=st.onpointerup;st.addEventListener('pointerdown',()=>I.st=1)}
{const th=$('thr');let on=false;const mv=e=>{const r=th.getBoundingClientRect();P.thr=clamp((r.bottom-8-e.clientY)/(r.height-16),0,1)};th.onpointerdown=e=>{on=true;th.setPointerCapture(e.pointerId);mv(e)};th.onpointermove=e=>on&&mv(e);th.onpointerup=th.onpointercancel=()=>on=false}
$('b-gun').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);I.gun=true};$('b-gun').onpointerup=$('b-gun').onpointercancel=()=>I.gun=false;
for(const b of['cat','msl','flr','gear','tgt','view','jump','brk','hook','flap'])$('b-'+b).onpointerdown=()=>G.mode==='fly'&&act[b]();
$('b-ej').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);I.ej=true};$('b-ej').onpointerup=$('b-ej').onpointercancel=()=>I.ej=false;
/* Außenansicht: mit einem Finger (oder gedrückter Maus) um das Flugzeug drehen, mit zwei Fingern oder dem Mausrad näher/weiter, Doppeltippen = zurück hinter das Flugzeug */
{const gc=$('gl'),pts=new Map();let pinch=0,lastTap=0;const ext=()=>G.mode==='fly'&&view===1&&!surv;
 gc.addEventListener('pointerdown',e=>{if(!ext()||(e.pointerType==='mouse'&&typeof mouseWanted==='function'&&mouseWanted()))return;pts.set(e.pointerId,[e.clientX,e.clientY]);try{gc.setPointerCapture(e.pointerId)}catch(_){}if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}
  const t=performance.now();if(pts.size===1){if(t-lastTap<300){G.orbX=G.orbY=0;G.orbD=1;lastTap=0}else lastTap=t}});
 gc.addEventListener('pointermove',e=>{if(!ext()||!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);
  if(pts.size===1){G.orbY=((G.orbY||0)-(e.clientX-p[0])*.008)%(Math.PI*2);G.orbX=clamp((G.orbX||0)+(e.clientY-p[1])*.006,-.6,1.2)}
  p[0]=e.clientX;p[1]=e.clientY;if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>10)G.orbD=clamp((G.orbD||1)*pinch/d,.35,4);pinch=d}});
 const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0};gc.addEventListener('pointerup',end);gc.addEventListener('pointercancel',end);
 gc.addEventListener('wheel',e=>{if(!ext())return;e.preventDefault();G.orbD=clamp((G.orbD||1)*Math.exp(e.deltaY*.0012),.35,4)},{passive:false})}
{const gc=$('gl');let lp=null;gc.addEventListener('pointerdown',e=>{if(G.mode!=='fly'||view!==0)return;lp=[e.clientX,e.clientY,e.pointerId];gc.setPointerCapture(e.pointerId)});gc.addEventListener('pointermove',e=>{if(!lp||e.pointerId!==lp[2])return;G.lkY=clamp((G.lkY||0)-(e.clientX-lp[0])*.006,-2.7,2.7);G.lkX=clamp((G.lkX||0)-(e.clientY-lp[1])*.006,-.7,1.3);lp[0]=e.clientX;lp[1]=e.clientY});let pd=null;gc.addEventListener('pointerdown',e=>pd=[e.clientX,e.clientY],true);const up=e=>{lp=null;if(pd&&e&&e.type==='pointerup'&&Math.hypot(e.clientX-pd[0],e.clientY-pd[1])<6&&view===0&&G.mode==='fly'&&!surv){const rc=new T.Raycaster();rc.setFromCamera({x:e.clientX/W*2-1,y:-e.clientY/Hh*2+1},cam);const sc=own.userData.ck.userData.scr,h=rc.intersectObjects(sc.map(x=>x.m))[0];if(h){const i=sc.findIndex(x=>x.m===h.object);if(i<2)act['pg'+i]()}}pd=null};gc.addEventListener('pointerup',up);gc.addEventListener('pointercancel',up);gc.addEventListener('dblclick',()=>{G.lkX=G.lkY=0})}
$('b-pause').onclick=pause;$('b-mus').onclick=()=>{opt.mus=!opt.mus;save();opts();musGain()};
$('o-cat').onclick=()=>{opt.cat=(opt.cat||1)%4+1;save();opts()};$('o-fm').onclick=()=>{opt.fm={easy:'arcade',arcade:'sim',sim:'easy'}[opt.fm]||'easy';save();opts()};$('o-tilt').onclick=()=>{opt.tilt=!opt.tilt;save();opts();if(opt.tilt)tiltOn()};$('o-shk').oninput=e=>{opt.shk=+e.target.value;save();opts()};$('o-ckl').oninput=e=>{opt.ckl=+e.target.value;save();opts()};
$('o-style').onclick=()=>{opt.mstyle={track:'hero',hero:'orch',orch:'track'}[opt.mstyle]||'track';save();opts();if(MUS)MUS.next=AC.currentTime+.15;musGain()};
$('o-in').onchange=e=>{const f=e.target.files[0];if(!f)return;audio();music();f.arrayBuffer().then(b=>{ownRaw=b;ownBuf=null;ownName=f.name;idb(st=>st.put({data:b,name:f.name},'own'));ownStart();opts()});e.target.value=''};
$('o-file').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('o-in').click()}};
$('o-del').onclick=()=>{if(ownSrc)try{ownSrc.stop()}catch(e){}ownSrc=null;ownBuf=ownRaw=null;ownName='';idb(st=>st.delete('own'));musGain();opts()};$('p-b').onclick=menu;
$('list').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)brief(+b.dataset.i)};$('o-log').onclick=logbook;
for(const[b,k]of[['o-assist','assist'],['o-inv','inv'],['o-snd','snd'],['o-hq','hq'],['o-mus','mus'],['o-radio','radio']])$(b).onclick=()=>{opt[k]=!opt[k];save();opts();size()};
const KM={1:'pg0',2:'pg1',z:'ff',n:'mus',Enter:'cat',m:'msl',c:'flr',g:'gear',t:'tgt',v:'view',b:'brk',h:'hook',l:'flap',s:'sig',o:'sos',x:'smk',k:'lamp',q:'raft',' ':'ctx'};
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(G.mode==='menu'||G.mode==='end')return;if(k==='p'||k==='Escape')return pause();if(G.mode!=='fly')return;if(/^Arrow| |Enter/.test(k))e.preventDefault();if(!e.repeat&&KM[k])act[KM[k]]();keys[k]=true});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
addEventListener('blur',()=>{keys={};I.gun=false});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='fly')pause()});document.addEventListener('contextmenu',e=>e.preventDefault());


