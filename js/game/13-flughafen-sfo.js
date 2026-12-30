/* ---------- Flughäfen der Bucht: SFO, Oakland, Hayward, Half Moon Bay, San Carlos, Buchanan Field, ehem. NAS Alameda ----------
   Pisten nach echten Schwellenkoordinaten (AIRP in 07), Markierungen nach FAA-Schema: Schwellenbalken nach Pistenbreite, Kennziffer mit L/R,
   Zielpunktmarkierung bei 305 m, Aufsetzzone bei großen Plätzen, unterbrochene Mittellinie, Randlinien; geschlossene Pisten mit gelben Kreuzen.
   Je Flughafen eine Atlastextur für alle Bodenflächen (1 Zeichenaufruf), Gebäude zusammengefasst (1), Befeuerung nur nachts (1).
   Rollwege, Vorfeld und Gebäude sind schematisch (Lage geschätzt), nicht vermessen. */
const rwTex=(()=>{const t=new T.CanvasTexture(cv(256,(c,n)=>{c.fillStyle='#3e4042';c.fillRect(0,0,n,n);c.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<30;k++)c.fillRect(n*.3+Math.random()*n*.4,Math.random()*n,3,30);c.fillStyle='#e8e8e2';c.fillRect(n/2-2,0,4,n*.55)}));t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t})();
const AIRG=[];
const OSMA=(DATA.airports&&DATA.airports.ap)||{};/* echte Flughafendaten (13c); dann keine geschätzten Rollwege und Gebäude */
{const CW=128,CH=512,CAP=360,SEG=61;
 for(const a of AIRP){const ends=[];for(const r of a.rw)ends.push([r,0],[r,1]);const nc=2+ends.length,cvs=document.createElement('canvas');cvs.width=CW*nc;cvs.height=CH;const c=cvs.getContext('2d');
  const asph=(x0,shade)=>{c.fillStyle=shade;c.fillRect(x0,0,CW,CH);for(let k=0;k<900;k++){const v=50+Math.random()*30|0;c.fillStyle=`rgba(${v},${v},${v+2},.35)`;c.fillRect(x0+Math.random()*CW,Math.random()*CH,1+Math.random()*2,1+Math.random()*2)}for(let k=0;k<14;k++){c.fillStyle='rgba(15,15,16,.18)';c.fillRect(x0+CW*.35+Math.random()*CW*.3,Math.random()*CH,2+Math.random()*4,20+Math.random()*60)}};
  /* Zelle 0: Pistenbelag, 61 m Mittellinienperiode (36,6 m Strich), Randlinien */asph(0,'#3c3e41');c.fillStyle='#e9e9e3';c.fillRect(CW/2-2,0,4,CH*.6);c.fillRect(3,0,3,CH);c.fillRect(CW-6,0,3,CH);
  /* Zelle 1: Rollweg mit gelber Mittellinie und Randlinien; linker Rand ohne Linien fürs Vorfeld */asph(CW,'#45474a');c.fillStyle='#d9b23a';c.fillRect(CW+CW*.62,0,4,CH);c.fillRect(CW+CW-8,0,3,CH);c.fillRect(CW+CW*.3,0,3,CH);
  /* Pistenenden: Zelle unten = Schwelle, oben = 360 m einwärts, gezeichnet in Metern */
  ends.forEach(([r,k],i)=>{const x0=CW*(2+i),w=r[2],e=r[k],des=e[0];asph(x0,'#3c3e41');c.save();c.beginPath();c.rect(x0,0,CW,CH);c.clip();c.setTransform(CW/w,0,0,-CH/CAP,x0+CW/2,CH);
   c.fillStyle='#e9e9e3';c.fillRect(-w/2+.9,0,.9,CAP);c.fillRect(w/2-1.8,0,.9,CAP);
   if(a.closed){c.fillStyle='#e3c13a';for(const y of[40,190]){c.save();c.translate(0,y+30);for(const s of[1,-1]){c.save();c.rotate(s*.6);c.fillRect(-3,-36,6,72);c.restore()}c.restore()}}
   else{const nb={23:8,46:12,61:16}[w]||12,bw=1.75,gap=(w-6-nb*bw)/(nb+1);for(let b=0;b<nb;b++){const x=-w/2+3+gap+(b)*(bw+gap)+(b>=nb/2?gap*1.2:0)-gap*.6;c.fillRect(x,6,bw,46)}
    /* Kennziffer: Zahl oben, Buchstabe darunter (zur Schwelle hin) */const num=des.replace(/[LRC]/,''),let_=des.replace(/[0-9]/g,'');c.save();c.scale(1,-1);c.font=`900 ${w>30?18:12}px Arial`;c.textAlign='center';c.textBaseline='alphabetic';
    if(let_){c.fillText(let_,0,-(64));c.fillText(num,0,-(64+(w>30?22:15)))}else c.fillText(num,0,-64);c.restore();
    c.fillRect(-.45,(let_?110:90),.9,CAP);
    /* Zielpunkt bei 305 m */if(w>=30)for(const s of[-1,1])c.fillRect(s*(w*.2)-(s<0?9:0)+(s>0?0:0),305,9,CAP-305);
    /* Aufsetzzone */if(a.big&&w>=45)for(const y of[150,225])for(const s of[-1,1])for(let q=0;q<3;q++)c.fillRect(s*(w*.2+q*2.6)-(s<0?1.8:0),y,1.8,22)}
   c.restore()});
  const tex=new T.CanvasTexture(cvs);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
  const P=[],U=[],quad=(p0,p1,p2,p3,u0,u1,v0,v1)=>{for(const[p,u,v]of[[p0,u0,v0],[p1,u1,v0],[p2,u1,v1],[p0,u0,v0],[p2,u1,v1],[p3,u0,v1]]){P.push(p.x,p.y,p.z);U.push(u,v)}};
  const cu=i=>[(i*CW+1)/(nc*CW),((i+1)*CW-1)/(nc*CW)],y=a.el+.15,F=[],LP=[],LC=[],col=new T.Color();let ei=0,ctr=V();
  for(const r of a.rw){const A=gv(r[0][1],r[0][2],y),B=gv(r[1][1],r[1][2],y),d=B.clone().sub(A),L=d.length();d.normalize();const n=V(-d.z,0,d.x),w=r[2],h=n.clone().multiplyScalar(w/2);ctr.add(A).add(B);
   const at=(s,o=0)=>A.clone().addScaledVector(d,s).addScaledVector(n,o);
   /* Enden */for(const k of[0,1]){const[u0,u1]=cu(2+ei++);if(!k)quad(at(0,-w/2),at(0,w/2),at(CAP,w/2),at(CAP,-w/2),u0,u1,0,1);else quad(at(L,w/2),at(L,-w/2),at(L-CAP,-w/2),at(L-CAP,w/2),u0,u1,0,1)}
   /* Belag in 61-m-Stücken */{const[u0,u1]=cu(0);for(let s=CAP;s<L-CAP;s+=SEG){const s1=Math.min(s+SEG,L-CAP),f=(s1-s)/SEG;quad(at(s,-w/2),at(s,w/2),at(s1,w/2),at(s1,-w/2),u0,u1,1,1-f)}}
   /* Rollweg parallel, Verbindungen an Enden und Mitte */if(!a.closed&&!OSMA[a.id]){const side=a.rw.length>2?(r===a.rw[0]?-1:1):1,off=side*(w/2+(a.big?190:110)),tw=a.big?23:15,[t0,t1]=cu(1);
    for(let s=-40;s<L+40;s+=SEG){const s1=Math.min(s+SEG,L+40);quad(at(s,off-tw/2),at(s,off+tw/2),at(s1,off+tw/2),at(s1,off-tw/2),t0,t1,0,(s1-s)/SEG)}
    for(const s of[20,L/2,L-20]){const o0=side*w/2,o1=off;const p0=at(s-tw/2,Math.min(o0,o1)),p1=at(s+tw/2,Math.min(o0,o1)),p2=at(s+tw/2,Math.max(o0,o1)),p3=at(s-tw/2,Math.max(o0,o1));for(const p of[p0,p1,p2,p3])p.y-=.03;quad(p0,p1,p2,p3,t0,t0+(t1-t0)*.25,0,1)}
    /* Vorfeld und Gebäude am ersten Rollweg der Hauptpiste */if(r===a.rw[0]&&a.id!=='SFO'){const ao=off+side*(tw/2+90),ap0=at(L*.3,ao-side*80),ap1=at(L*.7,ao-side*80),ap2=at(L*.7,ao+side*80),ap3=at(L*.3,ao+side*80);for(const p of[ap0,ap1,ap2,ap3])p.y-=.02;quad(ap0,ap1,ap2,ap3,t0,t0+(t1-t0)*.25,0,1);
     const bo=ao+side*120,yaw=Math.atan2(d.x,d.z),add=(s,o,wd,dp,ht,c1,c2)=>{const p=at(s,o);F.push({p,yaw,wd,dp,ht,c1,c2})};
     if(a.big){add(L*.5,bo+side*30,120,40,16,'#d9dad6','#a9aeb1');add(L*.36,bo+side*20,60,30,14,'#d2d4d1','#a3a8ab')}
     for(let q=0;q<(a.big?3:5);q++)add(L*(a.big?.62:.32)+q*55,bo,46,38,12,'#b9bec2','#8e959a');
     if(a.tw)F.push({p:at(L*.45,bo-side*10),yaw,tower:1})}}
   /* Befeuerung: Rand weiß alle 60 m, Schwellen grün/rot */if(!a.closed){for(let s=0;s<=L;s+=60)for(const o of[-w/2-1,w/2+1]){LP.push(...at(s,o).toArray());col.set(0xfff4d8);LC.push(col.r,col.g,col.b)}
    for(const[s,c0]of[[0,0x30ff60],[L,0xff3030]])for(let o=-w/2;o<=w/2;o+=3){LP.push(...at(s,o).toArray());col.set(c0);LC.push(col.r,col.g,col.b)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));{const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new T.BufferAttribute(N,3))}
  const grp=new T.Group();const gm=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));gm.receiveShadow=true;grp.add(gm);
  /* Gebäude: Hallen, Abfertigung, Turm mit Glaskanzel (schematisch) */if(F.length){const B=[];const m4=new T.Matrix4(),q=new T.Quaternion();
   for(const b of F){const o=new T.Group();o.position.copy(b.p);o.position.y=a.el;o.rotation.y=b.yaw;const L2=b.tower?[...box('#d6d8d5',0,0,0,6,26,6,'#c9ccc9'),...box('#28343c',0,26,0,10,5,10,'#bfc3c4'),...box('#cfd2d0',0,31,0,11,1,11),...box('#c8352b',0,32,0,.4,4,.4)]:[...box(b.c1,0,0,0,b.wd,b.ht,b.dp,b.c2),...box('#5a6166',0,0,-b.dp/2-.05,b.wd*.8,b.ht*.75,.1)];
    o.updateMatrixWorld(true);for(const f of L2)B.push([f[0],...f.slice(1).map(v=>V(...v).applyMatrix4(o.matrixWorld).toArray())])}
   const bm=mesh(B);bm.castShadow=bm.receiveShadow=true;grp.add(bm)}
  let lights=null;if(LP.length){const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(LP,3));lg.setAttribute('color',new T.Float32BufferAttribute(LC,3));
   lights=new T.Points(lg,new T.PointsMaterial({size:2.2,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false}));lights.visible=false;grp.add(lights)}
  S.add(grp);AIRG.push({a,grp,lights,c:ctr.multiplyScalar(1/(2*a.rw.length))})}}
/* Sichtbarkeit nach Entfernung, Befeuerung bei Dämmerung und Nacht */
function airUp(){const dk=DK[G.env]||0;if(OSMGLASS.mat)OSMGLASS.mat.color.copy(OSMGLASS.day).lerp(OSMGLASS.night,clamp((dk-.15)/.5,0,1));for(const id in OSMA){const o=OSMA[id];if(o.grp)o.grp.visible=cam.position.distanceToSquared(o.c)<(o.bld.length>600?1.0e8:2.0e8)}for(const g of AIRG){const d2=cam.position.distanceToSquared(g.c);g.grp.visible=d2<1.2e9;if(g.lights)g.lights.visible=g.grp.visible&&dk>.25&&d2<6.4e8}}
LM.r28r={A:gv(37.61353362,-122.35714112),B:gv(37.62873872,-122.39339187)};
/* Terminals und Tower von SFO jetzt im Flughafenbetrieb (16b) */
