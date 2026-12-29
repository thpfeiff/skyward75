/* ---------- Überschall ---------- */
const vcMat=new T.ShaderMaterial({uniforms:{k:{value:0},t:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;\n#include <logdepthbuf_vertex>\n}',
  fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform float k,t;varying vec2 vU;varying vec3 vN,vV;void main(){\n#include <logdepthbuf_fragment>\nfloat y=vU.y,f=1.-abs(dot(normalize(vN),normalize(vV)));float n=.75+.25*sin(vU.x*60.+t*9.)*sin(vU.x*23.-t*5.+y*9.);float a=k*smoothstep(.05,.55,y)*smoothstep(1.,.92,y)*(.55+.45*f)*n*1.9;gl_FragColor=vec4(mix(vec3(1.),vec3(.62,.68,.76),f*.8),min(.92,a*1.1));}'});
const vcone=new T.Mesh(new T.CylinderGeometry(1.1,6.2,9,40,1,true).rotateX(-Math.PI/2).translate(0,.2,1.6),vcMat);own.add(vcone);
const rings=[];const ringMat=()=>new T.ShaderMaterial({uniforms:{a:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;\n#include <logdepthbuf_vertex>\n}',
  fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform float a;varying vec3 vN,vV;void main(){\n#include <logdepthbuf_fragment>\nfloat f=1.-abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(1.,1.,1.,a*pow(f,3.)*.7);}'});
function sonic(){noise(1,150,1.6);setTimeout(()=>noise(.8,120,1.3),140);G.shake=.35;G.boomK=1;say('Strike',CS+', you are supersonic.');const m=add(new T.Mesh(new T.SphereGeometry(1,32,16),ringMat()));m.position.copy(P.pos);rings.push({m,t:0})}
function sonicUp(dt){const M=G.mach||0;G.boomK=Math.max(0,(G.boomK||0)-dt*.8);const tr=Math.exp(-Math.pow((M-1.0)/.045,2));vcMat.uniforms.k.value=P.st==='air'?Math.max(tr,G.boomK):0;vcMat.uniforms.t.value+=dt;vcone.visible=vcMat.uniforms.k.value>.02&&view!==0;
  for(const r of[...rings]){r.t+=dt;r.m.scale.setScalar(6+r.t*260);r.m.material.uniforms.a.value=Math.max(0,1-r.t/1.4);if(r.t>1.4){drop(r.m);rings.splice(rings.indexOf(r),1)}}}

