/* ---------- Gelände-Details und Bäume ---------- */
/* Gelände: Farbvariation in drei Maßstäben (Busch- und Grasflecken), Fels an steilen Hängen (WebGL 2),
   Wolkenschatten kommen aus Modul 19b. */
{const gl2=R.capabilities.isWebGL2,ob=landMat.onBeforeCompile;landMat.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  { float n1=texture2D(uCS,vCW/820.).r*.65+texture2D(uCS,vCW/310.+.2).r*.35, n2=texture2D(uCS,vCW/190.+.37).r, n3=texture2D(uCS,vCW/38.+.71).r;
    float gr=clamp((diffuseColor.g-max(diffuseColor.r*.92,diffuseColor.b))*6.,0.,1.);
    vec3 c=diffuseColor.rgb;
    c=mix(c,vec3(.075,.105,.05)+c*.18,smoothstep(.44,.6,n1)*.9);            // dunkle Buschflächen (Chaparral)
    c=mix(c,c*vec3(1.2,1.07,.78),smoothstep(.5,.75,n2)*.55); // trockenes Gras
    c*=.8+.4*n3;
    ${gl2?`vec3 dn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));vec3 upv=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float sl=1.-abs(dot(dn,upv));
    c=mix(c,vec3(.36,.33,.3)*(.75+.5*n3),smoothstep(.42,.62,sl+(n2-.5)*.25));`:''}
    diffuseColor.rgb=c; }`)};landMat.customProgramCacheKey=()=>'land2';landMat.needsUpdate=true}

/* Baumarten: Monterey-Zypresse (Küste, Presidio), Eukalyptus (Presidio, Golden Gate Park), Küsten-Eiche (Hügel, Angel Island) */
const TREE={meshes:[],t:0};
function blob(r,sx,sy,sz,x,y,z,seed){const g=new T.SphereGeometry(r,9,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=Math.sin(a*3.1+seed)*Math.cos(c*2.7+seed*1.3)*.22+Math.sin(b*4.3+seed*2.1)*.14;p.setXYZ(i,a*sx*(1+n)+x,b*sy*(1+n*.7)+y,c*sz*(1+n)+z)}g.computeVertexNormals();return g}
/* Zylinder zwischen zwei Punkten als Geometrie (für zusammengefasste Figuren) */
function limbG(a,b,r1,r2,seg=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r2,r1,L,seg);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return g}
function mergeG(list){let n=0;const P=[],N=[],C=[];for(const[g0,col]of list){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,nn=g.attributes.normal,c=new T.Color(col).convertSRGBToLinear();for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nn.getX(i),nn.getY(i),nn.getZ(i));const v=.85+.3*Math.random();C.push(c.r*v,c.g*v,c.b*v)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const trunk=(h,r,col,lean=0)=>{const g=new T.CylinderGeometry(r*.7,r,h,7,1).translate(0,h/2,0);if(lean){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+p.getY(i)*lean)}g.computeVertexNormals();return[g,col]};
const SPEC={
 cypress:mergeG([trunk(6,.55,'#4a3a2c',.25),[blob(3.2,1.6,.55,1.1,1.4,7.2,0,1),'#2d3f25'],[blob(2.8,1.5,.5,1.2,-1.6,6.6,.6,2),'#334628'],[blob(2.6,1.4,.5,1,3.6,8,-.6,3),'#2a3b23'],[blob(2.2,1.2,.45,1,.2,9.1,.4,4),'#38502c'],[blob(2,1.2,.5,1,-3.2,7.6,-.4,5),'#2f4226']]),
 euca:mergeG([trunk(16,.45,'#b8b0a2',.04),[blob(2.6,.9,1.5,.9,.4,16,0,6),'#5d6e4c'],[blob(2.2,.9,1.3,.9,-1.2,13.5,.6,7),'#66775a'],[blob(2,.85,1.4,.85,1.3,19,-.4,8),'#56684a'],[blob(1.6,.9,1.2,.9,-.6,21.5,.3,9),'#617250']]),
 oak:mergeG([trunk(3,.5,'#4b3d2e',.1),[blob(3.4,1.3,.75,1.2,0,5,0,10),'#3d5230'],[blob(2.8,1.2,.7,1.1,2.6,4.4,1,11),'#44592f'],[blob(2.6,1.1,.7,1.2,-2.4,4.6,-1,12),'#3a4f2c'],[blob(2.2,1,.7,1,.6,6.6,-1.6,13),'#486134']])};
{const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}),U={uTT:{value:0}};
 mt.onBeforeCompile=sh=>{sh.uniforms.uTT=U.uTT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTT;').replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  { float ph=instanceMatrix[3].x*.013+instanceMatrix[3].z*.011; float k=max(0.,transformed.y-3.)*.012; transformed.x+=sin(uTT*1.3+ph)*k*transformed.y*.25+sin(uTT*3.7+ph*2.)*k*.15; transformed.z+=cos(uTT*1.1+ph)*k*transformed.y*.18; }
  #endif`)};mt.customProgramCacheKey=()=>'tree1';TREE.U=U;TREE.mat=mt;
 const L={cypress:[],euca:[],oak:[]};
 for(let k=0;k<160000&&L.cypress.length+L.euca.length+L.oak.length<14000;k++){const x=RX0+sr()*RWL*RS,z=RZ0+sr()*RHL*RS*.75,h=height(x,z);if(h<5)continue;const u=landUse(x,z,h);if(u!==2&&u!==4)continue;if(rwyZone(x,z,12)||aptArea(x,z))continue;if(fbm(x/300,z/300)<.42)continue;
   const sd=sdAt(x,z),[la,lo]=ll(x,z),presidio=la>37.785&&la<37.805&&lo>-122.48&&lo<-122.445,park=la>37.765&&la<37.775&&lo>-122.51&&lo<-122.452;
   const sp=sd<450&&sr()<.7?'cypress':(presidio||park)&&sr()<.55?'euca':u===4&&sr()<.6?'oak':sr()<.5?'cypress':'oak';L[sp].push([x,h-.6,z])}
 const o=new T.Object3D(),c=new T.Color();for(const sp in L){const A=L[sp],im=new T.InstancedMesh(SPEC[sp],mt,A.length);A.forEach(([x,y,z],k)=>{const s=.65+sr()*.8;o.position.set(x,y,z);o.scale.set(s,s*(.85+sr()*.4),s);o.rotation.y=sp==='cypress'&&sdAt(x,z)<600?-.6+sr()*.5:sr()*6.28;o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k,c.setRGB(.85+sr()*.3,.85+sr()*.3,.8+sr()*.25))});
   im.castShadow=true;im.receiveShadow=true;im.userData.full=A.length;S.add(im);TREE.meshes.push(im)}}
function treeLOD(){treeLevel=''}
const boats=[],movers=[],ESC_=[];
const wakeTex=new T.CanvasTexture(cv(128,(c,n)=>{const g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n);c.globalCompositeOperation='destination-in';const h=c.createLinearGradient(0,0,n,0);h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(.5,'rgba(0,0,0,1)');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(0,0,n,n)}));
function wake(o,w,l,z,op=.65){const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:wakeTex,transparent:true,depthWrite:false,opacity:op}));m.scale.set(w,1,l);m.position.set(0,.5,z+l/2);o.add(m);
  const b=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m.material);b.scale.set(w*.9,1,w*1.2);b.position.set(0,.5,-z*.95);b.rotation.y=Math.PI;o.add(b);return m}
