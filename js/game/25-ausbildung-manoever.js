/* ---------- Ausbildung: Manöver ---------- */
const MAN=[['Querruderrolle',[[2.4,2.62,0]]],['Steilkurve',[[.6,2.18,0],[4.5,0,.6],[.6,-2.18,0]]],['Looping',[[10.5,0,.6]]],['Split-S',[[1.2,2.62,0],[5.3,0,.6]]],
  ['Immelmann',[[5.3,0,.6],[1.2,2.62,0]]],['Fassrolle',[[8,.785,.785]]],['Rückenflug',[[1.2,2.62,0],[5,0,0],[1.2,2.62,0]]]];
function manNew(o){return{o,k:-1,s:0,t:0,wait:3,lvl:1}}
function manStep(M,dt,gate){const o=M.o;let rr=0,pr=0;
  if(M.lvl){const f=fwd(o.q),h=Math.atan2(f.x,-f.z),lv=new T.Quaternion().setFromEuler(new T.Euler(clamp(((G.alt0||2600)-o.pos.y)*.002,-.25,.25),-h,0,'YXZ'));o.q.slerp(lv,Math.min(1,dt*1.4));
    if(M.wait>0)M.wait-=dt;else if(!gate||gate()){M.k++;M.s=0;M.t=0;M.lvl=0;if(M.k>=MAN.length)return 'done';goal(MAN[M.k][0]);beep(700,.1)}}
  else{const seg=MAN[M.k][1][M.s];rr=seg[1];pr=seg[2];o.q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,-1),rr*dt)).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),pr*dt));o.q.normalize();
    if((M.t+=dt)>=seg[0]){M.t=0;if(++M.s>=MAN[M.k][1].length){M.wait=3.5;M.lvl=1;goal('Geradeaus');}}}
  o.pos.addScaledVector(fwd(o.q),o.v*dt);return{rr,pr}}
function smoke(p){if(bits.length<160)puff(p,'#f2f2ee',2.4,3.5,V(rnd(-2,2),rnd(-1,2),rnd(-2,2)))}
/* Autopilot für den Vorführflug */
function apDemo(dt){const f=fwd(P.q),h=Math.atan2(f.x,-f.z);
  if(P.st==='deck'){P.thr=1;if(G.t>1.5)act.cat();return}if(P.st!=='air')return;
  if(!G.apph){I.x=clamp(-h*2,-1,1);const want=P.pos.y<450?.16:0;I.y=clamp((want-Math.asin(f.y))*3,-1,1);if(P.gear&&P.pos.y>80)act.gear();P.thr=.75;if(G.t-P.born>22){G.apph=1;act.jump();radio('Schnitt: Landeanflug. Der Autopilot fliegt den Gleitpfad.',8)}return}
  const p=P.pos,e=p.y-PATH(p.z);I.y=clamp((-.07-e*.004-f.y)*8,-1,1);I.x=clamp((clamp(-p.x*.004,-.3,.3)-h)*3,-1,1)}


