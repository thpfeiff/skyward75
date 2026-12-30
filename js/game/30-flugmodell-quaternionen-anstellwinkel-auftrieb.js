/* ---------- Flugmodell: Quaternionen, Anstellwinkel, Auftrieb, Widerstand, Schub ---------- */
const FMK={KL:1.38e-3,CLa:4.6,CD0:1.4e-4,KI:2.4e-4},hookOn=()=>P.hookM??P.gear,flapOn=()=>P.flapM??P.gear;
function aero(al,fl){const aS=.40,c0=fl*.35,a=FMK.CLa;if(al>aS)return(c0+a*aS)*Math.max(.32,1-(al-aS)*1.7);if(al<-.3)return(c0-a*.3)*Math.max(.3,1-(-.3-al)*1.7);return c0+a*al}
function flight(dt,th,rho,sx,sy){const q=P.q,f=fwd(q),u=V(0,1,0).applyQuaternion(q),r=V(1,0,0).applyQuaternion(q),D=P.dmg;
  if(!P.vel){P.vel=f.clone().multiplyScalar(P.v);P.w=V()}
  /* Fahrt gegenüber der Luft: Bahngeschwindigkeit minus Wind (Böen, Turbulenz) */const vA=P.vel.clone().sub(G.wa||ZW);const v=Math.max(vA.length(),.5),vh=vA.clone().divideScalar(v),vb=vA.clone().applyQuaternion(q.clone().invert());P.va=v;
  const al=Math.atan2(-vb.y,-vb.z),be=Math.atan2(vb.x,Math.hypot(vb.y,vb.z)),sim=opt.fm==='sim',stab=!sim&&opt.assist,dyn=rho*v*v,eff=clamp(dyn/15000,.06,1.5);
  P.flK=(P.flK||0)+clamp((flapOn()&&v<128?1:0)-(P.flK||0),-dt/2.5,dt/2.5);P.brkK=(P.brkK||0)+clamp((P.brk?1:0)-(P.brkK||0),-dt/1.4,dt/1.4);
  const fl=P.flK,CL=aero(al,fl)*(1-D.wing*.3),KL=FMK.KL;
  let ld=u.clone().addScaledVector(vh,-u.dot(vh));if(ld.lengthSq()<1e-6)ld.copy(u);ld.normalize();
  const tf=Math.pow(rho,.7)*clamp((15900-P.pos.y)/900,0,1),en=(P.eng[0]+P.eng[1])/2;
  const Ta=(th*11+(P.ab?8:0))*tf*en,La=KL*dyn*CL,Da=dyn*(FMK.CD0*(1+(G.gk??0)*.9+fl*.45+P.brkK*1.6+D.wing*.4+D.gearD*.5)+FMK.KI*CL*CL);P.Ta=Ta;
  const aer=f.clone().multiplyScalar(Ta).addScaledVector(ld,La).addScaledVector(vh,-Da).addScaledVector(r,-1.5e-3*dyn*be);
  const acc=aer.clone().add(V(0,-9.81,0));P.vel.addScaledVector(acc,dt);
  const gl=aer.dot(u)/9.81;P.gl=(P.gl??1)+(gl-(P.gl??1))*Math.min(1,dt*8);P.al=al;P.be=be;P.dec=Da;
  /* Höhenruder kommandiert das Lastvielfache, wie die Flugsteuerung der Hornet */
  const lu=ld.y,cg=Math.sqrt(Math.max(0,1-vh.y*vh.y)),nmax=sim?9:7.5,nmin=sim?-3:-2.4;
  let nt=lu;if(stab&&lu>.25)nt=Math.min(3.4,cg*cg/lu);
  let nc=sy>=0?nt+(nmax-nt)*sy:nt+(nt-nmin)*sy;nc=clamp(nc,nmin,nmax);
  const easy=opt.fm==='easy'&&!D.lost,bk=Math.atan2(-r.y,u.y),gm=Math.asin(clamp(vh.y,-1,1));let lb=0;if(easy){/* Anflughilfe für Träger oder gewählte Landebahn (apFrame) */const F_=apFrame(f),z=F_.z,hdg=F_.h,px=F_.x,PT=F_.path,ap=P.gear&&z>(F_.rw?-900:150)&&z<(F_.rw?14000:9000)&&Math.abs(px)<2000&&Math.abs(hdg)<.6;G.ils=ap;let g0=0;/* sanftes Einschalten: Anteil der Anflughilfe steigt über 4 s; Gleitweg wird erst nahe am Pfad erfasst (wie beim echten ILS von unten), vorher hält sie nur die Richtung */G.apK=ap?Math.min(1,(G.apK||0)+dt/4):0;if(!ap){G.gsCap=0;G.gsHint=0}
   if(ap){const dev=PT(z)-P.pos.y;if(!G.gsCap&&Math.abs(dev)<Math.max(40,Math.max(z,0)*.035))G.gsCap=1;if(!G.gsCap&&!G.gsHint&&G.apK>.9){G.gsHint=1;radio(dev<0?'Über dem Gleitweg: sinken, bis die Gleitwegnadel in die Mitte kommt.':'Unter dem Gleitweg: Höhe halten, der Gleitweg kommt von oben.',6)}if(G.gsCap)g0=clamp((PT(z-60)-PT(z))/60,-.12,0)+clamp(dev/(Math.max(z,0)*.04+25),-.035,.05);if(F_.rw){const agl=P.pos.y-ground(P.pos.x,P.pos.z);/* Abfangen: unter 25 m Sinken schrittweise auf 1,5 m/s verringern */if(agl<25)g0=Math.max(g0,-(1.5+agl*.12)/Math.max(v,40))}lb=clamp((clamp(-px*.004,-.15,.15)-hdg)*2.5,-.3,.3)*(1-Math.min(1,Math.abs(sx)*3));g0*=G.apK;lb*=G.apK}const dg=g0+sy*.6;nc=clamp((Math.abs(bk)<1.4?Math.cos(gm)/Math.max(.4,Math.cos(bk)):lu)+(dg-gm)*Math.max(v,60)*.8/9.81,-1.5,6.5);
   /* Kurvenassistent (Einfach): ab etwa 15° Schräglage hält er die Höhe in der Kurve, Ziehen macht die Kurve enger statt zu steigen */
   const tb=clamp((Math.abs(bk)-.26)/.26,0,1);if(tb>0&&!ap){const cb=Math.max(.17,Math.cos(Math.min(Math.abs(bk),1.4))),nl=Math.cos(gm)/cb+(0-gm)*Math.max(v,60)*.5/9.81,nT=sy>=0?nl+(7-nl)*sy:nl+sy*2;nc=nc+(clamp(nT,-1.5,7)-nc)*tb}}
  let ac=((nc*9.81-Ta*Math.sin(al))/Math.max(KL*dyn,1e-3)-fl*.35)/FMK.CLa;ac=clamp(ac,-.24,sim?(sy>.92?.72:.39):.34);
  const an=acc.dot(ld),wP=an/Math.max(v,18),kA=(sim?2.8:3.4)*Math.min(1,eff+.12)*(1-D.stab*.55);
  const wx=clamp(wP+(ac-al)*kA,-1.7,1.7);
  /* Querruder */
  if(D.lost){sx=sx*.2+.9;sy=sy*.25-.15}let wz=sx*3.5*clamp(eff*1.1,.12,1)*(1-D.ail*.65)+D.roll*.6;
  /* Lagehaltung: Stick los = Schräglage bleiben (wie die Hornet), nur unter 8° wird auf null ausgerichtet */
  if(stab&&Math.abs(sx)<.06&&Math.abs(f.y)<.85&&u.y>-.2){if(P.bH==null)P.bH=Math.abs(bk)<.14?0:bk;wz=clamp(-(bk-P.bH)*2.6,-1.3,1.3)+D.roll*.6}else P.bH=null;
  /* Kurvenassistent (Arcade): beim Ziehen steuert der Stick seitlich die Schräglage (bis 85°) statt endlos zu rollen – kein Überrollen in der Kurve */
  if(stab&&!D.lost&&Math.abs(sx)>=.06&&u.y>-.1){const wb=clamp((sy-.08)/.15,0,1);if(wb>0){const wzB=clamp((Math.sign(sx)*Math.min(1,Math.pow(Math.abs(sx),.6))*1.48-bk)*4.2,-3.4,3.4)*clamp(eff*1.2,.25,1)+D.roll*.6;wz+=(wzB-wz)*wb}}
  if(easy)wz=clamp((sx*1.4+lb-bk)*3.6,-2.8,2.8)*clamp(eff*1.2,.25,1)+D.roll*.6;
  const st=al>.42||al<-.32;P.stall=st;if(st&&sim){P.wd=P.wd||(Math.random()<.5?-1:1);wz+=P.wd*Math.min(1.1,(Math.abs(al)-.38)*3.2)}else P.wd=0;
  /* Seitenruder dämpft den Schiebewinkel, ein ausgefallenes Triebwerk giert */
  /* Seitenruder (P.rz, rechts = +1) giert gegen die Richtungsstabilität; Schiebewinkel rollt mit (V-Form-Effekt) */const rA=clamp(eff*1.2,.15,1)*(1-(D.stab||0)*.4);const wy=clamp(-be*2.6*Math.min(1,eff+.2)-(P.rz||0)*.38*rA+(P.eng[1]-P.eng[0])*.08*Ta/19,-1.2,1.2);wz+=-be*.9*Math.min(1,eff+.1);
  const k1=Math.min(1,dt*(sim?4.5:6.5));P.w.x+=(wx-P.w.x)*k1;P.w.y+=(wy-P.w.y)*Math.min(1,dt*4);P.w.z+=(wz-P.w.z)*Math.min(1,dt*(sim?4:5.5));
  P.q.multiply(new T.Quaternion().setFromEuler(new T.Euler(P.w.x*dt,P.w.y*dt,-P.w.z*dt,'XYZ'))).normalize();
  P.pos.addScaledVector(P.vel,dt);P.v=P.vel.length()}