const hullF=(pts,y0,y1,top,side)=>{const F=[],t=pts.map(p=>[p[0],y1,p[1]]),n=pts.length;for(let i=1;i<n-1;i++)F.push([top,t[0],t[i],t[i+1]]);for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];F.push([side,[a[0]*.82,y0,a[1]*.97],[b[0]*.82,y0,b[1]*.97],t[(i+1)%n],t[i]])}return F};
function navLights(o,h,l){const m=glow('#ffffff',2,{min:0.006});m.position.set(0,h,-l*.15);o.add(m);const a=glow('#ffffff',1.6,{min:0.005});a.position.set(0,h*.75,l*.45);o.add(a);
  const r=glow('#ff3020',1.4,{min:0.0045});r.position.set(-6,h*.45,-l*.1);o.add(r);const g=glow('#22ff66',1.4,{min:0.0045});g.position.set(6,h*.45,-l*.1);o.add(g)}
function warship(cruiser){const o=new T.Group(),HG='#7a868c',DG='#4b5458',DD='#3e4649';
  const L=cruiser?173:155,B=cruiser?8.4:10;
  o.add(mesh([...hullF([[0,-L/2],[B*.55,-L*.3],[B,-L*.05],[B*.95,L*.4],[B*.8,L/2],[-B*.8,L/2],[-B*.95,L*.4],[-B,-L*.05],[-B*.55,-L*.3]],-5,7,DG,HG)],mat,.4));
  const sup=cruiser?[[-6.5,-30,12,30],[-5,10,9,22],[-4,30,7,14]]:[[-7.5,-28,11,34],[-5.5,14,8,20]];
  const F=[];for(const[x0,z0,h,d]of sup){const w=-x0*2,y=7,z1=z0+d;F.push(...box(HG,0,y,z0+d/2,w,h,d,'#6c777c'));F.push(['#525c61',[x0,y+h,z0],[-x0,y+h,z0],[-x0*.8,y+h+1.5,z0+2],[x0*.8,y+h+1.5,z0+2]])}
  F.push(...box(HG,0,7,-L*.33,2.4,1.6,4),...box('#5d676c',0,8.6,-L*.33-2.5,.5,.5,6));/* Geschütz */
  F.push(...box('#4b5458',0,7.05,-L*.24,8,.25,7),...box('#4b5458',0,7.05,L*.3,8,.25,9));/* Startzellen */
  F.push(...box('#3a4246',0,7,L*.43,B*1.4,.2,16));/* Hubschrauberdeck */
  const mx=sup[0][1]+8;F.push(...box(HG,0,7+sup[0][2],mx,1.4,14,1.4),...box('#5d676c',0,7+sup[0][2]+9,mx,7,.5,.6),...box('#5d676c',0,7+sup[0][2]+5,mx,5,.5,.6));
  F.push(...box('#5b656a',0,7+sup[0][2]-2,mx+10,3.5,5,4,'#2c2f31'));
  o.add(mesh(F,mat));
  /* Radarpaneele am Aufbau */
  const pq=[];for(const s of[-1,1])pq.push([[s*(-sup[0][0]+.05),12,sup[0][1]+1],[s*(-sup[0][0]+.05),12,sup[0][1]+5],[s*(-sup[0][0]+.05),16,sup[0][1]+5],[s*(-sup[0][0]+.05),16,sup[0][1]+1]]);o.add(quads(pq,new T.MeshStandardMaterial({color:0x5f6a70,roughness:.5,side:T.DoubleSide})));
  const wn=[];for(let z=sup[0][1]+2;z<sup[0][1]+sup[0][3]-2;z+=3)for(const s of[-1,1])wn.push(wq(s*(-sup[0][0]+.06),7+sup[0][2]-3,z,1.2,1,1));o.add(quads(wn,winMat));
  navLights(o,7+sup[0][2]+14,L);wake(o,B*3.5,520,L/2);shade(o);return o}
function cargo(){const o=new T.Group(),L=190,B=15;o.add(mesh(hullF([[0,-L/2],[B*.7,-L*.38],[B,-L*.2],[B,L*.45],[B*.85,L/2],[-B*.85,L/2],[-B,L*.45],[-B,-L*.2],[-B*.7,-L*.38]],-6,9,'#5f3b33','#262f3a'),mat,.4));
  const F=[],C=['#b33a2a','#2d5f8a','#d39a2a','#3f7a4a','#8a8f94','#e5e2da','#6b2f5e'];for(let z=-L*.36;z<L*.3;z+=13)for(let x=-12;x<=12;x+=2.5){const h=2+((sr()*3)|0);for(let k=0;k<h;k++)if(sr()<.94)F.push(...box(C[(sr()*C.length)|0],x,9+k*2.6,z,2.4,2.5,12))}
  F.push(...box('#efece4',0,9,L*.4,24,14,12,'#d9d4c8'),...box('#efece4',0,23,L*.38,28,2.5,8),...box('#2b2b2b',0,23,L*.44,4,10,4,'#d33'));o.add(mesh(F,mat));
  const wn=[];for(let x=-10;x<=10;x+=2.4)for(const y of[13,17,20.5])wn.push(wq(x,y,L*.4-6.06,1.6,1.3));o.add(quads(wn,winMat));navLights(o,36,L);wake(o,40,420,L/2,.5);shade(o);return o}
function ferry(){const o=new T.Group(),L=120,B=11;o.add(mesh([...hullF([[0,-L/2],[B*.8,-L*.3],[B,0],[B,L*.45],[-B,L*.45],[-B,0],[-B*.8,-L*.3]],-4,5,'#3c3f42','#f2f2ee'),...box('#1f4f8a',0,3,0,B*2+.1,1.2,L*.88)],mat,.4));
  o.add(mesh([...box('#f4f4f0',0,5,6,B*1.8,9,L*.7,'#d8d8d4'),...box('#f4f4f0',0,14,-6,B*1.3,4,L*.3),...box('#1f4f8a',0,18,4,4,7,6,'#202020')],mat));
  const wn=[];for(let z=-L*.27;z<L*.4;z+=2.6)for(const s of[-1,1])for(const y of[6.5,9.8])wn.push(wq(s*(B*.9+.06),y,z,1.8,1.4,1));o.add(quads(wn,winMat));navLights(o,22,L);wake(o,34,360,L/2,.55);shade(o);return o}
function sub(){const o=new T.Group();o.add(part(ell('#1b1d1f','#1b1d1f',[[-55,.2,.2],[-52,2.6,2.2],[-40,5.2,4.6],[30,5.2,4.6],[45,3.2,2.8],[55,.4,.4]],14),mat,0,-3.6,0,.3));
  o.add(mesh([...box('#1d1f21',0,0,-22,2.2,7.5,9,'#191b1c'),...box('#1d1f21',0,4,-24,8,.3,2.4),...box('#2a2c2e',0,7.5,-23,.3,2.2,.3)],mat,.3));
  o.add(mesh([...box('#1b1d1f',0,-1,49,.3,5,4)],mat));wake(o,14,180,10,.45);const m=glow('#ffffff',1,{min:0.004});m.position.set(0,9.9,-23);o.add(m);return o}
