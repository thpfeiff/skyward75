/* ---------- Ziviler Flugverkehr ---------- */
function airliner(tail='#1f4f8a'){const o=new T.Group(),g=jetGeos('n',{gear:false}),bm=new T.Mesh(g.body,jetMat('n'));o.add(bm);o.add(new T.Mesh(g.tail,new T.MeshStandardMaterial({color:new T.Color(tail).convertSRGBToLinear(),roughness:.4})));const gr=new T.Group();o.add(gr);o.userData.gear=gr;
  navLights(o,3,40);const s=glow('#ffffff',3,{blink:[1.2,.08],min:.006});s.position.set(0,-2,0);o.add(s);const ll=glow('#fff6e0',3,{min:.008,night:1});ll.position.set(0,-2,-17);o.add(ll);o.userData.ll=ll;shade(o);S.add(o);return o}
/* Landungen und Starts an SFO und Oakland laufen jetzt im Flughafenbetrieb (16b); hier bleiben Reiseflug und Kleinflugzeug */
const PLANES=[];{
 const hi=airliner('#555b66');const cm=new T.MeshBasicMaterial({map:wakeTex,transparent:true,depthWrite:false,opacity:.5,side:T.DoubleSide});for(const x of[-6,6])hi.add(new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).scale(5,1,2200).translate(x,-1.8,1102),cm));PLANES.push({o:hi,k:'hi',s:0,v:230});
 const ces=new T.Group();ces.add(mesh([...loft('#f2f2ee','#c8352b',[[-3.5,.2,.2],[-2.8,.6,.6],[0,.7,.8],[4,.25,.35]]),...sym('#f2f2ee',[.3,1,-1.2],[5.5,1,-1.1],[5.5,1,.2],[.3,1,.3]),['#f2f2ee',[0,.6,3],[0,2,4],[0,2,4.6],[0,.6,4.4]],...sym('#f2f2ee',[0,.3,3.4],[1.8,.3,3.8],[1.8,.3,4.5],[0,.3,4.5])],mat));const pr=new T.Mesh(new T.CircleGeometry(.9,12),new T.MeshBasicMaterial({color:0x333333,transparent:true,opacity:.3,side:T.DoubleSide}));pr.position.z=-3.6;ces.add(pr);navLights(ces,1,8);shade(ces);S.add(ces);PLANES.push({o:ces,k:'ces',s:0,v:55})}

