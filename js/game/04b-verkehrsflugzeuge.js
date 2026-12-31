/* ---------- Verkehrsflugzeuge und Air Force One (selbst gebaute Modelle) ----------
   Glatte Rümpfe aus Querschnittsringen (mit Bugspitze, hochgezogenem Heck, beim Jumbo Oberdeck-Höcker),
   gepfeilte Flügel mit Profildicke, V-Stellung und Winglets, Triebwerksgondeln mit Lufteinlauf, Fan und Spinner,
   Fahrwerk. Bemalung als selbst gezeichnete Textur: Fenster, Türen, Cockpitscheiben, Blechstöße, Bauch.
   Maße angelehnt an A320 (n), 787 (w), E175 (r) und 747-200 / VC-25A (q). Nase zeigt nach −z, Rumpfachse auf y = 0.
   Alle Formen und Bemalungen sind im Code erzeugt; Logos echter Fluggesellschaften gibt es nicht. */
/* Detailstufe beim Laden: hoch nur bei ausdrücklich gewählter hoher Grafikstufe (Mobil ist Standard) */
const JHI=['mittel','hoch','ultra','foto'].includes(opt.gq)&&!!opt.mobileEdition;
const JSPEC={
 n:{L:37.6,R:1.98,span:34.1,wz:-3.2,wc:6.1,sweep:27,taper:.24,dih:5.5,wy:-1.25,eng:[[5.75,1]],eD:2.05,eL:4.4,gh:3.55,fin:[6.3,5.6,.32,38],stab:[6.2,3.6,.3,32],wl:1.8,door:[.1,.88]},
 w:{L:62.8,R:2.95,span:60.1,wz:-6.5,wc:10.4,sweep:32,taper:.2,dih:6,wy:-1.9,eng:[[9.8,1]],eD:3.25,eL:6.8,gh:5.0,fin:[10.8,9.4,.3,40],stab:[9.6,5.8,.28,34],wl:0,rake:1,door:[.08,.3,.62,.9]},
 r:{L:31.7,R:1.5,span:28.7,wz:-2,wc:4.6,sweep:25,taper:.27,dih:5,wy:-.95,eng:[[4.6,1]],eD:1.6,eL:3.7,gh:2.75,fin:[5.4,4.6,.33,40],stab:[5.2,2.7,.3,30],wl:1.3,door:[.1,.87]},
 q:{L:70.7,R:3.25,span:59.6,wz:-4.5,wc:13.5,sweep:37.5,taper:.22,dih:7,wy:-2.0,eng:[[11.9,1],[21.4,.93]],eD:2.65,eL:5.6,gh:5.6,fin:[12.5,11.5,.3,45],stab:[11,6.5,.28,36],wl:0,hump:1,door:[.07,.24,.45,.62,.86]}};
