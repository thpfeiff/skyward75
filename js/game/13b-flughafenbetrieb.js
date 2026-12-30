/* ---------- Flughafenbetrieb: Landen auf allen Flughäfen und im Gelände, Anflughilfe, Tower, Befeuerung, PAPI ----------
   Pistenrichtungen aus den echten Schwellenkoordinaten (AIRP in 07). Jede Pistenrichtung kennt Schwelle, Richtung, Länge, Breite, Kennung.
   Landemodus = Fahrwerk ausgefahren, Flughafen näher als 35 km und näher als der Träger: Bahnwahl nach Anflugrichtung,
   ILS (Lokalisierer und 3°-Gleitweg) im HUD, Funk mit dem Tower, Anflug- und Pistenbefeuerung und PAPI für genau diese Bahn.
   Bodenkontakt: Untergrund (Piste, Flughafengelände, Wiese/Feld, Stadt, Wald, steil), Sinkrate, Fahrt, Schräglage, Nicklage, Fahrwerk.
   Am Boden: Ausrollen, Radbremse (Bremse/B), Bugradsteuerung (Stick seitlich, A/D), Start bei Rotationsgeschwindigkeit durch Ziehen. */
const RWY=[];
for(const a of AIRP){if(a.closed)continue;for(const r of a.rw)for(const k of[0,1]){const e0=r[k],e1=r[1-k],A=gv(e0[1],e0[2],a.el),B=gv(e1[1],e1[2],a.el),d=B.clone().sub(A),L=d.length();d.normalize();
  RWY.push({a,id:e0[0],A,d,n:V(-d.z,0,d.x),L,w:r[2],hdg:Math.atan2(d.x,-d.z)})}}
const TWRN={SFO:'San Francisco Tower',OAK:'Oakland Tower',HWD:'Hayward Tower',HAF:'Half Moon Bay Traffic',SQL:'San Carlos Tower',CCR:'Concord Tower'};
/* Liegt (x,z) auf einer Piste? */
function rwHit(x,z,hd){let best=null;for(const r of RWY){const dx=x-r.A.x,dz=z-r.A.z,s=dx*r.d.x+dz*r.d.z,c=dx*r.n.x+dz*r.n.z;if(s>-8&&s<r.L+8&&Math.abs(c)<r.w/2+3){if(hd==null||Math.abs(wrap(hd-r.hdg))<Math.PI/2)return r;best=r}}return best}
function aptAt(x,z){for(const a of AIRP)if(!a.closed&&x>a.bb[0]&&x<a.bb[1]&&z>a.bb[2]&&z<a.bb[3]&&polySD(x,z,a.hull)>-40)return a;return null}
/* Untergrund und Steigung */
const SURF={rw:{n:'Piste',mu:.022,brk:4.6,vs:-5.5,vsH:-9,ok:1},apt:{n:'Flughafengelände',mu:.05,brk:3.2,vs:-4.5,vsH:-7,ok:1},feld:{n:'Wiese',mu:.075,brk:2.4,vs:-4,vsH:-6,ok:1},
 stadt:{n:'bebautem Gebiet',ok:0},wald:{n:'Wald',ok:0},steil:{n:'zu steilem Gelände',ok:0},wasser:{n:'Wasser',ok:0}};
function surfAt(x,z,hd){const rw=rwHit(x,z,hd);if(rw)return{k:'rw',rw};if(sdAt(x,z)<=0)return{k:'wasser'};const ap=aptAt(x,z),h=ground(x,z);
  if(ap)return{k:'apt',ap};const sl=Math.max(Math.abs(ground(x+12,z)-ground(x-12,z)),Math.abs(ground(x,z+12)-ground(x,z-12)))/24;if(sl>.13)return{k:'steil'};
  const u=landUse(x,z,h);return{k:u===1?'stadt':u===4?'wald':'feld'}}
