/* ---------- Brücken ---------- */
function beam(F,a,b,w,h,col){const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();if(L<.01)return;d.normalize();const up=Math.abs(d.y)>.95?V(1,0,0):V(0,1,0),s=V().crossVectors(d,up).normalize().multiplyScalar(w/2),t=V().crossVectors(s,d).normalize().multiplyScalar(h/2);
  const c=(e,f,g)=>[a[0]+e*s.x+f*t.x+g*(b[0]-a[0]),a[1]+e*s.y+f*t.y+g*(b[1]-a[1]),a[2]+e*s.z+f*t.z+g*(b[2]-a[2])];
  const q=(p1,p2,p3,p4)=>F.push([col,p1,p2,p3,p4]);q(c(-1,-1,0),c(1,-1,0),c(1,-1,1),c(-1,-1,1));q(c(-1,1,0),c(1,1,0),c(1,1,1),c(-1,1,1));q(c(-1,-1,0),c(-1,1,0),c(-1,1,1),c(-1,-1,1));q(c(1,-1,0),c(1,1,0),c(1,1,1),c(1,-1,1))}
const BR=[];/* Kollisionsdaten */
function bridgeGroup(A,dirTo,len){const g=new T.Group(),dx=dirTo.x-A.x,dz=dirTo.z-A.z;g.position.copy(A);g.rotation.y=Math.atan2(-dx,-dz);S.add(g);g.updateMatrixWorld(true);return g}
const P3=(u,v,y)=>[v,y,-u];
/* Golden Gate Bridge: Hauptspannweite 1280 m, Türme 227 m, Fahrbahn 67 m über dem Wasser */
{const IO='#9c2f1f',IO2='#822718',mid=gv(37.8199,-122.4783),g=new T.Group();g.position.copy(mid);g.rotation.y=.168;S.add(g);
 const F=[],DY=67,TU=640,AU=983,U0=-1400,U1=1060,CV=13.7,cy=u=>{const a=Math.abs(u);if(a<=TU)return 75+152*(u/TU)**2;const t=(a-TU)/(AU-TU);return 227+(60-227)*t-22*Math.sin(Math.PI*t)};
 for(const tu of[-TU,TU]){F.push(...box('#8e8f8c',0,-8,-tu,46,22,40,'#9a9b98'));for(const s of[-1,1]){for(let y=14;y<227;y+=12){const w=y<DY?12:9-(y-DY)/160*2.2;F.push(...box(y%24<12?IO:IO2,s*16,y,-tu,w,12,w*1.25))}}
   for(const[y,h]of[[46,9],[DY+39,12],[DY+79,10],[DY+115,9],[214,8]])F.push(...box(IO,0,y,-tu,26,h,6,IO2));for(const s of[-1,1])F.push(...box(IO2,s*16,227,-tu,7,3,9))}
 for(let u=U0;u<U1;u+=30){const gy=Math.max(0,height(...(()=>{const p=V(0,0,-u).applyEuler(g.rotation).add(mid);return[p.x,p.z]})()));F.push(...box('#3d4043',0,DY,-u-15,27,.8,30,'#3b3e41'),...box(IO,13.6,DY-7.6,-u-15,.8,8.2,30),...box(IO,-13.6,DY-7.6,-u-15,.8,8.2,30),...box(IO2,0,DY-7.8,-u-15,27,.6,30),...box('#d8d6d0',13.3,DY+.8,-u-15,.3,1.1,30),...box('#d8d6d0',-13.3,DY+.8,-u-15,.3,1.1,30));
   for(let k=0;k<2;k++){const uu=u+k*15;F.push(...box(IO2,13.6,DY-7.6,-uu,1,8,.6),...box(IO2,-13.6,DY-7.6,-uu,1,8,.6))}
   if(Math.abs(u)>AU+20&&gy<DY-9&&(u%60===0))for(const s of[-1,1])F.push(...box(IO2,s*10,gy-2,-u,4,DY-8-gy+2,4))}
 for(const s of[-1,1]){for(let u=-AU;u<AU;u+=20){beam(F,P3(u,s*CV,cy(u)),P3(u+20,s*CV,cy(u+20)),1.1,1.1,IO)}for(let u=-AU+8;u<AU;u+=15.2){const y=cy(u);if(y>DY+2)F.push(...box(IO2,s*CV,DY,-u,.28,y-DY,.28))}}
 for(const au of[-AU,AU])F.push(...box('#9b9c98',0,0,-au,44,DY+6,50,'#a5a6a2'));
 const m=mesh(F,shipMat,.2);g.add(m);shade(g);
 for(const tu of[-TU,TU])for(const s of[-1,1]){const l=glow('#ff2414',2.4,{blink:[2,1],min:.005});l.position.set(s*16,230,-tu);g.add(l)}
 const lp=[];for(let u=U0;u<U1;u+=50)for(const s of[-1,1])lp.push(s*13.3,DY+9,-u);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(lp,3));const pts=new T.Points(pg,new T.PointsMaterial({color:0xffb04a,size:3,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));g.add(pts);
 g.updateMatrixWorld(true);BR.push({n:'Golden Gate Bridge',g,u0:U0,u1:U1,hw:14.5,dy:()=>DY,td:8.5,towers:[-TU,TU],tw:21,th:229,cv:CV,cy,cu:AU});LM.gg={g,pts,DY,U0,U1}}