/* Textur-Atlas: oben 2048×512 Rumpf (x = Länge, y = Umfang ab Scheitel), unten Farbfelder und Seitenleitwerk */
const JA={W:2048,H:1024,FH:512};
const juv=(x,y)=>[x/JA.W,1-y/JA.H];
const JSW={wing:[40,560],cowl:[120,560],dark:[200,560],metal:[280,560],gear:[360,560],lip:[440,560],belly:[520,560]};
function jetAtlas(k,liv){const sp=JSPEC[k],L=sp.L,R=sp.R,C=2*Math.PI*R,W=JA.W,FH=JA.FH;
 return cv(W,(c)=>{c.canvas.height=JA.H;const X=z=>z/L*W,U=s=>s/C*FH;/* z: Meter ab Bugspitze, s: Bogenlänge ab Scheitel */
  const af1=liv==='af1';
  c.fillStyle=af1?'#eef1f4':'#e9ebea';c.fillRect(0,0,W,FH);
  /* Bauch */c.fillStyle=af1?'#86aacb':'#c8cdd2';const b0=af1?.3:.36;c.fillRect(0,FH*b0,W,FH*(1-2*b0));
  if(af1){/* VC-25A: dunkelblaues Fensterband mit Zierlinie, hellblaue Unterseite */
   for(const s of[1,-1]){const yc=s>0?FH*.215:FH*.785,h=U(.95);c.fillStyle='#1c3d6e';c.fillRect(X(1.2),yc-h/2,W,h);c.fillStyle='#b8995a';c.fillRect(X(1.2),yc+h/2+1,W,U(.08));c.fillStyle='#1c3d6e';c.fillRect(X(1.2),yc+h/2+U(.16),W,U(.22))}
   /* Nase: Band läuft zur Spitze zusammen */c.fillStyle='#1c3d6e';c.fillRect(0,FH*.1,X(1.3),FH*.8)}
  /* Blechstöße */c.strokeStyle='rgba(60,70,80,.16)';c.lineWidth=1;for(let z=2;z<L;z+=.53*4){c.beginPath();c.moveTo(X(z),0);c.lineTo(X(z),FH);c.stroke()}
  for(const f of[.12,.3,.7,.88]){c.beginPath();c.moveTo(0,FH*f);c.lineTo(W,FH*f);c.stroke()}
  /* Fenster beidseitig */const wy=[.205,.795],pitch=.53,z0=L*.09,z1=L*.8,wh=U(.36),ww=Math.max(3,X(.24));
  const doors=sp.door.map(f=>f*L);
  for(const f of wy){const yc=FH*f;for(let z=z0;z<z1;z+=pitch){if(doors.some(d=>Math.abs(z-d)<1.1))continue;if(sp.wz&&Math.abs(z-(L/2+sp.wz+sp.wc*.45))<.4&&k!=='q')continue;
    c.fillStyle=af1?'#0d1a2c':'#1d232b';const x=X(z);c.beginPath();c.roundRect?c.roundRect(x-ww/2,yc-wh/2,ww,wh,ww*.45):c.rect(x-ww/2,yc-wh/2,ww,wh);c.fill();c.fillStyle='rgba(160,190,220,.35)';c.fillRect(x-ww/2+1,yc-wh/2+1,ww*.35,wh*.4)}}
  if(sp.hump){/* Oberdeckfenster */for(const f of[.1,.9]){const yc=FH*f;for(let z=L*.1;z<L*.3;z+=pitch){c.fillStyle=af1?'#1a2a40':'#1d232b';c.fillRect(X(z)-ww/2,yc-wh/2,ww,wh)}}}
  /* Türen */c.strokeStyle=af1?'rgba(20,40,70,.75)':'rgba(70,78,88,.7)';c.lineWidth=2;for(const f of wy)for(const d of doors){const yc=FH*f,dh=U(1.85),dw=X(.85);c.strokeRect(X(d)-dw/2,yc-dh*.42,dw,dh);c.fillStyle='rgba(70,78,88,.5)';c.fillRect(X(d)+dw*.2,yc,X(.12),U(.05))}
  /* Cockpitscheiben (Bug, oben seitlich) */c.fillStyle='#141a21';const cz=sp.hump?L*.075:L*.055;for(const s of[1,-1]){const yc=s>0?FH*.12:FH*.88;c.beginPath();c.moveTo(X(cz-.9),yc-U(.18)*s);c.lineTo(X(cz+.5),yc-U(.32)*s);c.lineTo(X(cz+.5),yc+U(.25)*s);c.lineTo(X(cz-1.1),yc+U(.3)*s);c.closePath();c.fill()}
  c.fillRect(X(cz-1.05),FH*.035,X(.9),FH*.035);c.fillRect(X(cz-1.05),FH*.93,X(.9),FH*.035);
  /* Kennzeichen hinten */c.fillStyle=af1?'#1c3d6e':'#30363d';c.font=`700 ${U(.45)|0}px Arial`;c.textAlign='center';c.textBaseline='middle';
  let reg=af1?'28000':'N'+(300+((k.charCodeAt(0)*37)%600))+'SK';/* rechte Seite spiegelt die Textur waagerecht, linke senkrecht */const txt=(t,x,f)=>{c.save();c.translate(x,FH*f);c.scale(f<.5?-1:1,f<.5?1:-1);c.fillText(t,0,0);c.restore()};txt(reg,X(L*.84),.2);txt(reg,X(L*.84),.8);
  if(af1){/* Schriftzug über den Fenstern, links spiegelverkehrt gezeichnet, damit er auf beiden Seiten lesbar ist */c.font=`800 ${U(1.2)|0}px "Times New Roman",serif`;c.fillStyle='#1c3d6e';
   const t='UNITED STATES OF AMERICA';txt(t,X(L*.3),.125);txt(t,X(L*.3),.875);
   /* Flagge am Rumpfende und Siegel (vereinfacht) am Bug */for(const[f,m]of[[.16,1],[.84,-1]]){c.save();c.translate(X(L*.11),FH*f+U(.6));c.scale(m,1);c.fillStyle='#1c3d6e';c.beginPath();c.arc(0,0,U(.6),0,6.283);c.fill();c.fillStyle='#d8c07a';c.beginPath();c.arc(0,0,U(.48),0,6.283);c.fill();c.fillStyle='#1c3d6e';c.beginPath();c.arc(0,0,U(.36),0,6.283);c.fill();c.restore()}}
  /* Farbfelder */const sw=(n,col)=>{const[x,y]=JSW[n];c.fillStyle=col;c.fillRect(x-30,y-30,60,60)};
  sw('wing',af1?'#c4cbd2':'#b9bfc5');sw('cowl',af1?'#dde4ea':'#d9dce0');sw('dark','#17191c');sw('metal','#a8adb3');sw('gear','#d9dcdc');sw('lip','#c2c6ca');sw('belly',af1?'#86aacb':'#c8cdd2');
  /* Seitenleitwerk (Bereich 1024..2048 × 512..1024): u = Sehne, v = Höhe */
  c.fillStyle=af1?'#f3f5f7':'#ffffff';c.fillRect(1024,512,1024,512);
  if(af1){/* Flagge oben am Leitwerk, Nummer darunter */const fx=1024+180,fy=512+80,fw=560,fh=300;for(let i=0;i<13;i++){c.fillStyle=i%2?'#ffffff':'#b22234';c.fillRect(fx,fy+i*fh/13,fw,fh/13+1)}c.fillStyle='#3c3b6e';c.fillRect(fx,fy,fw*.42,fh*7/13);c.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<6;j++){c.beginPath();c.arc(fx+18+j*36,fy+16+i*30,5,0,6.283);c.fill()}
   c.fillStyle='#1c3d6e';c.font='700 90px Arial';c.textAlign='center';c.fillText('28000',1024+470,512+520);c.fillStyle='#1c3d6e';c.fillRect(1024,512+880,1024,144)}
 })}
