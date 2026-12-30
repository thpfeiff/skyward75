/* ---------- Bucht von San Francisco (Koordinaten aus realen Orten, Höhen der echten Gipfel) ---------- */
const LAT0=37.795,LON0=-122.56,KX=87960,KZ=111050;
const geo=(la,lo)=>[(lo-LON0)*KX,-(la-LAT0)*KZ],gv=(la,lo,y=0)=>{const[x,z]=geo(la,lo);return V(x,y,z)};
const COAST=DATA.coast.coast;
const CP={};for(const k in COAST)CP[k]=COAST[k].map(([a,b])=>geo(a,b));

/* Flughäfen der Bucht innerhalb der Karte. Schwellen (Breite, Länge) nach FAA-Daten über AirNav (Stand Dez. 2026);
   NAS Alameda ist seit 1997 geschlossen, Lage der Pisten aus Mittelpunkt, Länge und Richtung geschätzt. Höhe = Platzhöhe in m. */
const AIRP=[
 {id:'SFO',n:'San Francisco International',el:4,tw:1,big:1,rw:[[['10L',37.62873872,-122.39339187],['28R',37.61353362,-122.35714112],61],[['10R',37.62629112,-122.39310545],['28L',37.61171195,-122.35834917],61],[['1R',37.60632988,-122.38104075],['19L',37.62734220,-122.36711083],61],[['1L',37.60789787,-122.38292850],['19R',37.62648137,-122.37060942],61]]},
 {id:'OAK',n:'Oakland International',el:3,tw:1,big:1,rw:[[['12',37.72006262,-122.24211512],['30',37.70149320,-122.21425797],46],[['10R',37.72870822,-122.22590242],['28L',37.72227387,-122.20600930],46],[['10L',37.73046922,-122.22218005],['28R',37.72481455,-122.20470872],46],[['15',37.74029262,-122.22280947],['33',37.73136275,-122.21967392],23]]},
 {id:'HWD',n:'Hayward Executive',el:16,tw:1,rw:[[['10R',37.66204722,-122.12979350],['28L',37.65426300,-122.11273617],46],[['10L',37.66247845,-122.12726370],['28R',37.65822867,-122.11795213],23]]},
 {id:'HAF',n:'Half Moon Bay',el:20,rw:[[['12',37.51845045,-122.50704825],['30',37.50842022,-122.49527758],46]]},
 {id:'SQL',n:'San Carlos',el:2,tw:1,rw:[[['12',37.51453517,-122.25255625],['30',37.50918713,-122.24650625],23]]},
 {id:'CCR',n:'Buchanan Field (Concord)',el:8,tw:1,rw:[[['1L',37.98195383,-122.06133042],['19R',37.99454500,-122.05440495],46],[['14L',37.99651475,-122.05885778],['32R',37.98520287,-122.05174213],46],[['14R',37.99590022,-122.06041187],['32L',37.98902417,-122.05608283],23],[['1R',37.98388003,-122.05838178],['19L',37.99085400,-122.05454355],23]]},
 {id:'NGZ',n:'ehem. NAS Alameda (geschlossen)',el:4,closed:1,rw:[]}];
{const est=(id,c,hdg,L)=>{const a=hdg*Math.PI/180,d=L/2,dl=Math.cos(a)*d/KZ,dn=Math.sin(a)*d/KX;return[[id[0],c[0]-dl,c[1]-dn],[id[1],c[0]+dl,c[1]+dn],61]};
 const ngz=AIRP.find(a=>a.id==='NGZ');ngz.rw.push(est(['13','31'],[37.7878,-122.3225],146,2438),est(['7','25'],[37.7830,-122.3160],86,2195))}
/* Hülle je Flughafen (konvexe Hülle der Pistenenden plus Rand) für Landfläche, Einebnung und Landnutzung */
const hull2=P=>{P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))};
/* Landfläche je Flughafen: konvexe Hülle aus Pistenenden und – mit echten Daten – allen Rollwegen und Vorfeldern.
   An SFO und Oakland (Bahnenden am Wasser) mit OSM-Daten nur 130 m Rand hinter den Pistenenden, damit vor 28L/28R wie in Wirklichkeit Wasser liegt;
   ohne Daten bleibt der alte Rand von 260 m. */
