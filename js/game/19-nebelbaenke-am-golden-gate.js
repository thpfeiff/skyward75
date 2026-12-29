/* ---------- Nebelbänke am Golden Gate ---------- */
const FOG=[];{const fm=new T.SpriteMaterial({map:puffTex,depthWrite:false,fog:true,opacity:.5,color:0xf2f4f6});LM.fogMat=fm;const L=[[37.8125,-122.548,37.8130,-122.505,9],[37.765,-122.522,37.800,-122.519,8],[37.840,-122.545,37.865,-122.585,7]];
 for(const[a,b,c,d,n]of L){const A=gv(a,b),B=gv(c,d);for(let k=0;k<n;k++){const p=A.clone().lerp(B,k/(n-1)).add(V((sr()-.5)*500,0,(sr()-.5)*500));for(let j=0;j<4;j++){const s=new T.Sprite(fm),sz=500+sr()*600;s.scale.set(sz*1.6,sz*.45,1);s.position.set(p.x+(sr()-.5)*400,40+sr()*160,p.z+(sr()-.5)*400);S.add(s)}
   FOG.push({c:V(p.x,120,p.z),rh:650,rv:160,fog:1})}}}
const FOGD={morgen:.8,mittag:.3,nebel:1,abend:.5,nacht:.4};
let carTimer=1;const carPoint=V(),carDummy=new T.Object3D();
function life(dt){const t=performance.now()/1000;
  for(const b of boats){const o=b.o;o.rotation.z=Math.sin(t*.5+b.ph)*.012*(b.sub?0:1);o.rotation.x=Math.sin(t*.37+b.ph)*.006;o.position.y=Math.sin(t*.6+b.ph)*.3}
  for(const m of movers){const tg=m.pts[m.i],dx=tg.x-m.p.x,dz=tg.z-m.p.z,d=Math.hypot(dx,dz);if(d<m.v*4+40){m.i+=m.dir;if(m.i<0||m.i>=m.pts.length){m.dir*=-1;m.i+=2*m.dir}}
    const want=Math.atan2(dx,-dz);m.a+=clamp(wrap(want-m.a),-.05*dt,.05*dt);if(m.L===0&&!m.init){m.a=want;m.init=1}else if(!m.init){m.a=want;m.init=1}m.p.x+=Math.sin(m.a)*m.v*dt;m.p.z-=Math.cos(m.a)*m.v*dt;m.o.position.x=m.p.x;m.o.position.z=m.p.z;m.o.rotation.y=-m.a}
  for(const w of WANDER){const nx=w.p.x+Math.sin(w.a)*60,nz=w.p.z-Math.cos(w.a)*60;if(!isWater(nx,nz,90)||Math.hypot(nx-gv(37.818,-122.44).x,nz-gv(37.818,-122.44).z)>6500&&w.p.z>-9000)w.a+=dt*.6;else w.a+=Math.sin(t*.05+w.ph)*dt*.05;
    w.p.x+=Math.sin(w.a)*w.v*dt;w.p.z-=Math.cos(w.a)*w.v*dt;w.o.position.set(w.p.x,Math.sin(t+w.ph)*.25,w.p.z);w.o.rotation.set(0,-w.a,w.sb?.18:0,'YXZ')}
  {const a=t*.045,r=650;heli.position.set(Math.cos(a)*r,90+Math.sin(t*.3)*6,Math.sin(a)*r-100);heli.rotation.set(-.08,-a+Math.PI,.12,'YXZ');heli.userData.rot.rotation.y+=dt*26;heli.userData.tr.rotation.x+=dt*60}
  for(const p of PLANES){const o=p.o;if(p.k==='arr'){p.s+=p.v*dt;if(p.s>0){p.v=Math.max(12,p.v-3*dt);if(p.s>3000){p.s=-16000;p.v=75}}const y=p.s<0?Math.max(5.6,-p.s*.0524+5.6):5.6;o.position.copy(p.A).addScaledVector(p.d,p.s);o.position.y=y;o.rotation.set(p.s<0?-.03:0,Math.atan2(-p.d.x,-p.d.z),0,'YXZ');o.userData.gear.visible=p.s>-9000}
    else if(p.k==='dep'){p.s+=p.v*dt;if(p.s<0)p.v=0;else p.v=Math.min(95,p.v+2.6*dt);if(p.s<-0)p.s=Math.min(0,p.s+dt*30);const air=p.s>1800,y=air?5.6+(p.s-1800)*.12:5.6;o.position.copy(p.A).addScaledVector(p.d,p.s);o.position.y=y;o.rotation.set(air?.12:0,Math.atan2(-p.d.x,-p.d.z),0,'YXZ');o.userData.gear.visible=y<300;if(p.s>30000){p.s=-900;p.v=0}}
    else if(p.k==='hi'){p.s=((t*p.v)%60000)-30000;o.position.set(p.s,10500,-6000+p.s*.15);o.rotation.set(0,-Math.PI/2-.15,0,'YXZ')}
    else{const a=t*.02,c=gv(37.800,-122.430);o.position.set(c.x+Math.cos(a)*2800,450,c.z+Math.sin(a)*2200);o.rotation.set(0,-a+Math.PI,.25,'YXZ')}}
  for(const g of GULLS){g.a+=g.w*dt;g.b.position.set(g.c.x+Math.cos(g.a)*g.r,g.y+Math.sin(t*.7+g.ph)*6,g.c.z+Math.sin(g.a)*g.r);g.b.rotation.set(0,-g.a+(g.w>0?0:Math.PI),Math.sin(t*9+g.ph)*.5)}
  if((carTimer+=dt)>(GQ().fast?.055:.025)){
   const t=Math.min(carTimer,.24);carTimer=0;
   const near=!GQ().fast||BR.some(b=>cam.position.distanceToSquared(b.g.position)<(leanMode?1.6e7:4.9e7));
   const {im,pts,lp}=LM.cars;im.visible=near;
   for(const c of CARS){
     c.u+=c.sp*c.dir*t;if(c.u>c.b.u1)c.u=c.b.u0;if(c.u<c.b.u0)c.u=c.b.u1;if(!near)continue;
     const a=c.b.g.rotation.y,y=c.b.dy(c.u)+.8;
     carPoint.set(c.v,y,-c.u).applyMatrix4(c.b.g.matrixWorld);
     carDummy.position.copy(carPoint);carDummy.rotation.set(0,a+(c.dir>0?0:Math.PI),0);carDummy.updateMatrix();im.setMatrixAt(c.i,carDummy.matrix);
     if((DK[G.env]||0)>.03){const x=-Math.sin(a)*2.3*c.dir,z=-Math.cos(a)*2.3*c.dir;
       const j=c.i*6;lp[j]=carPoint.x+x;lp[j+1]=lp[j+4]=carPoint.y+.6;lp[j+2]=carPoint.z+z;lp[j+3]=carPoint.x-x;lp[j+5]=carPoint.z-z}
   }
   if(near){im.instanceMatrix.needsUpdate=true;pts.geometry.attributes.position.needsUpdate=true}
  }

  for(const k of CRANES)k.boom.rotation.x=Math.max(0,Math.sin(t*.05+k.ph))*(k.ph%2>1?1.3:.15);if(LM.mill)LM.mill.rotation.z+=dt*.4;
  for(const r of ship.userData.radar||[])r.rotation.y+=dt*(r===ship.userData.radar[0]?1.57:1.26);
  if(LM.fogMat)LM.fogMat.opacity=(FOGD[G.env]??.4)*.75}