/* Geometrie-Helfer: einfache Liste von Dreiecken mit Normalen und UV, später zusammengeführt */
function JB(){return{p:[],n:[],u:[],g:[[],[]]}}
function jbTri(B,gi,a,b,c,ua,ub,uc){const g=B.g[gi];g.push([a,b,c,ua,ub,uc])}
function jbBuild(B,mats){/* Gruppen nacheinander, Normalen glatt je Teilfläche (vorher gesetzt) */const geo=new T.BufferGeometry(),P=[],N=[],U=[];let st=0;
 B.g.forEach((L,gi)=>{for(const t of L){for(let i=0;i<3;i++){P.push(...t[i].p);N.push(...t[i].n);U.push(...t[3+i])}}geo.addGroup(st,L.length*3,gi);st+=L.length*3});
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.computeBoundingSphere();return geo}
/* Gitterfläche: pts[i][j] = Vektor, uvs[i][j]; Normalen aus Nachbarn, Ausrichtung nach out(i,j) */
function jbGrid(B,gi,pts,uvs,out,wrapJ){const ni=pts.length,nj=pts[0].length,nrm=[];
 for(let i=0;i<ni;i++){nrm.push([]);for(let j=0;j<nj;j++){const i0=Math.max(0,i-1),i1=Math.min(ni-1,i+1),j0=wrapJ?(j-1+nj-1)%(nj-1):Math.max(0,j-1),j1=wrapJ?(j+1)%(nj-1):Math.min(nj-1,j+1);
  const a=pts[i1][j].clone().sub(pts[i0][j]),b=pts[i][j1].clone().sub(pts[i][j0]),n=a.cross(b);if(n.lengthSq()<1e-12)n.copy(out(i,j));n.normalize();if(n.dot(out(i,j))<0)n.negate();nrm[i].push(n)}}
 const vx=(i,j)=>({p:pts[i][j].toArray(),n:nrm[i][j].toArray()});
 for(let i=0;i<ni-1;i++)for(let j=0;j<nj-1;j++){const a=vx(i,j),b=vx(i+1,j),c=vx(i+1,j+1),d=vx(i,j+1);
  const fn=pts[i+1][j].clone().sub(pts[i][j]).cross(pts[i][j+1].clone().sub(pts[i][j])),o=out(i,j);const flip=fn.dot(o)<0;
  if(!flip){jbTri(B,gi,a,b,c,uvs[i][j],uvs[i+1][j],uvs[i+1][j+1]);jbTri(B,gi,a,c,d,uvs[i][j],uvs[i+1][j+1],uvs[i][j+1])}else{jbTri(B,gi,a,c,b,uvs[i][j],uvs[i+1][j+1],uvs[i+1][j]);jbTri(B,gi,a,d,c,uvs[i][j],uvs[i][j+1],uvs[i+1][j+1])}}}