for(const a of AIRP){const pts=[],OA=DATA.airports&&DATA.airports.ap&&DATA.airports.ap[a.id],pad=OA&&(a.id==='SFO'||a.id==='OAK')?130:260;for(const r of a.rw)for(const e of[r[0],r[1]]){const[x,z]=geo(e[1],e[2]);for(let k=0;k<8;k++){const t=k/8*6.283;pts.push([x+Math.cos(t)*pad,z+Math.sin(t)*pad])}}
 if(OA){const add=(la,lo,r)=>{const[x,z]=geo(la,lo);for(let k=0;k<4;k++){const t=k/4*6.283+.4;pts.push([x+Math.cos(t)*r,z+Math.sin(t)*r])}};for(const w of OA.tw)for(let i=0;i<w.p.length;i+=2)add(w.p[i][0],w.p[i][1],w.w/2+12);for(const q of OA.apr)for(let i=0;i<q.length;i+=2)add(q[i][0],q[i][1],15)}
 a.hull=hull2(pts);
 let b=[1e9,-1e9,1e9,-1e9];for(const[x,z]of a.hull){b=[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],z),Math.max(b[3],z)]}a.bb=[b[0]-470,b[1]+470,b[2]-470,b[3]+470];CP['ap_'+a.id]=a.hull}
/* Hindernisfreie Zonen: Bahn mit Streifen (±160 m) und Anflug- und Abflugtrichter 1 200 m vor jedem Bahnende (auf ±300 m aufweitend). Dort stehen keine Gebäude oder Bäume. */
const RZN=[];for(const a of AIRP){if(a.closed)continue;for(const r of a.rw){const[x0,z0]=geo(r[0][1],r[0][2]),[x1,z1]=geo(r[1][1],r[1][2]),L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;RZN.push({x0,z0,dx,dz,L,id:a.id,
  bb:[Math.min(x0,x1)-1600,Math.max(x0,x1)+1600,Math.min(z0,z1)-1600,Math.max(z0,z1)+1600]})}}
/* Flughafengelände nach OSM (Rollwege, Vorfelder, 100-m-Raster mit 150 m Rand): dort keine Stadt-Füllgebäude und Bäume */
const APTC=(()=>{const S_=new Set(),A=DATA.airports&&DATA.airports.ap;if(!A)return S_;const add=(la,lo)=>{const[x,z]=geo(la,lo),i=Math.floor(x/100),j=Math.floor(z/100);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)S_.add((i+a)*100000+(j+b))};
 for(const id in A){for(const w of A[id].tw)for(const[la,lo]of w.p)add(la,lo);for(const p of A[id].apr)for(const[la,lo]of p)add(la,lo);for(const q of A[id].pp)add(q[0],q[1])}return S_})();
