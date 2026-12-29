/* ---------- Spielzustand ---------- */
const own=aircraft('own');own.rotation.order='XYZ';S.add(own);
const flame=own.userData.ab;
const legs=own.userData.legs;{const ck=cockpit();own.add(ck);own.userData.ck=ck}
const G={mode:'menu',m:null,t:0};let surv=null;let P,foes=[],shots=[],msls=[],bits=[],dyn=[],I={x:0,y:0,gun:false},keys={},view=0,tgt=null,lock=0,camP=V(0,60,200);
const fwd=q=>V(0,0,-1).applyQuaternion(q);
const add=o=>{S.add(o);dyn.push(o);return o}, drop=o=>{S.remove(o);const i=dyn.indexOf(o);if(i>=0)dyn.splice(i,1)};
const radio=(t,s=7)=>{$('m-r').textContent=t;G.rt=s}, goal=t=>{$('m-t').textContent=t};

function foe(kind,x,y,z,h,v,hp,extra){const f={kind,mesh:add(aircraft(kind)),pos:V(x,y,z),h,p:0,b:0,v,hp,cd:6,ev:0,vel:V(),...extra};foes.push(f);return f}

