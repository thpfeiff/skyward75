/* ---------- Grafik-Engine: Qualitätsstufen, Nachbearbeitung, Bildrate ---------- */
/* Stufen steuern Auflösung, Schatten, Wellen, Sichtweite der Stadt, Regenmenge und die Nachbearbeitung.
   Ab „Hoch“ wird über einen Zwischenpuffer gerendert: Bloom (dezent), Gammakorrektur, Kantenglättung.
   Ab „Ultra“ mit WebGL 2 ein Multisample-Puffer (4× bzw. 8×) statt FXAA. */
const GQL=['niedrig','mobil','mittel','hoch','ultra','foto'],GQN={niedrig:'Mobil Lite',mobil:'Mobil',mittel:'Mittel',hoch:'Hoch',ultra:'Ultra',foto:'Fotorealistisch'};

const GQS={
 niedrig:{fast:true,pr:.86,pixels:320000,sh:0,smap:512,post:0,far:.52,waves:.55,rain:950,cs:0},
 mobil:{fast:true,pr:1.32,start:1,pixels:680000,sh:0,smap:512,post:0,far:.7,waves:.87,rain:2100,cs:1},
 mittel:{pr:1,pixels:820000,sh:1,smap:1024,post:0,far:.78,waves:.9,rain:2600,cs:1},
 hoch:{pr:1.35,sh:1,smap:1536,post:1,fxaa:1,bloom:.16,far:1,waves:1,rain:4000,cs:1,pixels:1200000},
 ultra:{pr:1.5,sh:1,smap:2048,post:1,msaa:2,bloom:.2,far:1.35,waves:1,rain:6000,cs:1,pixels:1450000},
 foto:{pr:1.75,sh:1,smap:3072,post:1,msaa:4,bloom:.22,far:1.8,waves:1,rain:8000,cs:1,shadowR:220,pixels:1700000}
};
if(!opt.mobileEdition||!GQS[opt.gq]){opt.gq='mobil';opt.mobileEdition=1}
if(location.hash==='#basis')opt.gq='niedrig';
let leanMode=opt.gq==='niedrig';

