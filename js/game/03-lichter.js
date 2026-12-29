/* ---------- Lichter ---------- */
const glowTex=new T.CanvasTexture(cv(64,(c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.9)');g.addColorStop(.55,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}));
const LG=[];function glow(c,s,o={}){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false,fog:false,sizeAttenuation:!o.screen}));sp.scale.setScalar(s);sp.renderOrder=5;LG.push({sp,s,...o});return sp}
const winMat=new T.MeshBasicMaterial({color:0x26323a,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2});
function quads(Q,m){const p=[];for(const v of Q)for(const i of[0,1,2,0,2,3])p.push(...v[i]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return new T.Mesh(g,m)}
const wq=(x,y,z,w,h,ax)=>ax?[[x,y,z-w/2],[x,y,z+w/2],[x,y+h,z+w/2],[x,y+h,z-w/2]]:[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]];
const DK={morgen:.3,mittag:0,nebel:.5,abend:.7,nacht:1};