function aptArea(x,z){return APTC.has(Math.floor(x/100)*100000+Math.floor(z/100))}
function rwyZone(x,z,pad=0){for(const q of RZN){if(x<q.bb[0]||x>q.bb[1]||z<q.bb[2]||z>q.bb[3])continue;const ux=x-q.x0,uz=z-q.z0,s=ux*q.dx+uz*q.dz;if(s<-1200-pad||s>q.L+1200+pad)continue;const c=Math.abs(ux*q.dz-uz*q.dx),o=s<0?-s:s>q.L?s-q.L:0;if(c<160+pad+o*.12)return true}return false}
const SMALL=['alcatraz','ybi','ti','angel'];const SB={};for(const k of SMALL){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,z]of CP[k]){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}SB[k]=[a-500,b+500,c-500,d+500]}
function polySD(x,z,P){let m=1e9,ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ins=!ins;const ex=c-a,ez=d-b,t=clamp(((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez||1),0,1),dx=x-a-ex*t,dz=z-b-ez*t;m=Math.min(m,dx*dx+dz*dz)}return(ins?1:-1)*Math.sqrt(m)}
/* Rasterkarte: Land per Polygon, Abstand zur Küste per Chamfer-Transformation */
/* Raster auf 60 × 60 km erweitert (Hayward, San Carlos, Half Moon Bay, Concord); RWL/RHL = bisherige Fläche für Bäume und Stadt */
const RX0=-14000,RZ0=-26000,RS=40,RW=1500,RH=1500,RWL=1200,RHL=1300;const SDF=new Float32Array(RW*RH);
{const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,RW,RH);g.fillStyle='#fff';
 for(const k in CP){if(SMALL.includes(k))continue;g.beginPath();CP[k].forEach(([x,z],i)=>{const px=(x-RX0)/RS,pz=(z-RZ0)/RS;i?g.lineTo(px,pz):g.moveTo(px,pz)});g.closePath();g.fill()}
 const im=g.getImageData(0,0,RW,RH).data,IN=new Float32Array(RW*RH),OUT=new Float32Array(RW*RH),BIG=1e7;
 for(let i=0;i<RW*RH;i++){const l=im[i*4]>127;IN[i]=l?BIG:0;OUT[i]=l?0:BIG}
 const dt=A=>{const a=1,b=1.4142;for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const i=y*RW+x;let v=A[i];if(x>0)v=Math.min(v,A[i-1]+a);if(y>0){v=Math.min(v,A[i-RW]+a);if(x>0)v=Math.min(v,A[i-RW-1]+b);if(x<RW-1)v=Math.min(v,A[i-RW+1]+b)}A[i]=v}
   for(let y=RH-1;y>=0;y--)for(let x=RW-1;x>=0;x--){const i=y*RW+x;let v=A[i];if(x<RW-1)v=Math.min(v,A[i+1]+a);if(y<RH-1){v=Math.min(v,A[i+RW]+a);if(x<RW-1)v=Math.min(v,A[i+RW+1]+b);if(x>0)v=Math.min(v,A[i+RW-1]+b)}A[i]=v}};
 dt(IN);dt(OUT);for(let i=0;i<RW*RH;i++)SDF[i]=(IN[i]>0?IN[i]-.5:-(OUT[i]-.5))*RS}
function sdRaster(x,z){const fx=(x-RX0)/RS-.5,fz=(z-RZ0)/RS-.5;if(fx<0||fz<0||fx>=RW-1||fz>=RH-1)return x<RX0+2000?-5000:-200;const i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*RW+i;return(SDF[k]*(1-u)+SDF[k+1]*u)*(1-v)+(SDF[k+RW]*(1-u)+SDF[k+RW+1]*u)*v}
function sdAt(x,z){let s=sdRaster(x,z);for(const k of SMALL){const b=SB[k];if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])s=Math.max(s,polySD(x,z,CP[k]))}return s}
const PEAKS=[[37.7544,-122.4477,280,900],[37.7580,-122.4580,250,650],[37.7383,-122.4542,283,700],[37.7432,-122.4148,130,500],[37.7580,-122.4010,90,500],[37.7930,-122.4160,100,550],[37.8010,-122.4190,90,420],[37.8024,-122.4058,85,260],[37.7920,-122.4350,110,800],[37.7980,-122.4650,110,900],[37.7780,-122.4520,90,400],[37.6880,-122.4330,400,1700],[37.7200,-122.4700,60,1500],[37.7650,-122.4900,40,2000],
 [37.8270,-122.4990,280,900],[37.8370,-122.4930,280,700],[37.8420,-122.5250,300,1200],[37.8600,-122.5450,320,1300],[37.9235,-122.5965,784,3000],[37.9050,-122.5500,450,2200],[37.8600,-122.4950,250,800],[37.8880,-122.4600,180,900],[37.8950,-122.6200,400,1800],
 [37.8610,-122.4320,240,700],[37.8105,-122.3640,105,330],[37.8267,-122.4227,38,170],[37.8810,-122.2350,500,2000],[37.8840,-122.2250,500,2000],[37.8530,-122.2050,450,2000],[37.8100,-122.1900,400,2500],[37.7700,-122.1500,350,2500],[37.8960,-122.3050,100,300],[37.9250,-122.3850,120,500],[37.9500,-122.2800,350,2000],[37.5600,-122.4800,580,3000],[37.6100,-122.4500,400,2000]].map(([a,b,h,r])=>{const[x,z]=geo(a,b);return[x,z,h,r*r]});
