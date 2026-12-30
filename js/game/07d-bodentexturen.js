/* ---------- Bodentexturen (Splatting) ----------
   Vier nahtlose Texturen mit Farb- und Normalenkarte: Gras, trockenes Gras/Erde, Fels, Sand (assets/textures/boden_*).
   Derzeit selbst erzeugt (tools/make_ground_textures.py); später austauschbar gegen CC0-Fototexturen gleicher Größe.
   Mischung im Shader je Bildpunkt: Fels nach Steilheit, Sand an flachen hellen Ufern unter 6 m, sonst Gras ↔ trockenes Gras
   nach der Grünheit der bisherigen Bodenfarbe. Die Bodenfarbe (Landnutzung, Hangrichtung) bleibt die Grundlage,
   die Texturen liefern Struktur. Zwei Maßstäbe (9 m und 53 m) gegen sichtbare Kachelwiederholung, Ausblenden in der Ferne.
   Stufen: Mobil Lite aus · Mobil nur Farbe, ein Maßstab · ab Mittel zwei Maßstäbe und Normalenkarten. */
const GTX={names:['gras','trocken','fels','sand'],N:512,ready:false,
 U:{uTA:{value:null},uTN:{value:null},uTexK:{value:0},uTexQ:{value:0},uTM:{value:[V(1,1,1),V(1,1,1),V(1,1,1),V(1,1,1)]}}};
function gtxLoad(){const AT=T.DataArrayTexture||T.DataTexture2DArray;if(!AT||!R.capabilities.isWebGL2)return;
 const N=GTX.N,n=GTX.names.length,A=new Uint8Array(N*N*4*n),B=new Uint8Array(N*N*4*n),cvs=document.createElement('canvas');cvs.width=cvs.height=N;const c=cvs.getContext('2d',{willReadFrequently:true});
 const src=k=>(window.TEXDATA&&window.TEXDATA[k])||('assets/textures/'+k);
 const one=(k)=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{c.drawImage(im,0,0,N,N);ok(c.getImageData(0,0,N,N).data)};im.onerror=no;im.src=src(k)});
 Promise.all(GTX.names.flatMap(nm=>[one(`boden_${nm}_farbe.jpg`),one(`boden_${nm}_normal.jpg`)])).then(L=>{
  for(let i=0;i<n;i++){A.set(L[i*2],i*N*N*4);B.set(L[i*2+1],i*N*N*4);let r=0,g=0,b=0;const d=L[i*2];for(let k=0;k<d.length;k+=64){r+=d[k];g+=d[k+1];b+=d[k+2]}const m=d.length/64*255;
   /* mittlere Farbe linear, damit die Textur nur Struktur liefert */GTX.U.uTM.value[i].set(Math.pow(r/m,2.2),Math.pow(g/m,2.2),Math.pow(b/m,2.2))}
  const mk=(D,srgb)=>{const t=new AT(D,N,N,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb){if('colorSpace'in t)t.colorSpace=T.SRGBColorSpace;else t.encoding=T.sRGBEncoding}t.needsUpdate=true;return t};
  GTX.U.uTA.value=mk(A,true);GTX.U.uTN.value=mk(B,false);GTX.ready=true;/* Bilder können vor dem Grafikmodul (36b) fertig sein: dann kurz warten */const q=()=>{try{gtxQ()}catch(e){setTimeout(q,50)}};q()}).catch(e=>console.warn('Bodentexturen fehlen',e))}
