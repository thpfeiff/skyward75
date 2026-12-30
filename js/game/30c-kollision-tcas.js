/* ---------- Zusammenstöße mit anderen Luftfahrzeugen und TCAS ----------
   Kollision: Jedes andere Luftfahrzeug (Gegner, Air Force One, Frachter, Verkehrsflugzeuge am Flughafen und im Reiseflug,
   Kleinflugzeug, Hubschrauber, KI-Jet auf dem Träger) bekommt einmalig ein Belegungsraster aus seiner Form (Zellen 1,5 m,
   Dreiecke werden flächig abgetastet). Geprüft werden die fünf Kollisionspunkte des eigenen Jets, und zwar entlang der
   Bewegung seit dem letzten Schritt im Bezugssystem des anderen Flugzeugs – so rutscht auch bei hoher Annäherung nichts durch.
   TCAS (vereinfacht nach TCAS II): Verkehrshinweis (TA) etwa 40 s, Ausweichanweisung (RA) etwa 25 s vor der größten Annäherung,
   Ansage „Traffic, traffic“, „Climb, climb“ / „Descend, descend“, „Clear of conflict“. Symbole auf dem Radar oben rechts mit
   Höhenunterschied in Hunderten Fuß. Erfasst werden Flugzeuge mit Transponder (zivil, Air Force One, friedliche Ziele),
   nicht feindliche Jäger. Unter 300 m über Grund keine RA, unter 120 m keine Hinweise (Landeanflug). */
const CELL=1.5,OCC=new Map();
function occOf(key,root,geos){if(OCC.has(key))return OCC.get(key);const S_=new Set();let R2=0;const inv=new T.Matrix4(),m=new T.Matrix4(),a=V(),b=V(),c=V(),p=V();
 const addG=(g,M)=>{const pos=g.attributes.position;if(!pos)return;const idx=g.index,n=idx?idx.count:pos.count;
  for(let t=0;t<n;t+=3){const i0=idx?idx.getX(t):t,i1=idx?idx.getX(t+1):t+1,i2=idx?idx.getX(t+2):t+2;a.fromBufferAttribute(pos,i0).applyMatrix4(M);b.fromBufferAttribute(pos,i1).applyMatrix4(M);c.fromBufferAttribute(pos,i2).applyMatrix4(M);
   const L=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),k=Math.min(40,Math.ceil(L/1.0));
   for(let u=0;u<=k;u++)for(let v=0;v<=k-u;v++){const w=k?1/k:0;p.copy(a).multiplyScalar(1-(u+v)*w).addScaledVector(b,u*w).addScaledVector(c,v*w);
    S_.add(((Math.floor(p.x/CELL)+512)*1024+(Math.floor(p.y/CELL)+512))*1024+(Math.floor(p.z/CELL)+512));R2=Math.max(R2,p.lengthSq())}}};
 if(geos)for(const g of geos)addG(g,m.identity());
 else{root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();root.traverse(o=>{if(!o.isMesh||o.isPoints||o.isSprite)return;const mt=o.material;if(mt&&!Array.isArray(mt)&&mt.transparent&&!mt.depthWrite)return;addG(o.geometry,m.multiplyMatrices(inv,o.matrixWorld))})}
 const r={S:S_,R:Math.sqrt(R2)+2};OCC.set(key,r);return r}
