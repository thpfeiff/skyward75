/* ---------- Anzeigen ---------- */
const prj=v=>{const p=v.clone().project(cam);return{x:(p.x+1)/2*W,y:(1-p.y)/2*Hh,ok:p.z<1&&v.clone().sub(cam.position).dot(cam.getWorldDirection(V()))>0}};
const G1='#d8ffd0';
for(const[k,f]of[['msl','sig'],['flr','smk'],['gear','raft'],['flap','lamp'],['hook','sos'],['brk','aid'],['tgt','ctx']]){const o=act[k];act[k]=()=>surv&&surv.act?surv.act[f]():o()}
function txt(s,x,y,a='left',sz=15,c=G1){H.font=`600 ${sz}px Saira,system-ui,sans-serif`;H.textAlign=a;H.lineWidth=3;H.strokeStyle='#0c2830b0';H.strokeText(s,x,y);H.fillStyle=c;H.fillText(s,x,y)}
function line(...p){H.beginPath();p.forEach(([x,y],i)=>i?H.lineTo(x,y):H.moveTo(x,y));H.stroke()}
function ilsUp(){if(APT.on&&APT.rw&&!surv)return ilsRwy(G.ILS||(G.ILS={on:false,mk:9e9}));const p=P.pos,on=P.st==='air'&&P.gear&&p.z>40&&p.z<9500&&Math.abs(p.x)<1800&&p.y<900&&!surv;let ok=on;if(on){const f=fwd(P.q);ok=Math.abs(Math.atan2(f.x,-f.z))<.7}
  const I2=G.ILS||(G.ILS={on:false,mk:9e9});if(!ok){I2.on=false;I2.mk=9e9;return I2}if(!I2.on){I2.on=true;radio('ILS erfasst. Nadeln in die Mitte bringen und halten.',5);beep(1000,.06,.04)}
  const z=p.z,e=p.y-PATH(z);I2.gs=clamp((e/(z+30))/.0055,-2.5,2.5);I2.loc=clamp(Math.atan2(p.x,z+400)/.006,-2.5,2.5);I2.dme=Math.hypot(p.x,z-60);I2.vs=(PATH(z-50)-PATH(z))/50*P.v;
  for(const[d,n,f,pat]of[[6000,'OM',400,[[0,.35],[.5,.35],[1,.35]]],[2000,'MM',1300,[[0,.12],[.22,.35],[.7,.12],[.92,.35]]],[700,'IM',3000,[[0,.08],[.16,.08],[.32,.08],[.48,.08],[.64,.08],[.8,.08]]]])if(I2.mk>d&&z<=d){I2.mkN=n;I2.mkT=G.t;for(const[t,l]of pat)setTimeout(()=>beep(f,l,.05),t*1000)}
  I2.mk=z;return I2}
