/* ---------- Personen: gemeinsamer, selbst gebauter Menschenbaukasten ----------
   Proportionen eines Erwachsenen (1,78 m), Gelenke als Kapseln, Rumpf als ovaler Drehkörper, Kopf mit Nase, Kinn und Ohren,
   Hände mit Daumen, Stiefel mit Spitze und Absatz. Posen: stehen, gehen (Schritt), einweisen (Arme oben).
   Ausstattung: Flugdeck-Crew der US Navy (Trikot und Schwimmweste in Funktionsfarbe, „Cranial“-Helm mit Gehörschutz und Brille,
   Reflexstreifen), Vorfeldpersonal (Warnweste, Gehörschutz) und Pilot. Zwei Teile je Figur:
   „col“ wird über die Instanzfarbe eingefärbt (Trikot, Weste, Helm), „neu“ (nur Haut) über die Hautfarbe, „fix“ (Hose, Stiefel, Handschuhe, Brille, Reflexstreifen) in festen Farben. Keine fremden Modelle. */
let PHI=typeof JHI!=='undefined'?JHI:false;/* let: 16b baut das Vorfeldpersonal bewusst in einfacher Auflösung */
function hmerge(list){let n=0;const P=[],N=[],C=[];for(const[g0,col]of list){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,nn=g.attributes.normal,c=new T.Color(col).convertSRGBToLinear();
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nn.getX(i),nn.getY(i),nn.getZ(i));C.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g}
/* Kapsel zwischen zwei Punkten mit zwei Radien */
function hcap(a,b,r1,r2,seg){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),s=seg||(PHI?12:6),out=[];const g=new T.CylinderGeometry(r2,r1,L,s,1,true);
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);out.push(g);
 /* Mobil: nur das Gelenk am Ende als Kugel, sonst glatte Zylinder */if(PHI){const rs=Math.max(4,s>>1);out.push(new T.SphereGeometry(r1,s,rs).translate(A.x,A.y,A.z),new T.SphereGeometry(r2,s,rs).translate(B.x,B.y,B.z))}else out.push(new T.SphereGeometry(r2,s,3).translate(B.x,B.y,B.z));return out}
const hsph=(r,x,y,z,sx=1,sy=1,sz=1,seg)=>{const s=seg||(PHI?14:7);return new T.SphereGeometry(r,s,PHI?Math.max(5,s*.7|0):4).scale(sx,sy,sz).translate(x,y,z)};
const hbox=(w,h,d,x,y,z,ry=0,rx=0)=>new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).translate(x,y,z);
/* Gelenkpositionen je Pose (Blick nach −z, rechts = +x) */
function hpose(pose){const J={hipL:[-.095,.93,0],hipR:[.095,.93,0],knL:[-.1,.5,-.01],knR:[.1,.5,-.01],anL:[-.105,.09,.02],anR:[.105,.09,.02],
  shL:[-.205,1.43,0],shR:[.205,1.43,0],elL:[-.25,1.15,.02],elR:[.25,1.15,.02],wrL:[-.27,.9,-.03],wrR:[.27,.9,-.03],lean:0};
 if(pose==='walk'){Object.assign(J,{knL:[-.1,.52,-.17],anL:[-.105,.1,-.21],knR:[.1,.49,.1],anR:[.105,.14,.3],elL:[-.245,1.16,.14],wrL:[-.255,.94,.22],elR:[.245,1.16,-.14],wrR:[.26,.95,-.24]})}
 if(pose==='signal'){Object.assign(J,{elL:[-.42,1.55,-.05],wrL:[-.5,1.82,-.12],elR:[.47,1.43,-.06],wrR:[.74,1.44,-.12],anL:[-.15,.09,.02],anR:[.15,.09,.02],knL:[-.13,.5,-.01],knR:[.13,.5,-.01]})}
 /* Gruß des Shooters (rechte Hand an der Stirn) und Startzeichen (rechter Arm weist flach nach vorn über das Deck) */
 if(pose==='salute'){Object.assign(J,{elR:[.36,1.47,-.1],wrR:[.12,1.66,-.13]})}
 if(pose==='point'){Object.assign(J,{elR:[.29,1.3,-.3],wrR:[.33,1.14,-.6],elL:[-.3,1.2,.14],wrL:[-.36,1.04,.3],knL:[-.11,.51,-.12],anL:[-.11,.09,-.2],knR:[.1,.5,.06],anR:[.1,.1,.16]})}
 if(pose==='sit'){Object.assign(J,{knL:[-.11,.93,-.42],anL:[-.11,.5,-.48],knR:[.11,.93,-.42],anR:[.11,.5,-.48],elL:[-.25,1.17,-.16],wrL:[-.17,1.05,-.4],elR:[.25,1.17,-.16],wrR:[.17,1.05,-.4]})}
 return J}