/* ---------- Anflug ---------- */
const APT={on:false,rw:null,ph:0,t:0,ils:false,lit:null,clr:false,toClr:false};
function aptBest(){/* nächster offener Flughafen und die Pistenrichtung, die am besten zu Flugrichtung und Lage passt */
  const p=P.pos,f=fwd(P.q),hd=Math.atan2(f.x,-f.z);let best=null,bs=1e9;
  for(const r of RWY){const dx=p.x-r.A.x,dz=p.z-r.A.z,dist=Math.hypot(dx,dz);if(dist>35000)continue;const s=dx*r.d.x+dz*r.d.z;
    const brg=Math.atan2(r.A.x-p.x,-(r.A.z-p.z)),off=Math.abs(wrap(hd-r.hdg)),side=Math.abs(wrap(brg-r.hdg));
    const sc=dist/1000+off*9+side*5+(s>0?6:0);if(sc<bs){bs=sc;best=r}}return best}
function aptName(r){return TWRN[r.a.id]||r.a.n}
function aptCall(r){const p=P.pos,dx=p.x-r.A.x,dz=p.z-r.A.z,nm=Math.round(Math.hypot(dx,dz)/1852),dir=['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(((Math.atan2(dx,-dz)/D)+360)%360/45)%8];
  const tw=aptName(r),w=G.windTxt?G.windTxt.replace(' kt',' knots').replace('°',''):'calm',rn=G.run;
  if(r.a.tw){say(CS,`${tw}, Hornet ${CS}, ${nm} miles ${dir}, inbound for landing, information alpha.`);
   setTimeout(()=>{if(G.run!==rn||APT.rw!==r)return;say(tw,`Hornet ${CS}, ${tw.replace(' Tower','')} Tower, runway ${r.id}, wind ${w}, cleared to land.`);radio(`Tower: Piste ${r.id} in ${r.a.n} zugewiesen, Landung frei. ILS, Anflugbefeuerung und PAPI sind an.`,7);APT.clr=true},3200)}
  else{say(CS,`${tw}, Hornet ${CS}, ${nm} miles ${dir}, landing runway ${r.id}, ${tw.replace(' Traffic','')}.`);radio(`${r.a.n} hat keinen Tower: Landeabsicht für Piste ${r.id} gemeldet. Pilotengesteuerte Befeuerung eingeschaltet.`,7);APT.clr=true}}
function aptSet(r){if(APT.rw===r)return;aptLightsOff();APT.rw=r;APT.on=!!r;APT.clr=false;if(!r)return;aptLights(r);aptCall(r)}
function aptUp(dt){/* Landemodus erkennen; läuft in jedem Spielschritt */
  if(G.mode!=='fly'||!P||surv){if(APT.on&&G.mode!=='fly')aptSet(null);return}
  if(G.aptOff){if(APT.on)aptSet(null);return}
  if(P.st==='air'){const shipD=Math.hypot(P.pos.x-ship.position.x,P.pos.z-ship.position.z);
    if(P.gear&&!G.ap&&!(G.m&&G.m.demo)){if(!APT.on){if((APT.t-=dt)<0){APT.t=1.5;/* Einsätze können die Bahn vorgeben */const F=G.aptForce,r=F?RWY.find(x=>x.a.id===F[0]&&x.id===F[1]):aptBest();if(r&&(F?Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z)<45000:Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z)<shipD-2000))aptSet(r)}}
      else{const r=APT.rw,dd=Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z);if(dd>45000)aptSet(null)}}
    else if(APT.on&&!P.gear)aptSet(null)}
  if(APT.lit)aptLightsUp(dt)}
/* Lage relativ zur gewählten Bahn: z = Entfernung vor dem Zielpunkt entlang des Anflugs, x = seitlicher Versatz (rechts +), h = Kursabweichung */
const GSA=3*D,TCH=15;
function apFrame(f){const r=APT.on&&APT.rw;if(!r)return{rw:null,z:P.pos.z,x:P.pos.x,h:Math.atan2(f.x,-f.z),path:PATH};
  const dx=P.pos.x-r.A.x,dz=P.pos.z-r.A.z,s=dx*r.d.x+dz*r.d.z,c=dx*r.n.x+dz*r.n.z,el=r.a.el;
  return{rw:r,z:-s,x:c,h:wrap(Math.atan2(f.x,-f.z)-r.hdg),path:z=>el+2.5+(Math.max(z,-290)+290)*Math.tan(GSA)}}