function drawHud(){H.clearRect(0,0,W,Hh);{const w=G.woS||0;if(w>.01){const d=Math.round(232-w*40);H.fillStyle=G.night?`rgba(40,46,56,${w*.92})`:`rgba(${d},${d+4},${d+8},${w*.9})`;H.fillRect(0,0,W,Hh)}if(view===0&&(G.wet||0)>.02&&G.mode!=='menu'){H.strokeStyle=`rgba(225,235,245,${G.wet*.5})`;H.lineWidth=1.4;for(let i=0;i<46;i++){const sx=(i*197%97)/97,sy=((i*131%89)/89+G.t*(.05+(i%5)*.02))%1,x=W*.08+sx*W*.84,y=sy*Hh*.7;H.beginPath();H.arc(x,y,1.5+(i%3),0,7);H.stroke();H.beginPath();H.moveTo(x,y+3);H.lineTo(x+(i%2?2:-2),y+8+(i%4)*4);H.stroke()}}}if(G.mode==='fly'&&P&&!surv&&((P.gs||0)>.18||(P.rs||0)>.05||P.gloc>0)){const g=P.gloc>0?1:clamp((P.gs-.18)/.82,0,1),r0=Math.max(W,Hh)*(.75-.6*g),gr=H.createRadialGradient(W/2,Hh/2,r0*.35,W/2,Hh/2,r0);gr.addColorStop(0,`rgba(0,0,0,${g*g*.9})`);gr.addColorStop(1,`rgba(0,0,0,${Math.min(1,.4+g)})`);H.fillStyle=gr;H.fillRect(0,0,W,Hh);if(g>.15){H.fillStyle=`rgba(90,90,90,${g*.35})`;H.globalCompositeOperation='saturation';H.fillRect(0,0,W,Hh);H.globalCompositeOperation='source-over'}
  if(P.rs>.05){H.fillStyle=`rgba(170,0,0,${P.rs*.55})`;H.fillRect(0,0,W,Hh)}if(P.gloc>0){H.fillStyle='#000';H.fillRect(0,0,W,Hh);txt('G-LOC',W/2,Hh/2,'center',22,'#5a5a5a');return}}
if(surv&&G.mode!=='menu'&&surv.ph!=='dead'){survHud();return}if(G.mode==='menu'||P.st==='gone'||P.st==='wreck')return;const f=fwd(P.q),land=W>Hh;
  const hd=Math.atan2(f.x,-f.z),cx=W/2;H.lineWidth=1.7;H.strokeStyle=G1;
  if(view<2&&P.st==='air'){ /* Horizontleiter */
    for(let p=-60;p<=60;p+=10){const at=a=>prj(cam.position.clone().add(V(Math.sin(hd+a)*Math.cos(p*D),Math.sin(p*D),-Math.cos(hd+a)*Math.cos(p*D)).multiplyScalar(1000)));const w=p?.07:.15,a=at(-w),b=at(-.035),c=at(.035),d=at(w);if(!a.ok||!d.ok)continue;const my=(a.y+d.y)/2;if(my<90||my>Hh*(land?.75:.66))continue;H.strokeStyle=G1;H.lineWidth=1.7;H.globalAlpha=p?.6:.95;line([a.x,a.y],[b.x,b.y]);line([c.x,c.y],[d.x,d.y]);if(p)txt(Math.abs(p),d.x+5,d.y+5,'left',13);H.globalAlpha=1}
    const n=prj(P.pos.clone().addScaledVector(f,1500));H.lineWidth=2;H.strokeStyle='#fff1de';H.beginPath();H.arc(n.x,n.y,7,0,7);H.stroke();line([n.x-20,n.y],[n.x-7,n.y]);line([n.x+7,n.y],[n.x+20,n.y])}
  const my=land?Hh*.46:Hh*.4,kmh=Math.round((P.va??P.v)*3.6),alt=Math.max(0,Math.round(P.pos.y));
  txt(kmh,14,my,'left',26);txt('km/h',14,my+18,'left',13);txt('M '+(G.mach||0).toFixed(2),14,my+36,'left',15,(G.mach||0)>=1?'#ffd66b':G1);const ay=land?my:my-40;txt(alt,W-14,ay,'right',26);txt('m Höhe',W-14,ay+18,'right',13);
  txt(`Kurs ${String((Math.round(hd/D)+360)%360).padStart(3,'0')}°`,cx,land?26:122,'center',15);
  if(P.st==='air'){const gw=P.gl>(opt.fm==='sim'?8:7)||P.gl<-2;txt(`G ${(P.gl??1).toFixed(1)}  α ${Math.round((P.al||0)/D)}°`,14,my+58,'left',15,gw?'#ff8a6c':G1);txt(`Treibstoff ${(P.fuel/1000).toFixed(2)} t`,14,my+76,'left',15,P.fuel<800?'#ff8a6c':G1);
    const fl=[P.ab&&'NACHBRENNER',P.brk&&'BREMSE',flapOn()&&'KLAPPEN',hookOn()&&'HAKEN'].filter(Boolean);if(fl.length)txt(fl.join(' · '),14,my+94,'left',13,'#ffd66b')}
  if(P.hp<100)txt(`Zelle ${Math.max(0,P.hp)} %`,14,my+(P.st==='air'?112:58),'left',15,P.hp<50?'#ff8a6c':G1);
  if(P.st==='air'&&(P.vel?P.stall||P.al>.36||(P.va??P.v)<48:P.v<(G.vs||62)+10))txt('Strömungsabriss: Knüppel nach vorn, Schub',cx,my+60,'center',17,'#ffb08f');
  if(GP.lvl&&(GP.lvl<2||(G.t*4|0)%2))txt(GP.msg,cx,my-70,'center',GP.lvl>1?34:24,GP.lvl>1?'#ff4a3a':'#ffc04a');
  if(P.st==='air'&&P.fuel<800&&P.fuel>0&&(G.t*2|0)%2)txt('BINGO TREIBSTOFF',cx,my-96,'center',18,'#ff8a6c');if(P.st==='air'&&P.eng[0]+P.eng[1]<2)txt(P.eng[0]+P.eng[1]===0?'BEIDE TRIEBWERKE AUS':'TRIEBWERK '+(P.eng[0]?'RECHTS':'LINKS')+' AUS',cx,my-118,'center',18,'#ff8a6c');
  if((G.ejH||0)>0)txt('Schleudersitz '+Math.round(G.ejH/.7*100)+' %',cx,my-140,'center',20,'#ff8a6c');
  if(msls.some(m=>m.target===P)&&(G.t*5|0)%2)txt('Raketenwarnung',cx,my-70,'center',22,'#ff8a6c');
  if(P.st==='deck')txt(P.thr<.8?'Schubregler ganz nach oben':'Bereit: Katapult drücken',cx,my+40,'center',18,'#fff1de');
  /* Ziel */
  const T0=tgt||(G.home?{pos:V(0,DECK+10,P.pos.z>300?60:2600),vel:V(),kind:'home'}:null);
  if(T0&&P.st==='air'){const s=prj(T0.pos),d=T0.pos.distanceTo(P.pos),hot=lock===1&&foes.includes(T0),c=hot?'#ff8a6c':'#fff1de',lo=land?Hh-70:Hh-250;H.strokeStyle=c;H.lineWidth=2;
    const name={gate:'Tor',raft:'Rettungsinsel',cargo:T0.vip?'Air Force One':'Frachter',af1:'Air Force One',drone:'Bogey',fighter:T0.calm?'Unbekannt':'Jäger',hornet:'F/A-18',cruise:'Marschflugkörper',csub:'Tauchträger',lead:'Ausbilder',home:P.pos.z>300?'Träger':'Anflugpunkt'}[T0.kind];
    /* Fahrt und Höhe von Luftzielen: km/h, Höhe über Meer, Unterschied zur eigenen Höhe und Steigen/Sinken (geglättet aus der Bewegung) */
    let inf='';if(['drone','fighter','hornet','cruise','cargo','af1','lead'].includes(T0.kind)&&T0.pos){const now=G.t;if(T0._pt!=null&&now>T0._pt){const dt_=now-T0._pt,v=T0.pos.clone().sub(T0._pp).multiplyScalar(1/dt_);if(v.length()<900){T0._v=T0._v?T0._v.lerp(v,.15):v}}T0._pp=T0.pos.clone();T0._pt=now;
     const sp=T0._v?Math.hypot(T0._v.x,T0._v.y,T0._v.z):(T0.v||0),vy=T0._v?T0._v.y:0,alt=T0.pos.y,dh=alt-P.pos.y,ar=vy>2?' ▲':vy<-2?' ▼':'';
     inf=`${Math.round(sp*3.6)} km/h · ${Math.round(alt).toLocaleString('de-DE')} m${ar} (${dh>=0?'+':'−'}${Math.round(Math.abs(dh))} m)`}
    if(s.ok&&s.x>20&&s.x<W-20&&s.y>70&&s.y<lo){const r=14+lock*4;H.strokeRect(s.x-r,s.y-r,r*2,r*2);if(hot){H.save();H.translate(s.x,s.y);H.rotate(Math.PI/4);H.strokeRect(-r,-r,r*2,r*2);H.restore()}txt(`${name} ${(d/1000).toFixed(1)} km`,s.x,s.y+r+18,'center',13,c);if(inf)txt(inf,s.x,s.y+r+34,'center',12,c);
      if(foes.includes(T0)&&!T0.calm&&d<1500){const q=prj(T0.pos.clone().addScaledVector(T0.vel,d/(900+P.v)));H.beginPath();H.arc(q.x,q.y,10,0,7);H.stroke();line([q.x-3,q.y],[q.x+3,q.y])}}
    else{const l=T0.pos.clone().applyMatrix4(cam.matrixWorldInverse),a=Math.atan2(-l.y,l.x),rx=W*.3,ry=Math.min(Hh*.2,130),x=cx+Math.cos(a)*rx,y=my+Math.sin(a)*ry;H.save();H.translate(x,y);H.rotate(a);H.fillStyle=c;H.beginPath();H.moveTo(16,0);H.lineTo(-8,-10);H.lineTo(-8,10);H.fill();H.restore();txt(`${name} ${(d/1000).toFixed(1)} km`,clamp(x,70,W-80),y+28,'center',13,c);if(inf)txt(inf,clamp(x,90,W-100),y+44,'center',12,c)}}
  /* ILS: Lokalisierer und Gleitweg */
  {const L=ilsUp();if(L.on){const g0=Math.abs(L.gs)<.5,l0=Math.abs(L.loc)<.5,cy=my,R0=Math.min(64,W*.16),st=R0/2.5,mg='#ff4fd8';H.lineWidth=1.5;H.strokeStyle='#fff1de99';H.fillStyle='#fff1de99';
    for(let k=-2;k<=2;k++){if(!k)continue;H.beginPath();H.arc(cx+k*st,cy+R0+10,2.5,0,7);H.stroke();H.beginPath();H.arc(cx+R0+10,cy+k*st,2.5,0,7);H.stroke()}
    H.beginPath();H.moveTo(cx-6,cy+R0+10);H.lineTo(cx+6,cy+R0+10);H.moveTo(cx+R0+10,cy-6);H.lineTo(cx+R0+10,cy+6);H.stroke();
    H.lineWidth=3;H.strokeStyle=l0?G1:mg;const lx=cx-L.loc*st;H.beginPath();H.moveTo(lx,cy-R0);H.lineTo(lx,cy+R0);H.stroke();H.strokeStyle=g0?G1:mg;const gyy=cy+L.gs*st;H.beginPath();H.moveTo(cx-R0,gyy);H.lineTo(cx+R0,gyy);H.stroke();
    H.lineWidth=1.5;H.strokeStyle=G1;H.beginPath();H.arc(cx,cy,5,0,7);H.stroke();
    const ty2=cy-R0-30,vy=P.vel?P.vel.y:0;txt(`ILS  ${(L.dme/1000).toFixed(1)} km${G.auto?'  ·  Autoschub':''}`,cx,ty2,'center',14,g0&&l0?G1:mg);txt(`Sinken soll ${(-L.vs).toFixed(1)} · ist ${(-vy).toFixed(1)} m/s`,cx,ty2+15,'center',12,Math.abs(vy-L.vs)<1.5?G1:'#ffd66b');
    if(L.mkN&&G.t-L.mkT<2.5&&(G.t*4|0)%2)txt(L.mkN,cx,ty2-17,'center',16,L.mkN==='OM'?'#7fb8ff':L.mkN==='MM'?'#ffd66b':'#ffffff')}}
  /* Radar */
  const r=42,rx=W-14-r,ry=12+r,rg=8000;H.fillStyle='#0c2830b8';H.strokeStyle='#fff1de80';H.lineWidth=1.5;H.beginPath();H.arc(rx,ry,r,0,7);H.fill();H.stroke();
  const blip=(p,c,s)=>{const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-hd,q=Math.min(1,d/rg)*(r-4);H.fillStyle=c;H.beginPath();H.arc(rx+Math.sin(a)*q,ry-Math.cos(a)*q,s,0,7);H.fill()};
  H.save();H.beginPath();H.arc(rx,ry,r-1,0,7);H.clip();H.fillStyle='#6f8a4877';for(const key in CP){H.beginPath();CP[key].forEach(([x,z],j)=>{const dx=x-P.pos.x,dz=z-P.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-hd,q=d/rg*(r-4);const px=rx+Math.sin(a)*q,py=ry-Math.cos(a)*q;j?H.lineTo(px,py):H.moveTo(px,py)});H.closePath();H.fill()}H.restore();blip(ship.position,'#7fe0ff',3.5);for(const o of foes)if(!o.dive)blip(o.pos,o.calm?'#ffd66b':'#ff5a36',o.ship?4.5:3);for(const b of G.blips||[])if(!b.blink||(G.t*3|0)%2)blip(b.pos,b.c,3.5);if(G.lead)blip(G.lead.pos,'#7fe0ff',3);for(const m of msls)if(!m.mine)blip(m.m.position,'#fff',2);if(tgt&&!foes.includes(tgt))blip(tgt.pos,'#ffd66b',3);
  tcasDraw(H,W,Hh,rx,ry,r,rg,hd);H.fillStyle='#fff1de';H.beginPath();H.moveTo(rx,ry-5);H.lineTo(rx+4,ry+4);H.lineTo(rx-4,ry+4);H.fill()}


