/* ---------- Ton ---------- */
let AC,eng,engF,nb;
function audio(){if(AC){AC.resume?.();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=nb;s.loop=true;engF=AC.createBiquadFilter();engF.type='lowpass';eng=AC.createGain();eng.gain.value=0;s.connect(engF).connect(eng).connect(AC.destination);s.start();
  const lp=(f,t='lowpass',q=.7)=>{const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},src=()=>{const x=AC.createBufferSource();x.buffer=nb;x.loop=true;x.start(0,Math.random());return x},gn=v=>{const g=AC.createGain();g.gain.value=v;return g};
  SND.ab=gn(0);src().connect(lp(95)).connect(SND.ab).connect(AC.destination);SND.wf=lp(600,'bandpass',.5);SND.wind=gn(0);src().connect(SND.wf).connect(SND.wind).connect(AC.destination);SND.wave=gn(0);src().connect(lp(330)).connect(SND.wave).connect(AC.destination);
  SND.rot=gn(0);const am=gn(.5),lfo=AC.createOscillator();lfo.type='square';lfo.frequency.value=19;const lg=gn(.5);lfo.connect(lg).connect(am.gain);lfo.start();SND.pan=AC.createStereoPanner?AC.createStereoPanner():gn(1);src().connect(lp(420)).connect(am).connect(SND.rot).connect(SND.pan).connect(AC.destination)}catch(e){AC=null}}
const SND={};