/* ILS-Werte für das HUD (gleiches Format wie beim Träger) */
function ilsRwy(I2){const r=APT.rw,f=fwd(P.q),F=apFrame(f),z=F.z;
  const ok=P.st==='air'&&P.gear&&z>-200&&z<20000&&Math.abs(F.h)<.75&&P.pos.y<r.a.el+1500&&Math.abs(F.x)<z*.35+400;
  if(!ok){I2.on=false;I2.mk=9e9;return I2}
  if(!I2.on){I2.on=true;radio(`ILS Piste ${r.id} erfasst (${r.a.id}). Nadeln in die Mitte bringen und halten.`,5);beep(1000,.06,.04)}
  const ang=Math.atan2(P.pos.y-(r.a.el+2.5),Math.max(z+TCH/Math.tan(GSA),30));I2.gs=clamp((ang-GSA)/(.35*D),-2.5,2.5);
  I2.loc=clamp(Math.atan2(F.x,z+r.L+300)/(.5*D),-2.5,2.5);I2.dme=Math.max(0,Math.hypot(P.pos.x-r.A.x,P.pos.z-r.A.z));I2.vs=-Math.tan(GSA)*P.v;I2.rw=r;
  for(const[d,n,fq,pat]of[[7400,'OM',400,[[0,.35],[.5,.35],[1,.35]]],[1050,'MM',1300,[[0,.12],[.22,.35],[.7,.12],[.92,.35]]]])if(I2.mk>d&&z<=d){I2.mkN=n;I2.mkT=G.t;for(const[t,l]of pat)setTimeout(()=>beep(fq,l,.05),t*1000)}
  I2.mk=z;return I2}
/* ---------- Befeuerung der gewählten Bahn: Randfeuer, Schwelle, Ende, Anflugbefeuerung mit Lauffeuer, PAPI ---------- */
const PAPIC=[new T.Color(1,.18,.12),new T.Color(1,.98,.92)];
function aptLights(r){const P_=[],C=[],add=(p,c)=>{P_.push(p.x,p.y+.6,p.z);C.push(c.r,c.g,c.b)},cW=new T.Color(1,.95,.82),cG=new T.Color(.25,1,.45),cR=new T.Color(1,.2,.15),cY=new T.Color(1,.8,.35);
  const at=(s,o)=>r.A.clone().addScaledVector(r.d,s).addScaledVector(r.n,o);
  for(let s=0;s<=r.L;s+=60)for(const o of[-r.w/2-1,r.w/2+1])add(at(s,o),r.L-s<600?cY:cW);
  for(let s=0;s<=r.L;s+=30)add(at(s,0),r.L-s<300?cR:r.L-s<900&&(s/30|0)%2?cR:cW);
  for(let o=-r.w/2;o<=r.w/2;o+=3){add(at(-1,o),cG);add(at(r.L+1,o),cR)}
  /* Anflugbefeuerung (ALSF-2 bei großen Plätzen 900 m, sonst MALSR 720 m): Querbalken alle 30 m, Kreuzbalken bei 300 m */
  const big=!!r.a.big,len=big?900:720;for(let s=30;s<=len;s+=30){const nb=s===300?14:5;for(let q=0;q<nb;q++)add(at(-s,(q-(nb-1)/2)*(s===300?3:1.2)),cW);if(big&&s<=270)for(const o of[-11,11])for(let q=0;q<3;q++)add(at(-s,o+(o<0?-q*1.4:q*1.4)),cR)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  const day=new T.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false});
  const pts=new T.Points(g,day);pts.frustumCulled=false;pts.renderOrder=3;S.add(pts);
  /* Lauffeuer: ein Blitz läuft zweimal pro Sekunde zur Schwelle */
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3));const rab=new T.Points(rg,new T.PointsMaterial({size:7,sizeAttenuation:false,color:0xffffff,transparent:true,depthWrite:false,toneMapped:false,fog:false}));rab.frustumCulled=false;rab.renderOrder=4;S.add(rab);
  /* PAPI: vier Feuer links der Bahn, 330 m hinter der Schwelle; Übergang außen → innen bei 2,5° / 2,83° / 3,17° / 3,5° */
  const pp=[],pc=[];for(let i=0;i<4;i++){const p=at(330,-(r.w/2+15+(3-i)*9));pp.push(p.x,p.y+1.2,p.z);pc.push(1,1,1)}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));pg.setAttribute('color',new T.Float32BufferAttribute(pc,3));
  const papi=new T.Points(pg,new T.PointsMaterial({size:6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false}));papi.frustumCulled=false;papi.renderOrder=4;S.add(papi);
  /* Gehäuse der PAPI-Feuer als kleine Kästen (Tag) */const hb=[];for(let i=0;i<4;i++){const p=at(330,-(r.w/2+15+(3-i)*9));const o=new T.Object3D();o.position.set(p.x,p.y,p.z);o.rotation.y=-r.hdg;o.updateMatrixWorld();for(const f of box('#d6d1c2',0,0,0,2.2,1.1,1.2))hb.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())])}
  const hm=mesh(hb);S.add(hm);
  APT.lit={r,pts,rab,papi,hm,tr:0,pa:[2.5,2.83,3.17,3.5].map(x=>x*D),pp:pp,len}}
