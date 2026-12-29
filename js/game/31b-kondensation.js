/* ---------- Kondensation an den Tragflächen bei hoher G-Last und feuchter Luft ---------- */
function vaporUp(dt){if(!P||P.st!=='air'||!(P.gl>4.8)||G.env==='nacht'&&Math.random()<.6)return;const hum=(G.env==='nebel'||ENV[G.env]&&ENV[G.env].rain)?1.4:G.env==='mittag'?.7:1,k=clamp((P.gl-4.8)/3,0,1)*hum*(P.pos.y<6000?1:.4);
  own.updateMatrixWorld();for(let i=0;i<4;i++){if(Math.random()>k)continue;const s=Math.random()<.5?-1:1,lp=V(s*rnd(.6,4.2),rnd(.45,.75),rnd(-2.6,1.6));
    fx(own.localToWorld(lp),{c:'#f4f7fa',tex:smokeTex,blend:T.NormalBlending,s:rnd(.7,1.4),life:rnd(.12,.3),a:.45*k,v:(P.vel||V()).clone().multiplyScalar(.92),grow:1.2,fo:1.4})}}

