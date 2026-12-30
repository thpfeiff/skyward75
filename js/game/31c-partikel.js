/* ---------- Eigenes GPU-Partikelsystem ----------
   Ersetzt die bisherigen Einzel-Sprites (je Teilchen ein Zeichenaufruf, höchstens 320) durch Ringpuffer mit Instanzen:
   ein Zeichenaufruf je Textur und Mischart. Bahn, Größe, Farbe und Deckkraft rechnet der Vertex-Shader aus Startwerten
   und Alter (Anfangsgeschwindigkeit mit Luftwiderstand, Schwerkraft, Auftrieb, Wind), die CPU schreibt nur neue Teilchen.
   Gleiche Aufrufschnittstelle fx(p,o) wie bisher; Wasserringe (o.ring) laufen weiter über den alten Weg. */
const PTS={t:0,pools:{},N:1600};
function ptPool(tex,blend){const key=tex.uuid+'|'+blend;if(PTS.pools[key])return PTS.pools[key];const N=PTS.N;
 const base=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);g.instanceCount=N;
 const A={aP:3,aV:3,aAc:3,aT:4,aC0:3,aC1:4,aA:4,aR:3};const arr={};for(const k in A){arr[k]=new Float32Array(N*A[k]);const at=new T.InstancedBufferAttribute(arr[k],A[k]);at.setUsage(T.DynamicDrawUsage);g.setAttribute(k,at)}
 const add=blend===T.AdditiveBlending;
 const m=new T.ShaderMaterial({uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{map:{value:tex},uT:{value:0}}]),transparent:true,depthWrite:false,blending:blend,fog:true,toneMapped:!add,
  vertexShader:`#include <common>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
uniform float uT;attribute vec3 aP,aV,aAc,aC0,aR;attribute vec4 aT,aC1,aA;varying vec2 vUv;varying vec4 vCol;
void main(){float age=uT-aT.x,life=aT.y,k=age/max(life,1e-3);vUv=uv;
 if(life<=0.||age<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);vCol=vec4(0.);return;}
 float dr=aA.w;vec3 p=aP+(dr>.001?aV*(1.-exp(-dr*age))/dr:aV*age)+.5*aAc*age*age;
 float a=aA.x*(aA.y>0.&&k<aA.y?k/aA.y:1.)*max(0.,1.-pow(k,aA.z));if(aR.z>.5&&p.y<0.)a=0.;
 float s=aT.z*(1.+aT.w*sqrt(k));vec4 mvPosition=modelViewMatrix*vec4(p,1.);float r=aR.x+aR.y*age,cr=cos(r),sr=sin(r);
 vec2 q=position.xy*s;mvPosition.xy+=vec2(q.x*cr-q.y*sr,q.x*sr+q.y*cr);gl_Position=projectionMatrix*mvPosition;
 vCol=vec4(mix(aC0,aC1.rgb,min(1.,k*aC1.a)),a);
 #include <logdepthbuf_vertex>
 #include <fog_vertex>
}`,
  fragmentShader:`#include <common>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
uniform sampler2D map;varying vec2 vUv;varying vec4 vCol;
void main(){
 #include <logdepthbuf_fragment>
 vec4 t=texture2D(map,vUv);gl_FragColor=vec4(t.rgb*vCol.rgb,t.a*vCol.a);if(gl_FragColor.a<.003)discard;
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`});
 const mesh_=new T.Mesh(g,m);mesh_.frustumCulled=false;mesh_.renderOrder=6;S.add(mesh_);
 const P_={key,g,m,mesh:mesh_,arr,head:0,lo:1e9,hi:-1,N};PTS.pools[key]=P_;return P_}
const _pc=new T.Color(),_pc1=new T.Color();
const fxOld=fx;
fx=function(p,o){if(o.ring)return fxOld(p,o);const tex=o.tex||glowTex,blend=o.blend??T.AdditiveBlending,P_=ptPool(tex,blend),i=P_.head;P_.head=(P_.head+1)%P_.N;
 const A=P_.arr,v=o.v||V(),wv=(o.wind&&G.windV)?G.windV:null,acc=[(wv?wv.x*o.wind*.4:0),(o.g?-o.g:0)+(o.lift||0)+(wv?wv.y*o.wind*.4:0),(wv?wv.z*o.wind*.4:0)];
 A.aP.set([p.x,p.y,p.z],i*3);A.aV.set([v.x,v.y,v.z],i*3);A.aAc.set(acc,i*3);A.aT.set([PTS.t+(o.dl||0),o.life||1,o.s||1,o.grow||0],i*4);
 _pc.set(o.c||'#fff');A.aC0.set([_pc.r,_pc.g,_pc.b],i*3);if(o.c1){_pc1.set(o.c1);A.aC1.set([_pc1.r,_pc1.g,_pc1.b,o.cs||2],i*4)}else A.aC1.set([_pc.r,_pc.g,_pc.b,0],i*4);
 A.aA.set([o.a??1,o.fin||0,o.fo||1,o.dr||0],i*4);A.aR.set([Math.random()*6.28,o.rs||0,o.sea?1:0],i*3);P_.lo=Math.min(P_.lo,i);P_.hi=Math.max(P_.hi,i)};
const fxUpOld=fxUp;
fxUp=function(dt){PTS.t+=dt;for(const k in PTS.pools){const P_=PTS.pools[k];P_.m.uniforms.uT.value=PTS.t;if(P_.hi>=0){const lo=P_.lo,n=P_.hi-lo+1;
  for(const nm in P_.arr){const at=P_.g.attributes[nm],sz=at.itemSize;if(at.addUpdateRange){at.clearUpdateRanges();at.addUpdateRange(lo*sz,n*sz)}else{at.updateRange.offset=lo*sz;at.updateRange.count=n*sz}at.needsUpdate=true}P_.lo=1e9;P_.hi=-1}}
 fxUpOld(dt)};
function ptClear(){for(const k in PTS.pools){const P_=PTS.pools[k];P_.arr.aT.fill(0);const at=P_.g.attributes.aT;if(at.clearUpdateRanges)at.clearUpdateRanges();else{at.updateRange.offset=0;at.updateRange.count=-1}at.needsUpdate=true}}
{const m0=menu;menu=function(){m0();ptClear()}}
function ptCount(){let n=0;for(const k in PTS.pools){const A=PTS.pools[k].arr.aT;for(let i=0;i<PTS.N;i++){const b=A[i*4],l=A[i*4+1];if(l>0&&PTS.t>=b&&PTS.t-b<l)n++}}return n}
