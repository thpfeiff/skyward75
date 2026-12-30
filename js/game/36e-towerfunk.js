/* ---------- Tower-Funk selbst führen ----------
   Einstellung „Tower-Funk: selbst“ (Standard): Landefreigabe, Rollfreigabe und Startfreigabe holt der Spieler selbst.
   Taste U oder die Funk-Schaltfläche sendet die wichtigste Meldung; eine zweite Schaltfläche zeigt die Alternative.
   Ablauf in der Luft: Landung anfragen → Tower staffelt hinter zivilem Verkehr („Nummer zwei“) → Landefreigabe oder Durchstarten.
   Am Boden: Rollfreigabe → grüne Mittellinienfeuer zeigen den Weg zur Halteposition (OSM-Rollweggraph, sonst direkte Linie)
   → Startbereit → ggf. „Halten, Landeverkehr“ → „Aufrollen und warten“ → Startfreigabe → nach dem Start Frequenzwechsel.
   „Tower-Funk: automatisch“ lässt alles wie bisher laufen. */
const TWR={st:'',r:null,A:null,t:0,poll:0,path:null,hold:null,dep:null,warnT:-99,greens:null,hint:0,wasSt:'',holdMsg:0,lastPos:null};
function twrOn(){return opt.twr!=='auto'}
function twrW(){return G.windTxt?G.windTxt.replace(' kt',' knots').replace('°','').replace(' böig',' gusting'):'calm'}
function twrLife(a){return AIRL.find(x=>x.a===a)||null}
/* Bahn belegt? Ziviler Verkehr im Endanflug (näher als 6 km), beim Ausrollen, Aufrollen oder Startlauf */
function twrBusy(a,lim=-6000){const A=twrLife(a);if(!A)return false;return A.ac.some(o=>(o.ph==='fin'&&o.s>lim)||o.ph==='roll'||o.ph==='line'||o.ph==='to')}
function twrNear(){/* nächster Flughafen mit Tower in 45 km */let best=null,bd=45000;for(const r of RWY){if(!r.a.tw)continue;const d=Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z);if(d<bd){bd=d;best=r}}return best}
function twrGround(a){return (TWRN[a.id]||a.n).replace(' Tower',' Ground')}
function twrTell(who,en,de,s=7){say(who,en);if(de)radio(de,s)}
/* ---------- Grüne Rollwegfeuer ---------- */
const TWRG=(()=>{const N=600,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setDrawRange(0,0);
 const m=new T.PointsMaterial({color:0x3dff6e,size:PHI?5:6,sizeAttenuation:false,transparent:true,depthWrite:false,toneMapped:false,fog:false});
 const p=new T.Points(g,m);p.frustumCulled=false;p.visible=false;p.renderOrder=3;S.add(p);return{N,g,p,pts:[],i0:0}})();
function twrGreens(path,el){const L=TWRG.pts=[];for(let i=0;i+1<path.length;i++){const a=path[i],b=path[i+1],d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(d/15));for(let k=0;k<n&&L.length<TWRG.N;k++){const f=k/n;L.push(V(a.x+(b.x-a.x)*f,el+.35,a.z+(b.z-a.z)*f))}}
 const e=path[path.length-1];if(L.length<TWRG.N)L.push(V(e.x,el+.35,e.z));const A_=TWRG.g.attributes.position;L.forEach((v,i)=>A_.setXYZ(i,v.x,v.y,v.z));A_.needsUpdate=true;TWRG.i0=0;TWRG.g.setDrawRange(0,L.length);TWRG.p.visible=L.length>1}
function twrGreensOff(){TWRG.p.visible=false;TWRG.pts=[];TWRG.g.setDrawRange(0,0)}
function twrGreensUp(){if(!TWRG.p.visible)return;const L=TWRG.pts;let i=TWRG.i0;/* vorbeigerollte Feuer ausblenden */while(i<L.length-1&&Math.hypot(L[i].x-P.pos.x,L[i].z-P.pos.z)<Math.hypot(L[i+1].x-P.pos.x,L[i+1].z-P.pos.z)+2&&Math.hypot(L[i].x-P.pos.x,L[i].z-P.pos.z)<60)i++;
 if(i!==TWRG.i0){TWRG.i0=i;TWRG.g.setDrawRange(i,L.length-i)}TWRG.p.material.opacity=(DK[G.env]??0)>.3?1:.9}