/* Hand mit Daumen am Handgelenk, Richtung vom Ellbogen */
function hhand(el,wr,r){const E=V(...el),W=V(...wr),d=W.clone().sub(E).normalize(),c=W.clone().addScaledVector(d,.075),side=V(d.z,0,-d.x).normalize();if(side.lengthSq()<.1)side.set(1,0,0);
 const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d));const h=hsph(.044,0,0,0,.95,1.55,.6);h.applyMatrix4(m);h.translate(c.x,c.y,c.z);
 const t=hcap([W.x+side.x*.035*r,W.y,W.z+side.z*.035*r],[W.x+side.x*.06*r+d.x*.05,W.y+d.y*.05,W.z+side.z*.06*r+d.z*.05],.016,.014,PHI?6:4);return[h,...t]}
/* Ganze Figur. look: 'deck' | 'apron' | 'pilot' */
function humanParts(pose,look){const J=hpose(pose),col=[],fix=[],skin=[],W='#ffffff',SK='#ffffff';const neu={push:e=>(e[1]===SK?skin:fix).push(e)};
 const PANTS=look==='pilot'?'#3c4234':look==='apron'?'#2c3440':'#3a3a35',BOOT='#141414',GLOVE=look==='deck'?'#2a2622':'#1c1d1f',REFL='#d6d8d0',DARK='#0d0f11';
 const add=(arr,c,gs)=>{for(const g of[].concat(gs))arr.push([g,c])};
 /* Beine: Oberschenkel, Unterschenkel, Knie, Stiefel mit Absatz und Spitze */
 for(const s of['L','R']){const hp=J['hip'+s],kn=J['kn'+s],an=J['an'+s];add(neu,PANTS,hcap(hp,kn,.092,.07));add(neu,PANTS,hcap(kn,an,.066,.05));
  /* Stiefel: Schaft, Fuß mit runder Spitze, dünne Sohle */const fy=Math.max(.045,an[1]-.045),fz=an[2]-.06;add(neu,BOOT,[...hcap([an[0],fy,an[2]+.01],[an[0],an[1]+.13,an[2]],.058,.055),hsph(.058,an[0],fy,fz,.92,.7,2.25)]);
  if(look==='deck')add(neu,PANTS,hcap([kn[0],kn[1]-.03,kn[2]-.02],[kn[0],kn[1]+.04,kn[2]-.03],.067,.067))}
 /* Becken und Rumpf: ovaler Drehkörper */
 {const pr=[[.012,.86],[.155,.88],[.17,.96],[.152,1.05],[.162,1.16],[.185,1.28],[.19,1.37],[.155,1.44],[.065,1.48]].map(([r,y])=>new T.Vector2(r,y));
  const g=new T.LatheGeometry(pr,PHI?18:8).scale(1,1,.66);/* Hüfte in Hosenfarbe, darüber Trikot */add(neu,PANTS,[new T.LatheGeometry(pr.slice(0,4),PHI?18:8).scale(1.02,1,.68)]);add(col,W,[new T.LatheGeometry(pr.slice(3),PHI?18:8).scale(1,1,.66)])}
 /* Gürtel */add(neu,'#1b1b1b',[new T.CylinderGeometry(.158,.158,.04,PHI?18:8,1,true).scale(1,1,.69).translate(0,1.0,0)]);
 /* Arme: Oberarm, Unterarm (Ärmel), Handschuhe */
 for(const s of['L','R']){add(col,W,hcap(J['sh'+s],J['el'+s],.064,.054));add(col,W,hcap(J['el'+s],J['wr'+s],.054,.042));add(neu,GLOVE,hhand(J['el'+s],J['wr'+s],s==='L'?-1:1))}
 /* Schultern */add(col,W,[hsph(.07,J.shL[0]+.01,J.shL[1]-.02,0,1,.9,1),hsph(.07,J.shR[0]-.01,J.shR[1]-.02,0,1,.9,1)]);
 /* Hals und Kopf: Schädel, Kinn, Nase, Ohren */
 add(neu,SK,hcap([0,1.45,0],[0,1.55,-.005],.05,.048));add(neu,SK,[hsph(.105,0,1.645,0,.93,1.12,1.04),hsph(.07,0,1.585,-.03,1,.85,1),hsph(.022,0,1.63,-.104,.7,1,1.1),hsph(.02,-.1,1.64,.005,.5,1,.9),hsph(.02,.1,1.64,.005,.5,1,.9)]);
 if(look==='deck'){/* Schwimmweste: Hülle über dem Trikot mit Kragen, Reflexstreifen vorn und hinten */add(col,W,[new T.CylinderGeometry(.2,.188,.36,PHI?18:8,1,true).scale(1,1,.7).translate(0,1.2,0),new T.TorusGeometry(.12,.035,6,PHI?16:10).rotateX(Math.PI/2).scale(1.1,1,.85).translate(0,1.44,0)]);
  add(neu,REFL,[new T.CylinderGeometry(.203,.203,.028,PHI?18:8,1,true).scale(1,1,.71).translate(0,1.11,0),new T.CylinderGeometry(.199,.199,.028,PHI?18:8,1,true).scale(1,1,.71).translate(0,1.26,0)]);
  /* Cranial: Helmschale, Gehörschutz-Kapseln, Brille mit Band */add(col,W,[new T.SphereGeometry(.118,PHI?16:9,PHI?8:5,0,Math.PI*2,0,Math.PI*.52).scale(.98,.95,1.08).translate(0,1.66,.005),hsph(.04,-.112,1.64,.005,.55,1.05,.9),hsph(.04,.112,1.64,.005,.55,1.05,.9)]);
  add(neu,REFL,[hbox(.012,.02,.15,0,1.775,0)]);add(neu,DARK,[hbox(.2,.045,.035,0,1.675,-.1),hsph(.026,-.042,1.675,-.112,1,.85,.6),hsph(.026,.042,1.675,-.112,1,.85,.6)])}
 else if(look==='apron'){/* Warnweste mit Streifen, Gehörschutz, Mütze */add(col,W,[new T.CylinderGeometry(.196,.18,.4,PHI?18:8,1,true).scale(1,1,.69).translate(0,1.18,0)]);
  add(neu,REFL,[new T.CylinderGeometry(.199,.199,.035,PHI?18:8,1,true).scale(1,1,.7).translate(0,1.09,0),new T.CylinderGeometry(.196,.196,.035,PHI?18:8,1,true).scale(1,1,.7).translate(0,1.24,0)]);
  add(neu,'#1e2a3a',[new T.SphereGeometry(.112,PHI?14:8,PHI?7:4,0,Math.PI*2,0,Math.PI*.45).translate(0,1.66,0)]);add(neu,'#c01818',[hsph(.042,-.11,1.64,0,.6,1,.95),hsph(.042,.11,1.64,0,.6,1,.95),hbox(.012,.02,.2,0,1.77,0,Math.PI/2)])}
 return{col:hmerge(col),neu:hmerge(skin),fix:hmerge(fix)}}