function gtxQ(){const q=typeof GQ==='function'?GQ():{fast:1},i=typeof GQI==='function'?GQI():1;GTX.U.uTexK.value=GTX.ready&&opt.gq!=='niedrig'?1:0;GTX.U.uTexQ.value=i>=2?2:1}
if(R.capabilities.isWebGL2){const ob=landMat.onBeforeCompile;landMat.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);Object.assign(sh.uniforms,GTX.U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;varying vec3 vGN;').replace('#include <project_vertex>','#include <project_vertex>\nvGW=(modelMatrix*vec4(transformed,1.0)).xyz;vGN=normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision mediump sampler2DArray;
uniform sampler2DArray uTA;uniform sampler2DArray uTN;uniform float uTexK;uniform float uTexQ;uniform vec3 uTM[4];varying vec3 vGW;varying vec3 vGN;
vec3 gtxA(vec2 p,float l){return texture(uTA,vec3(p,l)).rgb;}
vec3 gtxN(vec2 p,float l){return texture(uTN,vec3(p,l)).xyz*2.0-1.0;}
float gW[4];float gNear;`).replace('#include <roughnessmap_fragment>',`
{gW[0]=0.;gW[1]=0.;gW[2]=0.;gW[3]=0.;gNear=0.;
 if(uTexK>0.5){float dist=length(vViewPosition);float kF=1.-smoothstep(4000.,11000.,dist);
  if(kF>0.){vec3 wn=normalize(vGN);float slope=1.-wn.y;vec3 c=diffuseColor.rgb;float lum=dot(c,vec3(.3,.59,.11)),sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
   float wR=smoothstep(.07,.2,slope);float wS=(vGW.y<6.?1.:0.)*smoothstep(.32,.5,lum)*smoothstep(.06,.14,sat)*(1.-wR);
   float green=clamp((c.g-max(c.r*.95,c.b))*9.+.35,0.,1.);float rest=1.-wR-wS;gW[0]=rest*green;gW[1]=rest*(1.-green);gW[2]=wR;gW[3]=wS;
   float urban=1.-smoothstep(.02,.07,sat);/* Stadt/Asphalt: nur schwache Struktur */
   vec2 p1=vGW.xz/7.,p2=vGW.xz/41.;gNear=(1.-smoothstep(120.,1100.,dist))*step(1.5,uTexQ);
   vec3 det=vec3(0.);for(int i=0;i<4;i++){if(gW[i]>.01){vec3 t=gtxA(p2,float(i));if(gNear>0.)t=mix(t,gtxA(p1,float(i)),gNear*.65);else if(uTexQ<1.5)t=mix(t,gtxA(p1,float(i)),.5*(1.-smoothstep(150.,700.,dist)));vec3 rt=t/max(uTM[i],vec3(.02));float lt=dot(t,vec3(.3,.59,.11))/max(dot(uTM[i],vec3(.3,.59,.11)),.02);/* vor allem Helligkeitsstruktur, nur wenig Eigenfarbe der Textur */det+=gW[i]*pow(mix(vec3(lt),rt,.22),vec3(1.3))*1.03;}}
   det=mix(vec3(1.),det,kF*(1.-urban*.75));
   /* Fels und Sand übernehmen auch die Farbe, Gras/Erde nur die Struktur */
   vec3 rk=gW[2]>.01?gtxA(p2,2.)*mix(vec3(.9),c/max(lum,.05)*.35+.65,.3):c;vec3 sd=gW[3]>.01?gtxA(p2,3.):c;
   c=c*det;c=mix(c,rk*mix(1.,det.g/max(det.g,.001),0.),gW[2]*.75*kF);c=mix(c,sd*det,gW[3]*.6*kF);diffuseColor.rgb=c;}}}
#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.82,gW[2]*.6);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(gNear>0.){vec3 wn=normalize(vGN);vec2 p1=vGW.xz/7.;vec3 tn=vec3(0.);for(int i=0;i<4;i++){if(gW[i]>.01)tn+=gW[i]*gtxN(p1,float(i));}
 vec3 T_=normalize(vec3(1.,0.,0.)-wn*wn.x),B_=normalize(cross(T_,wn));vec3 nw=normalize(wn+(T_*tn.x-B_*tn.y)*1.7*gNear);vec3 nv=normalize((viewMatrix*vec4(nw,0.)).xyz);normal=normalize(mix(normal,nv,.85));}`);
 };const ck=landMat.customProgramCacheKey;landMat.customProgramCacheKey=()=>(ck?ck.call(landMat):'')+'|gtx1';landMat.needsUpdate=true;gtxLoad()}

/* Grafikstufe ändert die Texturstufe mit */{const a0=applyGQ;applyGQ=function(){a0();gtxQ()}}
