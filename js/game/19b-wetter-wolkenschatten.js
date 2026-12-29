/* ---------- Wetter: Regen, Gewitter, nasse Flächen, Wolkenschatten ---------- */
Object.assign(ENV,{regen:{fog:1,dir:[.45,.5,-.7],ex:.6,fd:1.25e-4,sun:'#cdd3d9',l:1.0,a:.8,rain:1},gewitter:{fog:1,dir:[.4,.42,-.7],ex:.5,fd:1.7e-4,sun:'#aab2bc',l:.7,a:.62,rain:2}});
Object.assign(DK,{regen:.4,gewitter:.62});
const WXN={auto:'wie im Einsatz',klar:'klar',regen:'Regen',gewitter:'Gewitter',nebel:'Nebel'},WXL=Object.keys(WXN);
function wxPick(n){const w=opt.wx||'auto';if(w==='auto')return n;if(w==='klar')return n==='nacht'?'nacht':n==='nebel'||n==='regen'||n==='gewitter'?'mittag':n;return w}
/* Wolkenschatten-Textur (kachelbar) */
const CSTEX=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},
  vn=(x,y,p)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),H=(a,b)=>h(((a%p)+p)%p,((b%p)+p)%p);return(H(xi,yi)*(1-u)+H(xi+1,yi)*u)*(1-v)+(H(xi,yi+1)*(1-u)+H(xi+1,yi+1)*u)*v};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=.5,f=4;for(let o=0;o<5;o++){s+=vn(x/N*f,y/N*f,f)*a;a*=.5;f*=2}const v=Math.round(s/.97*255),o=(y*N+x)*4;im.data[o]=im.data[o+1]=im.data[o+2]=v;im.data[o+3]=255}g.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const CSU={uCS:{value:CSTEX},uCO:{value:new T.Vector2()},uCK:{value:0}};
function cloudify(m){if(!m||m.userData.cs)return;m.userData.cs=1;const ob=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);Object.assign(sh.uniforms,CSU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCW;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 cw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\ncw=instanceMatrix*cw;\n#endif\ncw=modelMatrix*cw;vCW=cw.xz;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SHADERS.cloudShadow).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float csh=cloudShade();reflectedLight.directDiffuse*=csh;reflectedLight.directSpecular*=csh;}')};
  const ck=m.customProgramCacheKey&&m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>'';m.customProgramCacheKey=()=>'cs1|'+ck();m.needsUpdate=true}
for(const m of[mat,matP,landMat,TREE.mat,...Object.values(bMats)])cloudify(m);
{const wm=water.material;Object.assign(wm.uniforms,CSU);wm.fragmentShader=wm.fragmentShader.replace('uniform vec3 waterColor;','uniform vec3 waterColor;uniform sampler2D uCS;uniform vec2 uCO;uniform float uCK;')
  .replace('sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );','sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );{float cw=1.0-uCK*smoothstep(.48,.72,texture2D(uCS,(worldPosition.xz+uCO)/7000.).r);specularLight*=cw;diffuseLight*=mix(1.,cw,.6);}');wm.needsUpdate=true}
const CSK={morgen:.35,mittag:.45,abend:.3,nacht:0,nebel:0,regen:.35,gewitter:.4};
/* Regen */
const RAIN=(()=>{const N=8000,a=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();a.set([x,y,z,x,y,z],i*6);e[i*2]=0;e[i*2+1]=1}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('e',new T.BufferAttribute(e,1));g.boundingSphere=new T.Sphere(V(),1e9);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:V()},uVel:{value:V()},uRel:{value:V()},uT:{value:0},uB:{value:90},uA:{value:.4},uCol:{value:new T.Color(.72,.77,.82)}},vertexShader:SHADERS.rainV,fragmentShader:SHADERS.rainF});
  const l=new T.LineSegments(g,m);l.frustumCulled=false;l.visible=false;l.renderOrder=7;S.add(l);return{l,m,g,N,t:0}})();
const WET=new Map();function wetSet(k){for(const m of[mat,matP,landMat,...Object.values(bMats)]){if(!WET.has(m))WET.set(m,[m.roughness,m.envMapIntensity]);const[r,e]=WET.get(m);m.roughness=r*(1-.42*k);m.envMapIntensity=(e??1)*(1+.6*k)}}
/* Blitz */
const BOLT=new T.PointLight(0xdfe8ff,0,18000,1.2);S.add(BOLT);const WXS={nt:6,fl:0,seq:[]};
function lightning(){const c=cam.position,a=rnd(0,6.28),d=rnd(1500,9000),p=V(c.x+Math.cos(a)*d,rnd(900,1600),c.z+Math.sin(a)*d);BOLT.position.copy(p);WXS.seq=[0,.07,.16,.24].map((t,i)=>[t,i%2?.2:1]);WXS.fl=0;
  if(typeof spr==='function'){const g=spr('#cfdcff',d*.35);g.position.copy(p);setTimeout(()=>drop(g),280)}if(opt.snd)setTimeout(()=>{noise(clamp(1.4*1500/d,.15,1.1),110,3.5);setTimeout(()=>noise(.5*1500/d,70,4),400)},d/340*1000)}
function wxUp(dt){if(TREE.U)TREE.U.uTT.value+=dt*clamp((G.windV||V(5,0,0)).length()/6,.3,2.2)*(ENV[G.env]&&ENV[G.env].rain>1?1.8:1);const e=ENV[G.env]||{},rk=e.rain||0,q=(typeof GQ==='function')?GQ():{rain:4000,cs:1};
  CSU.uCK.value=q.cs?(CSK[G.env]??.3):0;const w=G.windV||V(5,0,0);CSU.uCO.value.x-=w.x*dt*1.6;CSU.uCO.value.y-=w.z*dt*1.6;
  const L=RAIN.l,inPl=G.mode==='fly';L.visible=rk>0&&inPl&&cam.position.y<2200;if(L.visible){const u=RAIN.m.uniforms,cv=(P&&P.st==='air'&&P.vel)?P.vel:surv?surv.vel:V();RAIN.t+=dt;u.uT.value=RAIN.t%1000;u.uC.value.copy(cam.position);const dv=V(w.x*.8,-9.5-rk*1.5,w.z*.8);u.uVel.value.copy(dv);u.uRel.value.copy(dv).sub(cv);u.uA.value=.22+.16*rk;RAIN.g.setDrawRange(0,Math.min(RAIN.N,(q.rain||4000)*(rk>1?1.3:1))*2)}
  if(rk&&view===0&&P&&P.st==='air'&&cam.position.y<2200)G.wet=Math.max(G.wet||0,P.v<220?.85:.35);
  if(rk>1&&inPl){WXS.nt-=dt;if(WXS.nt<0){WXS.nt=rnd(5,16);lightning()}}
  if(WXS.seq.length){WXS.fl+=dt;let i=0;for(const[t,k]of WXS.seq)if(WXS.fl>=t&&WXS.fl<t+.06)i=Math.max(i,k);BOLT.intensity=i*9;amb.intensity=(e.a||.6)+i*1.8;if(WXS.fl>.35){WXS.seq=[];BOLT.intensity=0;amb.intensity=e.a||.6}}}
{const env0=env;env=function(n){const e=ENV[n]||{};fogSky.material.color.setScalar(e.rain>1?.42:e.rain?.62:1);env0(n);wetSet(e.rain?1:0);if(e.rain){cloudTop.color.set(e.rain>1?'#5e646c':'#8a9096');cloudBot.color.copy(cloudTop.color).multiplyScalar(.7)}}}