/* Verband um die Truman (Träger bleibt in Position) */
for(const[x,z,h,c]of[[-1700,-700,.05,1],[1900,300,0,0],[800,-2800,.02,0],[-2400,1900,-.03,1]]){const w=warship(c);w.position.set(x,0,z);w.rotation.y=h;S.add(w);const bo={o:w,L:c?173:155,B:12,h:24,ph:sr()*6,home:[x,z,h]};boats.push(bo);ESC_.push(bo)}
/* Hubschrauber als Rettungswache neben dem Träger */
const heli=(()=>{const o=new T.Group();o.add(part([...ell('#7f8a90','#8f9aa0',[[-4.2,.1,.1,0],[-3.6,.9,.9],[-1,1.1,1.2,.1],[2,1.1,1.1,.2],[3.6,.45,.5,.6],[9.5,.2,.25,.9]])],mat));
  o.add(mesh([...box('#7f8a90',0,.9,10,.15,2.4,1.6),...box('#7f8a90',0,.8,8.7,3,.12,1),...box('#202224',0,1.4,-.2,1.6,.6,2.2),...box('#202224',-.8,-1.6,-2.5,.15,.6,.15),...box('#202224',.8,-1.6,-2.5,.15,.6,.15),...box('#202224',0,-1.6,8,.15,.6,.15)],mat));
  o.add(part(ell('#1d2a31','#1d2a31',[[-4,.05,.05,.15,.2],[-3.4,.75,.6,.15,.2],[-2,.9,.7,.15,.2]],10),glassM));
  const rot=new T.Group();rot.position.set(0,2.3,0);for(let k=0;k<4;k++){const b=new T.Mesh(new T.BoxGeometry(.5,.08,8.2).translate(0,0,4.1),new T.MeshStandardMaterial({color:0x222222}));b.rotation.y=k*Math.PI/2;rot.add(b)}
  const disc=new T.Mesh(new T.CircleGeometry(8.2,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.12,depthWrite:false}));rot.add(disc);o.add(rot);
  const tr=new T.Mesh(new T.BoxGeometry(.1,2.6,.2),new T.MeshStandardMaterial({color:0x222222}));tr.position.set(.3,2.2,10.2);o.add(tr);
  const a=glow('#ff2a1a',1.6,{blink:[1,.12],min:0.006});a.position.set(0,1.3,4);o.add(a);navLights(o,2,4);shade(o);o.userData={rot,tr};S.add(o);return o})();
/* Träger USS Harry S. Truman (CVN 75), Nimitz-Klasse: Winkeldeck um 9° gedreht, Landebahn liegt auf der Welt-Achse x=0 */
/* Maßstab nach Nimitz-Klasse: Flugdeck 332,8 × 76,8 m, Wasserlinie 317 × 40,8 m, Flugdeck rund 18 m über Wasser, Mast 65,5 m.
   Die Decksgeometrie ist in einem 85 m breiten Raster gezeichnet und wird quer auf 76,8 m skaliert; drehende Teile hängen an shipU (unverzerrt). */
const SKX=76.8/85,ship=new T.Group();ship.rotation.y=-.157;ship.position.set(15.5,0,-12);ship.scale.x=SKX;S.add(ship);ship.updateMatrixWorld(true);
const shipU=new T.Group();shipU.rotation.y=-.157;shipU.position.copy(ship.position);S.add(shipU);shipU.updateMatrixWorld(true);
/* Flugdeck-Umriss wie bei der Nimitz-Klasse: gerade Kanten und harte Ecken statt runder Linie.
   Bug schmal und stumpf, Steuerbord gerade mit den Aufzugsausbuchtungen, Heck eckig,
   Backbord: Aufzug 4 als Ausbuchtung hinten, lange gerade Kante des Winkeldecks bis zur spitzen Ecke
   vorn links, danach schräg und gerade zurück zum Bug. */
const DP=[[-8,-168],[10,-168],[18,-160],[26,-140],[32,-118],[35,-100],[38,-94],[38,-26],[35,-22],[35,58],[38,62],[38,90],[35,94],[35,140],[32,158],[28,166],
  [-30,166],[-34,161],[-36,146],[-37,128],[-44,126],[-44,103],[-41,100],[-44,40],[-47,-30],[-49.5,-104],[-46,-110],[-37,-122],[-28,-136],[-20,-152],[-13,-164]];
const HP=[[0,-172],[9,-158],[17,-130],[20.5,-90],[21,-20],[21,100],[19.5,140],[15,162],[-15,162],[-19.5,140],[-21,100],[-21,-20],[-20.5,-90],[-17,-130],[-9,-158]];HP.forEach(p=>p[0]*=22.6/21);/* Wasserlinienbreite 40,8 m nach Querskalierung */
function inPoly(x,z,Pg){let c=false;for(let i=0,j=Pg.length-1;i<Pg.length;j=i++){const[a,b]=Pg[i],[e,f]=Pg[j];if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c}return c}
const RWA=Math.atan(Math.tan(.157)/SKX),RW0=V(8/SKX,0,150),RWD=V(-Math.sin(RWA),0,-Math.cos(RWA));/* Landebahn im Schiffssystem */
const XM=-47,ZM=-170.67,PX=6;
const deckTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=2048;const g=c.getContext('2d');g.fillStyle='#4a4845';g.fillRect(0,0,512,2048);
  for(let k=0;k<26000;k++){const v=60+Math.random()*22|0;g.fillStyle=`rgba(${v+3},${v+1},${v-1},.35)`;g.fillRect(Math.random()*512,Math.random()*2048,1+Math.random()*2,1+Math.random()*2)}
  g.setTransform(PX,0,0,PX,-XM*PX,-ZM*PX);
  for(let k=0;k<40;k++){g.fillStyle=`rgba(20,20,22,${.08+Math.random()*.12})`;g.beginPath();g.ellipse(-40+Math.random()*75,-160+Math.random()*320,1+Math.random()*3,1+Math.random()*4,Math.random()*3,0,7);g.fill()}
  /* Deckrand */g.strokeStyle='rgba(230,230,225,.55)';g.lineWidth=.35;g.beginPath();DP.forEach(([x,z],i)=>{const k=.96;i?g.lineTo(x*k,z*.985):g.moveTo(x*k,z*.985)});g.closePath();g.stroke();
  /* Verzurrpunkte im 3-m-Raster (wie am Vorbild): dunkle Mulde mit hellem Rand */for(let x=-45;x<38;x+=3)for(let z=-164;z<166;z+=3)if(inPoly(x,z,DP)){g.fillStyle='rgba(120,118,112,.55)';g.fillRect(x-.24,z-.24,.48,.48);g.fillStyle='#23221f';g.fillRect(x-.16,z-.16,.32,.32)}
  /* Kennung am Bug, lesbar aus Anflugrichtung: kleiner (etwa 18 m), leicht abgetretene Farbe und vor den Katapultbahnen gemalt, damit Bahnen und Linien darüber sichtbar bleiben */g.save();g.translate(-1,-136);g.font='900 19px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=.6;g.strokeStyle='rgba(16,17,18,.75)';g.strokeText('75',0,0);g.fillStyle='rgba(232,230,222,.78)';g.fillText('75',0,0);g.restore();
  /* Aufzüge: orange gestrichelte Umrandung */const elev=(x0,z0,w,d)=>{g.strokeStyle='#e08a2a';g.lineWidth=.75;g.setLineDash([2,1.2]);g.strokeRect(x0,z0,w,d);g.setLineDash([]);g.strokeStyle='rgba(224,138,42,.55)';g.lineWidth=.25;g.strokeRect(x0+1,z0+1,w-2,d-2)};elev(22,-92,16,22);elev(22,-50,16,22);elev(22,66,16,22);elev(-44,104,14,22);
  /* Bugkatapulte */for(const x of[-9,7]){g.fillStyle='#2c2f31';g.fillRect(x-.3,-162,.6,92);g.strokeStyle='#e8e4da';g.lineWidth=.35;g.setLineDash([2.4,1.6]);for(const u of[-1.6,1.6]){g.beginPath();g.moveTo(x+u,-162);g.lineTo(x+u,-72);g.stroke()}g.setLineDash([]);g.fillStyle='#d8b03a';g.fillRect(x-.1,-74,.2,6)}
  /* Waist-Katapulte 3 und 4 */for(const[x,z,a,L]of[[-17,6,.09,95],[-29,1,.09,95]]){g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#2c2f31';g.fillRect(-.3,-L,.6,L-2);g.strokeStyle='#e8e4da';g.lineWidth=.35;g.setLineDash([2.4,1.6]);for(const u of[-1.6,1.6]){g.beginPath();g.moveTo(u,-L);g.lineTo(u,0);g.stroke()}g.setLineDash([]);g.fillStyle='#d8b03a';g.fillRect(-.1,-6,.2,6);g.strokeStyle='#d8b03a';g.lineWidth=.3;g.strokeRect(-3.6,4,7.2,4.6);g.restore()}
  /* Winkeldeck */g.save();g.translate(RW0.x,RW0.z);g.rotate(-RWA);
   g.fillStyle='rgba(30,32,34,.35)';for(let k=0;k<26;k++)g.fillRect(-1.5+Math.random()*3,-115+Math.random()*60,.4+Math.random()*.8,8+Math.random()*25);
   /* Landebahn: durchgehende gelbe Mittellinie, weiße Randlinien */g.fillStyle='#e2b23a';g.fillRect(-.38,-262,.76,262);g.fillStyle='#ecebe4';for(const u of[-12,12])g.fillRect(u-.22,-245,.44,245);
   for(let v=0;v>-235;v-=2){g.fillStyle=(v/2)%2?'#c9302c':'#ecebe4';g.fillRect(18,v-2,.7,2)}
   g.fillStyle='#ecebe4';g.fillRect(-12,-8,24,.6);
   g.restore();
  /* Gebrauchsspuren: Reifenabrieb in der Aufsetzzone, Öl- und Kerosinflecken, abgefahrene Laufwege (einmalig gemalt) */
  {const r=Math.random;g.save();g.translate(RW0.x,RW0.z);g.rotate(-RWA);for(let k=0;k<160;k++){const u=(r()-.5)*7.5,v=-160+r()*120,l=5+r()*24;g.strokeStyle=`rgba(16,16,18,${.07+r()*.2})`;g.lineWidth=.15+r()*.25;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+(r()-.5)*1.3,v-l/2,u+(r()-.5)*2.2,v-l);g.stroke()}g.restore();
   for(let k=0;k<90;k++){const x=(r()-.5)*70,z=-160+r()*320,rr=.5+r()*2.6,gr=g.createRadialGradient(x,z,0,x,z,rr);gr.addColorStop(0,`rgba(14,13,11,${.12+r()*.18})`);gr.addColorStop(1,'rgba(14,13,11,0)');g.fillStyle=gr;g.fillRect(x-rr,z-rr,2*rr,2*rr)}
   for(let k=0;k<1400;k++){const x=(r()-.5)*76,z=-165+r()*330;g.fillStyle=r()<.5?'rgba(255,255,250,.035)':'rgba(0,0,0,.05)';g.fillRect(x,z,.3+r()*.9,.3+r()*.9)}}
  const t=new T.CanvasTexture(c);t.anisotropy=8;t.encoding=T.sRGBEncoding;return t})();
const shipMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.12,side:T.DoubleSide});
function polyMesh(Pg,y,mat,uv){const sh=T.ShapeUtils.triangulateShape(Pg.map(([x,z])=>new T.Vector2(x,z)),[]),p=[],u=[];for(const tr of sh)for(const i of tr){const[x,z]=Pg[i];p.push(x,y,z);u.push((x-XM)/(512/PX),1-(z-ZM)/(2048/PX))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();return new T.Mesh(g,mat)}
{const deck=polyMesh(DP,DECK,new T.MeshStandardMaterial({map:deckTex,roughness:.88,metalness:.05,side:T.DoubleSide}));deck.receiveShadow=true;ship.add(deck);
 const F=[],HG='#6b757b',BL='#1c1f21';
 for(let i=0;i<DP.length;i++){const[a,b]=DP[i],[c,d]=DP[(i+1)%DP.length];F.push(['#3a4044',[a,DECK,b],[c,DECK,d],[c,DECK-1.9,d],[a,DECK-1.9,b]],/* hellgrauer Laufgang mit Geländer rund ums Deck */['#8f989c',[a,DECK-1.05,b],[c,DECK-1.05,d],[c*1.045,DECK-1.05,d*1.004],[a*1.045,DECK-1.05,b*1.004]],['#a3abaf',[a*1.045,DECK-1.05,b*1.004],[c*1.045,DECK-1.05,d*1.004],[c*1.045,DECK-.15,d*1.004],[a*1.045,DECK-.15,b*1.004]],['#30363a',[a*.985,DECK-2.6,b],[c*.985,DECK-2.6,d],[c*.985,DECK-2.3,d],[a*.985,DECK-2.3,b]])}
 for(let i=0;i<HP.length;i++){const[a,b]=HP[i],[c,d]=HP[(i+1)%HP.length];F.push([HG,[a,DECK-1.9,b],[c,DECK-1.9,d],[c,1.2,d*.95],[a,1.2,b*.95]],[BL,[a,1.2,b*.95],[c,1.2,d*.95],[c*.8,-10,d*.92],[a*.8,-10,b*.92]])/* Wasserlinie 317 m: Bug und Heck stehen über */}
 F.push(...box('#5d676d',0,DECK-14,-100,30,12,40));/* Bugunterbau */
 const hull=mesh(F,shipMat,.5);ship.add(hull);const under=polyMesh(DP,DECK-1.9,new T.MeshStandardMaterial({color:0x2e3438,roughness:.9,side:T.DoubleSide}));ship.add(under);
 /* Hangaröffnungen und Aufzugplattformen */const H=[];for(const[z0,z1]of[[-92,-70],[-50,-28],[66,88]])H.push([[22.64,6,z0],[22.64,6,z1],[22.64,DECK-3,z1],[22.64,DECK-3,z0]]);H.push([[-22.64,6,104],[-22.64,6,126],[-22.64,DECK-3,126],[-22.64,DECK-3,104]]);ship.add(quads(H,new T.MeshBasicMaterial({color:0x0b0c0d,side:T.DoubleSide})));
 const HW=[];for(let z=-150;z<150;z+=6)for(const s of[-1,1]){const x=s*22.63+(z<-120?s*(-2):0);if(Math.abs(z)<140&&!(z>-94&&z<-68)&&!(z>-52&&z<-26)&&!(z>64&&z<90))HW.push(wq(x,DECK-6,z,1.1,.8,1))}ship.add(quads(HW,winMat));
 /* Kommandoinsel nach Nimitz-Vorbild: Unterbau, Flaggbrücke, Navigationsbrücke mit Nocken und geneigten Scheiben, verglaster Flugleitstand (Pri-Fly) achtern-backbord, Dachplattform */
 const IG='#7c878c',IL='#8f999e',ID='#6c767b',IF=[
   ...box(IG,32,DECK,29,10,11,46,IL),...box(ID,32,DECK+11,28.5,9.2,6,43,IL),...box(IG,32,DECK+17,25.5,10,3.8,37,IL),
   ...box(IG,32,DECK+20.8,16.5,12.8,3.8,19,'#858f94'),...box(ID,31,DECK+24.6,19,8,3.4,22,IL),...box(IG,30.9,DECK+24.6,38,10.2,4,16,'#858f94'),
   ...box(IL,32,DECK+28.6,27,7,1.4,34,'#9aa3a8'),
   /* senkrechte Rippen und Rohrleitungen am Unterbau */...[10,16,22,28,34,40,46].flatMap(z=>[...box('#69737a',26.95,DECK+.5,z,.12,16,.35),...box('#69737a',37.05,DECK+.5,z,.12,16,.35)]),
   /* Türen und Niedergänge */...box('#3d454a',26.92,DECK,12,.08,2.1,1.1),...box('#3d454a',26.92,DECK,40,.08,2.1,1.1),...box('#3d454a',37.08,DECK,24,.08,2.1,1.1),...box('#5a646a',26.4,DECK+5,34,1.1,.12,6),...box('#5a646a',26.4,DECK+11,20,1.1,.12,6),
   /* Gelände der Galerien */...box('#a3abaf',26.3,DECK+12.1,28.5,.06,.9,43),...box('#a3abaf',37.7,DECK+12.1,28.5,.06,.9,43),...box(ID,26.8,DECK+12,28.5,1.2,.12,43),...box(ID,37.2,DECK+12,28.5,1.2,.12,43),
   ...box('#5c666b',33,DECK,6,4,3,4),...box('#c9a227',20,DECK,-10,2.6,1.6,4.5,'#c9a227'),...box('#c9a227',16,DECK,110,2.4,1.5,4.2),...box('#3d4549',34,DECK,90,4,6,9,'#c9a227')];
 const isl=mesh(IF,shipMat,.3);ship.add(isl);
 const IW=[],sl=(x0,x1,y0,y1,z0,z1,lean)=>[[x0,y0,z0],[x1,y0,z1],[x1+lean[0],y1,z1+lean[1]],[x0+lean[0],y1,z0+lean[1]]];
 /* Bullaugen Unterbau */for(const y of[DECK+3.4,DECK+7.6,DECK+13.4])for(let z=9;z<50;z+=2.6)IW.push(wq(26.97,y,z,.7,.7,1),wq(37.03,y,z,.7,.7,1));
 /* Fensterband Flaggbrücke */for(let z=8.4;z<43.5;z+=1.55)IW.push(wq(26.97,DECK+18.6,z,1.2,1.4,1),wq(37.03,DECK+18.6,z,1.2,1.4,1));
 /* Navigationsbrücke: geneigte Frontscheiben, Seitenfenster, Nocken */for(let x=26.2;x<37.9;x+=1.45)IW.push(sl(x,x+1.25,DECK+21.6,DECK+24,6.98,6.98,[0,-.6]));for(let z=8.2;z<25.5;z+=1.5)IW.push(wq(25.58,DECK+21.6,z,1.25,2.3,1),wq(38.42,DECK+21.6,z,1.25,2.3,1));
 /* Flugleitstand: große, nach außen geneigte Scheiben zum Winkeldeck und nach achtern */for(let z=30.6;z<45.6;z+=1.5)IW.push(sl(25.78,25.78,DECK+25.2,DECK+28.2,z,z+1.35,[-.6,0]));for(let x=26.2;x<35.8;x+=1.5)IW.push(sl(x,x+1.35,DECK+25.2,DECK+28.2,46.02,46.02,[0,.5]));
 for(let z=8.4;z<29.5;z+=1.6)IW.push(wq(26.98,DECK+25.4,z,1.1,1.4,1));ship.add(quads(IW,winMat));
 /* Radarkuppeln (SATCOM) und kleine Kuppeln */{const dm=new T.MeshStandardMaterial({color:0xe9e9e3,roughness:.55});for(const[x,y,z,r]of[[29.2,30,36,1.55],[34.8,30,36,1.55],[32,30,14,.95],[29.5,30,44,.8],[34.5,30,44,.8]]){const d=new T.Mesh(new T.SphereGeometry(r,14,10),dm);d.position.set(x,DECK+y+r*.7,z);d.scale.x=1/SKX;ship.add(d);const st=mesh(box('#8a9399',x,DECK+y,z,.4,r*.6,.4),shipMat);ship.add(st)}}
 /* SPS-48E: großes, nach hinten geneigtes Planar-Radar auf dem vorderen Mast (drehend) */
 const pa=document.createElement('canvas');pa.width=pa.height=128;{const c=pa.getContext('2d');c.fillStyle='#8f989d';c.fillRect(0,0,128,128);c.strokeStyle='#5f686d';c.lineWidth=2;for(let k=4;k<128;k+=9){c.beginPath();c.moveTo(k,0);c.lineTo(k,128);c.stroke()}c.strokeStyle='#7a8388';c.lineWidth=1;for(let k=6;k<128;k+=6){c.beginPath();c.moveTo(0,k);c.lineTo(128,k);c.stroke()}}
 const rd1=new T.Group();rd1.position.set(32*SKX,DECK+42.5,22);{const arr=new T.Mesh(new T.BoxGeometry(5.4,5.4,.45),[shipMat,shipMat,shipMat,shipMat,new T.MeshStandardMaterial({map:new T.CanvasTexture(pa),roughness:.7,metalness:.3}),new T.MeshStandardMaterial({color:0x6f797e,roughness:.8})]);
  for(const m of [arr.material[4],arr.material[5]])m.color&&m.color.convertSRGBToLinear();arr.material=[arr.material[5],arr.material[5],arr.material[5],arr.material[5],arr.material[4],arr.material[5]];arr.rotation.x=-.32;arr.position.y=.2;rd1.add(arr);
  rd1.add(mesh([...box('#5f686d',0,-3,0,.8,1.4,.8),...box('#6f797e',0,-1.8,.9,1.6,.5,1.2)],shipMat))}shipU.add(rd1);
 /* SPS-49: gewölbte Gitterantenne auf dem achteren Mast (drehend) */
 const ga=document.createElement('canvas');ga.width=ga.height=128;{const c=ga.getContext('2d');c.clearRect(0,0,128,128);c.strokeStyle='#c4cbce';c.lineWidth=3;for(let k=2;k<128;k+=8){c.beginPath();c.moveTo(k,0);c.lineTo(k,128);c.stroke();c.beginPath();c.moveTo(0,k);c.lineTo(128,k);c.stroke()}c.lineWidth=6;c.strokeRect(2,2,124,124)}
 const rd2=new T.Group();rd2.position.set(32*SKX,DECK+40.5,40);{const gt=new T.CanvasTexture(ga);gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set(4,1);const cyl=new T.Mesh(new T.CylinderGeometry(6,6,3,18,1,true,-.5,1).translate(0,0,-6),new T.MeshStandardMaterial({map:gt,alphaTest:.4,transparent:false,side:T.DoubleSide,roughness:.6,metalness:.4}));rd2.add(cyl);
  rd2.add(mesh([...box('#8a9499',0,-1.6,-.4,.3,1.6,.3),...box('#8a9499',0,-.2,-1.6,.25,.25,3.2)],shipMat))}shipU.add(rd2);ship.userData.radar=[rd1,rd2];
 for(const s of[-1,1]){const l=label('75',10,10,'900 330px "Arial Narrow",Arial,sans-serif');l.position.set(s<0?26.96:37.04,DECK+8,19);l.rotation.y=s*Math.PI/2;ship.add(l)}
 const nm=label('HARRY S. TRUMAN',34,34,'800 48px Arial,sans-serif','#e9e6de','#1a1a1a');nm.position.set(0,DECK-7,162.2);ship.add(nm);
 /* Strahlabweiser: klappen hoch, wenn ein Jet auf dem Katapult steht (siehe CATS[i].jbd) */
 /* Kielwasser und Bugwelle */{const w=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:wakeTexC(),transparent:true,depthWrite:false,opacity:.7}));w.scale.set(95,1,1300);w.position.set(0,.6,162+650);ship.add(w);
   const b=w.clone();b.scale.set(60,1,70);b.position.set(0,.6,-150);b.rotation.y=Math.PI;ship.add(b)}
 shade(ship);ship.traverse(o=>{if(o.isMesh&&o.material===winMat)o.castShadow=false})}
