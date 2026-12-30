/* ---------- Pilot und Bootsbesatzung: mehr Details am vorhandenen, beweglichen Modell ----------
   Die Gelenk-Gruppen (Arme, Beine) und ihre Animationen bleiben unverändert; ergänzt werden:
   Sauerstoffschlauch von der Maske zur Brust, Visierhalterung und Zierstreifen am Helm, Flaggen- und Namensabzeichen,
   Anti-G-Hose mit Taschen an den Oberschenkeln, Kniebrett rechts, Handschuhe mit Daumen, Stiefel mit runder Spitze und Absatz. */
const PILOTDET=(()=>{const L=c=>new T.Color(c).convertSRGBToLinear(),seg=PHI?12:7;
 const flag=new T.CanvasTexture(cv(64,(c,n)=>{c.canvas.height=40;for(let i=0;i<7;i++){c.fillStyle=i%2?'#ffffff':'#b22234';c.fillRect(0,i*40/7,64,40/7+1)}c.fillStyle='#3c3b6e';c.fillRect(0,0,28,22);c.fillStyle='#fff';for(let i=0;i<3;i++)for(let j=0;j<4;j++)c.fillRect(3+j*6,3+i*6,2,2)}));flag.encoding=T.sRGBEncoding;
 const name=new T.CanvasTexture(cv(128,(c,n)=>{c.canvas.height=40;c.fillStyle='#3b3122';c.fillRect(0,0,128,40);c.strokeStyle='#c9b37a';c.lineWidth=3;c.strokeRect(2,2,124,36);c.fillStyle='#e8dcc0';c.font='700 15px Arial';c.textAlign='center';c.fillText('LT  PFEIFFER',64,17);c.font='600 11px Arial';c.fillText('USN',64,32)}));name.encoding=T.sRGBEncoding;
 return{m:{hose:new T.MeshStandardMaterial({color:L(0x2b2d2f),roughness:.55}),band:new T.MeshStandardMaterial({color:L(0x1d2a4a),roughness:.4,metalness:.2}),gold:new T.MeshStandardMaterial({color:L(0xc8a646),roughness:.35,metalness:.5}),
  pocket:new T.MeshStandardMaterial({color:L(0x4d5638),roughness:.9}),board:new T.MeshStandardMaterial({color:L(0xe8e6dc),roughness:.7}),boot:new T.MeshStandardMaterial({color:L(0x1c1d1f),roughness:.65}),glove:new T.MeshStandardMaterial({color:L(0x3a3028),roughness:.8}),
  flag:new T.MeshBasicMaterial({map:flag}),name:new T.MeshBasicMaterial({map:name})},seg}})();
{const pm0=pilotModel;pilotModel=function(suit){const g=pm0(suit),u=g.userData,M=PILOTDET.m,s=PILOTDET.seg;
 /* Sauerstoffschlauch: gebogen von der Maske über die Brust zur Weste */{const c=new T.CatmullRomCurve3([V(0,.33,-.17),V(.05,.24,-.22),V(.1,.12,-.22),V(.13,.0,-.2)]);g.add(new T.Mesh(new T.TubeGeometry(c,PHI?16:8,.018,PHI?8:5),M.hose))}
 /* Helm: Visierhalterung als Band, Mittelstreifen in Gold */{const b=new T.Mesh(new T.TorusGeometry(.149,.011,5,s*2),M.band);b.position.y=.41;b.rotation.x=Math.PI/2;g.add(b);
  const st=new T.Mesh(new T.TorusGeometry(.152,.012,4,s*2,Math.PI),M.gold);st.position.y=.405;st.rotation.y=Math.PI/2;g.add(st)}
 /* Abzeichen: Flagge an der linken Schulter, Namensschild links auf der Brust */{const f=new T.Mesh(new T.PlaneGeometry(.09,.056),M.flag);f.position.set(-.255,.14,-.02);f.rotation.y=-Math.PI/2;g.add(f);const n=new T.Mesh(new T.PlaneGeometry(.11,.035),M.name);n.position.set(-.09,.12,-.212);n.rotation.y=Math.PI;g.add(n)}
 for(const[k,sd]of[['lL',-1],['lR',1]]){const l=u[k];if(!l)continue;/* Anti-G-Hose: Taschen außen am Oberschenkel */const p=new T.Mesh(new T.BoxGeometry(.04,.14,.12),M.pocket);p.position.set(sd*.085,-.22,0);l.add(p);
  /* Stiefel: runde Spitze und Absatz */const t=new T.Mesh(new T.SphereGeometry(.06,s,5),M.boot);t.scale.set(.95,.75,1.3);t.position.set(0,-.91,-.15);l.add(t);const h=new T.Mesh(new T.BoxGeometry(.1,.04,.08),M.boot);h.position.set(0,-.95,.06);l.add(h);
  if(sd>0){/* Kniebrett mit Klettband */const kb=new T.Mesh(new T.BoxGeometry(.12,.17,.015),M.board);kb.position.set(0,-.24,-.085);l.add(kb);const strap=new T.Mesh(new T.CylinderGeometry(.088,.088,.025,s,1,true),M.hose);strap.position.set(0,-.3,-.01);l.add(strap)}}
 for(const k of['aL','aR']){const a=u[k];if(!a)continue;const e=a.children.find(c=>c.isGroup);if(!e)continue;/* Handschuh mit Daumen */const th=new T.Mesh(new T.CapsuleGeometry?new T.CapsuleGeometry(.016,.04,3,5):new T.CylinderGeometry(.016,.016,.06,5),M.glove);th.position.set(k==='aL'?.035:-.035,-.29,-.03);th.rotation.z=k==='aL'?-.5:.5;e.add(th);
  const cuff=new T.Mesh(new T.CylinderGeometry(.05,.047,.04,s,1,true),M.glove);cuff.position.y=-.26;e.add(cuff)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}}