window.GQNAMES=GQN;
function GQ(){return GQS[opt.gq]||GQS.hoch}
function GQI(){return Math.max(0,GQL.indexOf(opt.gq))}
/* Mobile Grafikausgabe: Die Simulation, Navigation und Kollisionsdaten bleiben unabhängig von der Sichtweite. */
const fastFrustum=new T.Frustum(), vpFast=new T.Matrix4(), boundFast=new T.Sphere(), eyeFast=V();
function inShot(p,r){boundFast.center.copy(p);boundFast.radius=r;return fastFrustum.intersectsSphere(boundFast)}
const treesFast=TREE.meshes.map((m,i)=>{
  const matrix=m.instanceMatrix.array.slice(), colors=m.instanceColor.array.slice(), n=m.userData.full;
  const g=new T.OctahedronGeometry(1,0),euca=m.geometry===SPEC.euca,cy=m.geometry===SPEC.cypress;
  g.scale(cy?8:euca?5:6,euca?5.8:cy?4:4.7,cy?5:4.5).translate(0,euca?14:cy?7:4.9,0);
  const mid=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:euca?0x536c55:cy?0x344829:0x435833}),n);
  mid.setColorAt(0,new T.Color());mid.frustumCulled=false;mid.count=0;S.add(mid);
  for(const item of [m,mid]){item.instanceMatrix.setUsage(T.DynamicDrawUsage);item.instanceColor.setUsage(T.DynamicDrawUsage)}
  m.castShadow=false;m.count=0;
  return {m,mid,matrix,colors,n}
});
const treeEye=V(1e8,0,0),treeDir=V(0,0,1);
let treeAng=-1,treeLevel='';
function treeView(){
 const C=cam.position,q=GQ(),qual=q.fast?opt.gq+(leanMode?'-':''):opt.gq;
 cam.getWorldDirection(eyeFast);
 if(qual===treeLevel&&treeEye.distanceToSquared(C)<1800&&treeDir.dot(eyeFast)>.997&&treeAng===cam.aspect)return;
 treeEye.copy(C);treeDir.copy(eyeFast);treeAng=cam.aspect;treeLevel=qual;
 const near=q.fast?(leanMode?155:350):opt.gq==='mittel'?550:980;
 const distant=q.fast?(leanMode?1650:3200):opt.gq==='mittel'?4700:7300;
 const limit=distant*distant;
 const planes=fastFrustum.planes;
 for(const {m,mid,matrix:A,colors:B,n} of treesFast){
  let h=0,l=0;
  for(let i=0;i<n;i++){
   const j=i*16,x=A[j+12],y=A[j+13],z=A[j+14],a=x-C.x,b=y-C.y,c=z-C.z,d=a*a+b*b+c*c;
   if(d>limit)continue;
   const band=(i*919%97)/97;
   if(d>limit*(.67+.33*band))continue;
   const far=d>near*near*(.73+.54*band);
   if(far&&leanMode&&(i&1))continue;
   let inside=true;
   const margin=95+.115*Math.sqrt(d);
   for(let f=0;f<6;f++){const p=planes[f],n=p.normal;if(n.x*x+n.y*y+n.z*z+p.constant< -margin){inside=false;break}}
   if(!inside)continue;
   const target=far?mid:m,k=far?l++:h++,dest=target.instanceMatrix.array,destC=target.instanceColor.array;
   for(let t=0;t<16;t++)dest[k*16+t]=A[j+t];
   for(let t=0;t<3;t++)destC[k*3+t]=B[i*3+t];
  }
  m.count=h;mid.count=l;m.visible=h>0;mid.visible=l>0;
  for(const item of [m,mid])if(item.count){
   for(const at of [item.instanceMatrix,item.instanceColor]){
    if(at.addUpdateRange){at.clearUpdateRanges();at.addUpdateRange(0,item.count*at.itemSize)}else{at.updateRange.offset=0;at.updateRange.count=item.count*at.itemSize}at.needsUpdate=true;
   }
  }
 }
}
/* Eine Kachel hat 40 × 40 Felder. Am Rand bleiben alle 41 Stützpunkte, damit durch
   unterschiedlich feine Nachbarkacheln keine Spalten entstehen. */
function coarseIndex(stride){
 const ix=[];
 for(let z=0;z<40;z+=stride)for(let x=0;x<40;x+=stride){
   const a=z*41+x,b=a+stride*41,c=b+stride,d=a+stride;
   if(z&&x&&z+stride!==40&&x+stride!==40){ix.push(a,b,d,b,c,d);continue}
   const mid=a+stride*21;
   for(const [u,v,step] of [[a,b,x===0?41:stride*41],[b,c,z+stride===40?1:stride],[c,d,x+stride===40?-41:-41*stride],[d,a,z===0?-1:-stride]])
     for(let k=u;k!==v;k+=step)ix.push(mid,k,k+step);
 }
 return new T.Uint16BufferAttribute(ix,1)
}
const tileIndices=[coarseIndex(2),coarseIndex(4),coarseIndex(8)];
const landFast=new T.MeshLambertMaterial({vertexColors:true,map:detail});
const bayTiles=TILES.map(m=>{
 const g=m.geometry;g.computeBoundingSphere();
 const variants=tileIndices.map(idx=>{const x=new T.BufferGeometry();for(const k in g.attributes)x.setAttribute(k,g.attributes[k]);x.setIndex(idx);x.boundingSphere=g.boundingSphere;return x});
 return {m,variants:[g,...variants],p:g.boundingSphere.center.clone().add(m.position)}
});
/* Sicherheitsreserve für Stadtzellen. Die Instanzen der Engine werden sonst selbst
   bei abgewandter Kamera vollständig gezeichnet. */