function aptLightsOff(){const L=APT.lit;if(!L)return;for(const o of[L.pts,L.rab,L.papi,L.hm]){S.remove(o);o.geometry.dispose();if(o.material.dispose)o.material.dispose()}APT.lit=null;if(G.ILS&&G.ILS.rw)G.ILS.on=false}
function aptLightsUp(dt){const L=APT.lit,r=L.r,dk=DK[G.env]||0,near=cam.position.distanceTo(r.A);
  /* tagsüber kleiner, nachts heller und größer */L.pts.material.size=(dk>.25?3:1.8)*clamp(9000/Math.max(near,1500),.6,1.6);
  L.tr=(L.tr+dt*2)%1;const s=-L.len*(1-L.tr),p=r.A.clone().addScaledVector(r.d,s);const ra=L.rab.geometry.attributes.position;ra.setXYZ(0,p.x,p.y+.8,p.z);ra.needsUpdate=true;L.rab.visible=L.tr<.85;
  /* PAPI nach Höhenwinkel der Kamera */const ca=L.papi.geometry.attributes.color,pa=L.papi.geometry.attributes.position;
  for(let i=0;i<4;i++){const dx=cam.position.x-pa.getX(i),dz=cam.position.z-pa.getZ(i),el=Math.atan2(cam.position.y-pa.getY(i),Math.hypot(dx,dz)),c=PAPIC[el>L.pa[i]?1:0];ca.setXYZ(i,c.r,c.g,c.b)}ca.needsUpdate=true;
  L.papi.material.size=clamp(14000/Math.max(near,800),4,9)}
