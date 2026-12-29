/* ---------- Effekte ---------- */
const octa=new T.OctahedronGeometry(1);
function puff(p,c,s,life,vel=V(),o={}){if(!o.pack){const hot=/^#ff[d-f]/i.test(c);return fx(p.clone(),{c,tex:hot?fireTex:smokeTex,blend:hot?T.AdditiveBlending:T.NormalBlending,s:s*1.7,life,v:vel.clone(),grow:1.6,a:hot?.9:.7,fin:.08,wind:.3})}if(bits.length>170)return;const m=add(new T.Mesh(octa,new T.MeshBasicMaterial({color:c,transparent:true})));m.position.copy(p);m.scale.setScalar(s);const b={m,s,life,t:0,vel,...o};bits.push(b);return b}
const tracer=new T.BoxGeometry(.9,.9,16);
function bullet(p,q,v,mine){const m=add(new T.Mesh(tracer,new T.MeshBasicMaterial({color:mine?0xfff1a8:0xff7a9a})));m.quaternion.copy(q);m.position.copy(p);shots.push({m,vel:fwd(q).multiplyScalar(v+900),t:0,mine})}
function missile(p,q,target,mine){const m=add(mesh([...loft('#ffffff','#ff5a36',[[-2.5,.1,.1],[-1.5,.4,.4],[2.5,.4,.4]])]));m.scale.setScalar(1.8);m.position.copy(p);msls.push({m,dir:fwd(q),target,mine,t:0});missileSnd(p,mine);if(mine)pipStart(msls[msls.length-1])}
/* Raketenstart: Klacken der Startschiene, Zündknall, Brüllen des Feststoffmotors mit Knistern, das mit der Entfernung dunkler und leiser wird (Doppler-Abfall).
   Eigene Starts von links nach Mitte geschwenkt; fremde Starts mit Schallverzögerung, Dämpfung und Tiefpass nach Entfernung. */
function missileSnd(p,mine){if(!AC||!opt.snd)return;const d=mine?0:cam.position.distanceTo(p);if(d>9000)return;
 const n=AC.currentTime+(mine?0:Math.min(d/340,8)),out=AC.createGain();out.gain.value=mine?.72:clamp(600/(d+600),.02,.7);
 if(mine){const pn=AC.createStereoPanner?AC.createStereoPanner():null;if(pn){pn.pan.setValueAtTime(-.4,n);pn.pan.linearRampToValueAtTime(.05,n+1.4);out.connect(pn).connect(AC.destination)}else out.connect(AC.destination)}
 else{const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=clamp(9000-d*.9,600,9000);out.connect(lp).connect(AC.destination)}
 const src=()=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=.85+Math.random()*.3;return s};
 const env=(node,pts)=>{const g=AC.createGain();g.gain.setValueAtTime(.0001,pts[0][0]);for(const[t,v]of pts)g.gain.exponentialRampToValueAtTime(Math.max(v,.0001),t);node.connect(g);g.connect(out);return g};
 if(mine){/* Freigabe der Startschiene: dumpfes Klacken im Rumpf */const s=src(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=300;s.connect(b);env(b,[[n,.0001],[n+.005,.9],[n+.13,.001]]);s.start(n);s.stop(n+.16);
  const o=AC.createOscillator();o.type='square';o.frequency.setValueAtTime(110,n);o.frequency.exponentialRampToValueAtTime(42,n+.09);env(o,[[n,.0001],[n+.004,.3],[n+.1,.001]]);o.start(n);o.stop(n+.12)}
 const t0=n+(mine?.08:0),D=mine?3.4:2.6;
 /* Zündknall */{const s=src(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=1600;s.connect(b);env(b,[[t0,.0001],[t0+.006,1.2],[t0+.22,.001]]);s.start(t0);s.stop(t0+.25)}
 /* Brüllen: breites Rauschen, Bandpass fällt mit der Entfernung */{const s=src(),b=AC.createBiquadFilter();b.type='bandpass';b.Q.value=.55;b.frequency.setValueAtTime(3400,t0);b.frequency.exponentialRampToValueAtTime(1100,t0+D*.45);b.frequency.exponentialRampToValueAtTime(420,t0+D);
  s.connect(b);env(b,[[t0,.0001],[t0+.035,1.3],[t0+.35,1.1],[t0+D*.45,.35],[t0+D,.001]]);s.start(t0);s.stop(t0+D+.05)}
 /* Knistern des Feststoffmotors */{const s=src(),h=AC.createBiquadFilter(),am=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();h.type='highpass';h.frequency.value=2200;am.gain.value=.5;l.type='square';l.frequency.setValueAtTime(41,t0);l.frequency.linearRampToValueAtTime(19,t0+D*.7);lg.gain.value=.5;l.connect(lg).connect(am.gain);
  s.connect(h).connect(am);env(am,[[t0,.0001],[t0+.05,.55],[t0+D*.3,.3],[t0+D*.7,.001]]);s.start(t0);s.stop(t0+D);l.start(t0);l.stop(t0+D)}
 /* tiefes Grollen */{const s=src(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=150;s.connect(b);env(b,[[t0,.0001],[t0+.05,.9],[t0+.6,.45],[t0+1.8,.001]]);s.start(t0);s.stop(t0+1.9)}}