/* Abflugbahn und Halteposition wählen */
function twrDepRwy(a){const A=twrLife(a);let cand=RWY.filter(r=>r.a===a);if(A&&A.L&&A.L.dep&&A.L.dep.length){const c2=cand.filter(r=>A.L.dep.includes(r.id));if(c2.length)cand=c2}
 /* Gegenwind bevorzugen, dann kürzester Weg */const wv=G.windV||V();let best=null,bs=1e9;for(const r of cand){const head=-(wv.x*r.d.x+wv.z*r.d.z),sd=A?tside(A,r):1,h=r.A.clone().addScaledVector(r.d,70).addScaledVector(r.n,sd*(r.w/2+75)),d=Math.hypot(h.x-P.pos.x,h.z-P.pos.z);const sc=d/1000-head*.6;if(sc<bs){bs=sc;best={r,h,sd}}}return best}
function twrTaxiPath(a,dep){const A=twrLife(a),id=a.id,r=dep.r;let path=null;
 if(TXG[id]){const hold=txNear(id,dep.h,400,v=>{const dx=v.x-r.A.x,dz=v.z-r.A.z,c=Math.abs(dx*r.n.x+dz*r.n.z),s_=dx*r.d.x+dz*r.d.z;return c>r.w/2+30&&c<220&&s_>-60&&s_<500&&!rwHit(v.x,v.z)}),from=txNear(id,P.pos,600);
  if(hold!=null&&from!=null){const p=txPath(id,from,hold);if(p&&p.length){path=[P.pos.clone(),...p];dep.h=p[p.length-1].clone()}}}
 if(!path)path=[P.pos.clone(),dep.h.clone()];return path.map(v=>v.clone().setY(a.el))}
/* ---------- Meldungen ---------- */
function twrOpts(){if(!twrOn()||G.mode!=='fly'||!P||surv||(G.m&&G.m.demo))return[];const o=[];
 if(P.st==='air'){if(TWR.st==='to'){if(TWR.r&&Math.hypot(P.pos.x-TWR.r.A.x,P.pos.z-TWR.r.A.z)>2500)o.push(['dep','Abflug melden']);return o}
  const r=APT.on&&APT.rw&&APT.rw.a.tw?APT.rw:twrNear();if(!r)return o;
  if(TWR.st==='clr'||TWR.st==='seq')o.push(['ga','Durchstarten melden']);else o.push(['land','Landung anfragen']);
  if(TWR.st==='seq')o.unshift(['wait','Warte auf Freigabe']);return o}
 if(P.st==='gnd'){const a=aptAt(P.pos.x,P.pos.z)||(rwHit(P.pos.x,P.pos.z)||{}).a;if(!a||!a.tw)return o;
  if(TWR.st==='to')return o;
  if(TWR.st==='taxi'||TWR.st==='hs'||TWR.st==='lu'){if(TWR.st==='taxi')o.push(['ready','Startbereit melden']);else o.push(['wait','Warte auf Freigabe']);o.push(['taxi','Rollweg neu anfordern']);return o}
  if(P.v<16)o.push(['taxi','Rollfreigabe anfordern']);return o}
 return o}