function peaks(x,z){let s=0;for(const[px,pz,h,r2]of PEAKS){const dx=x-px,dz=z-pz,d=dx*dx+dz*dz;if(d<r2*9)s=Math.max(s,h*Math.exp(-d/r2))}return s}
const SFO=[geo(37.6060,-122.3560),geo(37.6300,-122.3690),geo(37.6340,-122.3980),geo(37.6130,-122.3950)];
const inQuad=(x,z,Q)=>inPoly(x,z,Q.map(([a,b])=>[a,b]));
/* Flughäfen eben auf Platzhöhe, weicher Übergang auf 450 m ins Umland (nur über Land) */
function height(x,z){const h=height0(x,z);for(const a of AIRP){if(x<a.bb[0]||x>a.bb[1]||z<a.bb[2]||z>a.bb[3])continue;const s=polySD(x,z,a.hull);if(s>=0)return a.el;if(h>0&&s>-450){const t=1+s/450,w=t*t*(3-2*t);return h+(a.el-h)*w}}return h}
function height0(x,z){const sd=sdAt(x,z);if(sd<=0)return Math.max(-60,sd*.06)-1.5;
  if(inQuad(x,z,SFO))return 3.5;if(DEM){const d=demH(x,z);if(d!==null)return Math.max(.6,Math.min(d,sd*.6+.6))}{const b=SB.alcatraz;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return Math.min(sd*.9,34)+fbm(x/40,z/40)*5}{const b=SB.ti;if(x>b[0]+500&&x<b[1]-500&&z>b[2]+500&&z<b[3]-500&&polySD(x,z,CP.ti)>0)return 4}
  const sm=SMALL.some(k=>{const b=SB[k];return x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]}),s=Math.min(1,sd/(sm?40:110));return Math.min(sd*(sm?.5:.12),sm?24:16)+peaks(x,z)*s+(fbm(x/900,z/900)-.45)*36*s*s+.4}
function ground(x,z){return Math.max(0,height(x,z))}
function isWater(x,z,m=150){return sdAt(x,z)<-m}
const ll=(x,z)=>[LAT0-z/KZ,LON0+x/KX];
/* optionales Höhenmodell aus data/dem.json (siehe tools/import_dem.py) */
const DEM=DATA.dem?(()=>{const d=DATA.dem,b=atob(d.b64),n=b.length/2,a=new Int16Array(n);for(let i=0;i<n;i++)a[i]=(b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8))<<16>>16;return{...d,a}})():null;
function demH(x,z){if(!DEM)return null;const[la,lo]=ll(x,z),fx=(lo-DEM.lon0)/(DEM.lon1-DEM.lon0)*(DEM.nx-1),fy=(DEM.lat0-la)/(DEM.lat0-DEM.lat1)*(DEM.ny-1);if(fx<0||fy<0||fx>DEM.nx-1||fy>DEM.ny-1)return null;
  const i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,A=DEM.a,W=DEM.nx,g=(a,b)=>A[Math.min(DEM.ny-1,b)*W+Math.min(W-1,a)]*DEM.scale;return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v}
/* Nutzung: Stadt, Park, Wald */
const PARKS=[[37.7655,37.7740,-122.5110,-122.4530],[37.7870,37.8100,-122.4850,-122.4470],[37.7810,37.7880,-122.5050,-122.4880],[37.7130,37.7220,-122.4250,-122.4100],[37.7180,37.7330,-122.5040,-122.4850],[37.7730,37.7790,-122.4370,-122.4320]];
function landUse(x,z,h){const[la,lo]=ll(x,z);if(h<=0)return 0;if(inQuad(x,z,SFO))return 5;for(const a of AIRP)if(x>a.bb[0]+470&&x<a.bb[1]-470&&z>a.bb[2]+470&&z<a.bb[3]-470&&polySD(x,z,a.hull)>0)return 5;
  for(const[a,b,c,d]of PARKS)if(la>a&&la<b&&lo>c&&lo<d)return 2;
  if(la<37.812&&lo>-122.515&&la>37.70&&h<210)return 1;
  if(la<=37.70&&la>37.58&&lo>-122.49&&h<150)return 1;
  if(la>37.845&&la<37.872&&lo>-122.492&&lo<-122.474&&h<110)return 1;
  if(la>37.865&&la<37.895&&lo>-122.47&&lo<-122.44&&h<90)return 1;
  if(la>37.884&&la<37.915&&lo>-122.54&&lo<-122.50&&h<70)return 1;
  if(la>37.92&&la<37.99&&lo>-122.55&&lo<-122.48&&h<70)return 1;
  if(lo>-122.34&&lo<-122.205&&la<37.955&&la>37.6&&h<140)return 1;
  if(Math.abs(x-geo(37.82,-122.37)[0])<1600&&Math.abs(z-geo(37.82,-122.37)[1])<1600&&h<12)return 1;
  const an=Math.hypot(x-geo(37.8610,-122.4320)[0],z-geo(37.8610,-122.4320)[1])<1500;return(lo<-122.52&&la>37.88&&h<520)||(an&&h>25)||(la>37.84&&la<37.87&&lo>-122.5&&lo<-122.47)?4:3}