const _cp=[V(),V(),V(),V(),V()],_cpO=[[0,0,0],[0,0,-8.5],[0,.5,8.5],[-6.15,0,1.5],[6.15,0,1.5]];
function colPts(){for(let i=0;i<5;i++)_cp[i].set(..._cpO[i]).applyQuaternion(P.q).add(P.pos);return _cp}
function fly(dt){aptUp(dt);if(G.ap)G.ap(dt);if(P&&P.st==='air')windUp(dt,P.pos);
  const k=(a,b)=>(keys[a]?1:0)-(keys[b]?1:0);const tl=opt.tilt&&TILT.on&&!I.st;let sx=clamp(I.x+(tl?TILT.x:0)+k('ArrowRight','ArrowLeft')+EX.x,-1,1),inv=opt.inv?-1:1,sy=clamp((G.ap?I.y:I.y*inv)+((tl?TILT.y:0)+k('ArrowDown','ArrowUp')+EX.y)*inv,-1,1);/* Stickrichtung nur für Spielereingaben umkehren, nicht für den Autopiloten (Fehler gemeldet von ChatGPT, 29.12.2026) */
  {const rz=clamp(k('d','a')+EX.rz,-1,1);P.rz=(P.rz||0)+(rz-(P.rz||0))*Math.min(1,dt*5)}G.sx=(G.sx||0)+(sx-(G.sx||0))*Math.min(1,dt*7);G.sy=(G.sy||0)+(sy-(G.sy||0))*Math.min(1,dt*7);sx=G.sx;sy=G.sy;
  if(P.st==='air'){const gl=P.gl??1,sim=opt.fm==='sim',lim=sim?6.2:7.2;P.gs=clamp((P.gs||0)+(gl>lim?(gl-lim)*(sim?.08:.06):gl<lim-1.5?-.28:-.08)*dt,0,1.05);P.rs=clamp((P.rs||0)+(gl<-2?(-2-gl)*.3:-.35)*dt,0,1);
    if(P.gs>=1&&!(P.gloc>0)){P.gloc=sim?7:4.5;radio('Bewusstlos durch G-Last (G-LOC)!',6);noise(.3,300,.6)}if(P.gloc>0){P.gloc-=dt;sx=0;sy=0;if(P.gloc<=0){P.gs=.55;radio('Du kommst wieder zu dir.',4)}}}else{P.gs=P.rs=0;P.gloc=0}
  G.ejH=(keys.e||I.ej||EX.ej)&&!surv&&!(P.gloc>0)&&(P.st==='air'||P.st==='cat')?(G.ejH||0)+dt:0;if(G.ejH>=.6)eject();if(surv)survUp(dt,sx,sy);
  if(keys.r||keys.f)P.thr=clamp(P.thr+k('r','f')*dt*.7,0,1);if(EX.thr)P.thr=clamp(P.thr+EX.thr*dt*.7,0,1);P.ab=(P.thr>.97||keys.Shift)&&P.eng[0]+P.eng[1]>0&&P.fuel>0;if(keys.Shift&&P.st==='air')P.thr=1;
  if(P.st==='gnd'){{const th=trafficHit();if(th&&P.v>2)return trafficCrash(th)}gndUp(dt,sx,sy);P.va=P.v;P.gl=1;P.al=0;own.position.copy(P.pos);own.quaternion.copy(P.q)}
  else if(P.st==='deck'){P.v=0}
  else if(P.st==='cat'){P.v+=CAT1.acc*dt;P.pos.addScaledVector(CAT1.dir,P.v*dt);P.pos.y=DECK+2.5;if((G.stm=(G.stm||0)-dt)<0){G.stm=.05;puff(P.pos.clone().addScaledVector(CAT1.dir,-rnd(4,14)).setY(DECK+.6),'#f4f4f0',2.2,1.4,V(rnd(-1.5,1.5),rnd(.5,2),rnd(-1.5,1.5)))}if(P.pos.clone().sub(CAT1.start).dot(CAT1.dir)>CAT1.L){P.st='air';P.vel=null;P.q.setFromEuler(new T.Euler(.1,CAT1.yaw,0,'YXZ'));P.born=G.t;btns();setTimeout(()=>say('Departure',CS+', Departure, radar contact. Climb and maintain angels five.'),1500)}}
  else if(P.st==='trap'){P.v=Math.max(0,P.v-42*dt);P.pos.addScaledVector(V(fwd(P.q).x,0,-1),P.v*dt);P.pos.y=DECK+2.5;P.q.slerp(new T.Quaternion(),dt*3);if(P.v===0&&!P.ended){P.ended=1;const g=P.grade,rn=G.run;setTimeout(()=>G.run===rn&&end(true,(G.m.free||G.m.demo?'':'Auftrag erfüllt.\n')+`Landung: ${g} von 100 Punkten.\n${g>84?'Mustergültig.':g>60?'Ordentlich.':'Die Deckmannschaft hat sich kurz geduckt.'}`,g),900)}}
  else if(P.st==='ejected'){const rho=Math.exp(-P.pos.y/9000);P.ab=false;flight(dt,P.thr*.6,rho,P.drift+(P.dmg.lost?.7:0),-.04);own.position.copy(P.pos);own.quaternion.copy(P.q);smokeDmg(dt);const g=ground(P.pos.x,P.pos.z);if(P.pos.y<g+2||bridgeHit(P.pos)||buildingHit(P.pos)){P.st='wreck';own.visible=false;bigBoom(P.pos.clone(),2.4,g<.5);setTimeout(()=>surv&&radio('Deine F/A-18 ist aufgeschlagen.',4),400)}return}
  else if(P.st==='air'&&G.scr){G.scr(dt);G.t2=(G.t2||0)+dt;if((G.sm=(G.sm||0)+dt)>.07&&G.m.id==='show'){G.sm=0;smoke(P.pos.clone().addScaledVector(fwd(P.q),-10))}}
  else if(P.st==='air'){
    let f=fwd(P.q);const auto=(opt.assist||G.ap)&&P.gear&&P.thr<.85&&G.t-(P.born||-9)>6;G.auto=auto;
    const th=auto?clamp((86-P.v)*.12+.2,0,1):P.thr;
    const rho=Math.exp(-P.pos.y/9000),py=P.pos.y;G.vs=62/Math.sqrt(rho);P.fuel=Math.max(0,P.fuel-(.3+th*1.3+(P.ab?6:0))*dt*(P.eng[0]+P.eng[1])/2-P.dmg.leak*14*dt);if(P.fuel<=0)P.eng=[0,0];
    if(G.ap){const tf=Math.pow(rho,.7)*clamp((15900-P.pos.y)/900,0,1);P.v+=((th*26+(P.thr>.97&&!auto?7:0))*tf-P.v*P.v*2.54e-4*rho*(P.gear?1.8:1)-9.81*f.y)*dt;P.v=Math.max(25,P.v);
    const ctl=clamp(P.v/110,.35,1);{const r=V(1,0,0).applyQuaternion(P.q),u=V(0,1,0).applyQuaternion(P.q);let h=Math.atan2(f.x,-f.z),p=Math.asin(clamp(f.y,-1,1)),b=Math.atan2(-r.y,u.y);
      b+=clamp((sx*(P.gear?.6:1.25)-b)*3.2,-2.2,2.2)*dt;h+=9.81*Math.tan(clamp(b,-1.25,1.25))/Math.max(P.v,70)*2.3*(1+.5*Math.max(0,sy))*dt;G.pr=(G.pr||0)+((sy*(P.gear?.32:.75)*ctl)-(G.pr||0))*Math.min(1,dt*6);p=clamp(p+G.pr*dt,-1.15,1.15);
      P.q.setFromEuler(new T.Euler(p,-h,-b,'YXZ'))}
    if(P.v<G.vs){const d=Math.min(40,G.vs-P.v),r=V(1,0,0).applyQuaternion(P.q);P.q.premultiply(new T.Quaternion().setFromAxisAngle(r,-d*.012*dt));P.pos.y-=d*.4*dt}
    f=fwd(P.q);P.pos.addScaledVector(f,P.v*dt);P.vel=null;P.gl=1;P.al=.08}
    else flight(dt,th,rho,sx,sy);
    f=fwd(P.q);
    if(P.pos.y>16200)P.pos.y=16200;
    {const a=340.3-.0041*Math.min(P.pos.y,11000),M=P.v/a,o=G.mach||0;G.mach=M;if(o<1&&M>=1)sonic();}
    /* Träger und Boden */
    const X=P.pos.x,Y=P.pos.y,Z=P.pos.z;
    const SL=ship.worldToLocal(P.pos.clone()),onD=inPoly(SL.x,SL.z,DP);if(onD||(SL.x>25&&SL.x<39&&SL.z>5&&SL.z<54)){
      if(SL.x>26.5&&SL.x<37.5&&SL.z>7&&SL.z<53&&Y<DECK+46)return crash('Du hast die Kommandoinsel gestreift.');
      if(onD&&Y<DECK+2.5&&Y>2){const vs=P.vel?P.vel.y:P.v*f.y,b=Math.abs(V(1,0,0).applyQuaternion(P.q).y),ha=Math.abs(Math.atan2(f.x,-f.z));
        if(py<DECK-1)return crash('Zu tief: Aufprall auf das Heck.');
        if(!P.gear)return crash('Landung ohne Fahrwerk.');if(ha>.35)return crash('Nicht mit dem Deck ausgerichtet.');if(vs<-13)return crash(`Zu hart aufgesetzt: ${Math.round(-vs)} m/s Sinkrate. Höchstens 13.`);if(b>.35)return crash('Zu schräg aufgesetzt.');
        P.pos.y=DECK+2.5;
        if(Z>25&&P.v<112&&hookOn()&&G.t-(P.born||-9)>5){P.st='trap';noise(.5,600,1.2);say('Paddles','Nice trap, '+CS+'.',true);if(!G.home){G.mode='fly';P.st='gone';end(false,'Gelandet, bevor der Auftrag erfüllt war.');return}P.grade=Math.round(clamp(100-Math.abs(X)*2.5-Math.abs(Z-61)*.5-Math.max(0,-vs-6)*4-(100-P.hp)*.1,10,100));return}
        say('Paddles','Bolter, bolter, bolter!',true);radio(!hookOn()?'Fanghaken eingefahren (Taste H)! Durchstarten.':P.v>=112?'Zu schnell! Durchstarten.':'Haken verfehlt! Vollschub und durchstarten.',5);const h=Math.atan2(f.x,-f.z);P.q.setFromEuler(new T.Euler(.06,-h,0,'YXZ'));P.vel=null}}
    {/* Kollision an fünf Punkten: Mitte, Nase, Heck, beide Flügelspitzen (Spannweite 12,3 m, Länge 17 m) */const cp=colPts();
     for(let i=0;i<cp.length;i++){const q=cp[i],bh=bridgeHit(q);if(bh)return crash((i>2?'Mit der Flügelspitze an der ':i?'Mit '+(i===1?'der Nase':'dem Heck')+' an der ':'Du bist mit der ')+bh+(i?' hängen geblieben.':' kollidiert.'));if(buildingHit(q))return crash(i>2?'Die Flügelspitze hat ein Gebäude gestreift.':'Du bist in ein Gebäude geflogen.')}
     if(P.pos.y-ground(P.pos.x,P.pos.z)<20)for(let i=3;i<5;i++){const q=cp[i],gq=ground(q.x,q.z);if(q.y<gq+.1&&!(P.gear&&rwHit(q.x,q.z)&&Math.abs(V(1,0,0).applyQuaternion(P.q).y)<.26))return crash(gq<.5&&sdAt(q.x,q.z)<=0?'Flügelspitze ins Wasser getaucht – die Maschine überschlägt sich.':'Die Flügelspitze hat den Boden berührt.')}}
    for(const b of boats){const l=b.o.worldToLocal(P.pos.clone());if(Math.abs(l.x)<b.B&&Math.abs(l.z)<b.L/2&&l.y<b.h)return crash('Du bist mit einem Schiff kollidiert.')}
    {const th=trafficHit();if(th)return trafficCrash(th)}if(gndContact())return;if(Y<3)return crash('Du bist ins Meer gestürzt.');if(Y<ground(X,Z)+.5)return crash('Du bist gegen eine Insel geflogen.');
    smokeDmg(dt);if(P.dmg.lost&&(G.t*2|0)%3===0)warn('Eject, eject');if(P.fuel<800&&P.fuel>0)warn('Bingo, bingo');gpwsUp(dt);
    /* Kanone */
    P.cd-=dt;if((I.gun||keys[' ']||EX.gun)&&P.cd<=0&&P.gun>0){P.cd=.07;P.gun-=2;LG2('shots');const q=P.q.clone();q.multiply(new T.Quaternion().setFromEuler(new T.Euler(rnd(-.003,.003),rnd(-.003,.003),0)));bullet(P.pos.clone().addScaledVector(f,14),q,P.v,true);noise(.16,1800,.09);$('b-gun').textContent=`Kanone ${P.gun}`}
    /* Aufschaltung */
    if(tgt&&foes.includes(tgt)&&!tgt.calm&&!tgt.dive){const d=tgt.pos.clone().sub(P.pos),l=d.length();if(l<6000&&d.angleTo(f)<13*D){const o=lock;lock=Math.min(1,lock+dt/1.2);if(o<1&&lock===1)beep(1200,.2)}else lock=0}else lock=0}
  own.position.copy(P.pos);own.quaternion.copy(P.q);surfaces(dt);}