/* Rumpf */
function jFus(B,sp,op={}){const L=sp.L,R=sp.R,nr=JHI?(op.lo?16:28):12,nz=JHI?(op.lo?30:56):20,pts=[],uvs=[],C=2*Math.PI*R;
 const prof=t=>{/* Halbmesser-Faktor, Mittenhöhe, Höcker */const zn=t*L;let r,cy=0;const nose=sp.hump?7.5:R*2.6;
  if(zn<nose){const s=zn/nose;r=Math.pow(Math.sin(s*Math.PI/2),.62);cy=-(1-s)*(1-s)*R*.28}else if(t<.76)r=1;else{const s=(t-.76)/.24;r=1-.9*Math.pow(s,1.25);cy=R*.62*Math.pow(s,1.4)}
  let hu=0;if(sp.hump){const a=clamp((t-.004)/.09,0,1),b=clamp((t-.27)/.1,0,1);hu=(a*a*(3-2*a))*(1-b*b*(3-2*b))*R*.62}return{r:Math.max(r,.02),cy,hu}};
 const ts=[];for(let i=0;i<=nz;i++){const s=i/nz;ts.push(s<.5?Math.pow(s*2,1.6)/2:s)}
 /* am Bug dichter: */for(let i=0;i<=nz;i++){const s=i/nz;ts[i]=s<.18?.18*Math.pow(s/.18,1.7):s}
 for(const t of ts){const{r,cy,hu}=prof(t),row=[],ur=[],z=-L/2+t*L;for(let j=0;j<=nr;j++){const a=j/nr*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a);let y=ca*R*r*1.03+cy;if(ca>0)y+=hu*Math.pow(ca,2.2);
  if(t>.8&&ca<0)y+= -ca*R*.25*(t-.8)/.2;/* Unterseite am Heck hochgezogen */row.push(V(sa*R*r,y,z));ur.push(juv(t*JA.W,j/nr*JA.FH))}pts.push(row);uvs.push(ur)}
 jbGrid(B,0,pts,uvs,(i,j)=>{const a=j/nr*2*Math.PI;return V(Math.sin(a),Math.cos(a),i<2?-1:0)},true);return prof}
