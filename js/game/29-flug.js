/* ---------- Flug ---------- */
function hurt(n){if(P.st!=='air')return;LG2('taken');P.hp-=n;G.shake=.4;noise(.4,700,.3);fx(P.pos.clone(),{c:'#ffd27a',s:3,life:.25});damage(n);if(P.hp<=0&&!P.dmg.lost){P.dmg.lost=1;P.dmg.fire[0]=P.dmg.fire[0]||.01;radio('Kontrollverlust! Schleudersitz: E gedrückt halten oder Knopf Aussteigen.',10);warn('Eject, eject, eject')}}
function crash(t){if(P.st==='gone')return;LG2('crash');LG2('lost');P.st='gone';bigBoom(P.pos.clone(),2.2,P.pos.y<6&&ground(P.pos.x,P.pos.z)<.5);own.visible=false;const rn=G.run;setTimeout(()=>{if(G.run===rn)end(false,t)},1500)}
function surfaces(dt){if(P.st==='air'&&P.pos.y>7500&&Math.random()<.5)for(const x of[-6.4,6.4])puff(P.pos.clone().add(V(x,0,4).applyQuaternion(P.q)),'#f4f6f8',1.4,5);const S=own.userData.S,sx=G.sx||0,sy=G.sy||0,air=P.st==='air',lo=P.gear||P.v<95,dv=clamp(dt,0,.05);
  S.ailL(sx*.42,dv);S.ailR(-sx*.42,dv);S.stbL(-sy*.32+sx*.1,dv);S.stbR(-sy*.32-sx*.1,dv);
  const toe=P.st==='deck'||P.st==='cat'?.4:0;S.rudL(toe+sx*.12,dv);S.rudR(-toe+sx*.12,dv);
  const fk=P.flK??(lo?1:0);S.flpL(fk*.55,dv);S.flpR(fk*.55,dv);S.lefL(lo?-.3:-.05*Math.max(0,sy),dv);S.lefR(lo?-.3:-.05*Math.max(0,sy),dv);S.brk(air&&P.brk?-.9:0,dv*.8);S.hook((hookOn()&&air)||P.st==='trap'?.62:0,dv*.6);G.gk=(G.gk??1)+clamp((P.gear?1:0)-(G.gk??1),-dt/2.2,dt/2.2);legs.scale.y=.04+.96*G.gk;legs.visible=G.gk>.03;
  const k=P.st==='trap'||P.st==='gone'?0:P.ab?1:clamp((P.thr-.85)/.12,0,1)*.3;own.userData.abK=(own.userData.abK||0)+(k-(own.userData.abK||0))*Math.min(1,dt*6);const K=own.userData.abK,t=performance.now()/1000;
  for(const u of abU){u.k.value=K;u.t.value=t}flame.visible=K>.01;flame.scale.set(1,1,.75+.25*K+Math.sin(t*40)*.02);own.userData.abl.intensity=K*4*(.85+.15*Math.sin(t*37));
  abS.forEach((sp,i)=>{const fl=.8+.2*Math.sin(t*47+i*2.1)*Math.sin(t*29+i);sp.material.opacity=K*(i%8<3||i%8===7?1:.85)*fl;sp.scale.setScalar(sp.userData.s*(.6+.4*K)*fl)});
  const ck=own.userData.ck;if(ck&&ck.visible){const u=ck.userData;u.stick.rotation.set(sy*.28,0,-sx*.28);u.thr.rotation.x=-(P.thr-.5)*.7;const dk=DK[G.env]||0,bl=(opt.ckl??70)/100;u.panel.material.emissiveIntensity=dk*.22*bl+.015;u.cg.material.opacity=.05+.05*(1-dk);u.glev.rotation.x=P.gear?.9:0;u.hlev.rotation.x=hookOn()?.9:0;if((mfdT-=dt)<0){mfdT=.15;mfd()}}}

