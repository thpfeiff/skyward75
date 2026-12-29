/* ---------- Welt ---------- */
const DECK=18, lin=c=>new T.Color(c).convertSRGBToLinear();
const hsh=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function vn(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,z)=>vn(x,z)*.5+vn(x*2.03,z*2.03)*.25+vn(x*4.1,z*4.1)*.125+vn(x*8.3,z*8.3)*.0625;
const shade=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});return o};

/* Himmel: Lichtstreuung, Nebelkuppel, Sterne */
const skyS=new T.Sky();skyS.scale.setScalar(30000);skyS.material.depthWrite=false;skyS.renderOrder=-3;skyS.frustumCulled=false;S.add(skyS);const SU=skyS.material.uniforms;
const fogSky=(()=>{const g=new T.SphereGeometry(30000,24,16),n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=lin('#cdd8d4').lerp(lin('#8fa9ad'),Math.pow(Math.max(0,g.attributes.position.getY(i)/30000),.6));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-3;m.frustumCulled=false;S.add(m);return m})();
const stars=(()=>{const p=[];for(let i=0;i<500;i++){const a=sr()*7,e=.04+sr()*1.4;p.push(Math.cos(a)*Math.cos(e)*28000,Math.sin(e)*28000,Math.sin(a)*Math.cos(e)*28000)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:0xfff6e8,size:1.8,sizeAttenuation:false,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-2;S.add(m);return m})();
/* Umgebungslicht für Spiegelungen */
const envS=new T.Scene(),skyE=new T.Mesh(skyS.geometry,skyS.material),fogE=new T.Mesh(fogSky.geometry,fogSky.material);skyE.scale.setScalar(50);fogE.scale.setScalar(50/30000);envS.add(skyE,fogE);
const pm=new T.PMREMGenerator(R);let envRT=null;

/* Meer: Wellen-Normalen selbst erzeugt, kachelbar */
const waves=(()=>{const N=256,d=new Uint8Array(N*N*4),W=[];for(let i=0;i<56;i++){const a=sr()*6.283,k=1+Math.floor(Math.pow(sr(),2)*34),kx=Math.round(Math.cos(a)*k),kz=Math.round(Math.sin(a)*k);if(!kx&&!kz)continue;W.push([kx,kz,1/Math.pow(Math.hypot(kx,kz),1.35),sr()*6.283])}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let gx=0,gz=0;for(const[kx,kz,a,p]of W){const c=Math.cos(6.2832*(kx*x+kz*y)/N+p)*a;gx+=c*kx;gz+=c*kz}const l=Math.hypot(gx*.09,gz*.09,1),o=(y*N+x)*4;d[o]=(-gx*.09/l*.5+.5)*255;d[o+1]=(-gz*.09/l*.5+.5)*255;d[o+2]=(1/l*.5+.5)*255;d[o+3]=255}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const water=new T.Water(new T.PlaneGeometry(100000,100000),{textureWidth:512,textureHeight:512,waterNormals:waves,sunDirection:V(0,1,0),sunColor:0xffffff,waterColor:0x0a3440,distortionScale:2.2,fog:true});
water.rotation.x=-Math.PI/2;water.receiveShadow=true;water.material.uniforms.size.value=.55;S.add(water);
const wavesLo=waves.clone();wavesLo.needsUpdate=true;wavesLo.repeat.set(900,900);
const seaLo=new T.Mesh(new T.PlaneGeometry(100000,100000).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x0e4652,roughness:.18,metalness:.1,normalMap:wavesLo,normalScale:new T.Vector2(.5,.5)}));seaLo.receiveShadow=true;S.add(seaLo);

const detail=(()=>{const t=new T.CanvasTexture(cv(256,(c,n)=>{const im=c.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=200+55*(vn(x/6,y/6)*.45+vn(x/2,y/2)*.35+hsh(x,y)*.2),o=(y*n+x)*4;im.data.set([v,v,v,255],o)}c.putImageData(im,0,0)}));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})();