/* San Francisco–Oakland Bay Bridge: Westteil mit zwei Hängebrücken, Ostteil mit selbstverankerter Hängebrücke */
{const A=gv(37.7884,-122.3905),B=gv(37.8090,-122.3700),L=A.distanceTo(B),g=bridgeGroup(A,B,L),F=[],SG='#a7afb3',SD='#8a9297',DY=58,s=L/2900,TW=[354,1058,1842,2546].map(u=>u*s),AN=[0,L/2,L];
 const cy=u=>{for(let i=0;i<3;i++){const a=i===0?AN[0]:i===1?TW[1]:TW[2]};let p=[AN[0],TW[0],TW[1],AN[1],TW[2],TW[3],AN[2]],y=[62,160,160,70,160,160,62];for(let i=0;i<6;i++)if(u>=p[i]&&u<=p[i+1]){const t=(u-p[i])/(p[i+1]-p[i]),sag=(i===1||i===4)?88:14;return y[i]+(y[i+1]-y[i])*t-sag*Math.sin(Math.PI*t)}return 60};
 for(let u=-120;u<L+40;u+=30){F.push(...box('#3e4144',0,DY,-u-15,22,.8,30,'#3c3f42'),...box(SG,11,DY-9,-u-15,.8,9.6,30),...box(SG,-11,DY-9,-u-15,.8,9.6,30),...box(SD,0,DY-9.2,-u-15,22,.8,30),...box(SD,0,DY-4.6,-u-15,22,.6,30))}
 for(const tu of TW){F.push(...box('#8f908c',0,-6,-tu,34,16,24));for(const sg of[-1,1])F.push(...box(SG,sg*12,10,-tu,5,150,6));for(const y of[40,90,130,158])F.push(...box(SD,0,y,-tu,24,3,4));for(let y=60;y<150;y+=25){beam(F,P3(tu,-12,y),P3(tu,12,y+25),1.2,1.2,SD);beam(F,P3(tu,12,y),P3(tu,-12,y+25),1.2,1.2,SD)}}
 F.push(...box('#9b9c98',0,0,-L/2,50,DY+14,60,'#a5a6a2'));
 const bl=[];for(const sg of[-1,1]){for(let u=0;u<L;u+=20)beam(F,P3(u,sg*11,cy(u)),P3(u+20,sg*11,cy(u+20)),.9,.9,SG);for(let u=6;u<L;u+=12){const y=cy(u);if(y>DY+2){F.push(...box(SD,sg*11,DY,-u,.25,y-DY,.25));for(let yy=DY+4;yy<y;yy+=9)bl.push(sg*11,yy,-u)}}}
 g.add(mesh(F,shipMat,.2));shade(g);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(bl,3));const bp=new T.Points(pg,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));g.add(bp);
 for(const tu of TW){const l=glow('#ff2414',2,{blink:[2,1,.3],min:.004});l.position.set(0,162,-tu);g.add(l)}
 BR.push({n:'Bay Bridge',g,u0:-120,u1:L+40,hw:12,dy:()=>DY,td:10,towers:TW,tw:16,th:162,cv:11,cy,cu:L});LM.bbw={g,bp,L,DY}}
{const A=gv(37.8132,-122.3600),B=gv(37.8240,-122.3060),L=A.distanceTo(B),g=bridgeGroup(A,B,L),F=[],W='#e6e7e4',DY=u=>u<565?50:50-38*Math.min(1,(u-565)/(L-565)),TU=385;
 for(let u=0;u<L;u+=30){const y=DY(u+15);F.push(...box('#3e4144',0,y,-u-15,48,.9,30,'#3c3f42'),...box('#cfd2d0',0,y-5,-u-15,46,5,30,'#c7cac8'));if(u>565&&u%150<30)F.push(...box('#b9bcba',-12,0,-u,6,y-5,8),...box('#b9bcba',12,0,-u,6,y-5,8))}
 for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])F.push(...box(W,a,0,-TU+b,4,160,4));F.push(...box('#9d9e9a',0,-6,-TU,22,12,22));
 const cy=u=>u<TU?50+110*(clamp(u,0,TU)/TU)**1.6:50+110*(clamp(565-u,0,565)/(565-TU))**1.6;for(const sg of[-1,1]){for(let u=0;u<565;u+=15)beam(F,P3(u,sg*20,cy(u)),P3(u+15,sg*20,cy(u+15)),.9,.9,W);for(let u=10;u<560;u+=12){const y=cy(u);if(y>DY(u)+2)F.push(...box('#d5d6d3',sg*20,DY(u),-u,.25,y-DY(u),.25))}}
 g.add(mesh(F,shipMat,.2));shade(g);const l=glow('#ff2414',2,{blink:[2,1],min:.004});l.position.set(0,162,-TU);g.add(l);BR.push({n:'Bay Bridge',g,u0:0,u1:L,hw:25,dy:DY,td:6,towers:[TU],tw:8,th:162,cv:20,cy,cu:565})}
