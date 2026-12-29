/* ---------- Explosionen, Rauch, Wasser, Schaden ---------- */
const blobTex=(soft,col)=>new T.CanvasTexture(cv(128,(c,n)=>{for(let k=0;k<26;k++){const x=n/2+rnd(-1,1)*n*.22,y=n/2+rnd(-1,1)*n*.22,r=n*rnd(.12,.3),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col(1));g.addColorStop(soft,col(.5));g.addColorStop(1,col(0));c.fillStyle=g;c.fillRect(0,0,n,n)}}));
const fireTex=blobTex(.45,a=>`rgba(255,255,255,${a*.55})`),smokeTex=blobTex(.6,a=>`rgba(255,255,255,${a*.3})`);
const FX=[],fxL=[0,1,2].map(()=>{const l=new T.PointLight(0xffa860,0,1,2);S.add(l);return{l,t:9,d:1,i:0}});
function spr(c,s,tex=glowTex,blend=T.AdditiveBlending){const sp=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:blend,depthWrite:false,transparent:true,toneMapped:blend!==T.AdditiveBlending}));sp.scale.setScalar(s);sp.renderOrder=6;return add(sp)}
function fx(p,o){if(FX.length>320&&!o.must)return;const sp=spr(o.c||'#fff',o.s,o.tex||glowTex,o.blend??T.AdditiveBlending);sp.position.copy(p);sp.material.rotation=rnd(0,6.28);sp.visible=!o.dl;FX.push({t:0,a:1,...o,sp,v:o.v||V(),c0:new T.Color(o.c||'#fff')})}
const _c1=new T.Color();
function fxUp(dt){for(const f of[...FX]){if(f.dl>0){f.dl-=dt;if(f.dl<=0)f.sp.visible=true;continue}f.t+=dt;const k=Math.min(1,f.t/f.life);if(f.g)f.v.y-=f.g*dt;if(f.dr)f.v.multiplyScalar(Math.exp(-f.dr*dt));if(f.wind&&G.windV)f.v.addScaledVector(G.windV,dt*f.wind*.4);if(f.lift)f.v.y+=f.lift*dt;
    f.sp.position.addScaledVector(f.v,dt);f.sp.scale.setScalar(f.s*(1+(f.grow||0)*Math.sqrt(k)));f.sp.material.opacity=f.a*(f.fin&&k<f.fin?k/f.fin:1)*Math.max(0,1-Math.pow(k,f.fo||1));
    if(f.c1){f.sp.material.color.copy(f.c0).lerp(_c1.set(f.c1),Math.min(1,k*(f.cs||2)))}f.sp.material.rotation+=dt*(f.rs||0);if(f.sea&&f.sp.position.y<0)f.t=f.life;
    if(f.ring){f.ring.scale.setScalar(1+f.t*f.rv);f.ring.material.opacity=.6*(1-k)}
    if(f.t>=f.life){drop(f.sp);f.sp.material.dispose();if(f.ring){drop(f.ring);f.ring.material.dispose()}FX.splice(FX.indexOf(f),1)}}
  for(const L of fxL){L.t+=dt;L.l.intensity=L.t<L.d?L.i*Math.pow(1-L.t/L.d,1.5)*(.8+.2*Math.random()):0}}