const FARM=gv(37.8199,-122.4783,120);
/* Gelände in Kacheln (100 m), feine Netze für kleine Inseln */
const landMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,map:detail});
const LC={sand:lin('#cdbb92'),wet:lin('#8a7d62'),grass:lin('#8c8f4e'),grass2:lin('#6f7a3c'),gold:lin('#b39a5e'),forest:lin('#3c5530'),rock:lin('#7a7064'),chap:lin('#4a5034'),oak:lin('#46592f'),urban:lin('#77746e'),urban2:lin('#5f5d59'),park:lin('#4f7a3a'),run:lin('#5d5f60')};
function terrainColor(x,z,h,sl,k2,nz=0){const u=landUse(x,z,h),f=fbm(x/180,z/180),sd=sdAt(x,z);
  if(h<.6)return k2.copy(LC.wet);{const[la,lo]=ll(x,z);if(sd<90&&h<10&&(lo<-122.495||(lo<-122.52&&la>37.83)))return k2.copy(LC.sand);if(sd<45&&h<4&&sl>.97&&u!==1&&u!==5)return k2.copy(LC.sand).lerp(LC.wet,clamp(1-sd/45,0,.5))}
  if(u===1)k2.copy(LC.urban).lerp(LC.urban2,clamp(f*1.4-.2,0,1)).lerp(LC.park,clamp((f-.62)*3,0,.5));
  else if(u===2)k2.copy(LC.park).lerp(LC.forest,clamp(f*1.5-.3,0,1));
  else if(u===4)k2.copy(LC.forest).lerp(LC.grass2,clamp(f-.4,0,.5));
  else{k2.copy(LC.gold).lerp(LC.grass,clamp(f*1.6-.4,0,1)).lerp(LC.grass2,clamp((f-.55)*2,0,.6));
    /* Hangrichtung wie in der Bay Area: Nordhänge mit Eichen- und Lorbeerwald, Südhänge mit trockenem goldenem Gras; höher oben Buschland (Chaparral) */
    const st=clamp((1-sl)*6,0,1);k2.lerp(LC.oak,clamp(-nz*4,0,1)*st*.8).lerp(LC.gold,clamp(nz*4,0,1)*st*.55).lerp(LC.chap,clamp((h-220)/320,0,.7)*(.6+.4*f))}
  {const b=SB.alcatraz;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])k2.copy(LC.rock).lerp(LC.grass2,clamp(f*1.2-.3,0,.6))}if(sl<.82&&u!==1)k2.lerp(LC.rock,clamp((.82-sl)*4,0,.85));if(inQuad(x,z,SFO))k2.copy(LC.run);return k2}
function terrainTile(x0,z0,w,d,step,skipSmall){const nx=Math.round(w/step),nz=Math.round(d/step),g=new T.PlaneGeometry(w,d,nx,nz).rotateX(-Math.PI/2),p=g.attributes.position,uv=g.attributes.uv;let any=false;
  for(let k=0;k<p.count;k++){const x=x0+w/2+p.getX(k),z=z0+d/2+p.getZ(k);let h=height(x,z);if(skipSmall)for(const s of SMALL){const b=SB[s];if(x>b[0]+400&&x<b[1]-400&&z>b[2]+400&&z<b[3]-400)h=Math.min(h,-25)}if(h>-6)any=true;p.setY(k,h);uv.setXY(k,x/45,z/45)}
  if(!any){g.dispose();return null}g.computeVertexNormals();const nr=g.attributes.normal,col=new Float32Array(p.count*3),k2=new T.Color();
  for(let k=0;k<p.count;k++){terrainColor(x0+w/2+p.getX(k),z0+d/2+p.getZ(k),p.getY(k),nr.getY(k),k2,nr.getZ(k));col.set([k2.r,k2.g,k2.b],k*3)}g.setAttribute('color',new T.BufferAttribute(col,3));
  const m=new T.Mesh(g,landMat);m.position.set(x0+w/2,0,z0+d/2);m.receiveShadow=true;S.add(m);return m}