function twrDo(k){const rn=G.run,cs=`Hornet ${CS}`,later=(ms,f)=>setTimeout(()=>{if(G.run===rn&&G.mode==='fly')f()},ms);
 if(k==='land'){let r=APT.on&&APT.rw&&APT.rw.a.tw?APT.rw:null;if(!r){const n=twrNear();if(!n)return;r=n;const b=aptBest();if(b&&b.a===n.a)r=b;TWR.quiet=1;aptSet(r);TWR.quiet=0}
  const tw=aptName(r),dx=P.pos.x-r.A.x,dz=P.pos.z-r.A.z,nm=Math.max(1,Math.round(Math.hypot(dx,dz)/1852)),dir=['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(((Math.atan2(dx,-dz)/D)+360)%360/45)%8];
  TWR.r=r;TWR.st='req';say(cs,`${tw}, ${cs}, ${nm} miles ${dir}, ${P.gear?'gear down, ':''}request landing.`);
  later(3200,()=>{if(TWR.st!=='req')return;const dd=Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z);if(twrBusy(r.a,-Math.max(500,dd-300))){TWR.st='seq';TWR.poll=4;twrTell(tw,`${cs}, ${tw.replace(' Tower','')} Tower, runway ${r.id}, number two, follow the traffic on final, continue approach.`,`Tower: Piste ${r.id}, du bist Nummer zwei hinter dem Verkehr im Endanflug. Anflug fortsetzen, Landefreigabe folgt.`)}
   else{TWR.st='clr';APT.clr=true;twrTell(tw,`${cs}, runway ${r.id}, wind ${twrW()}, cleared to land.`,`Tower: Piste ${r.id}, Landung frei. ILS, Befeuerung und PAPI sind an.`)}});return}
 if(k==='ga'){const r=TWR.r||APT.rw;TWR.st='';APT.clr=false;say(cs,`${cs}, going around.`);if(r)later(2200,()=>twrTell(aptName(r),`${cs}, roger, climb runway heading to two thousand, request landing again when ready.`,'Tower: Verstanden, geradeaus steigen auf 600 m, Landung neu anfragen.'));return}
 if(k==='dep'){const r=TWR.r;TWR.st='';TWR.r=null;say(cs,`${r?aptName(r):'Tower'}, ${cs}, leaving the zone.`);later(2400,()=>twrTell(r?aptName(r):'Tower',`${cs}, frequency change approved, good day.`,'Tower: Frequenzwechsel genehmigt. Guten Flug.'));return}
 if(k==='taxi'){const a=aptAt(P.pos.x,P.pos.z)||(rwHit(P.pos.x,P.pos.z)||{}).a;if(!a)return;const dep=twrDepRwy(a);if(!dep)return;const gn=twrGround(a);
  say(cs,`${gn}, ${cs}, at the ${TWR.st==='landed'?'end of the runway':'apron'}, request taxi for departure.`);TWR.st='treq';
  later(2800,()=>{if(TWR.st!=='treq')return;const path=twrTaxiPath(a,dep);TWR.path=path;TWR.hold=dep.h.clone().setY(a.el);TWR.dep=dep.r;TWR.r=dep.r;TWR.st='taxi';TWR.holdMsg=0;twrGreens(path,a.el);
   const L=path.reduce((s,v,i)=>i?s+Math.hypot(v.x-path[i-1].x,v.z-path[i-1].z):0,0);
   twrTell(gn,`${cs}, taxi to holding point runway ${dep.r.id}, follow the greens, hold short.`,`Rollfreigabe zur Halteposition Piste ${dep.r.id} (${Math.round(L/10)*10} m). Den grünen Feuern folgen und vor der Piste halten.`,8)});return}
 if(k==='ready'){const r=TWR.dep;if(!r)return;const tw=aptName(r),d=TWR.hold?Math.hypot(P.pos.x-TWR.hold.x,P.pos.z-TWR.hold.z):0,onR=rwHit(P.pos.x,P.pos.z);
  say(cs,`${tw}, ${cs}, holding point runway ${r.id}, ready for departure.`);
  later(2800,()=>{if(TWR.st!=='taxi')return;if(d>140&&!onR){twrTell(tw,`${cs}, continue taxi to the holding point, report ready.`,'Tower: Erst bis zur Halteposition rollen, dann Startbereit melden.');return}
   if(twrBusy(r.a,-9000)){TWR.st='hs';TWR.poll=5;twrTell(tw,`${cs}, hold short runway ${r.id}, landing traffic.`,`Tower: Vor Piste ${r.id} halten, Landeverkehr.`)}
   else twrClrTO(r,rn)});return}}