/* Landetore auf dem Gleitpfad */
const PATH=z=>DECK+2.5+(z-60)*.07;
const ring=(r,c)=>new T.Mesh(new T.TorusGeometry(r,.8,4,4),new T.MeshBasicMaterial({color:c,toneMapped:false,transparent:true,opacity:.45,depthWrite:false}));
const glide=new T.Group();for(const z of[700,1300,2000,2800]){const g=ring(52,0xffd66b);g.rotation.z=Math.PI/4;g.position.set(0,PATH(z),z);glide.add(g)}S.add(glide);

const ENV={
 morgen:{sky:[.86,.15,.48],tb:8,ry:2.5,mie:.005,mg:.75,ex:.55,fd:4.5e-5,sun:'#ffe2b8',l:2.6,a:.35},
 mittag:{sky:[.4,.75,-.5],tb:1.8,ry:1.6,mie:.003,mg:.78,ex:.5,fd:3e-5,sun:'#fff8ee',l:3.2,a:.4},
 nebel:{fog:1,dir:[.5,.4,-.7],ex:.75,fd:3.3e-4,sun:'#f3eee2',l:1.4,a:.7},
 abend:{sky:[-.93,.045,.36],tb:10,ry:3,mie:.005,mg:.7,ex:.5,fd:4e-5,sun:'#ffb070',l:2.4,a:.3},
 nacht:{sky:[.2,-.07,-.97],dir:[.5,.35,-.8],tb:2,ry:4,mie:.005,mg:.7,ex:1.25,fd:7e-5,sun:'#bcd0ff',l:.5,a:.25,night:1}};