const TILES=[];for(let z0=RZ0;z0<RZ0+RH*RS-1;z0+=4000)for(let x0=RX0;x0<RX0+RW*RS-1;x0+=4000){const m=terrainTile(x0,z0,4000,4000,100,true);if(m)TILES.push(m)}
for(const k of SMALL){const b=SB[k],st=k==='alcatraz'?8:k==='angel'?30:20;terrainTile(b[0],b[2],Math.ceil((b[1]-b[0])/st)*st,Math.ceil((b[3]-b[2])/st)*st,st,false)}
/* Wassertiefe als Textur für die Wasserfarbe */
const depthTex=(()=>{const N=512,d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=RX0+(i+.5)/N*RW*RS,z=RZ0+(j+.5)/N*RH*RS,sd=sdAt(x,z),o=(j*N+i)*4,dp=clamp(-sd/2200,0,1),bay=x>4500&&z<9000&&z>-9000&&!(x<7600&&z>-2400&&z<-1500)?1:0;d.set([dp*255,bay*255,clamp(1-(-sd)/90,0,1)*255,255],o)}
  const t=new T.DataTexture(d,N,N);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
{const u=water.material.uniforms;u.depthMap={value:depthTex};u.dO={value:new T.Vector2(RX0,RZ0)};u.dS={value:new T.Vector2(RW*RS,RH*RS)};u.shCol={value:new T.Color(0x2f6a60)};u.bayCol={value:new T.Color(0x24504c)};
 water.material.fragmentShader=water.material.fragmentShader.replace('uniform vec3 waterColor;','uniform vec3 waterColor;uniform sampler2D depthMap;uniform vec2 dO,dS;uniform vec3 shCol,bayCol;')
  .replace('vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;','vec4 dm=texture2D(depthMap,(worldPosition.xz-dO)/dS);vec3 wc=mix(mix(waterColor,bayCol,dm.g*.7),shCol,(1.-smoothstep(0.,.35,dm.r))*.8);vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * wc;')
  .replace('gl_FragColor = vec4( outgoingLight, alpha );','float fo=dm.b*(.55+.45*sin(worldPosition.x*.05+worldPosition.z*.04+time*1.7))*smoothstep(.3,.9,noise.x+.5);gl_FragColor = vec4( mix(outgoingLight,vec3(.9,.92,.92)*(.3+.7*length(sunColor)/1.7),fo*.8), alpha );');
 water.material.needsUpdate=true}
/* Brandung entlang der Küsten */
const foamTex=(()=>{const t=new T.CanvasTexture(cv(256,(c,n)=>{c.clearRect(0,0,n,n);for(let k=0;k<420;k++){const x=Math.random()*n,y=Math.pow(Math.random(),1.6)*n,r=2+Math.random()*7;c.fillStyle=`rgba(255,255,255,${.25+Math.random()*.5*(1-y/n)})`;c.beginPath();c.ellipse(x,y,r*2.4,r*.7,0,0,7);c.fill()}}));t.wrapS=T.RepeatWrapping;return t})();
const foamMat=new T.MeshBasicMaterial({map:foamTex,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2});
for(const k in CP){const P0=CP[k],pts=[];for(let i=0;i<P0.length;i++){const[a,b]=P0[i],[c,d]=P0[(i+1)%P0.length],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/30));for(let j=0;j<n;j++)pts.push([a+(c-a)*j/n,b+(d-b)*j/n])}
  const pos=[],uv=[],idx=[];let L=0;for(let i=0;i<=pts.length;i++){const[a,b]=pts[i%pts.length],[c,d]=pts[(i+1)%pts.length];let nx=-(d-b),nz=c-a;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(sdAt(a+nx*30,b+nz*30)>sdAt(a-nx*30,b-nz*30)){nx=-nx;nz=-nz}
   const ocean=sdAt(a+nx*400,b+nz*400)<-350&&a<6500,w=ocean?70:30;if(i)L+=Math.hypot(a-pts[i-1][0],b-pts[i-1][1]);pos.push(a-nx*4,.5,b-nz*4,a+nx*w,.5,b+nz*w);uv.push(L/60,1,L/60,0)}
  for(let i=0;i<pts.length;i++){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);S.add(new T.Mesh(g,foamMat))}