for(const b of BMESH){
 const m=b.m;
 if(m.isInstancedMesh){
  const A=m.instanceMatrix.array;let radius=0;
  for(let j=0;j<A.length;j+=16)radius=Math.max(radius,Math.hypot(A[j+12]-b.c.x,A[j+13]+A[j+5]-b.c.y,A[j+14]-b.c.z));
  b.radius=radius+85;
 }
 b.cast=m.castShadow;
}
const lightWalls=new Map();
for(const k in bMats){
 const m=bMats[k];lightWalls.set(m,new T.MeshLambertMaterial({map:m.map,emissiveMap:m.emissiveMap,emissive:0xffffff,emissiveIntensity:0}));
}
lightWalls.set(roofMat,new T.MeshLambertMaterial({color:roofMat.color,side:T.DoubleSide}));
for(const b of BMESH){const a=b.m.material;b.main=a;b.fast=Array.isArray(a)?a.map(m=>lightWalls.get(m)||m):lightWalls.get(a)||a}
function landView(){
 const c=cam.position,fast=GQ().fast,short=fast&&leanMode;
 for(const {m,p,variants} of bayTiles){
  const d=p.distanceToSquared(c);
  m.visible=d<(fast?(short?4.84e8:8.41e8):2.5e9)&&inShot(p,2930);
  if(!m.visible)continue;
  const t=fast?d<(short?1.225e7:2.5e7)?0:d<(short?3.6e7:7.23e7)?1:d<(short?1.21e8:2.56e8)?2:3:d>4.84e8?2:d>1.21e8?1:0;
  m.geometry=variants[t];m.material=fast&&t>=1?landFast:landMat;
 }
 const dk=DK[G.env]||0;
 for(const [orig,cheap]of lightWalls)cheap.emissiveIntensity=orig.emissiveIntensity;
 for(const b of BMESH){
  const m=b.m,d=b.c.distanceToSquared(c),r=b.radius||1800;
  const max=b.far*(window.GQFAR||1)*(short?.8:1);
  m.visible=d<max*max&&(!b.radius||inShot(b.c,r));
  if(!m.visible)continue;
  m.material=fast&&d>(short?1.8e6:7.84e6)?b.fast:b.main;
  m.castShadow=!!(b.cast&&!fast&&d<(r+450)*(r+450));
 }
 cityPts.visible=dk>.03;LM.cars.pts.visible=dk>.03&&LM.cars.im.visible;LM.bbw.bp.visible=dk>.03;LM.gg.pts.visible=dk>.03;
}
/* Zusammenfassen fester transparenter Sprites. Eine Zeichenoperation pro Textur
   statt einer pro Wolkenpartikel. Das Licht des Landehelfers bleibt separat. */
const batches=[];
function spriteBatch(group,style,lit){
 if(!group.length)return;
 const pos=[],uv=[],sz=[],ix=[],rgb=[];
 for(const a of group){
  const sp=lit?a.sp:a,at=sp.getWorldPosition(V()),col=sp.material.color,j=pos.length/3;
  for(let v=0;v<4;v++){
   pos.push(at.x,at.y,at.z);sz.push(sp.scale.x,sp.scale.y,lit?a.min||0:0,lit?a.day||0:0);
   if(lit)rgb.push(col.r,col.g,col.b)
  }
  ix.push(j,j+1,j+2,j,j+2,j+3);uv.push(0,0,1,0,1,1,0,1);
  sp.parent.remove(sp);
 }
 const geo=new T.BufferGeometry();geo.setIndex(ix);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('metrics',new T.Float32BufferAttribute(sz,4));
 if(lit)geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const mat=new T.MeshBasicMaterial({map:style.map,color:lit?0xffffff:style.color,transparent:true,vertexColors:lit,depthWrite:false,blending:style.blending,fog:style.fog,toneMapped:style.toneMapped});
 const power={value:0};
 mat.onBeforeCompile=sh=>{
   sh.uniforms.twilight=power;
   sh.vertexShader='attribute vec4 metrics; uniform float twilight;\n'+sh.vertexShader.replace('#include <project_vertex>',`
    vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
    vec2 quadSize=metrics.xy;
    ${lit?`float dk=max(twilight,metrics.w);
    quadSize=max(quadSize,vec2(length(mvPosition.xyz)*metrics.z*(.4+.6*dk)));
    vColor.xyz*=max(metrics.w,.12+.88*twilight);`:''}
    mvPosition.xy+=(uv-.5)*quadSize;
    gl_Position=projectionMatrix*mvPosition;`)
 };
 mat.customProgramCacheKey=()=>lit?'sw75Lamps':'sw75Cloud';
 const obj=new T.Mesh(geo,mat);obj.frustumCulled=false;obj.renderOrder=lit?5:-1;S.add(obj);batches.push({obj,mat,style,power,lit});
}
for(const mat of [cloudBot,cloudTop,cirMat,LM.fogMat])spriteBatch(S.children.filter(o=>o.isSprite&&o.material===mat),mat,false);
const runwayLG=LG.filter(a=>(a.sp.parent===ship||a.sp.parent===deckW)&&a.sp!==ship.userData.ball&&!a.blink);
if(runwayLG.length){spriteBatch(runwayLG,runwayLG[0].sp.material,true);
 const skip=new Set(runwayLG);for(let i=LG.length-1;i>=0;i--)if(skip.has(LG[i]))LG.splice(i,1)}