function wakeTexC(){return new T.CanvasTexture(cv(128,(c,n)=>{const g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n);c.globalCompositeOperation='destination-in';const h=c.createLinearGradient(0,0,n,0);h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(.5,'rgba(0,0,0,1)');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(0,0,n,n)}))}
/* Weltfeste Teile entlang der Landebahn (x=0): Fangseile, Leuchtlinse, Befeuerung */
const deckW=new T.Group();S.add(deckW);ship.updateMatrixWorld(true);
const toW=(x,y,z)=>ship.localToWorld(V(x,y,z));
/* Katapult 1 (Steuerbord-Bug): Startplatz, Richtung entlang der Schiffsachse, Ende der Startstrecke */
/* Vier Katapulte wie bei der Nimitz-Klasse: 1 und 2 am Bug, 3 und 4 auf dem Winkeldeck (Waist), leicht nach Backbord gerichtet.
   Werte im Schiffsraster: Start, Richtung a (Rad nach Backbord), Hublänge L; Welt-Richtung, Startpunkt und Kurs werden daraus berechnet. */
const CATS=[[7,-80,0,84],[-9,-80,0,84],[-17,6,.09,95],[-29,1,.09,95]].map(([x,z,a,L],i)=>{const p0=toW(x,0,z),p1=toW(x-Math.sin(a)*L,0,z-Math.cos(a)*L),dir=p1.clone().sub(p0).normalize();
  return {n:i+1,x,z,a,L:p1.distanceTo(p0),acc:44,dir,start:p0,yaw:Math.atan2(-dir.x,-dir.z),jbd:null,busy:0}});