/* Bäume: siehe Modul 07c (Baumarten mit Wind) */

/* Wolken aus weichen Bildtafeln */
/* Wolken: Haufenwolken zum Durchfliegen, Cirren in großer Höhe */
const puffTex=new T.CanvasTexture(cv(256,(c,n)=>{for(let k=0;k<70;k++){const a=sr()*6.283,d=Math.pow(sr(),.7)*n*.3,x=n/2+Math.cos(a)*d,y=n/2+Math.sin(a)*d*.75,r=n*(.06+sr()*.13),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.6,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}
  c.globalCompositeOperation='source-atop';const s=c.createLinearGradient(0,n*.2,0,n*.85);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.55,'rgba(205,212,222,.35)');s.addColorStop(1,'rgba(150,160,175,.75)');c.fillStyle=s;c.fillRect(0,0,n,n)}));
const cirTex=new T.CanvasTexture(cv(256,(c,n)=>{for(let k=0;k<40;k++){const y=n/2+(sr()-.5)*n*.3,x=sr()*n,w=n*(.2+sr()*.4),g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(x,y);c.scale(1,.12);c.translate(-x,-y);c.fillStyle=g;c.fillRect(0,0,n,n);c.restore()}}));
const cloudTop=new T.SpriteMaterial({map:puffTex,depthWrite:false,fog:true}),cloudBot=cloudTop.clone(),cirMat=new T.SpriteMaterial({map:cirTex,depthWrite:false,fog:false,opacity:.55});
const clouds=[];for(let i=0;i<46;i++){const cx=(sr()-.5)*36000,cz=(sr()-.5)*36000;if(Math.abs(cx)<1500&&cz>-500&&cz<5000)continue;const base=1300+sr()*800,R=380+sr()*420,Hc=260+sr()*380,n=16+(sr()*12|0);
  for(let k=0;k<n;k++){const a=sr()*6.283,r=Math.pow(sr(),.65)*R,q=r/R,h=(1-q*q)*Hc*(.35+.65*sr()),lo=h<Hc*.18,sp=new T.Sprite(lo?cloudBot:cloudTop),s=(220+sr()*260)*(1.15-q*.4);sp.scale.set(s*1.35,s,1);sp.position.set(cx+Math.cos(a)*r,base+h+s*.25,cz+Math.sin(a)*r*.8);S.add(sp)}
  clouds.push({c:V(cx,base+Hc*.45,cz),rh:R*1.05,rv:Hc*.65+90})}