function csubModel(){const o=new T.Group(),L=170,B=16;o.add(mesh([...hullF([[0,-L/2],[B*.6,-L*.35],[B,-L*.1],[B,L*.42],[B*.8,L/2],[-B*.8,L/2],[-B,L*.42],[-B,-L*.1],[-B*.6,-L*.35]],-8,5,'#2b2f33','#3a4045'),
  ...box('#3a4045',B*.55,5,-10,7,12,34,'#2f3438'),...box('#2a2d30',B*.55,17,-14,3,8,3),...box('#4a2228',0,5.05,30,2,.1,90)],mat,.4));const w=wake(o,40,300,L/2,.5);o.userData.w=w;shade(o);return o}
function cruiseModel(){const g=mesh([...loft('#d8dadc','#b9bcbf',[[-3,.05,.05],[-2.4,.3,.3],[3,.3,.3],[3.2,.12,.12]]),...sym('#9aa0a4',[.3,0,-.4],[2.2,0,.6],[2.2,0,1],[.3,0,1.2]),...sym('#9aa0a4',[.2,0,2.6],[.9,0,3.1],[.9,0,3.3],[.2,0,3.3]),['#9aa0a4',[0,.3,2.4],[0,1.1,3.1],[0,1.1,3.3],[0,.3,3.3]]],matP,.3);g.rotation.order='YXZ';g.scale.setScalar(1.6);
  const f=glow('#ffb050',2.2,{day:1});f.position.set(0,0,3.6);g.add(f);return g}