for(const c of CATS){const j=new T.Group(),pl=mesh(box('#596369',0,0,0,7,.3,4.4,'#6b757b'));pl.position.z=2.2;j.add(pl);const sx=c.x-Math.sin(c.a)*-(14),sz=c.z+Math.cos(c.a)*14;j.position.set(sx,DECK+.05,sz);j.rotation.y=c.a;j.userData.up=0;ship.add(j);c.jbd=j}
let CAT1=CATS[0];const catSel=()=>CAT1=CATS[clamp((opt.cat||1)-1,0,3)];
{for(const z of[40,54,68,82]){const w=new T.Mesh(new T.CylinderGeometry(.09,.09,30,6).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:0x18191a,roughness:.5,metalness:.6}));w.position.set(0,DECK+.25,z);deckW.add(w);for(const x of[-15,15]){const s=mesh(box('#c9a227',x,DECK,z,.8,.4,.8));deckW.add(s)}}
 for(let i=0;i<DP.length;i++){const[a,b]=DP[i],[c,d]=DP[(i+1)%DP.length],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/9));for(let k=0;k<n;k++){const s=glow(i===11?'#ff3a24':'#ffd9a6',.9,{min:0.016,day:.3});s.position.set(a+(c-a)*k/n,DECK+.5,b+(d-b)*k/n);ship.add(s)}}
 for(let z=-90;z<136;z+=8){const s=glow('#ffffff',.55,{min:0.007,day:.3});s.position.set(0,DECK+.4,z);deckW.add(s)}for(const x of[-12,12])for(let z=-60;z<136;z+=10){const s=glow('#9fd0ff',.7,{min:0.008,day:.3});s.position.set(x,DECK+.4,z);deckW.add(s)}
 for(let y=DECK-1;y>DECK-16;y-=1.6){const s=glow(y>DECK-6?'#ffb030':'#ff3a24',1.6,{min:0.011,day:.4});s.position.set(0,y,toW(RW0.x,0,163).z+1);deckW.add(s)}
 const mb=glow('#ff2a1a',1.8,{blink:[1.2,.5]});mb.position.set(32,DECK+44,22);ship.add(mb);
 const fl=new T.SpotLight(0xfff0d8,0,420,.85,.6,1);fl.position.set(26,DECK+30,30);fl.target.position.set(0,DECK,60);ship.add(fl,fl.target);ship.userData.flood=fl;
 const LX=-26,LZ=46;deckW.add(mesh(box('#3a4246',LX,DECK,LZ,2,6,1.4)));for(const x of[-2.6,-1.8,1.8,2.6]){const s=glow('#30ff70',2.4,{day:1,min:0.015});s.position.set(LX+x,DECK+4,LZ+.8);deckW.add(s)}
 const ball=glow('#ffb020',3,{day:1,min:0.02});ball.position.set(LX,DECK+4,LZ+.8);deckW.add(ball);ship.userData.ball=ball}
const parkedPlanes=[];
for(const[x,z,a]of[[27.6,-128,.35],[29,-110,.35],[30.5,-92,.35],[-40,42,-2.5],[-41,62,-2.5],[28,96,-.9],[28,116,-.9],[26,134,-.9]]){const j=jet(false);j.position.copy(toW(x,DECK+2.5,z));j.rotation.y=ship.rotation.y+a;parkedPlanes.push(j);S.add(j)}
/* Trägerdetails */
{const F=[],IG='#7c878c',D='#4e575c';
 /* Nocken der Navigationsbrücke: Schanzkleid */F.push(...box('#6c767b',25.2,DECK+20.8,16.5,.9,1.1,19),...box('#6c767b',38.8,DECK+20.8,16.5,.9,1.1,19));
 /* Gittermast */const lat=(x,z,y0,h,w)=>{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])F.push(...box('#8a9399',x+a*w/2,y0,z+b*w/2,.22,h,.22));for(let y=y0+1.5;y<y0+h;y+=2.2){F.push(...box('#8a9399',x,y,z-w/2,w,.14,.14),...box('#8a9399',x,y,z+w/2,w,.14,.14),...box('#8a9399',x-w/2,y,z,.14,.14,w),...box('#8a9399',x+w/2,y,z,.14,.14,w))}};
 lat(32,22,DECK+30,9,2.6);lat(32,40,DECK+30,6,1.8);F.push(...box('#8a9399',32,DECK+39,22,10,.3,.5),...box('#8a9399',32,DECK+36,22,7,.3,.5));
 for(const[x,z,h]of[[29,26,6],[35,26,5],[30.5,42,7],[33.5,44,4],[32,19,5]])F.push(...box('#9aa3a8',x,DECK+30,z,.09,h,.09));
 /* Antennenmasten an der Deckkante (geklappt aufrecht) */for(const[x,z]of[[37.5,-60],[37.5,-20],[-46,-40],[-44,10],[38,40],[36.5,100],[-36,96]])F.push(...box('#9aa3a8',x,DECK-1,z,.18,9,.18));
 /* Rettungsinseln-Container an den Galerien */for(let z=-120;z<140;z+=3.2){for(const s of[-1,1]){const pt=s>0?36.6:-(z>-60&&z<40?45.6:z<-60?38:30);if(Math.abs(z)<130)F.push(...box('#e8e6de',pt+s*.6,DECK-3.3,z,.9,.9,1.5,'#d4d1c8'))}}
 /* Anker am Bug */for(const s of[-1,1])F.push(...box('#1d1f21',s*12.2,13,-148,.4,2.4,2.4),...box('#2b2e30',s*12.4,14.2,-148,.25,.25,4.6));
 /* Phalanx: siehe 27b-bordverteidigung.js */
 /* Mastspitze mit Antennen: 65,5 m über der Wasserlinie */F.push(...box('#9aa3a8',32,DECK+36,40,.16,11.5,.16),...box('#9aa3a8',32,DECK+44,40,2.2,.1,.1));
 ship.add(mesh(F,shipMat,.3));
 for(const[x,z]of[[-39,-110],[33,-128],[-22,152],[30,150]]){const d=new T.Mesh(new T.SphereGeometry(.85,14,10,0,6.3,0,1.7),new T.MeshStandardMaterial({color:0xf0f0ea,roughness:.5}));d.position.set(x,DECK-.4,z);ship.add(d);const b=new T.Mesh(new T.CylinderGeometry(.08,.08,1.6,6).rotateX(Math.PI/2),metalM);b.position.set(x,DECK-.9,z-1.2);ship.add(b)}
 const rd=ship.userData.radar[0];rd.rotation.order='YXZ';rd.children[0].rotation.x=-.3}
