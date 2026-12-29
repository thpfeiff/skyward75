/* ---------- Stadt: Gebäude als Instanzen in Kacheln, Fassaden mit Fenstern (nachts beleuchtet) ---------- */
function facade(cols,rows,base,win,lit){const mk=night=>{const t=new T.CanvasTexture(cv(256,(c,n)=>{c.fillStyle=night?'#000':base;c.fillRect(0,0,n,n);const cw=n/cols,rh=n/rows;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const on=Math.random()<lit;c.fillStyle=night?(on?['#ffd79a','#ffe9c4','#fff2da'][i%3]:'#000'):win;c.fillRect(i*cw+cw*.18,j*rh+rh*.22,cw*.64,rh*.52)}if(!night){c.fillStyle='rgba(0,0,0,.08)';for(let j=0;j<rows;j++)c.fillRect(0,j*rh+rh*.85,n,rh*.08)}}));t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};return[mk(0),mk(1)]}
const FAC={res:facade(3,3,'#e8e2d6','#3b4650',.35),mid:facade(6,8,'#d6d2ca','#33404a',.3),tow:facade(10,28,'#b4b8b6','#2b3a46',.4),off:facade(8,18,'#c8c3b8','#2e3a44',.35)};
const roofMat=new T.MeshStandardMaterial({color:0x5a5a58,roughness:.9});
const bMats={};for(const k in FAC){bMats[k]=new T.MeshStandardMaterial({map:FAC[k][0],emissiveMap:FAC[k][1],emissive:0xffffff,emissiveIntensity:0,roughness:k==='tow'?.35:.85,metalness:k==='tow'?.45:.05})}
const unitBox=new T.BoxGeometry(1,1,1).translate(0,.5,0);
{const i=unitBox.index.array;unitBox.setIndex([...i.slice(0,12),...i.slice(24),...i.slice(12,24)]);unitBox.clearGroups();unitBox.addGroup(0,24,0);unitBox.addGroup(24,12,1)}
const BCH={};function addB(kind,x,z,w,d,h,rot,col){if(OSMB&&OSMB.covered(x,z))return;const k=kind+'|'+Math.floor((x+20000)/3000)+'|'+Math.floor((z+30000)/3000);(BCH[k]=BCH[k]||{kind,L:[]}).L.push([x,z,w,d,h,rot,col])}
const SOMA=(x,z)=>{const[la,lo]=ll(x,z);return la<37.792&&la>37.755&&lo>-122.425&&lo<-122.385&&(la-37.7955)<(lo+122.3935)*.79};
const RES_COL=['#e9dcc6','#d9c9a8','#c9d2d6','#e6cfa4','#d9b9b4','#c3cfb8','#e0d6bf','#b9c3cb','#e9cf98','#d4d0c8','#a9b5be','#d8c2a6'];
{const z1=geo(37.50,-122.5)[1];let n=0;
 for(let z=RZ0+12000;z<Math.min(z1,RZ0+RHL*RS);z+=55)for(let x=RX0+12000;x<RX0+RWL*RS;x+=55){const[la,lo]=ll(x,z);const sf=la>37.70&&lo<-122.38&&lo>-122.52;if(!sf&&(hsh(x*.013,z*.017)<.45))continue;
   const jx=x+(hsh(x,z)-.5)*16,jz=z+(hsh(z,x)-.5)*16,h0=height(jx,jz);if(h0<1.5)continue;if(landUse(jx,jz,h0)!==1)continue;if(sdAt(jx,jz)<25)continue;
   const fd=la>37.787&&la<37.8&&lo>-122.405&&lo<-122.393,sm=la>37.774&&la<37.792&&lo>-122.405&&lo<-122.388,ok=la>37.798&&la<37.812&&lo>-122.28&&lo<-122.262,ct=la>37.775&&la<37.795&&lo>-122.425&&lo<-122.405;
   const rot=SOMA(jx,jz)?Math.PI/4:0,r=hsh(jx*.7,jz*.3);let kind='res',w=14+r*14,d=22+hsh(jz,jx)*16,hh=8+r*8;
   if(fd){kind=r>.35?'tow':'off';w=24+r*22;d=24+hsh(jx,1)*22;hh=50+Math.pow(r,1.7)*190}else if(sm||ok){kind=r>.6?'tow':'off';w=20+r*20;d=24+r*14;hh=20+Math.pow(r,2)*110}else if(ct){kind='mid';hh=16+r*36}else if(la>37.785&&lo>-122.45&&r>.8){kind='mid';hh=14+r*16}
   addB(kind,jx,jz,w,d,hh,rot,kind==='res'?RES_COL[(r*97|0)%RES_COL.length]:kind==='tow'?['#a9b8c4','#d8d0bf','#c0c8cc','#7c93a3','#e4ded2','#9aa0a2','#cbbfa8'][(r*31|0)%7]:['#d8d2c4','#cfc9bd','#e2ddd2','#bdb8ae'][(r*13|0)%4]);n++}}
const BMESH=[];{const o=new T.Object3D(),c=new T.Color();for(const k in BCH){const{kind,L}=BCH[k],im=new T.InstancedMesh(unitBox,[bMats[kind],roofMat],L.length);
  let cx=0,cz=0;L.forEach(([x,z,w,d,h,r,col],i)=>{const y=ground(x,z)-1.5;o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.set(w,h+1.5,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(col).convertSRGBToLinear());cx+=x;cz+=z});
  im.castShadow=kind!=='res';im.receiveShadow=true;S.add(im);BMESH.push({m:im,c:V(cx/L.length,0,cz/L.length),far:kind==='res'?9000:kind==='mid'?14000:30000})}}
/* Kollision mit Gebäuden (Raster 250 m) */
const BGRID=new Map(),bkey=(i,j)=>i*100000+j;function bAdd(x,z,w,d,top,rot){const c=Math.cos(rot),sn=Math.sin(rot),R=Math.hypot(w,d)/2;for(let i=Math.floor((x-R)/250);i<=Math.floor((x+R)/250);i++)for(let j=Math.floor((z-R)/250);j<=Math.floor((z+R)/250);j++){const k=bkey(i,j);if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push([x,z,c,sn,w/2,d/2,top])}}
for(const k in BCH)for(const[x,z,w,d,h,r]of BCH[k].L)bAdd(x,z,w,d,ground(x,z)+h,r);
buildOSM();
function buildingHit(p){if(p.y>620)return false;const L=BGRID.get(bkey(Math.floor(p.x/250),Math.floor(p.z/250)));if(!L)return false;for(const[x,z,c,sn,hw,hd,top]of L){if(p.y>top)continue;const dx=p.x-x,dz=p.z-z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;if(Math.abs(lx)<hw+2&&Math.abs(lz)<hd+2)return true}return false}
/* Stadtlichter für die Nacht */
const cityPts=(()=>{const P=[],C=[],c=new T.Color();for(let k=0;k<160000&&P.length<66000;k+=1){const x=RX0+12000+sr()*30000,z=RZ0+14000+sr()*36000,h=height(x,z);if(h<1||landUse(x,z,h)!==1)continue;P.push(x,h+4,z);c.set(['#ffd59a','#ffe7c2','#ffc979','#f5f1e6'][k%4]);C.push(c.r,c.g,c.b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.Points(g,new T.PointsMaterial({size:1.8,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));S.add(m);return m})();