/* ---------- Bodenkontakt und Rollen ---------- */
function gndContact(){/* true = erledigt (gelandet oder abgestürzt) */
  const X=P.pos.x,Z=P.pos.z,g=ground(X,Z);if(g<.5&&sdAt(X,Z)<=0)return false;const hg=P.gear?2.5:1.1;if(P.pos.y>g+hg+.2)return false;
  const f=fwd(P.q),r=V(1,0,0).applyQuaternion(P.q),vs=P.vel?P.vel.y:P.v*f.y,b=Math.abs(Math.asin(clamp(r.y,-1,1))),pit=Math.asin(clamp(f.y,-1,1)),v=P.v,sf=surfAt(X,Z,Math.atan2(f.x,-f.z)),S_=SURF[sf.k];
  const cr=t=>{crash(t);return true};
  if(!S_.ok)return cr(`Aufschlag in ${S_.n}. Außenlandungen gehen nur auf Pisten, Flughafengelände und freien Wiesen.`);
  if(!P.gear){if(vs<-3.5||b>8*D||v>95||pit<-3*D)return cr(`Bauchlandung zu hart (${Math.round(-vs*10)/10} m/s Sinken, ${Math.round(v*3.6)} km/h).`)}
  else{if(vs<S_.vsH)return cr(`Zu hart aufgesetzt: ${Math.round(-vs*10)/10} m/s Sinkrate auf ${S_.n}. Höchstens ${-S_.vsH}.`);if(b>15*D)return cr('Mit zu viel Schräglage aufgesetzt – Flügelspitze am Boden.');if(pit<-4*D)return cr('Mit dem Bugrad zuerst aufgeschlagen.');if(v>(sf.k==='feld'?100:125))return cr('Viel zu schnell aufgesetzt.')}
  const hard=P.gear&&vs<S_.vs;P.st='gnd';P.belly=!P.gear;P.vel=null;P.w=V();P.gH=Math.atan2(f.x,-f.z);P.pos.y=g+hg;P.gT=G.t;P.stopped=false;P.td={vs,k:sf.k,rw:sf.rw||null,hard,p:P.pos.clone()};
  if(hard||P.belly)aptEmergency(P.pos);if(hard){P.hp=Math.max(5,(P.hp||100)-25);P.dmg.gearD=Math.min(1,(P.dmg.gearD||0)+.4)}
  noise(P.belly?.6:hard?.45:.25,P.belly?300:500,P.belly?1.5:.5);
  const where=sf.rw?`Piste ${sf.rw.id} in ${sf.rw.a.n}`:sf.k==='apt'?`dem Gelände von ${sf.ap.n}`:'einer Wiese';
  radio(P.belly?`Bauchlandung auf ${where}! Die Maschine rutscht aus.`:`${hard?'Harte Landung':'Aufgesetzt'} auf ${where}${sf.k==='feld'?' – Außenlandung':''}, ${Math.round(-vs*10)/10} m/s Sinken. Bremse (B) zum Anhalten, Stick seitlich lenkt.`,7);
  if(sf.rw&&sf.rw.a.tw&&APT.rw===sf.rw)setTimeout(()=>P.st==='gnd'&&!G.twrNoClr&&say(aptName(sf.rw),`Hornet ${CS}, welcome to ${sf.rw.a.n.replace(' International','')}, exit next taxiway, contact ground.`),2500);
  P.thr=0;btns();return true}