/* E-2 Hawkeye */
function hawkeye(){const g=new T.Group(),W='#c9cdd0',G2='#9aa0a4';g.add(part([...ell(W,G2,[[-8.6,.1,.1],[-8,.8,.8],[-5.6,1.15,1.25],[3,1.15,1.25],[6.5,.6,.7,.3],[8.4,.2,.3,.5]],14),
  ...sym(W,[1,1.25,-2.2],[12.3,1.2,-1.6],[12.3,1.2,.4],[1,1.25,1]),...sym(W,[0,1,6.6],[3.9,1,7.2],[3.9,1,8.6],[0,1,8.6]),...sym(G2,[3.9,1,7.2],[3.9,3.4,7.6],[3.9,3.4,8.7],[3.9,-.3,8.6]),...sym(G2,[1.4,1,7.2],[1.4,3,7.6],[1.4,3,8.6],[1.4,-.2,8.6])],mat));
  for(const x of[-3.7,3.7]){g.add(part(ell(G2,G2,[[-3.6,.15,.15],[-3,.6,.7],[1.5,.55,.6],[2.4,.15,.2]],10),mat,x,.9,-2.2));const pr=new T.Mesh(new T.CircleGeometry(2.1,20),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));pr.position.set(x,.9,-5.95);g.add(pr)}
  const dm=new T.Mesh(new T.CylinderGeometry(3.65,3.65,.75,32),new T.MeshStandardMaterial({color:0xdcdcd6,roughness:.5}));dm.position.set(0,3.1,1.3);g.add(dm);const dl=new T.Mesh(new T.CylinderGeometry(3.66,3.66,.12,32),new T.MeshStandardMaterial({color:0x1b1d1f}));dl.position.set(0,3.1,1.3);g.add(dl);
  g.add(mesh([...box(G2,-1.3,1.2,.5,.25,1.6,1.2),...box(G2,1.3,1.2,.5,.25,1.6,1.2),...box('#202224',0,-2.1,-6.4,.4,.6,.6),...box('#202224',2,-2.1,0,.6,.8,.8),...box('#202224',-2,-2.1,0,.6,.8,.8),...box('#d8dcdc',0,-1.5,-6.4,.15,.6,.15),...box('#d8dcdc',2,-1.3,0,.2,1.3,.2),...box('#d8dcdc',-2,-1.3,0,.2,1.3,.2)]));
  shade(g);return g}
/* Seahawk-Hubschrauber (geparkt) */
/* MH-60S Seahawk: Rumpf als Ellipsenschnitte (Nase vorn = -z), Cockpitverglasung, Kabine mit Schiebetür und Fenstern, zwei Triebwerke,
   Heckausleger mit Pylon und Heckrotor rechts, Höhenleitwerk, Hauptfahrwerk vorn, Spornrad, vier Rotorblätter mit Hub; Navy-Grau, Kennung NAVY */
function seahawk(){const g=new T.Group(),GR='#6c767c',GL='#7b858b',DK='#2a2e31';
 g.add(part(ell(GL,GR,[[-4.75,.12,.12,.15],[-4.5,.55,.55,.1],[-4.0,.9,.95,.05],[-3.2,1.08,1.1,.05],[-2,1.18,1.15,.05],[1.5,1.2,1.15,.05],[2.8,1.05,1.0,.12],[3.6,.62,.62,.5],[6,.34,.38,.8],[8.6,.24,.3,.95],[9.4,.2,.26,1.0]],16),mat));
 /* Verglasung Cockpit und Kinnfenster */g.add(part(ell('#1d2a31','#1d2a31',[[-4.6,.1,.1,.35,.1],[-4.3,.5,.5,.4,.1],[-3.7,.86,.72,.4,.1],[-2.9,1.0,.78,.38,.1]],14),glassM));
 const F=[];
 /* Triebwerke und Dachverkleidung */F.push(...box(GR,0,1.05,0,1.5,.35,4.2,GL));for(const x of[-.62,.62])F.push(...box(GL,x,1.35,.6,.62,.55,2.8,'#868f95'),...box(DK,x,1.48,2.05,.42,.3,.12));
 F.push(...box(DK,0,1.4,-.4,.32,.9,.32),...box('#3a3f42',0,2.12,0,.5,.26,.5));
 /* Kabinentür rechts (Schiebetür), Fenster beidseitig, Cockpittüren */for(const s of[-1,1]){F.push(...box(s>0?'#5f686e':GR,s*1.17,-.55,-.3,.04,1.25,1.55),...box('#1a2328',s*1.18,.1,-.3,.03,.42,.58),...box('#1a2328',s*1.19,.12,1.0,.03,.36,.5),...box('#1a2328',s*1.1,.02,-2.55,.03,.5,.62))}
 /* Stummelflügel mit Rettungswinde rechts */F.push(...box(GR,1.2,.75,-.85,.6,.12,.25),...box(DK,1.45,.55,-.85,.2,.25,.25));
 /* Heckpylon, Heckrotornabe, Höhenleitwerk (rechts tief) */F.push(...box(GL,0,.95,9.7,.22,2.9,1.3,'#868f95'),...box(GR,0,3.4,9.6,.2,.25,.9),...box(DK,.18,2.95,10.2,.2,.3,.3));
 F.push(...box(GR,1.25,.95,9.4,2.5,.08,.75),...box(GR,-.35,.95,9.4,.7,.08,.6));
 /* Fahrwerk: Hauptfahrwerk vorn an Streben, Spornrad hinten */for(const s of[-1,1])F.push(...box(DK,s*1.0,-1.78,-1.55,.12,1.45,.12),...box(DK,s*.62,-1.0,-1.55,.8,.08,.1),...box(DK,s*.75,-1.7,-1.25,.08,.9,.08));F.push(...box(DK,0,-1.86,7.9,.1,1.9,.1));
 /* Positions- und Blitzlichter */F.push(...box('#c42a22',-1.2,.3,-2,.06,.08,.12),...box('#2a9c3a',1.2,.3,-2,.06,.08,.12));
 g.add(mesh(F));
 g.add(new T.Mesh(mergeG([[-1.0,-1.77,-1.55,.33],[1.0,-1.77,-1.55,.33],[0,-1.88,7.9,.22]].map(([x,y,z,r])=>[new T.CylinderGeometry(r,r,.22,10).rotateZ(Math.PI/2).translate(x,y,z),'#18191a'])),mat));
 /* Kennung NAVY am Heckausleger */for(const s of[-1,1]){const l=label('NAVY',3.4,1.1,'900 160px Arial','#1b1d1f','rgba(0,0,0,0)');l.position.set(s*.42,.95,5.2);l.rotation.y=s*Math.PI/2;g.add(l)}
 /* Hauptrotor: Nabe und vier Blätter mit leichter Durchbiegung */const rot=new T.Group();rot.position.y=2.3;const bm=new T.MeshStandardMaterial({color:new T.Color(0x26282a).convertSRGBToLinear(),roughness:.6});
 {const L=[[new T.CylinderGeometry(.42,.42,.28,10),'#26282a']];for(let k=0;k<4;k++){const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(.025,.5+k*Math.PI/2,0,'YXZ'));L.push([new T.BoxGeometry(.53,.07,7.8).translate(0,0,4.2).applyMatrix4(m),'#26282a'],[new T.BoxGeometry(.54,.075,.35).translate(0,0,8).applyMatrix4(m),'#d8c23a'])}rot.add(new T.Mesh(mergeG(L),mat))}
 g.add(rot);g.userData.rotor=rot;
 /* Heckrotor: vier Blätter rechts am Pylon */const trr=new T.Group();trr.position.set(.32,2.95,10.2);trr.add(new T.Mesh(mergeG([0,1,2,3].map(k=>[new T.BoxGeometry(.06,1.6,.22).translate(0,.8,0).applyMatrix4(new T.Matrix4().makeRotationX(k*Math.PI/2)),'#26282a'])),mat));g.add(trr);g.userData.trot=trr;
 shade(g);return g}