/* Tragfläche oder Leitwerk: LE-Punkte je Station, Sehnenrichtung, Dickenrichtung */
function jSurf(B,gi,st,uvf){/* st: [{le:V, c:Number, cd:V, up:V, t:Number}] */const nc=JHI?9:4,top=[],bot=[],ut=[],ub=[];
 const th=x=>2.97*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1036*x*x*x*x)*.5;
 st.forEach((s,i)=>{const rt=[],rb=[],u1=[],u2=[];for(let j=0;j<=nc;j++){const x=.5-.5*Math.cos(j/nc*Math.PI),h=th(x)*s.t*s.c,b=s.le.clone().addScaledVector(s.cd,x*s.c);
  rt.push(b.clone().addScaledVector(s.up,h));rb.push(b.clone().addScaledVector(s.up,-h*.7));u1.push(uvf(x,i/(st.length-1),1));u2.push(uvf(x,i/(st.length-1),-1))}top.push(rt);bot.push(rb);ut.push(u1);ub.push(u2)});
 const upAt=i=>st[i].up;jbGrid(B,gi,top,ut,(i)=>upAt(i).clone(),false);jbGrid(B,gi,bot,ub,(i)=>upAt(i).clone().negate(),false);
 /* Spitze schließen */const l=st.length-1;for(let j=0;j<nc;j++){const n=st[l].cd.clone().cross(st[l].up).normalize();const s0=st[0].le.clone().sub(st[l].le);if(n.dot(s0)>0)n.negate();
  const A=top[l][j],Bv=top[l][j+1],Cv=bot[l][j+1],D=bot[l][j],vx=p=>({p:p.toArray(),n:n.toArray()}),uu=uvf(.5,1,1);const fn=Bv.clone().sub(A).cross(D.clone().sub(A));
  if(fn.dot(n)>=0){jbTri(B,gi,vx(A),vx(Bv),vx(Cv),uu,uu,uu);jbTri(B,gi,vx(A),vx(Cv),vx(D),uu,uu,uu)}else{jbTri(B,gi,vx(A),vx(Cv),vx(Bv),uu,uu,uu);jbTri(B,gi,vx(A),vx(D),vx(Cv),uu,uu,uu)}}}
/* Drehkörper um z: prof = [[z, r]], uv = Farbfeld */
function jLathe(B,gi,cx,cy,cz,prof,sw,inside){const nr=JHI?20:10,pts=[],uvs=[],uv=juv(...JSW[sw]);for(const[z,r]of prof){const row=[],ur=[];for(let j=0;j<=nr;j++){const a=j/nr*2*Math.PI;row.push(V(cx+Math.sin(a)*r,cy+Math.cos(a)*r,cz+z));ur.push(uv)}pts.push(row);uvs.push(ur)}
 jbGrid(B,gi,pts,uvs,(i,j)=>{const a=j/nr*2*Math.PI;const o=V(Math.sin(a),Math.cos(a),0);return inside?o.negate():o},true)}
function jDisk(B,gi,cx,cy,cz,r,sw,nz=-1){const nr=JHI?20:10,uv=juv(...JSW[sw]),n=[0,0,nz];for(let j=0;j<nr;j++){const a=j/nr*6.283,b=(j+1)/nr*6.283;const P=a=>[cx+Math.sin(a)*r,cy+Math.cos(a)*r,cz];
 const v0={p:[cx,cy,cz],n},v1={p:P(a),n},v2={p:P(b),n};if(nz<0)jbTri(B,gi,v0,v2,v1,uv,uv,uv);else jbTri(B,gi,v0,v1,v2,uv,uv,uv)}}
