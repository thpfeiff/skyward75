/* ---------- Stadt: Gebäude als Instanzen in Kacheln, Fassaden mit Fenstern (nachts beleuchtet) ---------- */
function facade(cols,rows,base,win,lit){const mk=night=>{const t=new T.CanvasTexture(cv(256,(c,n)=>{c.fillStyle=night?'#000':base;c.fillRect(0,0,n,n);const cw=n/cols,rh=n/rows;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const on=Math.random()<lit;c.fillStyle=night?(on?['#ffd79a','#ffe9c4','#fff2da'][i%3]:'#000'):win;c.fillRect(i*cw+cw*.18,j*rh+rh*.22,cw*.64,rh*.52)}if(!night){c.fillStyle='rgba(0,0,0,.08)';for(let j=0;j<rows;j++)c.fillRect(0,j*rh+rh*.85,n,rh*.08)}}));t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};return[mk(0),mk(1)]}
const FAC={res:facade(3,3,'#e8e2d6','#3b4650',.35),mid:facade(6,8,'#d6d2ca','#33404a',.3),tow:facade(10,28,'#b4b8b6','#2b3a46',.4),off:facade(8,18,'#c8c3b8','#2e3a44',.35)};
const roofMat=new T.MeshStandardMaterial({color:0x5a5a58,roughness:.9});
const bMats={};for(const k in FAC){bMats[k]=new T.MeshStandardMaterial({map:FAC[k][0],emissiveMap:FAC[k][1],emissive:0xffffff,emissiveIntensity:0,roughness:k==='tow'?.35:.85,metalness:k==='tow'?.45:.05})}
const unitBox=new T.BoxGeometry(1,1,1).translate(0,.5,0);
{const i=unitBox.index.array;unitBox.setIndex([...i.slice(0,12),...i.slice(24),...i.slice(12,24)]);unitBox.clearGroups();unitBox.addGroup(0,24,0);unitBox.addGroup(24,12,1)}
const BCH={};function addB(kind,x,z,w,d,h,rot,col){if(OSMB&&OSMB.covered(x,z))return;if(rwyZone(x,z,Math.hypot(w,d)/2))return;if(aptArea(x,z))return;const k=kind+'|'+Math.floor((x+20000)/3000)+'|'+Math.floor((z+30000)/3000);(BCH[k]=BCH[k]||{kind,L:[]}).L.push([x,z,w,d,h,rot,col])}
const SOMA=(x,z)=>{const[la,lo]=ll(x,z);return la<37.792&&la>37.755&&lo>-122.425&&lo<-122.385&&(la-37.7955)<(lo+122.3935)*.79};
/* Markante Hochhäuser von San Francisco: Lage nach Kartenkenntnis (auf etwa 50 m genau, nicht vermessen), Höhe bis Dach/Spitze in m.
   [Name, Breite, Länge, Höhe, Drehung, Art, Farbe, Breitengrad, Längengrad]; Sonderformen (Pyramide, Zylinder, Spitzen) baut 10-wahrzeichen. */
const SKY=[['181 Fremont',30,30,212,.79,'tow','#a9b4bc',37.7899,-122.3952],['555 California',62,44,237,0,'off','#4a3430',37.7920,-122.4035],['345 California',48,44,186,0,'off','#cfc6b4',37.7926,-122.4008],
 ['Millennium Tower',40,40,197,.79,'tow','#a7bccb',37.7905,-122.3962],['50 Fremont',44,44,183,.79,'off','#d7d4cc',37.7906,-122.3980],['Park Tower',44,38,184,.79,'tow','#8ea6b6',37.7889,-122.3944],
 ['One Rincon Hill',34,34,188,.79,'tow','#b9c7d0',37.7863,-122.3922],['One Embarcadero Center',56,24,172,.1,'off','#e0d9ca',37.7948,-122.3995],['Two Embarcadero Center',52,22,126,.1,'off','#e0d9ca',37.7950,-122.3983],
 ['Three Embarcadero Center',52,22,126,.1,'off','#e0d9ca',37.7951,-122.3973],['Four Embarcadero Center',56,24,174,.1,'off','#e0d9ca',37.7953,-122.3961],['44 Montgomery',50,34,172,0,'off','#e7e3da',37.7894,-122.4017],
 ['One Sansome',40,40,168,0,'off','#d9d2c6',37.7907,-122.4010],['425 Market',40,40,160,.79,'off','#cbc6bb',37.7907,-122.3993],['555 Mission',40,30,148,.79,'tow','#9fb3c0',37.7882,-122.3990],
 ['JPMorgan Chase 560 Mission',40,40,128,.79,'tow','#b4bec4',37.7887,-122.3997],['333 Bush',38,36,151,0,'off','#c7c1b4',37.7907,-122.4035],['Hilton Union Square',50,40,152,0,'off','#ece8de',37.7853,-122.4103],
 ['Marriott Marquis',50,40,134,.79,'tow','#9eaab3',37.7849,-122.4036],['The Harrison',34,34,146,.79,'tow','#aab9c2',37.7856,-122.3925],['45 Lansing',30,30,122,.79,'tow','#b9c3c9',37.7858,-122.3910],
 ['340 Fremont',32,32,122,.79,'tow','#bfc8cc',37.7859,-122.3935],['Mira',34,30,122,.79,'off','#eceae4',37.7898,-122.3912],['Spear Tower',40,36,140,.1,'off','#d3ccbd',37.7934,-122.3948],
 ['Federal Building',30,70,71,.79,'off','#b5b9bb',37.7795,-122.4130],['Fox Plaza',40,36,108,0,'off','#d6d0c3',37.7783,-122.4173],['Mark Hopkins',30,30,60,0,'off','#e8e1cf',37.7915,-122.4103],
 ['Fairmont Tower',30,30,90,0,'off','#e9e3d4',37.7925,-122.4096],['Infinity',34,34,106,.79,'tow','#a9bccb',37.7878,-122.3915],['Lumina',36,36,198,.79,'tow','#98aec0',37.7874,-122.3925]];