function twrClrTO(r,rn){const cs=`Hornet ${CS}`,tw=aptName(r);TWR.st='lu';twrTell(tw,`${cs}, runway ${r.id}, line up and wait.`,`Tower: Auf Piste ${r.id} aufrollen und warten.`);
 setTimeout(()=>{if(G.run!==rn||TWR.st!=='lu')return;TWR.st='to';twrGreensOff();twrTell(tw,`${cs}, runway ${r.id}, wind ${twrW()}, cleared for takeoff.`,`Tower: Piste ${r.id}, Start frei. Vollschub, bei ${Math.round((flapOn()?62:70)*3.6)} km/h ziehen.`)},7000)}
/* ---------- laufend ---------- */
function twrUp(dt){
 if(TWR.run!==G.run){TWR.run=G.run;twrReset()}
 if(!twrOn()||G.mode!=='fly'||!P){twrUi();return}
 if(surv){if(TWR.st){TWR.st='';twrGreensOff()}twrUi();return}
 /* automatische Startfreigabe der alten Logik abschalten */APT.toClr=true;
 const st0=TWR.wasSt;TWR.wasSt=P.st;if(st0!==P.st)btns();
 /* Aufsetzen */if(st0==='air'&&P.st==='gnd'){const rw=rwHit(P.pos.x,P.pos.z);if(rw&&rw.a.tw){if(TWR.st==='clr'){TWR.st='landed';G.twrNoClr=false}else if(!(G.m&&G.m.demo)){TWR.st='landed';G.twrNoClr=true;const cs=`Hornet ${CS}`;setTimeout(()=>say(aptName(rw),`${cs}, you landed without clearance. Vacate the runway and contact ground.`),2600);radio('Ohne Landefreigabe gelandet. Beim nächsten Mal vorher „Landung anfragen“ (Taste U).',7)}}else TWR.st=''}
 /* Abheben */if(st0==='gnd'&&P.st==='air'){if(TWR.st!=='to'){TWR.st=TWR.dep||rwHit(P.pos.x,P.pos.z)?'to':'';twrGreensOff()}}
 if(P.st==='air'){if(TWR.st==='to'&&TWR.r&&Math.hypot(P.pos.x-TWR.r.A.x,P.pos.z-TWR.r.A.z)>30000)TWR.st='';
  if((TWR.st==='seq'||TWR.st==='clr'||TWR.st==='req')&&TWR.r){const r=TWR.r,dd=Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z);if(dd>50000){TWR.st='';APT.clr=false}
   if(TWR.st==='seq'&&(TWR.poll-=dt)<0){TWR.poll=2;const cs=`Hornet ${CS}`,tw=aptName(r);
    if(!twrBusy(r.a,-Math.max(500,dd-300))){TWR.st='clr';APT.clr=true;twrTell(tw,`${cs}, runway ${r.id}, wind ${twrW()}, cleared to land.`,`Tower: Piste ${r.id}, Landung frei.`)}
    else if(dd<2500&&P.pos.y<r.a.el+250){TWR.st='';APT.clr=false;twrTell(tw,`${cs}, go around, traffic on the runway.`,'Tower: Durchstarten! Die Piste ist noch belegt. Danach Landung neu anfragen.');warn&&warn('Durchstarten')}}}}
 if(P.st==='gnd'){
  /* Halteposition erreicht */if(TWR.st==='taxi'&&TWR.hold&&!TWR.holdMsg&&Math.hypot(P.pos.x-TWR.hold.x,P.pos.z-TWR.hold.z)<45){TWR.holdMsg=1;radio(`Halteposition Piste ${TWR.dep.id} erreicht. „Startbereit melden“ (Taste U).`,6)}
  if(TWR.st==='hs'&&(TWR.poll-=dt)<0){TWR.poll=2;if(!twrBusy(TWR.dep.a,-9000))twrClrTO(TWR.dep,G.run)}
  /* Start ohne Freigabe */const rw=rwHit(P.pos.x,P.pos.z);if(rw&&rw.a.tw&&P.thr>.8&&P.v<35&&TWR.st!=='to'&&TWR.st!=='landed'&&G.t-TWR.warnT>25&&!(G.m&&G.m.demo)){TWR.warnT=G.t;say(aptName(rw),`Hornet ${CS}, stop! You are not cleared for takeoff.`,true);radio('Keine Startfreigabe! Erst Rollfreigabe und „Startbereit melden“ (Taste U).',7)}
  twrGreensUp()}
 twrUi()}