/* Alle fest geparkten Jets zu wenigen Geometrien vereinigen. Bewegliche Teile
   der eigenen Maschine werden niemals in diese Gruppen aufgenommen. */
const parkedBatches=[];
function parkMerge(){
 const sets=new Map();
 for(const jet of parkedPlanes){
  jet.updateMatrixWorld(true);
  jet.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent||o.material.map)return;
   const m=o.material,group=m===glassM?'glass':m===metalM?'metal':m.isMeshBasicMaterial?'basic':'body';
   let entry=sets.get(group);if(!entry){entry={p:[],n:[],c:[]};sets.set(group,entry)}
   const {p,n,c}=entry,geom=o.geometry,idx=geom.index,atts=geom.attributes;
   const N=new T.Matrix3().getNormalMatrix(o.matrixWorld),v=V(),col=m.color;
   for(let i=0;i<(idx?idx.count:atts.position.count);i++){
    const j=idx?idx.getX(i):i;
    v.fromBufferAttribute(atts.position,j).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z);
    v.fromBufferAttribute(atts.normal,j).applyNormalMatrix(N);n.push(v.x,v.y,v.z);
    const cc=atts.color;
    if(cc&&m.vertexColors)c.push(cc.getX(j)*col.r,cc.getY(j)*col.g,cc.getZ(j)*col.b);
    else c.push(col.r,col.g,col.b)
   }
  });
  S.remove(jet)
 }
 parkedPlanes.length=0;
 for(const[k,{p,n,c}] of sets){
  const geo=new T.BufferGeometry();for(const [a,values]of [['position',p],['normal',n],['color',c]])geo.setAttribute(a,new T.Float32BufferAttribute(values,3));
  const mat=k==='basic'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:k==='glass'?.1:k==='metal'?.32:.65,metalness:k==='glass'?.85:k==='metal'?.8:.1});
  const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;parkedBatches.push(m);S.add(m)
 }
}
parkMerge();
/* Mobil: bewegte Wellen, Schaum, Himmelsfarbe und Reflex der Sonne in einem Durchgang.
   Das dynamische Spiegelbild der gesamten Szene bleibt in den höheren Stufen erhalten. */