function gndUp(dt,sx,sy){const X=P.pos.x,Z=P.pos.z,sf=surfAt(X,Z,P.gH),S_=SURF[sf.k],hg=P.belly?1.1:2.5;
  if(!S_.ok&&P.v>6)return crash(sf.k==='wasser'?'Über das Ufer ins Wasser gerollt.':`Beim Rollen in ${S_.n} geraten.`);
  if(!S_.ok)P.v=0;
  const en=(P.eng[0]+P.eng[1])/2,Ta=P.belly?0:(Math.max(0,P.thr-.08)*5.2+(P.ab?2.6:0))*en,mu=P.belly?.5:S_.mu,dr=P.v*P.v*2.4e-4*(1+(P.brkK||0)*1.6),br=P.brk&&!P.belly?S_.brk*clamp(P.v/6,.3,1):0;
  const hd=P.gH,fx=Math.sin(hd),fz=-Math.cos(hd),slope=(ground(X+fx*10,Z+fz*10)-ground(X-fx*10,Z-fz*10))/20;
  P.v=Math.max(0,P.v+(Ta-dr-mu*9.81-br-9.81*slope)*dt);if(P.v<.25&&Ta<1.5)P.v=0;
  /* Bugradsteuerung bei kleiner Fahrt, Seitenruder bei großer */if(!P.belly&&P.v>.5){let st=clamp(sx+(P.rz||0),-1,1);
   /* Einfach und Stabilisierung: auf der Piste hält die Bugradsteuerung die Mittellinie, solange nicht gelenkt wird */if((opt.fm==='easy'||opt.assist)&&sf.rw&&Math.abs(st)<.05){const r=sf.rw,c=(X-r.A.x)*r.n.x+(Z-r.A.z)*r.n.z,he=wrap(P.gH-r.hdg);st=clamp((-c*.02-he)*Math.max(P.v,8)/9*1.5,-.6,.6)}P.gH=wrap(P.gH+st*Math.min(.6,9/Math.max(P.v,1))*dt)}
  P.pos.x+=Math.sin(P.gH)*P.v*dt;P.pos.z-=Math.cos(P.gH)*P.v*dt;P.pos.y=ground(P.pos.x,P.pos.z)+hg;
  /* Rotieren und Abheben */const vr=flapOn()?62:70;P.rot=(P.rot||0)+((!P.belly&&P.v>vr-12&&sy>.2?Math.min(.17,sy*.2):0)-(P.rot||0))*Math.min(1,dt*2.5);
  P.q.setFromEuler(new T.Euler(Math.atan(slope)+P.rot,-P.gH,0,'YXZ'));
  if(sf.k==='feld'&&P.v>88&&!P.belly){P.belly=true;P.gear=false;P.dmg.gearD=1;radio('Fahrwerk auf der Wiese abgerissen – die Maschine rutscht auf dem Bauch.',6);noise(.5,250,1.2);btns()}
  if(!P.belly&&P.v>vr&&P.rot>.09){P.st='air';P.vel=fwd(P.q).multiplyScalar(P.v).add(V(0,1.5,0));P.w=V();P.born=G.t;P.pos.y+=.5;radio('Abgehoben. Fahrwerk einfahren (G).',4);btns();return}
  if((P.gS=(P.gS||0)-dt)<0&&P.v>15){P.gS=sf.k==='feld'||P.belly?.06:.25;if(sf.k==='feld'||P.belly)puff(P.pos.clone().setY(ground(P.pos.x,P.pos.z)+.4),P.belly?'#8a8378':'#b3a079',P.belly?2.4:1.6,1.2,V(rnd(-1,1),rnd(.5,1.5),rnd(-1,1)))}
  /* Startfreigabe, wenn auf einer Piste Vollschub gegeben wird */if(sf.rw&&P.thr>.8&&P.v<20&&!APT.toClr&&sf.rw.a.tw){APT.toClr=true;const rw=RWY.find(r=>r.A.distanceTo(P.pos)<r.L/2+50&&Math.abs(wrap(r.hdg-P.gH))<.6)||sf.rw;say(aptName(rw),`Hornet ${CS}, runway ${rw.id}, wind ${G.windTxt?G.windTxt.replace(' kt',' knots').replace('°',''):'calm'}, cleared for takeoff.`)}
  if(P.v===0&&!P.stopped){P.stopped=true;APT.toClr=false;const td=P.td||{},rw=td.rw;
    const lat=rw?Math.abs((P.pos.x-rw.A.x)*rw.n.x+(P.pos.z-rw.A.z)*rw.n.z):0,gr=Math.round(clamp(100-Math.max(0,-td.vs-2)*9-lat*1.2-(td.hard?25:0)-(td.k==='feld'?15:td.k==='apt'?8:0)-(P.belly?40:0),10,100));
    if(P.belly){radio('Stillstand nach Bauchlandung. Die Maschine ist schwer beschädigt.',6);const rn=G.run;setTimeout(()=>G.run===rn&&end(G.home||G.m.free?true:false,`Bauchlandung überlebt. Die Hornet bleibt am Boden.\nLandung: ${gr} von 100 Punkten.`,gr),3500);return}
    if(G.home){const rn=G.run,an=rw?rw.a.n:td.k==='apt'?'auf einem Flughafengelände':'im Gelände';setTimeout(()=>G.run===rn&&end(true,`Auftrag erfüllt.\nGelandet ${rw?'in '+an+', Piste '+rw.id:an}.\nLandung: ${gr} von 100 Punkten.`,gr),1500)}
    else radio(`Angehalten. ${rw?'Zum Start: auf die Piste rollen, Vollschub, bei '+Math.round((flapOn()?62:70)*3.6)+' km/h ziehen.':'Start von der Wiese: Vollschub, früh ziehen.'}`,7)}}
