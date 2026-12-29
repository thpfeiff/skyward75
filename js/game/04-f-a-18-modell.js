/* ---------- F/A-18-Modell ---------- */
const matJet=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:.12}),
 glassM=new T.MeshStandardMaterial({color:0x22323c,roughness:.03,metalness:.9,envMapIntensity:1.8,side:T.DoubleSide}),
 metalM=new T.MeshStandardMaterial({color:0x55585a,roughness:.32,metalness:.92,side:T.DoubleSide});
/* Oberfläche der eigenen Hornet (shaders/jet_surface.glsl). uJetInv bringt jeden Teil in das Koordinatensystem des Flugzeugs. */
const JETU={uDet:{value:1},uJetInv:{value:new T.Matrix4()}};
matJet.onBeforeCompile=sh=>{Object.assign(sh.uniforms,JETU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uJetInv;varying vec3 vJ;').replace('#include <project_vertex>','#include <project_vertex>\nvJ=(uJetInv*modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SHADERS.jetSurface).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nvec2 jsf=jetSurface(length(vViewPosition));diffuseColor.rgb*=jsf.x;roughnessFactor=clamp(roughnessFactor*jsf.y,.05,1.);')};
matJet.customProgramCacheKey=()=>'jet1';
function ell(top,bot,s,n=14){const F=[],ring=([z,w,h,y=0,b=.8])=>{const r=[];for(let k=0;k<n;k++){const a=k/n*6.2832,c=Math.cos(a),q=Math.sin(a);r.push([c*w,(q>0?q*h:q*h*b)+y,z])}return r};
  for(let i=0;i<s.length-1;i++){const A=ring(s[i]),B=ring(s[i+1]);for(let j=0;j<n;j++){const k=(j+1)%n;F.push([Math.sin((j+.5)/n*6.2832)>-.3?top:bot,A[j],A[k],B[k],B[j]])}}return F}
function part(F,m,x=0,y=0,z=0,sm=.3){const o=mesh(F,m,sm);o.position.set(x,y,z);return o}
function hinge(g,F,A,B,m=matJet){const o=new T.Object3D();o.position.set(...A);o.add(mesh(F.map(([c,...v])=>[c,...v.map(p=>[p[0]-A[0],p[1]-A[1],p[2]-A[2]])]),m,.3));g.add(o);
  const ax=V(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();if(Math.abs(ax.x)>Math.abs(ax.y)?ax.x<0:ax.y<0)ax.negate();const q=new T.Quaternion();let cur=0;return(a,dt)=>{cur+=clamp(a-cur,-2.2*(dt||1),2.2*(dt||1));o.quaternion.setFromAxisAngle(ax,cur)}}
function jet(lights){const g=new T.Group();const T1='#87919a',B1='#a8b0b6',D1='#5c656c',R1='#737c83',S={};
  const yW=x=>.02-(Math.abs(x)-1.9)/4.3*.14,zL=x=>.4+(Math.abs(x)-1.9)/4.3*2.15,zT=x=>5.3-(Math.abs(x)-1.9)/4.3*1.0;
  const W=[];for(const s of[-1,1]){const P=(x,dz=0,dy=0)=>[s*x,yW(x)+dy,dz];
    W.push([T1,[s*1.9,yW(1.9),zL(1.9)+.5],[s*6.2,yW(6.2),zL(6.2)+.5],[s*6.2,yW(6.2),zT(6.2)-.62],[s*1.9,yW(1.9),zT(1.9)-.62]],[D1,[s*6.1,yW(6.1)+.01,zL(6.1)+.5],[s*6.3,yW(6.2),zL(6.2)+.55],[s*6.3,yW(6.2),zT(6.2)],[s*6.1,yW(6.1)+.01,zT(6.1)-.62]]);
    const lef=[[1.95,6.15]],surf=(x0,x1,front)=>front?[[T1,[s*x0,yW(x0),zL(x0)+.03],[s*x1,yW(x1),zL(x1)+.03],[s*x1,yW(x1),zL(x1)+.5],[s*x0,yW(x0),zL(x0)+.5]]]:[[T1,[s*x0,yW(x0),zT(x0)-.62],[s*x1,yW(x1),zT(x1)-.62],[s*x1,yW(x1)-.02,zT(x1)],[s*x0,yW(x0)-.02,zT(x0)]]];
    const k=s<0?'L':'R';
    S['lef'+k]=hinge(g,surf(1.95,6.1,1),[s*1.95,yW(1.95),zL(1.95)+.5],[s*6.1,yW(6.1),zL(6.1)+.5]);
    S['flp'+k]=hinge(g,surf(1.95,4.15,0),[s*1.95,yW(1.95),zT(1.95)-.62],[s*4.15,yW(4.15),zT(4.15)-.62]);
    S['ail'+k]=hinge(g,surf(4.2,6.1,0),[s*4.2,yW(4.2),zT(4.2)-.62],[s*6.1,yW(6.1),zT(6.1)-.62]);
    S['stb'+k]=hinge(g,[[T1,[s*1.15,.08,6.1],[s*3.5,-.05,7.7],[s*3.5,-.05,8.95],[s*1.15,.08,9.15]],['#4a535a',[s*3.3,-.04,7.6],[s*3.52,-.05,7.7],[s*3.52,-.05,8.95],[s*3.3,-.04,8.97]]],[s*1.15,.06,7.9],[s*3.5,-.05,7.9]);
    /* Seitenleitwerk mit Seitenruder */
    g.add(mesh([[T1,[s*1.0,.55,3.9],[s*1.95,3.25,6.6],[s*1.98,3.25,7.35],[s*1.03,.55,6.9]],['#4a535a',[s*1.8,2.8,6.3],[s*1.95,3.25,6.6],[s*1.98,3.25,7.35],[s*1.83,2.8,7.15]]],matJet,.3));
    S['rud'+k]=hinge(g,[[T1,[s*1.03,.6,6.9],[s*1.93,3.0,7.3],[s*1.95,3.0,8.0],[s*1.05,.6,7.75]]],[s*1.03,.6,6.9],[s*1.93,3.0,7.3])}
  g.add(g.userData.body=part([...ell(R1,R1,[[-9.8,.04,.04],[-9.2,.3,.3],[-7.8,.52,.52,.04]]),
   ...ell(T1,B1,[[-7.8,.52,.52,.04],[-6,.7,.68,.1],[-4,.84,.8,.14],[-2.6,1.02,.84,.1],[-1,1.5,.84,.05],[1,1.82,.84],[4,1.78,.8],[6.4,1.58,.7],[8.1,1.32,.56]]),
   ...sym(T1,[.5,.2,-7.2],[1.95,.1,-1.6],[2.05,.08,.7],[.9,.22,.7]),...sym(B1,[.5,.1,-7.2],[1.95,0,-1.6],[2.05,-.02,.7],[.9,-.05,.7]),...W,
   ...box(B1,1.35,-.78,.4,.95,.8,3.6),...box(B1,-1.35,-.78,.4,.95,.8,3.6),...sym('#16191c',[.88,-.78,-1.41],[1.82,-.78,-1.41],[1.82,.02,-1.41],[.88,.02,-1.41]),
   ...sym('#2a2f33',[.25,-.86,-7.6],[.25,-.86,-7.0],[.25,-.6,-7.0],[.25,-.6,-7.6])],matJet));
  /* Luftbremse auf dem Rücken */
  S.brk=hinge(g,[[D1,[-.45,.87,.2],[.45,.87,.2],[.45,.9,1.9],[-.45,.9,1.9]]],[-.45,.87,.2],[.45,.87,.2]);
  g.add(g.userData.canopy=part(ell('#1f2c34','#1f2c34',[[-6.4,.04,.04,.6,.1],[-5.7,.4,.4,.6,.1],[-4.1,.5,.56,.6,.1],[-2.7,.34,.36,.6,.1],[-1.6,.04,.04,.55,.1]],16),glassM));
  const seat=mesh([...box('#2b2b2b',0,.55,-4.2,.5,.75,.5),...box('#2b2b2b',0,.85,-3.85,.55,.8,.15),...box('#4f5a40',0,.88,-4.0,.42,.36,.3)]);g.add(seat);g.userData.seat=seat;
  /* Pilot: Helm mit Visier, Sauerstoffmaske und Schlauch */{const hm=new T.MeshStandardMaterial({color:0xdcdcd4,roughness:.35,metalness:.05}),vm=new T.MeshStandardMaterial({color:0x14181c,roughness:.04,metalness:.9}),mm=new T.MeshStandardMaterial({color:0x5b6064,roughness:.6}),h=new T.Group();
   h.add(new T.Mesh(new T.SphereGeometry(.15,18,14),hm));const v=new T.Mesh(new T.SphereGeometry(.153,18,10,-Math.PI/2-.9,1.8,1.25,.6),vm);h.add(v);const m=new T.Mesh(new T.CylinderGeometry(.045,.07,.11,10).rotateX(Math.PI/2),mm);m.position.set(0,-.07,-.12);h.add(m);
   const tb=new T.Mesh(new T.TorusGeometry(.12,.016,6,12,1.6),mm);tb.position.set(.06,-.16,-.06);tb.rotation.set(0,1.2,0);h.add(tb);h.position.set(0,1.27,-3.95);seat.add(h);g.userData.helmet=h}
  for(const x of[-.56,.56]){const c=new T.Mesh(new T.CylinderGeometry(.5,.43,1.1,18,1,true).rotateX(Math.PI/2),metalM);c.position.set(x,-.02,8.55);g.add(c);
    for(let k=0;k<12;k++){const p=new T.Mesh(new T.PlaneGeometry(.2,1.05),metalM);const a=k/12*6.283;p.position.set(x+Math.cos(a)*.46,-.02+Math.sin(a)*.46,8.6);p.rotation.set(Math.PI/2,0,a+Math.PI/2);g.add(p)}
    const d=new T.Mesh(new T.CircleGeometry(.42,16),new T.MeshBasicMaterial({color:0x0c0c0c}));d.position.set(x,-.02,8.3);g.add(d)}
  for(const x of[-6.42,6.42])g.add(part(ell('#eeeeea','#d9d9d4',[[1.2,.02,.02],[1.7,.09,.09],[4.4,.09,.09],[4.6,.05,.05]],8),mat,x,-.12));
  const legs=mesh([...box('#d8dcdc',0,-2.4,-5.2,.22,2,.22),...box('#d8dcdc',1.55,-2.4,2.7,.24,1.9,.24),...box('#d8dcdc',-1.55,-2.4,2.7,.24,1.9,.24)]);g.add(legs);g.userData.legs=legs;
  {const tm=new T.MeshStandardMaterial({color:0x161718,roughness:.85}),hm=new T.MeshStandardMaterial({color:0xb9bec2,roughness:.4,metalness:.6});for(const[x,y,z,r,w]of[[.17,-2.2,-5.2,.28,.17],[-.17,-2.2,-5.2,.28,.17],[1.62,-2.08,2.7,.42,.3],[-1.62,-2.08,2.7,.42,.3]]){const t=new T.Mesh(new T.CylinderGeometry(r,r,w,18).rotateZ(Math.PI/2),tm);t.position.set(x,y,z);legs.add(t);const h=new T.Mesh(new T.CylinderGeometry(r*.55,r*.55,w+.02,12).rotateZ(Math.PI/2),hm);h.position.set(x,y,z);legs.add(h)}legs.add(mesh([...box('#d8dcdc',0,-2.25,-5.2,.36,.06,.06),...box('#d8dcdc',1.5,-2.1,2.7,.1,.08,.08),...box('#d8dcdc',-1.5,-2.1,2.7,.1,.08,.08)]))}
  {const HF=[];for(let k=0;k<11;k++)HF.push(...box(k%2?'#16181a':'#e9e7e0',0,-.06,.15+k*.29,.13-k*.004,.12,.29));HF.push(...box('#2a2c2e',0,-.2,3.35,.2,.22,.3),['#2a2c2e',[-.1,-.08,3.2],[.1,-.08,3.2],[.1,-.42,3.55],[-.1,-.42,3.55]],...box('#5c656c',0,.0,-.05,.34,.16,.5));const hk=hinge(g,HF.map(([c,...v])=>[c,...v.map(q=>[q[0],q[1]-.55,q[2]+7.15])]),[0,-.55,7.15],[1,-.55,7.15],matJet);S.hook=hk}
  if(lights){const nav=[[-6.35,-.1,3.3,'#ff3020'],[6.35,-.1,3.3,'#22ff66'],[1.98,3.2,8.05,'#ffffff'],[-1.98,3.2,8.05,'#ffffff']];for(const[x,y,z,c]of nav){const s=glow(c,1.6);s.position.set(x,y,z);g.add(s)}
    const ac=glow('#ff2a1a',2.2,{blink:[1.1,.12]});ac.position.set(0,1,1.5);g.add(ac);for(const x of[-6.4,6.4]){const s=glow('#ffffff',3,{blink:[1.6,.07,.5]});s.position.set(x,-.1,4.3);g.add(s)}
    const sl=new T.SpotLight(0xfff2dc,0,700,.32,.5,1.1);sl.position.set(0,-1.2,-5.4);sl.target.position.set(0,-6,-60);g.add(sl,sl.target);g.userData.land=sl;
    const ll=glow('#fff6e6',2.4);ll.position.set(0,-1.4,-5.4);g.add(ll);g.userData.ll=ll;
    /* Nachbrenner */
    const ab=new T.Group();g.add(ab);g.userData.ab=ab;
    for(const x of[-.56,.56]){for(const[r,l,core]of[[.5,11,0],[.32,4.8,1]]){const c=new T.Mesh(new T.CylinderGeometry(r,r*.18,l,28,1,true).rotateX(-Math.PI/2).translate(0,0,l/2),abMat(core));c.position.set(x,-.02,8.45);ab.add(c)}
      const h=glow('#ff9a40',3.2);h.position.set(x,-.02,8.8);ab.add(h);
      for(let k=0;k<7;k++){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:k<2?'#fff0c8':k<4?'#ffb050':'#ff6a28',transparent:true,depthWrite:false,blending:k<3?T.AdditiveBlending:T.NormalBlending,toneMapped:false,fog:false}));sp.position.set(x,-.02,9.1+k*1.45);sp.userData.s=(k<2?1.5:2.3-k*.2);ab.add(sp);abS.push(sp)}
      const md=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffffff',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));md.position.set(x,-.02,8.75);md.userData.s=1.3;ab.add(md);abS.push(md)}
    const hl=new T.PointLight(0xff9a50,0,70,2);hl.position.set(0,-1,12);ab.add(hl);g.userData.abl=hl}
  g.userData.S=S;shade(g);g.rotation.order='YXZ';return g}
const abU=[],abS=[];function abMat(core){const m=new T.ShaderMaterial({uniforms:{t:{value:0},k:{value:0},core:{value:core}},transparent:true,depthWrite:false,blending:T.NormalBlending,side:T.DoubleSide,
  vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;\n#include <logdepthbuf_vertex>\n}',
  fragmentShader:`#include <logdepthbuf_pars_fragment>
   uniform float t,k,core;varying vec2 vU;varying vec3 vN,vV;
   float h(float n){return fract(sin(n)*43758.5);}
   void main(){
   #include <logdepthbuf_fragment>
   float d=1.-vU.y,f=abs(dot(normalize(vN),normalize(vV))),a=vU.x*6.283;
    float fl=.82+.18*sin(t*53.+d*17.+a*3.)*sin(t*31.+a*5.);
    float dia=pow(max(0.,sin(d*31.4-1.2)),8.)*smoothstep(.75,.05,d);
    vec3 c=core>.5?mix(vec3(.75,.85,1.),vec3(1.,.75,.45),smoothstep(0.,.9,d)):mix(mix(vec3(1.,.82,.55),vec3(1.,.42,.12),smoothstep(0.,.45,d)),vec3(.55,.12,.05),smoothstep(.45,1.,d));
    c+=vec3(1.,.85,.6)*dia*(core>.5?0.:1.4);
    float al=k*pow(1.-d,core>.5?1.2:1.7)*pow(f,core>.5?.6:1.3)*fl*(core>.5?1.1:.75);
    gl_FragColor=vec4(min(c*1.15,vec3(1.)),clamp(al*1.5,0.,.95));}`});abU.push(m.uniforms);return m}