/* Richmond–San Rafael Bridge */{const A=gv(37.9353,-122.4995),B=gv(37.9300,-122.4310),L=A.distanceTo(B),g=bridgeGroup(A,B,L),F=[],DY=u=>{const t=u/L;return 18+38*Math.max(0,1-Math.abs(t-.33)/.08)+38*Math.max(0,1-Math.abs(t-.66)/.08)};
 for(let u=0;u<L;u+=40){const y=DY(u+20);F.push(...box('#4a4c4e',0,y,-u-20,14,1,40,'#424446'),...box('#7c8286',0,0,-u-20,5,y,4));const hm=Math.max(0,1-Math.min(Math.abs(u/L-.33),Math.abs(u/L-.66))/.12);if(hm>0)for(const sg of[-1,1])F.push(...box('#7c8286',sg*7,y,-u-20,.8,10*hm+2,40))}
 g.add(mesh(F,shipMat,.2));BR.push({n:'Richmond-San-Rafael-Brücke',g,u0:0,u1:L,hw:8,dy:DY,td:4,towers:[],tw:0,th:0,cv:0,cy:()=>0,cu:0})}
function bridgeHit(p){if(p.y>240)return null;for(const b of BR){const l=b.g.worldToLocal(p.clone()),u=-l.z,v=l.x,y=l.y;if(u<b.u0-20||u>b.u1+20||Math.abs(v)>40)continue;const dy=b.dy(u);
  if(Math.abs(v)<b.hw+1&&y<dy+3&&y>dy-b.td-1)return b.n;for(const t of b.towers)if(Math.abs(u-t)<9&&Math.abs(v)<b.tw&&y<b.th)return b.n;
  if(b.cv&&Math.abs(u)<=b.cu&&u>=0-1e9&&Math.abs(Math.abs(v)-b.cv)<2.5&&y>dy&&y<b.cy(u)+1.5)return b.n}return null}