const occHas=(O,p)=>O.S.has(((Math.floor(p.x/CELL)+512)*1024+(Math.floor(p.y/CELL)+512))*1024+(Math.floor(p.z/CELL)+512));
/* Verkehrsliste: {id, M (Weltmatrix), occ, pos, name, civ (Transponder), ref} */
const _tm=new T.Matrix4(),_tq=new T.Quaternion(),_te=new T.Euler(),_ts=V(1,1,1);
function trafficList(){const L=[];
 for(const f of foes){if(f.ship||!f.mesh||!f.mesh.visible||f.dive)continue;f.mesh.updateMatrixWorld();L.push({id:'f'+f.mesh.id,M:f.mesh.matrixWorld,occ:occOf('f'+f.mesh.id,f.mesh),pos:f.pos,name:f.kind==='af1'?'der Air Force One':f.kind==='cargo'?'dem Frachtflugzeug':f.kind==='drone'?'der Drohne':'einem Kampfflugzeug',civ:!!(f.calm||f.kind==='af1'||f.kind==='cargo'),ref:f,foe:1})}
 if(typeof PLANES!=='undefined')for(const q of PLANES){const o=q.o;if(!o||!o.visible)continue;o.updateMatrixWorld();L.push({id:'p'+o.id,M:o.matrixWorld,occ:occOf('p'+o.id,o),pos:o.position,name:q.k==='hi'?'einem Verkehrsflugzeug':'einem Kleinflugzeug',civ:1})}
 if(typeof AIRL!=='undefined')for(const A of AIRL)for(const o of A.ac){const gh=LT[o.k].gh;_te.set(o.pit||0,o.yaw,0,'YXZ');_tq.setFromEuler(_te);const p=V(o.p.x,o.p.y+gh,o.p.z);
  L.push({id:'a'+A.id+o.i+o.k,M:new T.Matrix4().compose(p,_tq,_ts),occ:occOf('liner'+o.k,null,[LT[o.k].body,LT[o.k].tail]),pos:p,name:'einem Verkehrsflugzeug',civ:o.ph==='fin'||o.ph==='climb'||o.ph==='to',gnd:!(o.ph==='fin'||o.ph==='climb')})}
 if(typeof DL!=='undefined'&&DL.init){if(DL.h&&DL.h.m&&DL.h.m.visible){const o=DL.h.m;o.updateMatrixWorld();L.push({id:'h',M:o.matrixWorld,occ:occOf('heli',o),pos:o.position,name:'dem Hubschrauber',civ:1})}
  if(DL.jm&&DL.jm.visible){const o=DL.jm;o.updateMatrixWorld();L.push({id:'j',M:o.matrixWorld,occ:occOf('aijet',o),pos:o.position,name:'der startenden Maschine',civ:0,deck:1})}}
 return L}
/* Kollision im Flug und am Boden, entlang der Bewegung */
const TPREV=new Map();let tLastPts=null;
function trafficHit(){if(!P||!(P.st==="air"||P.st==="gnd"))return null;const cp=colPts().map(p=>p.clone()),prev=tLastPts;tLastPts=cp;const L=trafficList(),seen=new Set();let hit=null;const inv=new T.Matrix4(),ip=new T.Matrix4(),a=V(),b=V(),q=V();
 for(const t of L){seen.add(t.id);const pm=TPREV.get(t.id);TPREV.set(t.id,t.M.clone());if(hit)continue;if(t.deck&&P.st!=='air')continue;
  const d=P.pos.distanceTo(t.pos);if(d>t.occ.R*1.6+40)continue;inv.copy(t.M).invert();if(pm)ip.copy(pm).invert();
  for(let i=0;i<cp.length&&!hit;i++){b.copy(cp[i]).applyMatrix4(inv);if(prev&&pm)a.copy(prev[i]).applyMatrix4(ip);else a.copy(b);const n=Math.min(30,Math.max(1,Math.ceil(a.distanceTo(b)/.7)));
   for(let k=0;k<=n;k++){q.lerpVectors(a,b,k/n);if(occHas(t.occ,q)){hit=t;break}}}}
 for(const k of TPREV.keys())if(!seen.has(k))TPREV.delete(k);return hit}
function trafficCrash(t){if(t.foe&&t.ref&&foes.includes(t.ref)){const f=t.ref;try{boom(f.pos.clone(),22)}catch(e){}if(f.kind==='af1'||f.vip){foes.splice(foes.indexOf(f),1);S.remove(f.mesh)}else{f.hp=0;try{kill(f)}catch(e){foes.includes(f)&&foes.splice(foes.indexOf(f),1);S.remove(f.mesh)}}}
 crash(`Zusammenstoß mit ${t.name}.`)}