function foeUp(f,dt){if(f.ship)return shipUp(f,dt);let want,pit,rate=.2;const prey=f.prey&&foes.includes(f.prey)?f.prey:null;
  if(f.to){const d=f.to.clone().sub(f.pos);want=Math.atan2(d.x,-d.z)+(f.calm||f.low?0:Math.sin(G.t*.5+f.pos.y)*.25);pit=f.low?clamp((f.low-f.pos.y)*.02,-.3,.3):Math.asin(clamp(d.y/Math.max(1,d.length()),-1,1))*.6;rate=f.low?.3:.15}
  else if(f.calm){want=f.h;pit=f.alt?clamp((f.alt-f.pos.y)*.004,-.2,.2):0}
  else{const tp=prey?prey.pos:P.pos,tv=prey?prey.vel:fwd(P.q).multiplyScalar(P.v),aim=tp.clone().addScaledVector(tv,.6),d=aim.sub(f.pos),l=d.length(),ff=V(Math.sin(f.h)*Math.cos(f.p),Math.sin(f.p),-Math.cos(f.h)*Math.cos(f.p)),ang=d.angleTo(ff);
    want=Math.atan2(d.x,-d.z);pit=Math.asin(clamp(d.y/l,-1,1));f.ev-=dt;f.cd-=dt;
    if(!prey){const behind=f.pos.clone().sub(P.pos).angleTo(fwd(P.q))<.25&&ang>1.6;if(f.ev<-3&&(l<260||behind&&l<1300)){f.ev=rnd(2,4);f.eh=f.h+rnd(-2.4,2.4);f.ep=rnd(-.3,.6)}}
    if(f.ev>0){want=f.eh;pit=f.ep;rate=.26}
    else if(P.st==='air'||prey){if(!prey&&ang<.07&&l<900&&Math.random()<dt*9){const q=new T.Quaternion().setFromEuler(new T.Euler(f.p+rnd(-.02,.02),-f.h+rnd(-.02,.02),0,'YXZ'));bullet(f.pos.clone(),q,f.v,false);G.fired=1}
      if(ang<.35&&l>(prey?700:1200)&&l<4500&&f.cd<0){f.cd=prey?rnd(12,16):rnd(14,20);missile(f.pos,new T.Quaternion().setFromEuler(new T.Euler(f.p,-f.h,0,'YXZ')),prey||P,false);if(prey)radio('Rakete auf die Air Force One! Abfangen!',4);else{radio('Rakete im Anflug! Täuschkörper!',4);G.fired=1}}}}
  if(!f.low&&f.pos.y<ground(f.pos.x+Math.sin(f.h)*900,f.pos.z-Math.cos(f.h)*900)+220)pit=.5;
  const dh=wrap(want-f.h),s=clamp(dh,-rate*dt,rate*dt);f.h+=s;f.b+=(clamp(dh*3,-1.2,1.2)-f.b)*dt*2;f.p+=clamp(pit-f.p,-.35*dt,.35*dt);
  f.vel.set(Math.sin(f.h)*Math.cos(f.p),Math.sin(f.p),-Math.cos(f.h)*Math.cos(f.p)).multiplyScalar(f.v);f.pos.addScaledVector(f.vel,dt);f.mesh.position.copy(f.pos);f.mesh.rotation.set(f.p,-f.h,-f.b);{const Sx=f.mesh.userData.S;if(Sx&&Sx.ailL){const rr=clamp(dh*3,-1,1)*.4,pq=clamp((pit-f.p)*4,-1,1)*.3;Sx.ailL(rr,dt);Sx.ailR(-rr,dt);if(Sx.stbL){Sx.stbL(-pq+rr*.3,dt);Sx.stbR(-pq-rr*.3,dt)}}const ab=f.mesh.userData.ab;if(ab){const k=f.ev>0||f.v>185?1:.3;for(const g of ab){g.material.opacity=k*(.8+.2*Math.random());g.scale.setScalar(1.6+k*1.6)}}if(f.pos.y>7200&&Math.random()<.4)puff(f.pos.clone(),'#f4f6f8',1.8,4)}if(f.hp<3&&!f.to&&!f.calm&&Math.random()<.3)puff(f.pos,'#555',4,1.4)}