const SKYP=SKY.map(([n,w,d,h,r,k,c,la,lo])=>{const[x,z]=geo(la,lo);return{n,w,d,h,r,k,c,x,z,R:Math.hypot(w,d)/2+18}});
const skyOcc=(x,z)=>SKYP.some(b=>Math.hypot(x-b.x,z-b.z)<b.R)||[[37.7898,-122.3969,48],[37.7952,-122.4028,52],[37.7929,-122.3981,48]].some(([la,lo,r])=>{const[a,b]=geo(la,lo);return Math.hypot(x-a,z-b)<r});
const RES_COL=['#e9dcc6','#d9c9a8','#c9d2d6','#e6cfa4','#d9b9b4','#c3cfb8','#e0d6bf','#b9c3cb','#e9cf98','#d4d0c8','#a9b5be','#d8c2a6'];
{const z1=geo(37.50,-122.5)[1];let n=0;
 for(let z=RZ0+12000;z<Math.min(z1,RZ0+RHL*RS);z+=55)for(let x=RX0+12000;x<RX0+RWL*RS;x+=55){const[la,lo]=ll(x,z);const sf=la>37.70&&lo<-122.38&&lo>-122.52;if(!sf&&(hsh(x*.013,z*.017)<.45))continue;
   const jx=x+(hsh(x,z)-.5)*16,jz=z+(hsh(z,x)-.5)*16,h0=height(jx,jz);if(h0<1.5)continue;if(landUse(jx,jz,h0)!==1)continue;if(sdAt(jx,jz)<25)continue;
   const fd=la>37.787&&la<37.8&&lo>-122.405&&lo<-122.393,sm=la>37.774&&la<37.792&&lo>-122.405&&lo<-122.388,ok=la>37.798&&la<37.812&&lo>-122.28&&lo<-122.262,ct=la>37.775&&la<37.795&&lo>-122.425&&lo<-122.405;
   const rot=SOMA(jx,jz)?Math.PI/4:0,r=hsh(jx*.7,jz*.3);let kind='res',w=14+r*14,d=22+hsh(jz,jx)*16,hh=8+r*8;
   if(fd||sm)if(skyOcc(jx,jz))continue;
   /* zufällige Füllbebauung bleibt unter den echten Türmen: Financial District 30–100 m, SoMa 18–75 m */if(fd){kind=r>.55?'tow':'off';w=22+r*20;d=22+hsh(jx,1)*20;hh=30+Math.pow(r,1.5)*70}else if(sm||ok){kind=r>.7?'tow':'off';w=20+r*20;d=24+r*14;hh=18+Math.pow(r,2)*57}else if(ct){kind='mid';hh=16+r*36}else if(la>37.785&&lo>-122.45&&r>.8){kind='mid';hh=14+r*16}
   addB(kind,jx,jz,w,d,hh,rot,kind==='res'?RES_COL[(r*97|0)%RES_COL.length]:kind==='tow'?['#a9b8c4','#d8d0bf','#c0c8cc','#7c93a3','#e4ded2','#9aa0a2','#cbbfa8'][(r*31|0)%7]:['#d8d2c4','#cfc9bd','#e2ddd2','#bdb8ae'][(r*13|0)%4]);n++}}
for(const b of SKYP)addB(b.k,b.x,b.z,b.w,b.d,b.h,b.r,b.c);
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