function waterRings(n,a){
 const p=[0,0,0],idx=[];
 for(let i=1;i<=n;i++){
  const r=50000*Math.expm1(i*7.7/n)/Math.expm1(7.7);
  for(let j=0;j<a;j++)p.push(Math.cos(j*2*Math.PI/a)*r,Math.sin(j*2*Math.PI/a)*r,0)
 }
 for(let j=0;j<a;j++)idx.push(0,1+j,1+(j+1)%a);
 for(let i=1;i<n;i++)for(let j=0;j<a;j++){
  const l=1+(i-1)*a+j,r=1+(i-1)*a+(j+1)%a;idx.push(l,l+a,r,r,l+a,r+a)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.boundingSphere=new T.Sphere(V(),50050);return g
}
const fastSea=(()=>{
 const old=water.material.uniforms,U={};
 for(const k of ['normalSampler','sunDirection','sunColor','time','size','depthMap','dO','dS','waterColor','bayCol','shCol','uWT','uWDir','uWaveK','uWaveFar','uFoamK','uCS','uCO','uCK'])U[k]=old[k];
 Object.assign(U,T.UniformsUtils.clone(T.UniformsLib.fog));U.horizon={value:new T.Color(.36,.5,.68)};
 const mat=new T.ShaderMaterial({fog:true,uniforms:U,vertexShader:`
 #include <common>
 #include <fog_pars_vertex>
 #include <logdepthbuf_pars_vertex>
 uniform sampler2D depthMap,uCS;uniform vec2 dO,dS;
 varying vec3 vW; varying vec3 vN; varying float foam;
 ${SHADERS.gerstner}
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  vec3 dm=texture2D(depthMap,(w.xz-dO)/dS).rgb;
  float d=distance(w.xz,cameraPosition.xz);
  float amp=uWaveK*mix(1.,.32,dm.g)*(.2+.8*smoothstep(0.,.4,dm.r))*(1.-smoothstep(600.,2600.,d));
  amp*=.62+.76*texture2D(uCS,w.xz/9000.+vec2(uWT*.0021,uWT*.0013)).r;vec3 n;float f;w.xyz+=gerstner(w.xz,amp,n,f);
  vN=n;vW=w.xyz;foam=f;
  vec4 mvPosition=viewMatrix*w;
  gl_Position=projectionMatrix*mvPosition;
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
 }`,fragmentShader:`
 #include <common>
 #include <fog_pars_fragment>
 #include <logdepthbuf_pars_fragment>
 varying vec3 vW; varying vec3 vN; varying float foam;
 uniform sampler2D depthMap,normalSampler,uCS;uniform vec2 dO,dS,uCO;
 uniform vec3 waterColor,shCol,bayCol,sunDirection,sunColor,horizon;
 uniform float time,uFoamK,uCK;
 void main(){
  #include <logdepthbuf_fragment>
  vec3 v=normalize(cameraPosition-vW);
  vec2 a=texture2D(normalSampler,mat2(.8,.6,-.6,.8)*vW.xz*.032+time*vec2(.068,.045)).xy-.5;
  vec2 b=texture2D(normalSampler,vW.zx*.00813-time*vec2(.029,.016)).yx-.5;
  float fdN=1.-smoothstep(200.,3000.,distance(vW,cameraPosition));vec2 slope=(mat2(.8,-.6,.6,.8)*a*.69+b*.63)*.62*(.25+.75*fdN);
  vec3 n=normalize(vN+vec3(slope.x,0.,slope.y));
  vec3 dm=texture2D(depthMap,(vW.xz-dO)/dS).rgb;
  vec3 wc=mix(mix(waterColor,bayCol,dm.g*.7),shCol,(1.-smoothstep(0.,.35,dm.r))*.8);
  vec3 reflected=reflect(-v,n);
  float mask=1.-uCK*smoothstep(.48,.72,texture2D(uCS,(vW.xz+uCO)/7000.).r);
  float sheen=pow(max(0.,dot(reflected,sunDirection)),160.);
  float light=.48+max(dot(n,sunDirection),0.)*.6;
  float viewCos=clamp(dot(n,v)*.62+v.y*.38,0.,1.);
  float fres=.035+.49*pow(1.-viewCos,4.);
  vec3 sky=mix(horizon,vec3(.11,.38,.72)*max(.12,sunColor.b),smoothstep(.0,.8,reflected.y));
  vec3 outSea=mix(wc*(sunColor*light+.28*clamp(dot(sunColor,vec3(.3,.5,.2))*1.2,.1,1.))*mask,sky,fres)+sunColor*sheen*mask*2.1;
  vec2 hull=abs(mat2(.9877,-.1564,.1564,.9877)*(vW.xz-vec2(15.5,-12.)));
  outSea*=.54+.46*smoothstep(0.,29.,length(max(hull-vec2(12.,130.),0.)));
  float coast=dm.b*(.52+.44*sin(vW.x*.05+vW.z*.04+time*1.7))*smoothstep(-.05,.25,a.x+b.y);
  vec2 hv=mat2(.9877,-.1564,.1564,.9877)*(vW.xz-vec2(15.5,-12.));float wk=smoothstep(130.,170.,hv.y)*(1.-smoothstep(500.,1500.,hv.y))*(1.-smoothstep(8.+hv.y*.035,16.+hv.y*.06,abs(hv.x)));wk*=.55+.45*smoothstep(-.2,.3,a.x+b.y);
  float white=max(max(coast*.8,wk*.8),smoothstep(.13,.2,foam)*uFoamK*.38*smoothstep(0.,.3,a.y+b.x));
  gl_FragColor=vec4(mix(outSea,sunColor*.55,clamp(white,0.,.92)),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
 }`});
 const obj=new T.Mesh(waterRings(60,96),mat);obj.userData.simple=waterRings(40,64);obj.userData.fine=obj.geometry;obj.rotation.x=-Math.PI/2;obj.frustumCulled=false;obj.visible=false;S.add(obj);return obj
})();
const crowd=[...GULLS.map(g=>[g.b,950]),...WANDER.map(g=>[g.o,3800]),...PLANES.map(g=>[g.o,16500]),...boats.map(g=>[g.o,14000])];
const fixedLandmarks=[LM.sf,LM.ta,LM.coit,LM.pfa,LM.ferry,LM.op,LM.alc,...CRANES.map(a=>a.boom.parent)].filter(Boolean);
/* Die Anzahl der Lichtquellen bleibt für jeden Wettermodus stabil. Dadurch
   muss beim ersten Blitz oder bei einer Explosion kein Shader neu übersetzt werden. */
const fxLights=[BOLT,flareL,...fxL.map(x=>x.l)],effectLight=new T.PointLight(0xffffff,0);
effectLight.visible=false;S.add(effectLight);
function tuneLights(fast,c,dk){
 const flood=ship.userData.flood,landing=own.userData.land;
 flood.visible=landing.visible=!fast||dk>.02;
 effectLight.visible=!!fast;
 let weight=0;
 effectLight.intensity=0;
 for(const l of fxLights){
  l.visible=!fast;
  if(!fast||!l.intensity)continue;
  const score=l.intensity/(1+c.distanceToSquared(l.position)/Math.max(1,l.distance*l.distance));
  if(score<=weight)continue;
  weight=score;effectLight.position.copy(l.position);effectLight.color.copy(l.color);
  effectLight.intensity=l.intensity;effectLight.distance=l.distance;effectLight.decay=l.decay
 }
}
function tuneScene(){airUp();
 own.updateMatrixWorld();JETU.uJetInv.value.copy(own.matrixWorld).invert();JETU.uDet.value=opt.gq==='niedrig'?0:1;
 const fast=GQ().fast,c=cam.position,dk=DK[G.env]||0,deckDist=c.lengthSq();
 fastFrustum.setFromProjectionMatrix(vpFast.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 treeView();landView();tuneLights(fast,c,dk);
 for(const b of batches){
   b.power.value=dk;
   b.obj.visible=!b.lit||deckDist<2.25e8;
   if(!b.lit){b.mat.color.copy(b.style.color);b.mat.opacity=b.style.opacity}
 }
 for(const o of parkedBatches)o.visible=deckDist<2.5e7;
 for(const [o,r]of crowd){
  if(!o)continue;
  o.visible=!fast||c.distanceToSquared(o.position)<r*r&&inShot(o.position,r===950?3:r===3800?50:640)
 }
 for(const obj of fixedLandmarks)if(obj!==S)obj.visible=!fast||inShot(obj.position,550);
 if(fast){
   water.visible=seaLo.visible=false;fastSea.visible=true;
   fastSea.position.copy(water.position);fastSea.scale.copy(water.scale);
   fastSea.geometry=leanMode?fastSea.userData.simple:fastSea.userData.fine;
   if(S.fog)fastSea.material.uniforms.horizon.value.copy(S.fog.color).convertSRGBToLinear().multiplyScalar(1.7);
   sun.castShadow=false
 }else fastSea.visible=false;
}

let composer=null,fxaaP=null,tmP=null;
function buildPost(){const q=GQ();if(composer){for(const pass of composer.passes||[]){if(pass.dispose)pass.dispose();else if(pass.material)pass.material.dispose()}composer.renderTarget1.dispose();composer.renderTarget2.dispose()}composer=null;fxaaP=null;tmP=null;if(!q.post)return;
  const gl2=R.capabilities.isWebGL2;if(gl2&&!R.getContext().getExtension('EXT_color_buffer_float'))return;const pr=R.getPixelRatio(),w=Math.max(1,Math.floor(W*pr)),h=Math.max(1,Math.floor(Hh*pr)),ms=gl2&&q.msaa&&T.WebGLMultisampleRenderTarget;
  const rt=ms?new T.WebGLMultisampleRenderTarget(w,h,{type:T.HalfFloatType}):new T.WebGLRenderTarget(w,h,{type:gl2?T.HalfFloatType:T.UnsignedByteType});if(ms)rt.samples=Math.min(4,R.capabilities.maxSamples||4,q.msaa);
  composer=new T.EffectComposer(R,rt);composer.setPixelRatio(pr);composer.setSize(W,Hh);composer.addPass(new T.RenderPass(S,cam));if(T.ToneMapR128Shader){tmP=new T.ShaderPass(T.ToneMapR128Shader);composer.addPass(tmP)}
  if(q.bloom)composer.addPass(new T.UnrealBloomPass(new T.Vector2(W,Hh),q.bloom,.5,.9));
  composer.addPass(new T.ShaderPass(T.GammaCorrectionShader));
  if(!ms){fxaaP=new T.ShaderPass(T.FXAAShader);fxaaP.uniforms.resolution.value.set(1/w,1/h);composer.addPass(fxaaP)}}
function onResizePost(){if(!composer)return;const pr=R.getPixelRatio();composer.setPixelRatio(pr);composer.setSize(W,Hh);if(fxaaP)fxaaP.uniforms.resolution.value.set(1/(W*pr),1/(Hh*pr))}
function applyGQ(){const q=GQ();opt.hq=GQI()>=3;leanMode=opt.gq==='niedrig';R.shadowMap.enabled=!!q.sh;window.GQPR=q.pr;window.GQFAR=q.far;window.GQI_=GQI();sun.shadow.mapSize.set(q.smap,q.smap);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  const r=q.shadowR||160;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=q.shadowR?2:1;
  size();buildPost();if(typeof treeLOD==='function')treeLOD()}
function renderMain(){if(composer){if(tmP)tmP.uniforms.exposure.value=R.toneMappingExposure;composer.render()}else R.render(S,cam)}
const FPS={a:1/60,t:0,v:0};
function fpsHud(){if(opt.fps===false||G.mode==='menu')return;
 const s=FPS.v?Math.round(FPS.v)+' FPS':'… FPS';
 const label=GQ().fast?(leanMode?'Lite':'Mobil'):GQN[opt.gq];
 txt(s+' · '+label,W-107,21,'right',12,FPS.v&&FPS.v<28?'#ff8a6c':'#fff1de')}
function graphicLevel(level){opt.gq=level;applyGQ();save();opts()}
$('o-hq').onclick=()=>graphicLevel(GQL[(GQI()+1)%GQL.length]);
$('quickGq').onclick=()=>graphicLevel(opt.gq==='mobil'?'niedrig':'mobil');
applyGQ();


/* Zusätzlicher Rundblick im Menü. Missionen und Flugbuch bleiben unberührt. */
const bayShots=[
 ['Golden Gate Bridge',37.8199,-122.4783,85,-1020,345,-1060],
 ['Alcatraz',37.8267,-122.4227,28,305,155,-323],
 ['San Francisco',37.792,-122.399,126,1260,485,-1000],
 ['USS Harry S. Truman',LAT0,LON0,28,208,112,224]
];
let bayIndex=-1,bayClock=0;
function baySelect(i){
 if(G.mode!=='menu')return;
 if(bayIndex===-1)env('mittag');
 bayIndex=(i+bayShots.length)%bayShots.length;bayClock=performance.now();
 $('tourNumber').textContent='BAY AREA   /   0'+(bayIndex+1)+'   ·   04';
 $('tourPlace').textContent=bayShots[bayIndex][0];
 $('tourBar').hidden=false;$('menu').hidden=true
}
function bayCamera(){
 const [name,la,lo,y,x,h,z]=bayShots[bayIndex],q=gv(la,lo,y);
 const a=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin((performance.now()-bayClock)*.00014)*.23;
 const k=clamp(Hh/W*1.1,1,1.9);
 cam.position.set(q.x+(x*Math.cos(a)-z*Math.sin(a))*k,h*k,q.z+(z*Math.cos(a)+x*Math.sin(a))*k);
 cam.up.set(0,1,0);cam.lookAt(q);
}
$('tourButton').onclick=()=>baySelect(0);
$('tourNext').onclick=()=>baySelect(bayIndex+1);
$('tourPrev').onclick=()=>baySelect(bayIndex-1);
$('tourQuit').onclick=()=>{bayIndex=-1;$('tourBar').hidden=true;$('menu').hidden=false;env('abend');$('tourButton').focus()};
addEventListener('keydown',e=>{if(bayIndex<0||G.mode!=='menu')return;if(e.key==='Escape')$('tourQuit').onclick();if(e.key==='ArrowRight')baySelect(bayIndex+1);if(e.key==='ArrowLeft')baySelect(bayIndex-1)});
/* Zählwerte (Zeichenaufrufe, Dreiecke) über alle Durchgänge eines Bildes sammeln: Mit Nachbearbeitung setzte jeder Durchgang
   die Zähler zurück, der Messflug sah dann nur den letzten Vollbild-Durchgang (1 Aufruf, 0 Dreiecke). */
{const r0=renderMain;renderMain=function(...a){R.info.autoReset=false;R.info.reset();return r0.apply(this,a)}}
/* Wasserspiegelung entlasten (ab „mittel“): Das spiegelnde Wasser zeichnet die ganze Szene ein zweites Mal von unten.
   Messflug „hoch“ auf dem Samsung über SFO: 2,75 Mio. Dreiecke, Median 31 FPS. Jetzt spiegeln nur noch große Dinge
   (Himmel, Wolken, Gelände, Brücken, Wahrzeichen, große Gebäude, Träger, eigenes Flugzeug); Menschen, Fahrzeuge, Bäume,
   Fluggastbrücken, kleine Instanzen und Schatten-Hilfsobjekte nicht. Auf „mittel“ und „hoch“ wird das Spiegelbild jedes 2. Bild erneuert. */
const RFL={L:1,t:0};
function rflOk(o){if(o.isLight)return true;if(!(o.isMesh||o.isPoints||o.isSprite||o.isLine))return false;if(o===water)return false;
 const g=o.geometry;if(!g)return false;if(!g.boundingSphere)g.computeBoundingSphere();const gr=g.boundingSphere?g.boundingSphere.radius:0;
 const s=o.matrixWorld?Math.max(...o.matrixWorld.elements.slice(0,3).map(Math.abs),Math.abs(o.matrixWorld.elements[5]),Math.abs(o.matrixWorld.elements[10])):1;
 /* Instanzen (Verkehrsflugzeuge, Menschen, Fahrzeuge, Stadtblöcke) nicht spiegeln, außer sehr großen (Wolken) */if(o.isInstancedMesh)return gr*s>=40;return gr*s>=14}
function rflMark(all){let n=0;const sub=(root)=>root&&root.traverse(o=>{if(o.isInstancedMesh)o.layers.disable(RFL.L);else o.layers.enable(RFL.L)});/* Träger und eigenes Flugzeug spiegeln, Deck-Crew (Instanzen) nicht */
 S.traverse(o=>{if(o.userData._rf!==undefined&&!all)return;o.userData._rf=rflOk(o);if(o.userData._rf){o.layers.enable(RFL.L);n++}else o.layers.disable(RFL.L)});
 sub(own);sub(typeof ship!=='undefined'?ship:null);return n}
function rflSetup(){if(!water.mirrorCamera)return;const lv=GQI_??2;water.mirrorCamera.layers.set(RFL.L);water.reflEvery=lv>=4?1:2;rflMark(false)}
{const g0=applyGQ;applyGQ=function(...a){const r=g0.apply(this,a);try{rflSetup()}catch(e){}return r}}
{const s0=start;start=function(...a){const r=s0.apply(this,a);try{rflSetup()}catch(e){}return r}}
setTimeout(()=>{try{rflSetup()}catch(e){}},500);
/* später nachgeladene Teile (OSM, Flughäfen, Stadtteile) alle 3 s einordnen */setInterval(()=>{try{if(water.visible)rflMark(false)}catch(e){}},3000);
window.__water=water;