function shipUp(f,dt){f.cyc+=dt;const up=(f.cyc%55)<32,ty=up?0:-30;f.pos.y+=clamp(ty-f.pos.y,-4*dt,4*dt);const was=f.dive;f.dive=f.pos.y<-7;if(was&&!f.dive)radio('Der Tauchträger taucht auf!',4);if(!was&&f.dive)radio('Der Tauchträger taucht ab.',3);
  f.h+=dt*.01;f.vel.set(Math.sin(f.h),0,-Math.cos(f.h)).multiplyScalar(f.v);f.pos.addScaledVector(f.vel,dt);f.mesh.position.copy(f.pos);f.mesh.rotation.set(0,-f.h,0);f.mesh.userData.w.visible=!f.dive;
  if(up&&!f.dive&&f.spawn<4&&(f.cd-=dt)<0){f.cd=24;f.spawn++;foe('fighter',f.pos.x,60,f.pos.z,f.h,180*df(),4,{});radio('Ein Jäger startet vom Tauchträger!',4)}}
function hitF(f,c){if(f.ship){if(f.dive)return false;const l=f.mesh.worldToLocal(c.clone());return Math.abs(l.x)<17&&Math.abs(l.z)<86&&l.y>-3&&l.y<32}return c.distanceTo(f.pos)<(f.kind==='cargo'?20:f.kind==='cruise'?10:15)}
function kill(f){boom(f.pos,f.ship?40:16);if(!f.calm)say('Hornet '+CS,f.ship?'Shack! Target destroyed.':'Splash one!',true);drop(f.mesh);foes.splice(foes.indexOf(f),1);radio('Treffer!',3);if(tgt===f){tgt=null;tgtNext()}}
function things(dt){
  for(const s of[...shots]){s.t+=dt;const a=s.m.position.clone();s.m.position.addScaledVector(s.vel,dt);let dead=s.t>1.7||s.m.position.y<0;const seg=new T.Line3(a,s.m.position),c=V();
    if(s.mine)for(const f of[...foes]){if(f.ship)c.copy(s.m.position);else seg.closestPointToPoint(f.pos,true,c);if(hitF(f,c)){dead=true;f.hp--;f.hitMe=1;LG2('hits');puff(c,'#ffd66b',4,.4);if(f.hp<=0)kill(f);break}}
    else{seg.closestPointToPoint(P.pos,true,c);if(c.distanceTo(P.pos)<9){dead=true;hurt(6)}}
    if(dead){drop(s.m);shots.splice(shots.indexOf(s),1)}}
  for(const m of[...msls]){m.t+=dt;const p=m.m.position,own=m.target===P;if(m.target&&!own&&!foes.includes(m.target))m.target=null;
    if(m.target){const d=m.target.pos.clone().sub(p),a=d.angleTo(m.dir),tr=(m.mine?1.5:.62)*dt;if(a>1.7)m.target=null;else{d.normalize();m.dir.lerp(d,Math.min(1,tr/Math.max(a,.001))).normalize()}}
    p.addScaledVector(m.dir,(m.mine?560:430)*dt);m.m.quaternion.setFromUnitVectors(V(0,0,-1),m.dir);if(Math.random()<.6)puff(p,'#f4efe4',2.2,.9);
    let dead=m.t>12||p.y<-1;const tg=m.target;if(tg&&(tg.ship?hitF(tg,p.clone()):p.distanceTo(tg.pos)<22)){dead=true;m.hit=1;if(own){boom(p,8);hurt(45)}else if(!m.mine){boom(p,6);tg.hp-=2;tg.hitE=1;if(tg.hp<=0)kill(tg)}else{LG2('hits');tg.hitMe=1;if(tg.ship){boom(p,14);tg.hp-=22;if(tg.hp<=0)kill(tg)}else kill(tg)}}
    if(dead){if(m.mine)pipEnd(m);drop(m.m);msls.splice(msls.indexOf(m),1)}}
  for(const b of[...bits]){b.t+=dt;if(b.pack){b.vel.x*=Math.exp(-1.2*dt);b.vel.z*=Math.exp(-1.2*dt);b.vel.y=-16}else{b.m.scale.setScalar(b.s*(1+b.t));b.m.material.opacity=Math.max(0,1-b.t/b.life)}
    b.m.position.addScaledVector(b.vel,dt);let dead=b.t>b.life;if(b.pack&&b.m.position.y<2){dead=true;const d=Math.hypot(b.m.position.x-G.raft.position.x,b.m.position.z-G.raft.position.z);if(d<260&&!G.home)home('Paket angekommen. Ein Boot ist unterwegs.');else if(!G.home)radio(`Daneben: ${Math.round(d)} m. Neuer Anflug.`,6)}
    if(dead){b.m.material.dispose();drop(b.m);bits.splice(bits.indexOf(b),1)}}}