let sunDir=V(0,1,0);
function env(n){const e=ENV[n];G.env=n;const sd=V(...(e.sky||e.dir)).normalize();sunDir=V(...(e.dir||e.sky)).normalize();
  skyS.visible=skyE.visible=!e.fog;fogSky.visible=fogE.visible=!!e.fog;stars.visible=true;G.night=!!e.night;G.fd=e.fd;
  if(!e.fog){SU.sunPosition.value.copy(sd);SU.turbidity.value=e.tb;SU.rayleigh.value=e.ry;SU.mieCoefficient.value=e.mie;SU.mieDirectionalG.value=e.mg}
  R.toneMappingExposure=e.ex;for(const m of[mat,matP,matJet,landMat])m.envMapIntensity=e.envI??(e.night?.3:1);sun.color.set(e.sun);sun.intensity=e.l;amb.intensity=e.a;
  const wu=water.material.uniforms;wu.sunDirection.value.copy(sunDir);wu.sunColor.value.set(e.sun).multiplyScalar(e.wsun??(e.night?.35:e.fog?.4:1));wu.waterColor.value.set(e.wcol??(e.night?0x02121a:e.fog?0x2a5458:0x0a3440));seaLo.material.color.set(e.scol??(e.night?0x041820:e.fog?0x3d6669:0x0e4652));
  cloudTop.color.set(e.cloud||(e.night?'#1c2333':n==='abend'?'#ffd6b8':n==='morgen'?'#fff0e0':'#ffffff'));cloudBot.color.copy(cloudTop.color).multiplyScalar(.72);
  if(envRT)envRT.dispose();envRT=pm.fromScene(envS,.02);S.environment=envRT.texture;
  /* Dunstfarbe = Himmel am Horizont */
  const pc=new T.PerspectiveCamera(8,1,.1,100),ps=new T.Scene(),gl=R.getContext(),px=new Uint8Array(4),acc=[0,0,0];
  const pm2=new T.Mesh(e.fog?fogSky.geometry:skyS.geometry,e.fog?fogSky.material:skyS.material);pm2.scale.setScalar(e.fog?1/600:50);ps.add(pm2);
  /* acht Blickrichtungen in acht nebeneinanderliegende Bildpunkte zeichnen und nur einmal auslesen (ein einziger Halt der Grafikkarte statt acht) */
  {const pr=R.getPixelRatio(),bw=gl.drawingBufferWidth,bh=gl.drawingBufferHeight,x0=Math.max(0,(bw>>1)-4),y0=bh>>1,px8=new Uint8Array(32);
   R.setScissorTest(true);
   for(let k=0;k<8;k++){const a=k*Math.PI/4;pc.lookAt(Math.sin(a),.012,-Math.cos(a));pc.updateMatrixWorld();R.setViewport((x0+k)/pr,y0/pr,1/pr,1/pr);R.setScissor((x0+k)/pr,y0/pr,1/pr,1/pr);R.render(ps,pc)}
   const async=FOGQ.async&&gl.fenceSync&&S.fog;FOGQ.async=false;
   if(async){/* im Flug: Auslesen ohne Warten (Pixelpuffer + Fence), Ergebnis kommt ein paar Bilder später in fogPoll() */
    if(FOGQ.buf)gl.deleteBuffer(FOGQ.buf);if(FOGQ.sync)gl.deleteSync(FOGQ.sync);
    const buf=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buf);gl.bufferData(gl.PIXEL_PACK_BUFFER,32,gl.STREAM_READ);gl.readPixels(x0,y0,8,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    FOGQ.buf=buf;FOGQ.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
   else{gl.readPixels(x0,y0,8,1,gl.RGBA,gl.UNSIGNED_BYTE,px8);for(let k=0;k<8;k++)for(let j=0;j<3;j++)acc[j]+=px8[k*4+j]/255/8}
   R.setScissorTest(false);R.setScissor(0,0,W,Hh);R.setViewport(0,0,W,Hh);
   if(async){S.fog.density=e.fd;return}}
  S.fog=new T.FogExp2(0,e.fd);S.fog.color.setRGB(...acc)}
const FOGQ={async:false,buf:null,sync:null};
function fogPoll(){if(!FOGQ.sync)return;const gl=R.getContext(),st=gl.clientWaitSync(FOGQ.sync,0,0);if(st!==gl.ALREADY_SIGNALED&&st!==gl.CONDITION_SATISFIED)return;
  const px=new Uint8Array(32),acc=[0,0,0];gl.bindBuffer(gl.PIXEL_PACK_BUFFER,FOGQ.buf);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,px);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  gl.deleteBuffer(FOGQ.buf);gl.deleteSync(FOGQ.sync);FOGQ.buf=FOGQ.sync=null;for(let k=0;k<8;k++)for(let j=0;j<3;j++)acc[j]+=px[k*4+j]/255/8;if(S.fog)S.fog.color.setRGB(...acc)}


