/* ---------- Aktionen ---------- */
const act={
 cat(){if(P.st!=='deck')return;if(P.thr<.8)return radio('Erst Schub auf mindestens 80 %.');P.st='cat';noise(.5,900,2);btns()},
 msl(){if(P.st!=='air')return;if(G.m.drop){if(!G.packs)return;G.packs--;const f=fwd(P.q);puff(P.pos,'#ffffff',4,60,V(f.x,0,f.z).multiplyScalar(P.v*.35),{pack:1});return btns()}
   if(!P.msl)return radio('Keine Raketen mehr.',3);if(lock<1)return radio('Noch keine Aufschaltung: Ziel in der Mitte halten.',3);P.msl--;LG2('shots');missile(P.pos.clone().add(V(0,-3,0)),P.q,tgt,true);say('Hornet '+CS,'Fox two!',true);btns()},
 flr(){if(P.st!=='air'||!P.flr)return;P.flr--;for(let i=0;i<5;i++)puff(P.pos,'#fff1a8',3,2,V(rnd(-25,25),rnd(-40,-5),rnd(-25,25)));for(const m of msls)if(!m.mine&&m.m.position.distanceTo(P.pos)<2500&&Math.random()<.8)m.target=null;noise(.2,2500,.4);btns()},
 mus(){$('b-mus').onclick()}, gear(){if(P.st==='air'){if(P.dmg.gearD>.7)return radio('Fahrwerk klemmt.',4);P.gear=!P.gear;P.hookM=P.flapM=null;gearSnd(P.gear);btns()}},
 pg0(){PGS[0]=(PGS[0]+1)%3;beep(1400,.03,.02)}, pg1(){PGS[1]=(PGS[1]+1)%3;beep(1400,.03,.02)}, ff(){surv&&surv.act.ff()}, sig(){surv&&surv.act.sig()}, sos(){surv&&surv.act.sos()}, smk(){surv&&surv.act.smk()}, lamp(){surv&&surv.act.lamp()}, raft(){surv&&surv.act.raft()}, ctx(){surv&&surv.act.ctx()},
 brk(){if(P.st!=='air')return;P.brk=!P.brk;noise(.15,400,.5);btns()}, hook(){if(P.st!=='air')return;P.hookM=!hookOn();noise(.2,300,.5);radio(hookOn()?'Fanghaken ausgefahren.':'Fanghaken eingefahren.',3)}, flap(){if(P.st!=='air')return;P.flapM=!flapOn();radio(flapOn()?'Landeklappen ausgefahren.':'Landeklappen eingefahren.',3)}, tgt(){tgtNext()}, view(){view=(view+1)%3;G.lkX=G.lkY=0},
 jump(){if(surv)return surv.act.ff();if(P.st!=='air')return;P.vel=null;P.pos.set(70,PATH(3300),3300);P.q.setFromEuler(new T.Euler(-.065,.02,0,'YXZ'));P.v=88;P.vel=fwd(P.q).multiplyScalar(88);P.q.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),.13));P.w=V();P.flK=1;G.gk=1;P.thr=.2;P.gear=true;msls.filter(m=>!m.mine).forEach(m=>m.target=null);camP.copy(P.pos).add(V(0,10,45));radio('Fliege durch die gelben Tore und halte die Nase leicht nach unten.',12);$('b-jump').hidden=true;btns()}};


