/* ---------- Messflug: Bildrate je Abschnitt auf dem eigenen Gerät messen ----------
   Die Maschine fliegt automatisch eine feste Strecke (rund 2½ Minuten): Truman → Golden Gate → Innenstadt → Bucht → SFO.
   Gemessen wird die echte Zeit zwischen zwei Bildern (requestAnimationFrame), nicht die Spielzeit.
   Je Abschnitt: Durchschnitt, Median und „1 % langsamste Bilder“ (FPS), dazu Zeichenaufrufe und Dreiecke.
   Die ersten 3 Sekunden zählen nicht (Shader werden noch übersetzt). Ergebnis im Abschlussfenster, kopierbar und gespeichert. */
const BENCH={on:false,t:0,curve:null,len:0,marks:[],seg:-1,last:0,data:[],info:[],res:null};
const BWP=[['Träger',0,150,3200],['Träger',0,130,-1600],['Golden Gate',4200,260,-3600],['Golden Gate',7186,300,-2765],['Golden Gate',10400,320,-1700],
 ['Innenstadt',13827,430,-22],['Innenstadt',15600,320,2600],['Bucht',15400,160,9000],['SFO',15100,180,13500],['SFO',15920,260,19289],['SFO',16600,280,23500]];
const BSEG=['Träger','Golden Gate','Innenstadt','Bucht','SFO'];
function benchInit(){const pts=BWP.map(w=>V(w[1],w[2],w[3]));const c=new T.CatmullRomCurve3(pts,false,'centripetal');BENCH.curve=c;BENCH.len=c.getLength();
 /* Bogenlänge, ab der ein Abschnitt beginnt: am ersten Wegpunkt mit seinem Namen */const N=600,sp=c.getSpacedPoints(N);BENCH.marks=BSEG.map(nm=>{const i=BWP.findIndex(w=>w[0]===nm),p=pts[i];let bj=0,bd=1e18;for(let j=0;j<=N;j++){const d=sp[j].distanceToSquared(p);if(d<bd){bd=d;bj=j}}return bj/N})}
function benchPose(u){const c=BENCH.curve,p=c.getPointAt(u),t=c.getTangentAt(u),t2=c.getTangentAt(Math.min(1,u+.004)),h=Math.atan2(t.x,-t.z),pi=Math.asin(clamp(t.y,-1,1)),dh=wrap(Math.atan2(t2.x,-t2.z)-h)/(.004*BENCH.len)*BENCH.v,
  bank=clamp(Math.atan(dh*BENCH.v/9.81),-1.1,1.1);P.pos.copy(p);P.q.setFromEuler(new T.Euler(pi,-h,-bank,'YXZ'))}
MIS.push({id:'bench',sec:'A',n:'Messflug (Leistung)',env:'mittag',d:'Automatischer Flug über Truman, Golden Gate, Innenstadt, Bucht und SFO. Misst die Bildrate je Abschnitt auf diesem Gerät.',
 b:'Die Maschine fliegt etwa 2½ Minuten von allein – bitte nichts steuern und das Gerät nicht wechseln.\nGemessen wird die echte Bildrate je Abschnitt bei der eingestellten Grafikstufe und Ansicht. Am Ende siehst du die Werte und kannst sie kopieren.',
 go(){if(!BENCH.curve)benchInit();BENCH.v=230;BENCH.t=0;BENCH.seg=-1;BENCH.data=BSEG.map(()=>({dt:[],calls:0,tri:0,n:0}));BENCH.on=true;BENCH.last=0;BENCH.res=null;G.aptOff=1;
  const p=BENCH.curve.getPointAt(0);airStart(p,0,BENCH.v,false);benchPose(0);goal('Messflug: bitte nicht steuern');radio('Messflug läuft. Bitte nichts steuern.',5)},
 up(dt){if(!BENCH.on)return;BENCH.t+=dt;P.fuel=Math.max(P.fuel,4000);P.thr=.75;P.ab=false;P.gear=false;P.v=BENCH.v;P.vel=null;P.w=V();P.gl=1;P.gs=0;
  const u=Math.min(1,BENCH.t*BENCH.v/BENCH.len);benchPose(u);let s=0;for(let i=0;i<BSEG.length;i++)if(u>=BENCH.marks[i])s=i;BENCH.seg=s;
  if(u>=1){BENCH.on=false;benchDone()}}});