for(let i=0;i<26;i++){const sp=new T.Sprite(cirMat),s=2500+sr()*3500;sp.scale.set(s,s*.35,1);sp.position.set((sr()-.5)*60000,9500+sr()*1500,(sr()-.5)*60000);S.add(sp)}
/* Weltraum-Abdunklung, Mond */
const spaceM=new T.ShaderMaterial({uniforms:{a:{value:0}},transparent:true,depthWrite:false,side:T.BackSide,
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float a;varying vec3 vP;void main(){float y=vP.y;float k=a*smoothstep(-.02,.45,y);vec3 c=mix(vec3(.03,.07,.18),vec3(.0,.0,.02),smoothstep(.05,.7,y));gl_FragColor=vec4(c,k);}'});
const space=new T.Mesh(new T.SphereGeometry(28000,32,16),spaceM);space.renderOrder=-2.5;space.frustumCulled=false;S.add(space);
stars.material.transparent=true;stars.renderOrder=-2.2;
/* Mond mit echter Mondphase (nach Datum), Sonne für große Höhen */
const moonTex=new T.CanvasTexture(cv(256,(c,n)=>{c.fillStyle='#d9d6cc';c.fillRect(0,0,n,n);for(let k=0;k<9;k++){const x=sr()*n,y=sr()*n,r=n*(.08+sr()*.16);c.fillStyle=`rgba(120,118,112,${.18+sr()*.2})`;c.beginPath();c.arc(x,y,r,0,7);c.fill()}for(let k=0;k<60;k++){const x=sr()*n,y=sr()*n,r=n*(.006+sr()*.025);c.fillStyle=`rgba(90,88,84,${.2+sr()*.3})`;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='rgba(255,255,250,.25)';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.7,0,7);c.fill()}}));
const moonM=new T.ShaderMaterial({uniforms:{map:{value:moonTex},S:{value:V(1,0,0)},Rv:{value:V(1,0,0)},Uv:{value:V(0,1,0)},Fv:{value:V(0,0,1)},op:{value:1}},transparent:true,depthWrite:false,
  vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n#include <logdepthbuf_vertex>\n}',
  fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform sampler2D map;uniform vec3 S,Rv,Uv,Fv;uniform float op;varying vec2 vU;void main(){\n#include <logdepthbuf_fragment>\nfloat r2=dot(vU,vU);if(r2>1.)discard;vec3 n=Rv*vU.x+Uv*vU.y+Fv*sqrt(1.-r2);float l=smoothstep(-.04,.12,dot(n,normalize(S)));vec3 t=texture2D(map,vU*.5+.5).rgb;vec3 c=t*(l*1.15+.035);float e=smoothstep(1.,.96,r2);gl_FragColor=vec4(c,op*e*max(l,.06));}'});
const moon=new T.Mesh(new T.PlaneGeometry(1,1),moonM);moon.scale.setScalar(1300);moon.renderOrder=-2.1;moon.frustumCulled=false;S.add(moon);
const sunS=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv(256,(c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.07,'rgba(255,255,250,1)');g.addColorStop(.1,'rgba(255,245,215,.55)');g.addColorStop(.3,'rgba(255,225,170,.14)');g.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=g;c.fillRect(0,0,n,n)})),blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,transparent:true}));
sunS.scale.setScalar(5200);sunS.renderOrder=-2;S.add(sunS);
const PHASE=(()=>{const d=Date.now()/864e5-10962.7597;return((d/29.530588)%1+1)%1})();
const PHN=['Neumond','zunehmende Sichel','zunehmender Halbmond','zunehmender Mond','Vollmond','abnehmender Mond','abnehmender Halbmond','abnehmende Sichel'][Math.round(PHASE*8)%8];
function skyBodies(c){const el=PHASE*6.2832,phi=Math.min(el,6.2832-el),sg=el<Math.PI?1:-1;let Sv,Mv;const dir=(az,e)=>V(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e));
  const place=(A,e2)=>{const e1=Math.asin(clamp(A.y,-1,1)),az1=Math.atan2(A.x,A.z),ca=clamp((Math.cos(phi)-Math.sin(e1)*Math.sin(e2))/(Math.cos(e1)*Math.cos(e2)),-1,1);return dir(az1+sg*Math.acos(ca),e2)};
  if(G.night){Mv=sunDir.clone();Sv=place(Mv,-.3)}else{Sv=sunDir.clone();Mv=place(Sv,clamp(Math.PI-phi-Math.asin(Sv.y)-.03,.04,.42))}
  moon.position.copy(c).addScaledVector(Mv,26000);moon.quaternion.copy(cam.quaternion);moonM.uniforms.S.value.copy(Sv);moonM.uniforms.Rv.value.set(1,0,0).applyQuaternion(cam.quaternion);moonM.uniforms.Uv.value.set(0,1,0).applyQuaternion(cam.quaternion);moonM.uniforms.Fv.value.set(0,0,1).applyQuaternion(cam.quaternion);
  moonM.uniforms.op.value=Mv.y<-.02?0:Math.max(G.night?1:G.env==='abend'?.55:G.env==='nebel'?0:.28,clamp((c.y-6000)/7000,0,.97));
  sunS.position.copy(c).addScaledVector(Sv,27000);sunS.visible=!G.night&&Sv.y>-.03&&G.env!=='nebel';sunS.material.opacity=clamp((c.y-3500)/7000,0,1)}
function label(txt,w,h,font,col='#f4f1ea',sh='#1b1b1b'){const t=new T.CanvasTexture(cv(512,(c,n)=>{c.clearRect(0,0,n,n);c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=sh;c.fillText(txt,n/2+8,n/2+8);c.fillStyle=col;c.fillText(txt,n/2,n/2)}));t.anisotropy=4;t.encoding=T.sRGBEncoding;
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false}))}
/* Träger kommt nach den Helfern (siehe unten) */

