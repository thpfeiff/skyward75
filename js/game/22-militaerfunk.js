/* ---------- Militärfunk ---------- */
let voice=null;const CS='one-zero-one';
/* Stimme: zuerst eine auf dem Gerät installierte englische (schnell, offline), sonst irgendeine englische Stimme des Geräts */
function pickVoice(){try{const all=speechSynthesis.getVoices(),pick=v=>v.find(x=>/^en-US/i.test(x.lang)&&/David|Alex|Daniel|Fred|Guy|Male/i.test(x.name))||v.find(x=>/^en/i.test(x.lang))||null;voice=pick(all.filter(v=>v.localService))||pick(all)}catch(e){}}
function squelch(){if(!AC||!opt.snd||!opt.radio)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;s.buffer=nb;b.type='bandpass';b.frequency.value=1700;b.Q.value=.8;g.gain.setValueAtTime(.09,n);g.gain.exponentialRampToValueAtTime(.001,n+.16);s.connect(b).connect(g).connect(AC.destination);s.start(n,Math.random()*.5);s.stop(n+.17)}
function say(who,t,urgent){if(!opt.radio)return;$('m-c').textContent=`${who}: ${t}`;G.ct2=7;if(!opt.snd)return;squelch();
  try{if(!window.speechSynthesis)return;if(urgent)speechSynthesis.cancel();else if(speechSynthesis.speaking)return;if(!voice)pickVoice();if(!voice)return;const u=new SpeechSynthesisUtterance(t);if(voice)u.voice=voice;u.lang='en-US';u.rate=1.2;u.pitch=who==='Paddles'?1:.82;u.volume=.8;u.onend=squelch;speechSynthesis.speak(u)}catch(e){}}
const CHAT=[['Red Crown','All stations, Red Crown, picture clean, no factors.'],['Seahawk 6-1-2','Truman tower, Seahawk six-one-two, plane guard on station.'],['Strike','Dragon two-one, Strike, vector two-seven-zero, angels twenty.'],
 ['Texaco 5-1','Texaco five-one, tanker on station, angels fifteen, overhead mother.'],['Dragon 2-1','Strike, Dragon two-one, flight of two, checking in, angels one-eight.'],['Truman Tower','All aircraft, Truman tower, wind three-five-zero at twelve knots, case one recovery.'],
 ['Hawkeye 6-0-0','Red Crown, Hawkeye six-zero-zero, on station, radar up.'],['Strike','Hornet three-one-one, Strike, radar contact, proceed to marshal.'],['Hornet 3-1-1','Strike, three-one-one, wilco.'],
 ['Marshal','Hornet two-zero-four, Marshal, expected approach time one-five.'],['Red Crown','All stations, unknown traffic bearing zero-four-five, forty miles, low, slow.'],['Dragon 2-2','Two, tally, visual.']];
function chatter(dt){if(!opt.radio)return;if(G.ct2>0&&(G.ct2-=dt)<=0)$('m-c').textContent='';if((G.ct-=dt)<0&&!G.ball){G.ct=22+Math.random()*30;const[w,t]=CHAT[(Math.random()*CHAT.length)|0];say(w,t)}
  if(P.st==='air'&&P.gear&&G.home&&P.pos.z>80&&P.pos.z<2600&&Math.abs(P.pos.x)<400){G.lso-=dt;
    if(!G.ball&&P.pos.z<1500){G.ball=1;G.lso=7;say('Paddles',CS+', Paddles contact, three-quarter mile, call the ball.',true);setTimeout(()=>say('Hornet '+CS,CS+', Hornet ball, '+(3.4+Math.random()*1.8).toFixed(1)+'.'),2600);setTimeout(()=>say('Paddles',['Roger ball.','Roger ball, wind is axial.','Roger ball, deck is steady.'][Math.random()*3|0]),5000);return}
    if(G.ball&&G.lso<0){const e=(P.pos.y-PATH(P.pos.z))/(4+P.pos.z*.012),x=P.pos.x/(6+P.pos.z*.015);
      const st=e<-3?'vlow':e<-1.3?'low':e>1.6?'high':x>1.5?'left':x<-1.5?'right':P.v>100?'fast':'good';
      const POOL={vlow:['Power! Power! Power!','Power, you are low!'],low:['A little power.','You are low, power.','Don\'t go low.','Power.'],high:["You're high.",'A little high, ease it down.','Easy with the power.','High, work it down.'],
        left:['Come left.','Left for lineup.','Watch your lineup, come left.'],right:['Right for lineup.','Come right.','Lineup, right.'],fast:["You're fast.",'Easy with it, you are fast.','Power back a touch.'],good:['Keep it coming.','Looking good.','Steady.','On glideslope, on centerline.','Nice and easy.']};
      if(st==='good'&&G.lst==='good'&&Math.random()<.5){G.lso=4;return}
      let l;do l=POOL[st][Math.random()*POOL[st].length|0];while(l===G.lline&&POOL[st].length>1);G.lline=l;G.lst=st;say('Paddles',l,st==='vlow');G.lso=st==='good'?6+Math.random()*3:st==='vlow'?2.5:4+Math.random()*1.5}}else{G.ball=0;G.lso=0;G.lst=''}}
function gearSnd(down){if(!AC||!opt.snd)return;const n=AC.currentTime,D=2.2;
  noise(.12,260,.25);const o=AC.createOscillator(),b=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(down?170:200,n);o.frequency.linearRampToValueAtTime(down?290:340,n+D*.8);o.frequency.linearRampToValueAtTime(down?150:180,n+D);
  b.type='bandpass';b.frequency.value=520;b.Q.value=1.4;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.05,n+.25);g.gain.setValueAtTime(.05,n+D*.85);g.gain.exponentialRampToValueAtTime(.001,n+D+.1);o.connect(b).connect(g).connect(AC.destination);o.start(n);o.stop(n+D+.15);
  const s=AC.createBufferSource(),l=AC.createBiquadFilter(),h=AC.createGain();s.buffer=nb;s.loop=true;l.type='lowpass';l.frequency.value=320;h.gain.setValueAtTime(0,n);h.gain.linearRampToValueAtTime(.07,n+.3);h.gain.setValueAtTime(.07,n+D*.8);h.gain.exponentialRampToValueAtTime(.001,n+D);s.connect(l).connect(h).connect(AC.destination);s.start(n);s.stop(n+D+.05);
  setTimeout(()=>{noise(.45,130,.4);noise(.18,900,.12);if(down)setTimeout(()=>noise(.25,160,.25),130)},D*1000)}
function noise(v,f,t){if(!AC||!opt.snd)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;s.buffer=nb;b.type='lowpass';b.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(b).connect(g).connect(AC.destination);s.start(n,Math.random()*.5);s.stop(n+t)}
function beep(f,t=.08,v=.05){if(!AC||!opt.snd)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='square';o.frequency.value=f;g.gain.value=v;o.connect(g).connect(AC.destination);o.start(n);o.stop(n+t)}


