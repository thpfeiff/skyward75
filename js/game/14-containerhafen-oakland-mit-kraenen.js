/* ---------- Containerhafen Oakland mit Kränen ---------- */
const CRANES=[];{const a=gv(37.8130,-122.3243),b=gv(37.7995,-122.3292);for(let k=0;k<11;k++){const p=a.clone().lerp(b,k/10),g=new T.Group(),F=[],Wc='#eceeee',R='#c8442f';
  for(const[x,z]of[[-9,-12],[9,-12],[-9,12],[9,12]])F.push(...box(Wc,x,0,z,1.6,46,1.6));F.push(...box(Wc,0,44,-12,20,2.5,2.5),...box(Wc,0,44,12,20,2.5,2.5),...box(R,0,62,0,2,26,2));
  g.add(mesh(F,shipMat,.2));const boom=new T.Group();boom.position.set(0,47,0);boom.add(mesh([...box(R,0,0,-28,3,3,86),...box('#30363a',0,-2,-40,5,3,5)],shipMat));g.add(boom);
  /* Containerstapel als ein Netz je Kran (vorher 14 Einzelteile) */{const C=[];for(let s=0;s<14;s++)C.push(...box(['#b33a2a','#2d5f8a','#d39a2a','#3f7a4a','#8a8f94'][(k+s)%5],(s%4-1.5)*3,0,24+(s>>2)*7,2.5,2.6*(1+((k*s)%3)),6.2));g.add(mesh(C))}
  g.position.set(p.x,ground(p.x,p.z),p.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+Math.PI/2;shade(g);S.add(g);CRANES.push({boom,ph:k*1.3})}}