function jBox(B,gi,x,y,z,w,h,d,sw){const g=new T.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,uv=juv(...JSW[sw]);for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(k=>({p:[p.getX(i+k)+x,p.getY(i+k)+y,p.getZ(i+k)+z],n:[n.getX(i+k),n.getY(i+k),n.getZ(i+k)]}));jbTri(B,gi,t[0],t[1],t[2],uv,uv,uv)}}
function jWheel(B,gi,x,y,z,r,w){const g=new T.CylinderGeometry(r,r,w,JHI?12:8).rotateZ(Math.PI/2).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,uv=juv(...JSW.dark);for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(k=>({p:[p.getX(i+k)+x,p.getY(i+k)+y,p.getZ(i+k)+z],n:[n.getX(i+k),n.getY(i+k),n.getZ(i+k)]}));jbTri(B,gi,t[0],t[1],t[2],uv,uv,uv)}}
/* Ganzes Flugzeug: Gruppe 0 = Rumpf, Flügel, Triebwerke (Atlas), Gruppe 1 = Seitenleitwerk (bei Instanzen einfärbbar) */
function jetGeos(k,opts={}){const sp=JSPEC[k],L=sp.L,R=sp.R,B=JB(),T1=JB();jFus(B,sp,opts);
 const wsw=juv(...JSW.wing);const half=sp.span/2-R*.8,tanS=Math.tan(sp.sweep*Math.PI/180),tanD=Math.tan(sp.dih*Math.PI/180);
 for(const s of[1,-1]){/* Flügel: Wurzel im Rumpf, Knick bei 35 %, Spitze */const st=[];const n=JHI?7:3;for(let i=0;i<=n;i++){const f=i/n,kink=f<.33?f/.33:1,c=sp.wc*(f<.33?1-.32*kink:(1-.32)-(1-.32-sp.taper)*(f-.33)/.67);
   const le=V(s*(R*.55+f*half),sp.wy+f*half*tanD,sp.wz+f*half*tanS);st.push({le,c,cd:V(0,0,1),up:V(-s*tanD,1,0).normalize(),t:.13-.05*f})}
  jSurf(B,0,st,()=>wsw);
  if(sp.wl){/* Winglet nach oben */const tip=st[st.length-1],wl=[{le:tip.le.clone(),c:tip.c,cd:V(0,0,1),up:V(s,0,0),t:.08},{le:tip.le.clone().add(V(s*.25,sp.wl,tip.c*.55)),c:tip.c*.42,cd:V(0,0,1),up:V(s,0,0),t:.08}];jSurf(B,0,wl,()=>wsw)}
  else if(sp.rake){/* angeschrägte Spitze */}
  /* Höhenleitwerk */const hs=[],sh=sp.stab;for(let i=0;i<=3;i++){const f=i/3;hs.push({le:V(s*(R*.3+f*sh[0]),R*.35+f*sh[0]*.1,L/2-sh[1]-1.2+f*sh[0]*Math.tan(sh[3]*Math.PI/180)),c:sh[1]*(1-.62*f),cd:V(0,0,1),up:V(0,1,0),t:.1})}jSurf(B,0,hs,()=>wsw)}
 /* Seitenleitwerk */{const fn=sp.fin,stv=[];for(let i=0;i<=3;i++){const f=i/3;stv.push({le:V(0,R*.6+f*fn[0],L/2-fn[1]-1.6+f*fn[0]*Math.tan(fn[3]*Math.PI/180)),c:fn[1]*(1-.6*f),cd:V(0,0,1),up:V(1,0,0),t:.11})}
  jSurf(opts.finInAtlas?B:T1,opts.finInAtlas?0:0,stv,(x,f)=>juv(1024+x*1024,1024-f*512))}
 /* Triebwerke */for(const[ex,ef]of sp.eng)for(const s of[1,-1]){const D=sp.eD*ef,EL=sp.eL*ef,x=s*ex,y=sp.wy+ex*tanD-D*.62,z=sp.wz+ex*tanS-EL*.62;
  jLathe(B,0,x,y,z,[[0,D*.44],[.04*EL,D*.5],[.15*EL,D*.52],[.55*EL,D*.5],[.85*EL,D*.42],[EL,D*.33]],'cowl');
  jLathe(B,0,x,y,z,[[EL,D*.33],[EL*1.08,D*.24],[EL*1.18,D*.08],[EL*1.2,.02]],'metal');
  jLathe(B,0,x,y,z,[[.02*EL,D*.46],[.12*EL,D*.42]],'lip',true);jDisk(B,0,x,y,z+.12*EL,D*.42,'dark');
  jLathe(B,0,x,y,z+.11*EL,[[-.06*EL,.01],[0,D*.12],[.04*EL,D*.16]],'metal');
  jBox(B,0,x,y+D*.55,z+EL*.55,D*.12,D*.45,EL*.75,'wing')}
 /* Fahrwerk */const gh=sp.gh,mg=R*.95;if(opts.gear!==false){jBox(B,0,0,-gh*.55,-L/2+L*.12,.25,gh*.85,.25,'gear');jWheel(B,0,.22,-gh+.42,-L/2+L*.12,.42,.3);jWheel(B,0,-.22,-gh+.42,-L/2+L*.12,.42,.3);
 for(const s of(sp.hump?[1,-1,.5,-.5]:[1,-1])){const x=s*mg*(Math.abs(s)<1?.5:1),z=sp.wz+sp.wc*.62+(Math.abs(s)<1?2.2:0),wr=k==='r'?.45:k==='n'?.58:.66;jBox(B,0,x,-gh*.5,z,.32,gh*.9,.32,'gear');
  for(const dz of(k==='n'||k==='r'?[0]:[-.7,.7]))for(const dx of[-.36,.36])jWheel(B,0,x+dx,-gh+wr,z+dz,wr,.38)}
}
 /* Bauchverkleidung zwischen den Flügeln */jLathe(B,0,0,-R*.62,sp.wz-1,[[0,.1],[1.5,R*.42],[sp.wc+1,R*.45],[sp.wc+3,.1]],'belly');
 return{body:jbBuild(B),tail:jbBuild(T1),len:L,span:sp.span,gh}}