/* ---------- TCAS ---------- */
const TCAS={st:'',t:0,list:[],ra:null,last:0,vel:new Map(),pp:new Map()};
function tcasUp(dt){const on=opt.tcas!==false&&P&&P.st==='air'&&G.mode==='fly';TCAS.list.length=0;if(!on){TCAS.st='';TCAS.ra=null;return}
 const agl=P.pos.y-Math.max(0,ground(P.pos.x,P.pos.z)),pv=P.vel||V();let worst=null,ws=0;
 for(const t of trafficList()){if(!t.civ||t.gnd||t.deck)continue;if(t.ref&&(t.ref===G.vip||t.ref===G.lead))continue;
  /* Geschwindigkeit des anderen aus der Positionsänderung, geglättet */const p0=TCAS.pp.get(t.id),v=TCAS.vel.get(t.id)||V();if(p0&&dt>0){const nv=t.pos.clone().sub(p0).multiplyScalar(1/dt);if(nv.length()<600)v.lerp(nv,.2)}TCAS.pp.set(t.id,t.pos.clone());TCAS.vel.set(t.id,v);
  const rel=t.pos.clone().sub(P.pos),r=rel.length();if(r>15000)continue;const vr=v.clone().sub(pv),vv=vr.lengthSq(),tc=vv>1?Math.max(0,-rel.dot(vr)/vv):0,cpa=rel.clone().addScaledVector(vr,tc),missH=Math.hypot(cpa.x,cpa.z),missV=cpa.y;
  const clos=-rel.dot(vr)/Math.max(r,1),tau=clos>1?r/clos:1e9;
  let lv=0;if(Math.abs(rel.y)<370&&r<11000)lv=1;/* Nahverkehr */if((tau<40||(r<900&&clos>5))&&tc<45&&missH<1500&&Math.abs(missV)<260&&Math.abs(rel.y)<600)lv=2;if(agl>300&&clos>5&&tau<25&&tc<30&&missH<600&&Math.abs(missV)<180)lv=3;
  if(agl<120)lv=Math.min(lv,1);TCAS.list.push({pos:t.pos,dy:rel.y,lv,vy:v.y});if(lv>ws||(lv===ws&&worst&&tau<worst.tau)){ws=lv;worst={tau,rel,missV,lv}}}
 const prev=TCAS.st;
 if(ws===3){const climb=TCAS.ra?TCAS.ra==='climb':(worst.rel.y<0||(worst.rel.y<60&&worst.missV<0));TCAS.ra=climb?'climb':'descend';TCAS.st='RA';if(prev!=='RA'||G.t-TCAS.last>6){warn(climb?'Climb, climb':'Descend, descend');TCAS.last=G.t}}
 else if(ws===2){if(prev==='RA'){TCAS.st='TA';warn('Clear of conflict');TCAS.ra=null}else{TCAS.st='TA';if(prev!=='TA'){warn('Traffic, traffic');TCAS.last=G.t}}}
 else{if(prev==='RA')warn('Clear of conflict');TCAS.st='';TCAS.ra=null}}
/* Anzeige: Symbole im Radar und Hinweis im HUD (wird von drawHud aus aufgerufen) */
function tcasDraw(H,W,Hh,rx,ry,r,rg,hd){if(opt.tcas===false||!P)return;
 H.save();H.beginPath();H.arc(rx,ry,r-1,0,7);H.clip();
 for(const t of TCAS.list){const dx=t.pos.x-P.pos.x,dz=t.pos.z-P.pos.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,-dz)-hd,q=Math.min(1,d/rg)*(r-4),x=rx+Math.sin(a)*q,y=ry-Math.cos(a)*q,s=4;
  const col=t.lv===3?'#ff3b30':t.lv===2?'#ffb300':'#e8f4ff';H.fillStyle=col;H.strokeStyle=col;H.lineWidth=1.2;H.beginPath();
  if(t.lv===3)H.rect(x-s,y-s,2*s,2*s),H.fill();else if(t.lv===2){H.arc(x,y,s,0,7);H.fill()}else{H.moveTo(x,y-s);H.lineTo(x+s,y);H.lineTo(x,y+s);H.lineTo(x-s,y);H.closePath();t.lv?H.fill():H.stroke()}
  const ft=Math.round(t.dy*3.28/100);H.font='600 9px system-ui,sans-serif';H.textAlign='center';H.fillText((ft>=0?'+':'−')+String(Math.abs(ft)).padStart(2,'0'),x,ft>=0?y-s-2:y+s+9);
  if(Math.abs(t.vy)>2.5){H.beginPath();const ax=x+s+3;H.moveTo(ax,y-3);H.lineTo(ax,y+3);if(t.vy>0){H.moveTo(ax-2,y-1);H.lineTo(ax,y-3);H.lineTo(ax+2,y-1)}else{H.moveTo(ax-2,y+1);H.lineTo(ax,y+3);H.lineTo(ax+2,y+1)}H.stroke()}}
 H.restore();
 if(TCAS.st){const blink=(G.t*3|0)%2,col=TCAS.st==='RA'?'#ff3b30':'#ffb300';H.font='800 20px system-ui,sans-serif';H.textAlign='center';H.fillStyle=col;
  const msg=TCAS.st==='RA'?(TCAS.ra==='climb'?'TCAS: STEIGEN ▲':'TCAS: SINKEN ▼'):'TCAS: VERKEHR';H.globalAlpha=TCAS.st==='RA'&&!blink?.5:1;H.fillText(msg,W/2,Hh*.2);H.globalAlpha=1;
  if(TCAS.st==='RA'){H.font='600 13px system-ui,sans-serif';H.fillText(TCAS.ra==='climb'?'mindestens 8 m/s steigen':'mindestens 8 m/s sinken',W/2,Hh*.2+18)}}}