function flash(p,i,d,r){const L=fxL.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b);L.l.position.copy(p);L.l.distance=r;L.i=i;L.d=d;L.t=0}
function boomSnd(p,sz){const d=cam.position.distanceTo(p),v=clamp(1.3*sz*350/(d+350),.03,1.3);setTimeout(()=>{noise(v,520,1.2+sz*.5);noise(v*.9,140,2.2+sz);if(sz>1)setTimeout(()=>noise(v*.5,90,3),180)},Math.min(9000,d/340*1000))}
function wring(p,sz,rv){const m=add(new T.Mesh(new T.RingGeometry(.7,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xf2f6f7,transparent:true,opacity:.6,depthWrite:false})));m.position.copy(p).setY(.35);m.scale.setScalar(sz);return m}
function splash(p,sz=1){p.y=0;for(let i=0;i<8+sz*10;i++)fx(p.clone().add(V(rnd(-2,2)*sz,0,rnd(-2,2)*sz)),{c:'#f4f8f9',tex:smokeTex,blend:T.NormalBlending,s:rnd(1.5,3)*sz,life:rnd(1.6,3)*Math.sqrt(sz),v:V(rnd(-4,4)*sz,rnd(10,26)*Math.sqrt(sz),rnd(-4,4)*sz),g:9.81,grow:1.2,a:.9,fo:2,sea:1,dl:rnd(0,.15)});
  for(let i=0;i<10*sz;i++)fx(p.clone(),{c:'#ffffff',tex:smokeTex,blend:T.NormalBlending,s:rnd(.6,1.4)*sz,life:rnd(1,2),v:V(rnd(-14,14),rnd(4,12),rnd(-14,14)).multiplyScalar(Math.sqrt(sz)),g:9.81,a:.8,sea:1});
  const r=wring(p,2*sz,1);fx(p.clone().setY(.4),{c:'#ffffff',tex:smokeTex,blend:T.NormalBlending,s:.1,life:5*Math.sqrt(sz),a:0,ring:r,rv:9*Math.sqrt(sz)});noise(clamp(.5*sz,.1,.8),900,1.2)}
