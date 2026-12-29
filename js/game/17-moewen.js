/* ---------- Möwen ---------- */
const GULLS=[];{const geoB=new T.BufferGeometry();geoB.setAttribute('position',new T.Float32BufferAttribute([-.7,0,0,0,.05,-.15,0,0,.2, .7,0,0,0,0,.2,0,.05,-.15],3));geoB.computeVertexNormals();const gm=new T.MeshStandardMaterial({color:0xf2f2ee,side:T.DoubleSide,roughness:.8});
 const C=[gv(37.8090,-122.4100,0),gv(37.8267,-122.4229,0),gv(37.7700,-122.5115,0),V(0,0,170),gv(37.7955,-122.3920,0),gv(37.8100,-122.4790,0)];for(const c of C)for(let k=0;k<12;k++){const b=new T.Mesh(geoB,gm);b.scale.setScalar(1.6);S.add(b);GULLS.push({b,c,r:25+sr()*70,a:sr()*6.28,w:(.25+sr()*.35)*(sr()<.5?1:-1),y:12+sr()*50,ph:sr()*6})}}