/* ---------- Schaltflächen ---------- */
const TWRUI=(()=>{const d=document.createElement('div');d.id='twr';d.hidden=true;d.setAttribute('role','group');d.setAttribute('aria-label','Tower-Funk');
 const b1=document.createElement('button'),b2=document.createElement('button');b1.type=b2.type='button';d.append(b1,b2);(document.getElementById('ui')||document.body).appendChild(d);
 const st=document.createElement('style');st.textContent='#twr{position:fixed;right:14px;top:198px;display:flex;flex-direction:column;gap:5px;z-index:6;max-width:46vw}#twr[hidden]{display:none}#twr button{height:34px;padding:0 10px;font-size:12px;opacity:.9;text-align:left;white-space:nowrap}#twr button:first-child{background:#1b555f;color:#fff1de}#twr button:first-child::before{content:"📻 ";}#twr button.w{opacity:.6;pointer-events:none}@media (orientation:landscape){#twr{right:118px;top:152px}}';document.head.appendChild(st);
 const tap=(b,e)=>{e.preventDefault();e.stopPropagation();const k=b.dataset.k;if(k&&k!=='wait')twrDo(k)};for(const b of[b1,b2]){b.addEventListener('pointerdown',e=>tap(b,e));b.addEventListener('click',e=>e.preventDefault())}
 return{d,b1,b2,key:'',touch:matchMedia('(pointer:coarse)').matches}})();
function twrUi(){const o=twrOpts(),key=o.map(x=>x[0]).join();if(key===TWRUI.key)return;TWRUI.key=key;TWRUI.d.hidden=!o.length;
 for(const[i,b]of[[0,TWRUI.b1],[1,TWRUI.b2]]){const x=o[i];b.hidden=!x;if(!x)continue;b.dataset.k=x[0];b.textContent=x[1]+(i===0&&x[0]!=='wait'&&!TWRUI.touch?' (U)':'');b.classList.toggle('w',x[0]==='wait')}}
/* Taste U: erste sinnvolle Meldung */
KM.u='twr';act.twr=()=>{const o=twrOpts().filter(x=>x[0]!=='wait');if(o.length)twrDo(o[0][0])};
/* Anbindung: automatische Ansage beim Anflug nur noch als Hinweis */
{const c0=aptCall;aptCall=function(r){if(!twrOn()||(G.m&&G.m.demo))return c0(r);if(TWR.quiet)return;if(!r.a.tw)return c0(r);radio(`${r.a.n}: ILS und Befeuerung für Piste ${r.id} bereit. Landefreigabe beim Tower holen: „Landung anfragen“ (Taste U).`,7)};
 const u0=aptUp;aptUp=function(dt){u0(dt);twrUp(dt)};
 const s0=aptSet;aptSet=function(r){if(!r&&TWR.st!=='to'&&P&&P.st==='air'&&(TWR.st==='clr'||TWR.st==='seq')){TWR.st='';APT.clr=false}return s0(r)}}
/* Bei neuem Flug (G.run wechselt) zurücksetzen */function twrReset(){TWR.st='';TWR.r=null;TWR.dep=null;TWR.hold=null;TWR.wasSt='';G.twrNoClr=false;twrGreensOff();TWRUI.key='-'}
/* Einstellung */{const o0=opts;opts=function(){o0();const b=$('o-twr');if(b)b.textContent='Tower-Funk: '+(twrOn()?'selbst':'automatisch')};const b=$('o-twr');if(b)b.onclick=()=>{opt.twr=twrOn()?'auto':'selbst';save();opts()}}
window.__twr={TWR,twrDo,twrOpts,twrBusy,TWRG,twrNear,get surv(){return surv},get P(){return P}};