function bigBoom(p,sz=1,water){const v=sz*(.8+Math.random()*.4),nf=Math.round(5+v*5+rnd(0,4));flash(p,6+v*7,.25+v*.25,260*v+200);
  fx(p.clone(),{c:'#fff4d8',s:55*v,life:.18+v*.06,grow:.5,a:1,must:1});fx(p.clone(),{c:'#ffb050',s:22*v,life:.5+v*.2,grow:1,a:.9,must:1,fo:2});
  for(let i=0;i<nf;i++){const d=V(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize();const ad=i%3===0;fx(p.clone().addScaledVector(d,rnd(0,9)*v),{c:ad?'#ffcf7a':'#ffb347',c1:Math.random()<.5?'#d8461a':'#a8320f',cs:rnd(1.6,3),tex:fireTex,blend:ad?T.AdditiveBlending:T.NormalBlending,s:rnd(16,30)*v,life:rnd(.8,1.8)*Math.pow(v,.35),v:d.multiplyScalar(rnd(10,34)*v),dr:2.4,grow:rnd(.8,1.8),rs:rnd(-1,1),fo:1.4,dl:i<3?0:rnd(0,.4),must:i<5,lift:5,a:ad?.8:1})}
  for(let i=0;i<7+v*6;i++){const d=V(rnd(-1,1),rnd(0,1),rnd(-1,1)).normalize();fx(p.clone().addScaledVector(d,rnd(2,9)*v),{c:'#2e2925',c1:'#6d6863',cs:.8,tex:smokeTex,blend:T.NormalBlending,s:rnd(20,34)*v,life:rnd(5,10),v:d.multiplyScalar(rnd(2,8)*v).add(V(0,rnd(2,5),0)),dr:.6,grow:rnd(2.5,4),wind:1,a:.8,fin:.08,dl:rnd(.15,.6),rs:rnd(-.2,.2)})}
  for(let i=0;i<16+v*16;i++){const d=V(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize();fx(p.clone(),{c:Math.random()<.5?'#ffd27a':'#ff9a3c',s:rnd(.5,1.1),life:rnd(.8,2.2),v:d.multiplyScalar(rnd(25,75)*Math.sqrt(v)),g:9.81,dr:.8,fo:2.5,sea:water})}
  for(let i=0;i<3+v*3;i++){const m=add(new T.Mesh(new T.BoxGeometry(rnd(.3,1.2),rnd(.05,.2),rnd(.3,1.5)),new T.MeshStandardMaterial({color:Math.random()<.5?0x2a2b2c:0x5a5f63,roughness:.8,metalness:.4})));m.position.copy(p);m.castShadow=true;
    DEB.push({m,v:V(rnd(-1,1),rnd(.2,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(18,48)*Math.sqrt(v)),w:V(rnd(-8,8),rnd(-8,8),rnd(-8,8)),t:0,life:rnd(8,14),k:.15,smoke:Math.random()<.5})}
  if(water||(p.y<25&&ground(p.x,p.z)<.5))splash(p.clone(),1+v*.8);boomSnd(p,v)}
function boom(p,n=16){bigBoom(p.clone(),clamp(n/16,.35,2.6))}
/* Treffer erzeugen unterschiedliche Schäden */
function damage(n){const D=P.dmg,ch=()=>Math.random()<n/38;
  if(ch()){const e=Math.random()<.5?0:1;D.smoke[e]=1;if(Math.random()<.45&&!D.fire[e]){D.fire[e]=.01;warn(e?'Engine fire right':'Engine fire left');radio(`Triebwerksbrand ${e?'rechts':'links'}! Schub auf Leerlauf zum Löschen – oder aussteigen.`,8)}else if(Math.random()<.35){P.eng[e]=0;warn(e?'Engine right':'Engine left');radio(`Triebwerk ${e?'rechts':'links'} ausgefallen.`,5)}}
  if(ch()){D.leak=Math.min(1,D.leak+.5);radio('Treibstoffleck!',4)}
  if(ch()){D.ail=Math.min(1,D.ail+.5);D.roll=rnd(-.12,.12);radio('Querruder beschädigt.',4)}
  if(ch())D.stab=Math.min(1,D.stab+.4);
  if(ch()){D.wing=Math.min(1,D.wing+.4);scorch();if(D.wing>.7&&!D.tip){D.tip=1;D.roll+=(Math.random()<.5?-1:1)*.18;own.updateMatrixWorld(true);for(let i=0;i<3;i++){const m=add(new T.Mesh(new T.BoxGeometry(rnd(.4,1.4),.06,rnd(.3,.9)),new T.MeshStandardMaterial({color:0x8a9096,roughness:.6,metalness:.3})));m.position.copy(own.localToWorld(V((Math.random()<.5?-1:1)*rnd(3,5),.4,rnd(0,2))));DEB.push({m,v:(P.vel||V()).clone().multiplyScalar(.7).add(V(rnd(-6,6),rnd(0,6),rnd(-6,6))),w:V(rnd(-9,9),rnd(-9,9),rnd(-9,9)),t:0,life:12,k:.6})}radio('Teile der Tragfläche abgerissen!',5)}}
  if(ch()){const k=['ias','alt','adi','vvi','mach','g'][Math.random()*6|0];D.fail=(D.fail||'')+k+',';D.inst=(D.inst||0)+1}
  if(ch()){D.gearD=Math.min(1,D.gearD+.55);if(D.gearD>.7)radio('Fahrwerkshydraulik getroffen. Das Fahrwerk klemmt.',5)}}
const _rc=new T.Raycaster();
function scorch(){const tg=[];own.traverse(o=>{if(o.isMesh&&o.visible&&!o.material.transparent){let q=o,ok=true;while(q&&q!==own){if(q===own.userData.ck||q===own.userData.ab)ok=false;q=q.parent}if(ok)tg.push(o)}});own.updateMatrixWorld(true);
  for(let i=0;i<3;i++){const s=Math.random()<.5?-1:1,lp=V(s*rnd(1.6,4.2),6,rnd(-.5,2.8)),o=own.localToWorld(lp.clone()),d=own.localToWorld(lp.clone().setY(-6)).sub(o).normalize();_rc.set(o,d);const h=_rc.intersectObjects(tg,false)[0];if(!h)continue;
    const g=new T.CircleGeometry(rnd(.25,.5),9),pa=g.attributes.position;for(let j=1;j<pa.count;j++){pa.setX(j,pa.getX(j)*rnd(.5,1.3));pa.setY(j,pa.getY(j)*rnd(.5,1.3))}const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x151210,roughness:1,polygonOffset:true,polygonOffsetFactor:-4}));
    const lpt=own.worldToLocal(h.point.clone()),n=h.face.normal.clone();m.position.copy(lpt).addScaledVector(n,.02);m.lookAt(lpt.clone().add(n));m.userData.scar=1;own.add(m)}}