/* echte Bildzeit messen: nach jedem gezeichneten Bild */
{const f0=frame;frame=function(dt){f0(dt);if(!BENCH.on||G.mode!=='fly')return;const now=performance.now();if(BENCH.last&&BENCH.t>3&&BENCH.seg>=0){const d=BENCH.data[BENCH.seg],ms=now-BENCH.last;if(ms<1000){d.dt.push(ms);if(d.dt.length%10===1){d.calls+=R.info.render.calls;d.tri+=R.info.render.triangles;d.n++}}}BENCH.last=now;
 const d=BENCH.data[Math.max(0,BENCH.seg)];if(d&&d.dt.length>5){const k=d.dt.slice(-30),avg=k.reduce((a,b)=>a+b,0)/k.length;goal(`Messflug · ${BSEG[Math.max(0,BENCH.seg)]} · ${Math.round(1000/avg)} FPS`)}}}
function benchDone(){const rows=[],gl=R.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'unbekannt';
 for(let i=0;i<BSEG.length;i++){const d=BENCH.data[i],a=d.dt.slice().sort((x,y)=>x-y);if(!a.length){rows.push([BSEG[i],0,0,0,0,0,0]);continue}
  const sum=a.reduce((x,y)=>x+y,0),avg=1000/(sum/a.length),med=1000/a[a.length>>1],low=1000/a[Math.min(a.length-1,Math.floor(a.length*.99))];rows.push([BSEG[i],avg,med,low,d.n?d.calls/d.n:0,d.n?d.tri/d.n:0,a.filter(x=>x>50).length])}
 const f=x=>Math.round(x),k=x=>Math.round(x/1000)+' k';
 const txt=`Messflug ${new Date().toLocaleString('de-DE')}\nGrafikstufe: ${opt.gq} · Auflösung ${innerWidth}×${innerHeight} · Pixelfaktor ${R.getPixelRatio().toFixed(2)}\nGrafikchip: ${gpu}\n`+
  rows.map(r=>`${r[0].padEnd(12)} Ø ${f(r[1])} FPS · Median ${f(r[2])} · langsamste 1 %: ${f(r[3])} · ${f(r[4])} Aufrufe · ${k(r[5])} Dreiecke · Ruckler über 50 ms: ${r[6]}`).join('\n');
 BENCH.res=txt;try{localStorage.setItem('skyward75_messflug',txt)}catch(e){}console.log(txt);
 const worst=Math.min(...rows.map(r=>r[1]||999)),ok=worst>=30;
 end(true,(ok?'Alle Abschnitte im Schnitt mit mindestens 30 Bildern pro Sekunde.':'Mindestens ein Abschnitt liegt im Schnitt unter 30 Bildern pro Sekunde.')+'\n\n'+rows.map(r=>`${r[0]}: Ø ${f(r[1])} FPS, langsamste 1 %: ${f(r[3])} FPS`).join('\n'));
 $('p-h').textContent='Messflug beendet';const b=$('p-c');if(b)b.hidden=false}
$('p-c').onclick=()=>{const t=BENCH.res||'';const ok=()=>{$('p-c').textContent='Kopiert'};try{navigator.clipboard.writeText(t).then(ok,()=>{$('p-t').textContent=t})}catch(e){$('p-t').textContent=t}};/* ohne Zwischenablage: vollständiger Text zum Markieren im Fenster */
{const s0=start;start=function(i){BENCH.on=false;const b=$('p-c');if(b){b.hidden=true;b.textContent='Ergebnis kopieren'}s0(i)}}
