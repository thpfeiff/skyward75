/* ---------- Alcatraz ---------- */
{const c=gv(37.8267,-122.4229),a=gv(37.8291,-122.4252),b=gv(37.8253,-122.4199),rot=Math.atan2(-(b.x-a.x),-(b.z-a.z))+Math.PI/2,g=new T.Group();g.position.set(c.x,0,c.z);g.rotation.y=rot;S.add(g);
 const at=(dx,dz)=>{const p=V(dx,0,dz).applyEuler(g.rotation).add(g.position);return ground(p.x,p.z)},F=[],W=[],BG='#ddd6c6';
 const y0=at(0,0)-1;F.push(...box(BG,0,y0,0,150,15,40,'#8a857a'),...box('#cfc8b8',0,y0+15,0,140,3,32,'#77736a'));for(let x=-70;x<70;x+=3.2)W.push(wq(x,y0+3,20.02,1.6,9),wq(x,y0+3,-20.02,1.6,9));
 const ly=at(-78,8);F.push(...box('#f2efe8',-78,ly,8,5,26,5),...box('#2e3132',-78,ly+26,8,4,3,4),...box('#c8c4bc',-70,ly-1,16,16,6,12,'#6d6a64'));
 const wy=at(84,-4);for(const[x,z]of[[-4,-4],[4,-4],[-4,4],[4,4]])F.push(...box('#cfcac0',84+x,wy,-4+z,.6,20,.6));F.push(...box('#e8e4dc',84,wy+20,-4,11,7,11,'#a49a8a'));
 const by=at(30,48);F.push(...box('#cfc4ad',30,by-6,48,70,14,16,'#7d7466'));for(let x=0;x<68;x+=4)W.push(wq(-4+x,by-2,56.02,2,3));F.push(...box('#6e6a63',30,0,66,60,2,14,'#7b776f'));
 const ry=at(-40,-30);F.push(...box('#b9ae9a',-40,ry-1,-30,26,7,18,'#4b4740'),...box('#9e9482',-40,ry+6,-30,24,1,16,'#3f3c37'));
 const py=at(62,22);F.push(...box('#c2b8a5',62,py,22,14,8,10,'#5d5850'),...box('#b8b0a2',66,py,26,2.4,30,2.4));
 const ry2=at(-60,-6);F.push(...box('#a89e8c',-60,ry2,-6,30,3,22,'#7a7262'));
 g.add(mesh(F,shipMat,.2));g.add(quads(W,winMat));shade(g);const bl=glow('#fff2b0',.05,{screen:1,blink:[5,.6]});bl.position.set(-78,ly+27.5,8);g.add(bl);LM.alc=g}

