/* ---------- Ozean: Gerstner-Wellen auf einem Gitter, das der Kamera folgt ---------- */
/* Ersetzt die flache Wasserebene. Dichtes Gitter nahe der Kamera (ca. 3 m), nach außen bis 50 km gröber.
   Wellenhöhe: im Pazifik voll, in der Bucht und im Flachwasser schwächer (aus der Tiefenkarte). */
const OCEAN={wt:0};
{const NR=110,NA=200,R0=50000,KE=7.5,p=[],ix=[];p.push(0,0,0);
 for(let i=1;i<=NR;i++){const r=R0*(Math.exp(i/NR*KE)-1)/(Math.exp(KE)-1);for(let j=0;j<NA;j++){const a=j/NA*Math.PI*2;p.push(Math.cos(a)*r,Math.sin(a)*r,0)}}
 for(let j=0;j<NA;j++)ix.push(0,1+j,1+(j+1)%NA);
 for(let i=1;i<NR;i++)for(let j=0;j<NA;j++){const a=1+(i-1)*NA+j,b=1+(i-1)*NA+(j+1)%NA,c=1+i*NA+j,d=1+i*NA+(j+1)%NA;ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Array(p.length/3).fill(0).flatMap(()=>[0,0,1]),3));g.setIndex(ix);
 g.boundingSphere=new T.Sphere(V(),R0);water.geometry.dispose();water.geometry=g;
 const m=water.material,u=m.uniforms;Object.assign(u,{uWT:{value:0},uWDir:{value:0},uWaveK:{value:1},uWaveFar:{value:5000},uFoamK:{value:1}});
 m.vertexShader=m.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D depthMap,uCS;uniform vec2 dO,dS;varying vec3 vWN;varying float vCrest;\n'+SHADERS.gerstner)
  .replace('mirrorCoord = modelMatrix * vec4( position, 1.0 );',`vec4 wp0 = modelMatrix * vec4( position, 1.0 );
   vec4 dmv = texture2D(depthMap,(wp0.xz-dO)/dS);
   float wa = uWaveK * mix(1.0,.32,dmv.g) * (.2+.8*smoothstep(0.,.4,dmv.r)) * (1.0-smoothstep(uWaveFar*.35,uWaveFar,distance(wp0.xz,cameraPosition.xz)));
   wa*=.62+.76*texture2D(uCS,wp0.xz/9000.+vec2(uWT*.0021,uWT*.0013)).r;vec3 gN; float gc; vec3 gd = gerstner(wp0.xz, wa, gN, gc); wp0.xyz += gd; vWN = gN; vCrest = gc;
   mirrorCoord = wp0;`)
  .replace('vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );','vec4 mvPosition = viewMatrix * wp0;');
 m.fragmentShader=m.fragmentShader.replace('uniform vec3 waterColor;','uniform vec3 waterColor;varying vec3 vWN;varying float vCrest;uniform float uFoamK;')
  .replace('vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );','/* ruhigere Oberfläche: feine Riffel schwächer und mit der Entfernung flacher (gegen Flimmern und Muster), Wellennormale gedämpft */float fdN=1.-smoothstep(250.,3500.,distance(worldPosition.xyz,eye));float rip=.62*(.22+.78*fdN);vec3 surfaceNormal = normalize( vec3(noise.x*1.5*rip,noise.z,noise.y*1.5*rip) + vec3(vWN.x,0.,vWN.z)*.6*(.3+.7*fdN) );')
  .replace('float rf0 = 0.3;','float rf0 = 0.02;').replace('( sunColor * diffuseLight * 0.3 + scatter )','( sunColor * diffuseLight * 0.07 + scatter*1.35*clamp(dot(sunColor,vec3(.3,.5,.2))*.8+.05,.05,1.) )').replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);','( vec3( 0.02,0.04,0.05 ) + reflectionSample*vec3(.74,.84,.92) + reflectionSample * specularLight ), reflectance*.72);').replace('gl_FragColor = vec4( mix(outgoingLight,','fo=max(fo,smoothstep(.72,.98,vCrest)*uFoamK*.42*smoothstep(.2,.75,noise.y+noise.w*.5));gl_FragColor = vec4( mix(outgoingLight,');
 m.needsUpdate=true;/* weniger verzerrte Spiegelung: das Himmelsbild zerfällt nicht mehr in helle Schlieren */if(u.distortionScale)u.distortionScale.value=.8}
const WX_WAVE={morgen:.75,mittag:1,nebel:.55,abend:1.05,nacht:.9,regen:1.45,gewitter:1.9};
function oceanUp(dt){OCEAN.wt+=dt;const u=water.material.uniforms,q=(typeof GQ==='function')?GQ():{waves:1},w=G.windV||V(5,0,0),ws=w.length();
  u.uWT.value=OCEAN.wt;u.uWDir.value=Math.atan2(w.z,w.x);u.uWaveK.value=(q.waves||0)*(WX_WAVE[G.env]??1)*clamp(.45+ws/8,.4,1.6);u.uWaveFar.value=q.waves?(GQI()>=4?9000:5500):1;u.uFoamK.value=clamp((ws-3)/6,0,1)*(WX_WAVE[G.env]??1);
  const c=cam.position;water.position.x=Math.round(c.x/4)*4;water.position.z=Math.round(c.z/4)*4}