function clearScars(){for(const c of[...own.children])if(c.userData.scar)own.remove(c)}
/* Rauch und Feuer am beschädigten Flugzeug */
function smokeDmg(dt){const D=P.dmg;if(P.st!=='air'&&P.st!=='ejected')return;own.updateMatrixWorld();
  for(const e of[0,1]){const np=own.localToWorld(V(e?.56:-.56,0,8.9));if(D.fire[e]>0){if(P.st==='air'&&P.thr<.05)D.fire[e]+=dt*.25;else D.fire[e]+=dt;if(D.fire[e]>3.5&&P.thr<.05&&P.st==='air'){D.fire[e]=0;P.eng[e]=0;radio(`Brand ${e?'rechts':'links'} gelöscht. Triebwerk abgeschaltet.`,5)}
      else{if(D.fire[e]>18&&P.eng[e]){P.eng[e]=0;radio(`Triebwerk ${e?'rechts':'links'} durch Brand ausgefallen.`,4)}if(D.fire[e]>50&&!D.lost){D.lost=1;bigBoom(np.clone(),.6);radio('Explosion im Triebwerk! Kontrollverlust – aussteigen!',8);warn('Eject, eject')}
      if(Math.random()<.9)fx(np.clone(),{c:'#fff0b0',c1:'#ff5a14',cs:2.5,tex:fireTex,s:rnd(1.4,2.6),life:rnd(.25,.5),v:(P.vel||V()).clone().multiplyScalar(.85).add(V(rnd(-2,2),rnd(-2,2),rnd(-2,2))),grow:1.4,fo:1.5})}}
    if(D.smoke[e]||D.fire[e]>0||!P.eng[e]&&P.st==='air'&&D.smoke[e])if(Math.random()<.7)fx(np.clone(),{c:D.fire[e]>0?'#2a2624':'#4a4643',c1:'#8a8682',cs:.7,tex:smokeTex,blend:T.NormalBlending,s:rnd(1.5,2.6),life:rnd(4,7),v:(P.vel||V()).clone().multiplyScalar(.15),grow:3.5,wind:1,a:.7,fin:.05})}
  if(D.leak>0&&Math.random()<.6)fx(own.localToWorld(V(rnd(-3,3),.2,2.5)),{c:'#e8eef2',tex:smokeTex,blend:T.NormalBlending,s:.9,life:2.5,grow:3,a:.35*D.leak,v:(P.vel||V()).clone().multiplyScalar(.1)});
  if(D.wing>.3&&Math.random()<.15)fx(own.localToWorld(V(rnd(-4,4),.3,1.5)),{c:'#ffc070',s:.5,life:.6,v:V(rnd(-3,3),rnd(-6,0),rnd(-3,3)),g:9.81})}
/* Sprachwarnungen und Atmen */
let warnT={};function warn(t){if(!opt.snd)return;const n=performance.now();if(warnT[t]&&n-warnT[t]<5000)return;warnT[t]=n;try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=1.05;u.pitch=1.25;u.volume=.75;const v=speechSynthesis.getVoices().filter(v=>v.localService).find(v=>/female|samantha|zira|jenny|aria/i.test(v.name)&&/en/i.test(v.lang));const loc=v||speechSynthesis.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));if(loc){u.voice=loc;speechSynthesis.speak(u)}}catch(e){}}

const sp_=(p,c,sz,life,v=V())=>fx(p,{c,tex:smokeTex,blend:T.NormalBlending,s:sz*1.3,life,v,grow:2,a:.75,fin:.1,wind:.5});