const JATL={};function jetAtlasTex(k,liv='std'){const key=k+liv;if(!JATL[key]){const t=new T.CanvasTexture(jetAtlas(k,liv));t.encoding=T.sRGBEncoding;t.anisotropy=4;JATL[key]=t}return JATL[key]}
const jetMat=(k,liv)=>new T.MeshStandardMaterial({map:jetAtlasTex(k,liv),roughness:.36,metalness:.08,envMapIntensity:.9});
/* Einzelnes Flugzeug als Gruppe (Reiseflug, Abfangziele) */
function jetGroup(k,tailCol='#1f4f8a',op){const g=jetGeos(k,op),o=new T.Group(),m=new T.Mesh(g.body,jetMat(k));m.castShadow=true;o.add(m);
 const tm=new T.Mesh(g.tail,new T.MeshStandardMaterial({color:new T.Color(tailCol).convertSRGBToLinear(),roughness:.4,metalness:.05}));o.add(tm);o.userData.len=g.len;return o}
/* Air Force One (Boeing VC-25A, 747-200): eigene Bemalung, Seitenleitwerk mit Flagge im Atlas */
function af1Group(gear=false){const g=jetGeos('q',{finInAtlas:1,gear}),o=new T.Group(),mt=new T.MeshStandardMaterial({map:jetAtlasTex('q','af1'),roughness:.32,metalness:.06});const m=new T.Mesh(g.body,mt);m.castShadow=true;o.add(m);o.userData.len=g.len;o.userData.af1=1;return o}