for(const[x,z,a]of[[30,72,-.6]]){const h=hawkeye();h.position.copy(toW(x,DECK+2.4,z));h.rotation.y=ship.rotation.y+a;S.add(h)}
for(const[x,z,a]of[[-30,120,2.2],[-24,140,2.4]]){const h=seahawk();h.position.copy(toW(x,DECK+2.1,z));h.rotation.y=ship.rotation.y+a;S.add(h)}
/* Deckspersonal in Westenfarben: gelb (Lotsen), grün (Katapult/Fangseil), rot (Waffen), braun (Plane Captain), lila (Treibstoff), weiß (Sicherheit), blau (Schlepper) */
const CREW=[];let crewIM=null,crewIM2=null;
{const C=['#f2c230','#3f9b46','#c8352b','#7a4e2a','#7a3f9b','#ecebe4','#2f63b5'];
 const spots=[[20,-140],[22,-124],[20,-106],[-1,-150],[17,-150],[-1,-70],[16,-77],[30,60],[28,64],[24,90],[24,108],[22,128],[-44,-50],[-44,-12],[-34,24],[-36,50],[-20,96],[-30,108],[33,-40],[30,-44],[34,-80],[16,-60],[-1,-112],[18,-116],[-44,6],[-22,130],[20,140],[22,40]];
 /* eine Figur, Weste und Helm (cranial) weiß, über Instanzfarbe eingefärbt: alle Figuren in einem Zeichenaufruf */
 /* Figur in zwei Teilen: Trikot, Schwimmweste, Ärmel und Helm (cranial) in Westenfarbe; Hose, Stiefel, Gesicht, Brille, Reflexstreifen neutral */
 /* Sicherheitsabstand: keine Figur auf den Katapultbahnen (±12 m, dazu 25 m hinter dem Startpunkt für Strahlabweiser und Abgas),
    im Landebereich des Winkeldecks (±16 m) oder auf den Bahnen der Läufer dorthin; zu nahe Plätze werden seitlich an den Rand verschoben */
 const segD=(x,z,ax,az,bx,bz)=>{const ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/L2));return Math.hypot(x-ax-ex*t,z-az-ez*t)};
 const LANES=[[7,-80,0,84],[-9,-80,0,84],[-17,6,.09,95],[-29,1,.09,95]].map(([x,z,a,L])=>[x,z+25,x-Math.sin(a)*L,z-Math.cos(a)*L,12]);
 LANES.push([RW0.x,RW0.z+10,RW0.x+RWD.x*262,RW0.z+RWD.z*262,16]);
 const deckSafe=(x,z)=>inPoly(x,z,DP)&&inPoly(x+2.5,z,DP)&&inPoly(x-2.5,z,DP)&&inPoly(x,z+2.5,DP)&&inPoly(x,z-2.5,DP)&&LANES.every(([ax,az,bx,bz,w])=>segD(x,z,ax,az,bx,bz)>w);
 const fixSpot=([x,z])=>{if(deckSafe(x,z))return[x,z];for(let k=2;k<=26;k+=2)for(const sx of(x>0?[1,-1]:[-1,1])){const nx=x+sx*k;if(deckSafe(nx,z)&&deckSafe(nx*.97,z))return[nx,z]}return null};
 {/* sonst nächster sicherer Platz im 2-m-Raster, nicht in der Insel und mit 3 m Abstand zu anderen Figuren */const taken=[];const isl=(x,z)=>x>24&&x<40&&z>5&&z<56;
  for(let i=0;i<spots.length;i++){let f=fixSpot(spots[i]);if(f&&(isl(f[0],f[1])||taken.some(t=>Math.hypot(t[0]-f[0],t[1]-f[1])<3)))f=null;
   if(!f){const[x0,z0]=spots[i];let bd=1e9;for(let x=-46;x<=38;x+=2)for(let z=-160;z<=160;z+=2){if(!deckSafe(x,z)||isl(x,z)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<3))continue;const d=Math.hypot(x-x0,z-z0);if(d<bd){bd=d;f=[x,z]}}}
   spots[i]=f||spots[i];taken.push(spots[i])}}
 window.__deckSafe=deckSafe;
 /* Figuren aus dem Menschenbaukasten (06b): stehen, gehen (im Wechsel gespiegelt), einweisen (gelbe Westen) */
 spots.push([30,-30],[30,-26]);/* zwei Plätze für das Startteam (Einweiser, Shooter), Lage folgt dem gewählten Katapult (33b) */
 const N=spots.length,LDIR=N-2,LSHO=N-1,WK={7:[24,90],13:[-44,-50],20:[33,-40],25:[-30,108],2:[22,-124]},isSig=k=>!WK[k]&&k%7===0&&k<LDIR;
 /* nur so viele Instanzen je Pose wie Figuren sie brauchen: Stehen (alle außer Einweisern), Gehen (nur Läufer), Einweisen */
 const IX=[[],[],[]];let n0=0,n1=0,n2=0;for(let k=0;k<N;k++){if(isSig(k))IX[2][k]=n2++;else{IX[0][k]=n0++;if(WK[k])IX[1][k]=n1++;if(k===LDIR)IX[2][k]=n2++}}
 const HS=[humanIM('stand','deck',n0),humanIM('walk','deck',n1),humanIM('signal','deck',n2),humanIM('salute','deck',1)];HS.IX=IX;HS.SHO=LSHO;HS.DIR=LDIR;HS.gSalute=HS[3].a.geometry;HS.gSaluteN=HS[3].b.geometry;HS.gSaluteF=HS[3].c.geometry;{const pp=humanParts('point','deck');HS.gPoint=pp.col;HS.gPointN=pp.neu;HS.gPointF=pp.fix}
 HS[1].a.material.side=HS[1].b.material.side=HS[1].c.material.side=T.DoubleSide;crewIM=new T.Group();for(const h of HS)crewIM.add(h.a,h.b,h.c);window.__crewHS=HS;
 spots.forEach(([x,z],k)=>{const dx=(sr()-.5)*2,dz=(sr()-.5)*2,col=new T.Color(C[k%C.length]).convertSRGBToLinear(),sk=SKINS[(k*7+3)%SKINS.length];const cc=k>=LDIR?new T.Color('#f2c230').convertSRGBToLinear():col;for(let i=0;i<3;i++)if(IX[i][k]!==undefined)HS[i].color(IX[i][k],cc,sk);if(k===LSHO)HS[3].color(0,cc,sk);
  const jx=deckSafe(x+dx,z+dz)?dx:0,jz=deckSafe(x+dx,z+dz)?dz:0;const p=V(x+jx,DECK,z+jz);let wb=WK[k]?fixSpot(WK[k]):null;if(wb)for(let t=0;t<=1;t+=.05)if(!deckSafe(p.x+(wb[0]-p.x)*t,p.z+(wb[1]-p.z)*t)){wb=null;break}CREW.push({p,a:p.clone(),b:wb?V(wb[0],DECK,wb[1]):null,h:Math.random()*6.28,t:Math.random()*6,ph:Math.random()*6.28,go:0,sig:isSig(k)})});
 const m=new T.Matrix4(),q=new T.Quaternion();CREW.forEach((c,k)=>{q.setFromAxisAngle(V(0,1,0),c.h);m.compose(c.p,q,V(1,1,1));crewPut(k,m,false,0)});crewFlush();ship.add(crewIM)}
/* Pose je Figur wählen: die anderen beiden Instanzen bleiben unsichtbar (Maßstab 0) */
function crewPut(k,m,moving,ph){const HS=window.__crewHS,IX=HS.IX,c=CREW[k];if(c.hide)m=_czM;let w=c.sig?2:moving?1:0;
 /* Shooter: Gruß oder Startzeichen über eine eigene Instanz, deren Geometrie je Pose getauscht wird */if(k===HS.SHO){const sp=c.spose;if(sp){const H=HS[3];const pt=sp==='point';H.a.geometry=pt?HS.gPoint:HS.gSalute;H.b.geometry=pt?HS.gPointN:HS.gSaluteN;H.c.geometry=pt?HS.gPointF:HS.gSaluteF;H.set(0,m);w=-1}else HS[3].set(0,_czM)}
 for(let i=0;i<3;i++){const j=IX[i][k];if(j===undefined)continue;HS[i].set(j,i===w?(i===1&&Math.sin(ph)<0?_cmM.copy(m).multiply(_csM.makeScale(-1,1,1)):m):_czM)}}
function crewFlush(){for(const h of window.__crewHS)h.flush()}


