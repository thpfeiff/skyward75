/* ---------- Brückenverkehr ---------- */
/* Auto: Karosserie mit Haube und Heck, Fahrgastzelle mit geneigter Front- und Heckscheibe, Fenster, Räder, Lichter (Instanzfarbe = Lack) */
const carGeo=(()=>{const cab=new T.BoxGeometry(1.62,.58,2.35);{const p=cab.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.86);p.setZ(i,p.getZ(i)*.6+.12)}cab.computeVertexNormals()}cab.translate(0,1.12,.25);
 const gl=cab.clone();gl.scale(1.012,.9,1.012);gl.translate(0,.1,0);
 /* rund 120 Dreiecke je Auto: Karosserie, Zierleiste, Glas, Dach, Licht vorn/hinten als Leisten, Räder als flache Quader */
 const L=[[new T.BoxGeometry(1.8,.62,4.45).translate(0,.62,0),'#ffffff'],[gl,'#20262b'],[cab,'#ffffff'],[new T.BoxGeometry(1.84,.14,4.5).translate(0,.36,0),'#2a2c2e'],
  [new T.BoxGeometry(1.5,.12,.04).translate(0,.78,-2.245),'#f0efe6'],[new T.BoxGeometry(1.55,.12,.04).translate(0,.8,2.245),'#b01818']];
 for(const[x,z]of[[-.86,-1.4],[.86,-1.4],[-.86,1.35],[.86,1.35]])L.push([new T.BoxGeometry(.26,.62,.62).translate(x,.33,z),'#121314']);return mergeG(L)})();
const CARS=[];{const cg=opt.gq==='niedrig'?mesh([...box('#ffffff',0,.3,0,1.8,.9,4.4),...box('#ffffff',0,1.2,.3,1.6,.6,2.3)]).geometry:carGeo,im=new T.InstancedMesh(cg,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35}),260),c=new T.Color(),
 lanes=[[0,[-12.2,-8.6,-5],[5,8.6,12.2]],[1,[-9.5,-6,-2.5],[2.5,6,9.5]],[2,[-21,-17.5,-14],[14,17.5,21]]];let n=0;
 for(const[bi,neg,pos]of lanes){const b=BR[bi];for(const[set,dir]of[[neg,-1],[pos,1]])for(const v of set)for(let k=0;k<14&&n<260;k++){CARS.push({b,v,u:b.u0+sr()*(b.u1-b.u0),dir,sp:22+sr()*10,i:n});im.setColorAt(n,c.set(['#d8d8d8','#1c1c1e','#9aa3a8','#8a1c1c','#1d3c6a','#f2f2ee','#4a4d50'][n%7]).convertSRGBToLinear());n++}}
 im.count=n;S.add(im);const lp=new Float32Array(n*6),lc=new Float32Array(n*6);for(let i=0;i<n;i++){lc.set([1,.95,.8,1,.15,.1],i*6)}const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));lg.setAttribute('color',new T.BufferAttribute(lc,3));
 const pts=new T.Points(lg,new T.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));pts.frustumCulled=false;S.add(pts);LM.cars={im,pts,lp}}

