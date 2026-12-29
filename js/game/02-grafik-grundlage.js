/* ---------- Grafik-Grundlage ---------- */
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance',logarithmicDepthBuffer:true});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(), cam=new T.PerspectiveCamera(60,1,1.5,90000);
const sun=new T.DirectionalLight(0xffffff,3), amb=new T.HemisphereLight(0xdfe9f0,0x4a5a50,.4);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-160,right:160,top:160,bottom:-160,near:10,far:3000});sun.shadow.bias=-.0006;
S.add(sun,sun.target,amb);
const hud=$('hud'), H=hud.getContext('2d'); let W=1,Hh=1;
function size(){R.setPixelRatio(Math.min(mobileRatio(),GQ().start||9));W=innerWidth;Hh=innerHeight;R.setSize(W,Hh,false);const p=Math.min(devicePixelRatio||1,2,Math.sqrt(1640000/(W*Hh)));hud.width=W*p;hud.height=Hh*p;H.setTransform(p,0,0,p,0,0);
  cam.aspect=W/Hh;cam.fov=W<Hh?72:54;W<Hh?cam.setViewOffset(W,Hh,0,Hh*.09,W,Hh):cam.clearViewOffset();cam.updateProjectionMatrix();if(typeof onResizePost==='function')onResizePost()}
addEventListener('resize',size);

/* Flächen: [Farbe, p1, p2, p3, (p4)] -> Mesh mit flacher Schattierung */
const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78,metalness:.05}),matP=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.38,metalness:.35});
function smooth(g,lim){const p=g.attributes.position.array,n=p.length/9,fn=[],mp=new Map(),out=new Float32Array(p.length),key=i=>`${Math.round(p[i*3]*50)},${Math.round(p[i*3+1]*50)},${Math.round(p[i*3+2]*50)}`;
  for(let t=0;t<n;t++){const a=V(p[t*9],p[t*9+1],p[t*9+2]),b=V(p[t*9+3],p[t*9+4],p[t*9+5]),c=V(p[t*9+6],p[t*9+7],p[t*9+8]);fn.push(b.sub(a).cross(c.sub(a)).normalize())}
  for(let i=0;i<n*3;i++){const k=key(i);if(!mp.has(k))mp.set(k,[]);mp.get(k).push(i)}
  for(let i=0;i<n*3;i++){const f=fn[i/3|0],s=V();for(const j of mp.get(key(i))){const q=fn[j/3|0];if(f.dot(q)>lim)s.add(q)}s.normalize();out.set([s.x,s.y,s.z],i*3)}g.setAttribute('normal',new T.BufferAttribute(out,3))}
function mesh(F,m=mat,sm){const p=[],c=[],k=new T.Color();
  for(const [col,...v] of F){k.set(col).convertSRGBToLinear();for(const t of v.length>3?[[0,1,2],[0,2,3]]:[[0,1,2]])for(const i of t){p.push(...v[i]);c.push(k.r,k.g,k.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));sm?smooth(g,sm):g.computeVertexNormals();return new T.Mesh(g,m)}
const box=(c,x,y,z,w,h,d,top)=>{const a=x-w/2,b=x+w/2,e=y,f=y+h,g=z-d/2,i=z+d/2;return[[top||c,[a,f,g],[a,f,i],[b,f,i],[b,f,g]],[c,[a,e,i],[b,e,i],[b,f,i],[a,f,i]],[c,[b,e,g],[a,e,g],[a,f,g],[b,f,g]],[c,[a,e,g],[a,e,i],[a,f,i],[a,f,g]],[c,[b,e,i],[b,e,g],[b,f,g],[b,f,i]]]};
/* Rumpf aus sechseckigen Querschnitten [z, Breite, Höhe, yMitte] */
function loft(top,bot,s){const F=[],ring=([z,w,h,y=0])=>[[-w*.45,h],[w*.45,h],[w,0],[w*.5,-h*.8],[-w*.5,-h*.8],[-w,0]].map(q=>[q[0],q[1]+y,z]);
  for(let i=0;i<s.length-1;i++){const a=ring(s[i]),b=ring(s[i+1]);for(let j=0;j<6;j++){const n=(j+1)%6;F.push([j<2||j==5?top:bot,a[j],a[n],b[n],b[j]])}}return F}
const sym=(c,...v)=>[[c,...v],[c,...v.map(p=>[-p[0],p[1],p[2]])]];

const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};