/* Hauttöne (über die Instanzfarbe des „neu“-Teils) */
const SKINS=['#e9c2a6','#c99a78','#a8774f','#7c5134','#5a3b26'].map(c=>new T.Color(c).convertSRGBToLinear());
/* Instanzen-Gruppe: eine Pose, beide Teile; Matrizen gemeinsam */
function humanIM(pose,look,n){const P_=humanParts(pose,look),mc=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),mn=new T.MeshStandardMaterial({vertexColors:true,roughness:.62});
 const a=new T.InstancedMesh(P_.col,mc,n),b=new T.InstancedMesh(P_.neu,mn,n),c=new T.InstancedMesh(P_.fix,new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),n);b.instanceMatrix=c.instanceMatrix=a.instanceMatrix;a.castShadow=b.castShadow=c.castShadow=true;a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.frustumCulled=b.frustumCulled=c.frustumCulled=false;
 const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++){a.setMatrixAt(i,z);a.setColorAt(i,new T.Color(1,1,1));b.setColorAt(i,SKINS[0])}
 return{a,b,c,n,set(i,m){a.setMatrixAt(i,m)},color(i,c,s){a.setColorAt(i,c);b.setColorAt(i,s);a.instanceColor.needsUpdate=b.instanceColor.needsUpdate=true},flush(){a.instanceMatrix.needsUpdate=true}}}

/* Hilfsmatrizen für die Posenwahl der Deck-Crew (07c) */
const _czM=new T.Matrix4().makeScale(0,0,0),_cmM=new T.Matrix4(),_csM=new T.Matrix4();
