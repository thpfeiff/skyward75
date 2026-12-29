/* ---------- Tageszeit mit echtem Sonnenstand über San Francisco ----------
   Einstellung „Tageszeit“: wie Einsatz (bisherige feste Stimmungen) · jetzt (aktuelle Uhrzeit in San Francisco) · feste Uhrzeiten.
   Aus Datum und Uhrzeit wird der Sonnenstand berechnet (Breite 37,79° N, Länge 122,42° W; Näherung nach NOAA, Fehler < 1°).
   Himmel, Sonnenlicht, Umgebungslicht, Belichtung, Dunst, Wasser, Wolkenfarbe und Lampen gehen fließend
   zwischen den bisherigen Stimmungen über (Nacht → Dämmerung → Abend-/Morgenrot → Tag).
   Die Sonne wandert im Flug in Echtzeit weiter. Neu berechnet wird die Stimmung nur, wenn die Sonne um 0,8° gestiegen
   oder gesunken ist (etwa alle 3–4 Minuten), damit es auf dem Handy keine Ruckler gibt.
   Bei Nebel, Regen und Gewitter bleibt die Wetterstimmung wie bisher. */
const TZ={on:false,base:0,t0:0,el:0,az:0,last:-999,chk:0,am:true};
const TZL=['einsatz','jetzt','0630','0900','1230','1700','1900','2200'];
const TZN={einsatz:'wie Einsatz',jetzt:'jetzt (Ortszeit SF)','0630':'06:30','0900':'09:00','1230':'12:30','1700':'17:00','1900':'19:00','2200':'22:00'};
/* Abstand der Ortszeit San Francisco zu UTC in Stunden (Sommerzeit berücksichtigt) */
function sfParts(ms){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(ms)),g=t=>+p.find(x=>x.type===t).value;
  const y=g('year'),mo=g('month'),d=g('day'),h=g('hour')%24,mi=g('minute');return{y,mo,d,h,mi,off:Math.round((Date.UTC(y,mo-1,d,h,mi)-Math.floor(ms/6e4)*6e4)/36e5)}}
 catch(e){const d=new Date(ms-8*36e5);return{y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),off:-8}}}
/* Sonnenhöhe el und Azimut az (von Nord im Uhrzeigersinn), beides im Bogenmaß */
function sunCalc(ms){const dt=new Date(ms),doy=(ms-Date.UTC(dt.getUTCFullYear(),0,0))/864e5,B=2*Math.PI/365*(doy-81);
 const decl=23.44*D*Math.sin(B),eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
 const utcMin=dt.getUTCHours()*60+dt.getUTCMinutes()+dt.getUTCSeconds()/60,ha=((utcMin+4*-122.42+eot)/4-180)*D,la=37.79*D;
 const el=Math.asin(clamp(Math.sin(la)*Math.sin(decl)+Math.cos(la)*Math.cos(decl)*Math.cos(ha),-1,1));
 const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(la)-Math.tan(decl)*Math.cos(la))+Math.PI;return{el,az}}
/* Spielwelt: +x Osten, +y oben, +z Süden */
const tzVec=(el,az)=>[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)];
/* Stützpunkte nach Sonnenhöhe in Grad – die Werte bei −4°, 2,6°, 8,6° und 35° sind genau die bisherigen Stimmungen Nacht, Abend, Morgen, Mittag */
const TZK=[
 [-4, {tb:2,ry:4,mie:.005,mg:.7,ex:1.25,fd:7e-5,sun:'#bcd0ff',l:.5,a:.25,dk:1,fog:.4,cs:0,wave:.9,cloud:'#1c2333'}],
 [-1, {tb:9,ry:3,mie:.005,mg:.7,ex:.75,fd:5.5e-5,sun:'#ff9a6a',l:1.3,a:.27,dk:.85,fog:.45,cs:.15,wave:1,cloud:'#9a8494'}],
 [2.6,{tb:10,ry:3,mie:.005,mg:.7,ex:.5,fd:4e-5,sun:'#ffb070',l:2.4,a:.3,dk:.7,fog:.5,cs:.3,wave:1.05,cloud:'#ffd6b8'}],
 [8.6,{tb:8,ry:2.5,mie:.005,mg:.75,ex:.55,fd:4.5e-5,sun:'#ffe2b8',l:2.6,a:.35,dk:.3,fog:.8,cs:.35,wave:.75,cloud:'#fff0e0'}],
 [20, {tb:4,ry:2,mie:.004,mg:.77,ex:.52,fd:3.6e-5,sun:'#fff0dc',l:3,a:.38,dk:.08,fog:.5,cs:.42,wave:.9,cloud:'#ffffff'}],
 [35, {tb:1.8,ry:1.6,mie:.003,mg:.78,ex:.5,fd:3e-5,sun:'#fff8ee',l:3.2,a:.4,dk:0,fog:.3,cs:.45,wave:1,cloud:'#ffffff'}]];
const _ca=new T.Color(),_cb=new T.Color();
function tzMix(h,am){let i=0;while(i<TZK.length-2&&h>TZK[i+1][0])i++;const[h0,a]=TZK[i],[h1,b]=TZK[i+1],f=clamp((h-h0)/(h1-h0),0,1),o={};
 for(const k in a){if(typeof a[k]==='number')o[k]=a[k]+(b[k]-a[k])*f;else o[k]='#'+_ca.set(a[k]).lerp(_cb.set(b[k]),f).getHexString()}
 /* am Abend kein Morgennebel und rötere Wolken, am Morgen weniger Rot */
 if(!am&&h>2.6&&h<20){const g=1-clamp((h-8.6)/11.4,0,1);o.fog=o.fog-.3*g;o.cloud='#'+_ca.set(o.cloud).lerp(_cb.set('#ffd6b8'),g*.6).getHexString()}
 if(am&&h>-1&&h<8.6){const g=clamp((h+1)/9.6,0,1);o.cloud='#'+_ca.set(o.cloud).lerp(_cb.set('#fff0e0'),g*.5).getHexString()}
 return o}
function tzNow(){return TZ.base+(G.t-TZ.t0)*1000}
function tzBuild(){const s=sunCalc(tzNow()),h=s.el/D;TZ.el=s.el;TZ.az=s.az;TZ.am=s.az<Math.PI;const o=tzMix(h,TZ.am),dk=o.dk;
 const sky=tzVec(Math.max(s.el,-4.5*D),s.az),light=s.el>-2*D?tzVec(Math.max(s.el,2*D),s.az):tzVec(22*D,s.az+Math.PI);
 const night=h<-3;
 ENV.zeit={sky,dir:light,tb:o.tb,ry:o.ry,mie:o.mie,mg:o.mg,ex:o.ex,fd:o.fd,sun:o.sun,l:o.l,a:o.a,night:night?1:0,
  cloud:o.cloud,envI:1-.7*dk,wsun:1-.65*dk,wcol:'#'+_ca.set(0x0a3440).lerp(_cb.set(0x02121a),dk).getHexString(),scol:'#'+_ca.set(0x0e4652).lerp(_cb.set(0x041820),dk).getHexString()};
 DK.zeit=dk;FOGD.zeit=o.fog;CSK.zeit=o.cs;WX_WAVE.zeit=o.wave;
 const p=sfParts(tzNow());G.tzTxt=`Ortszeit ${String(p.h).padStart(2,'0')}:${String(p.mi).padStart(2,'0')}, Sonne ${h>=0?Math.round(h)+'° über':Math.round(-h)+'° unter'} dem Horizont.`;
 TZ.last=s.el;env('zeit')}
/* beim Einsatzstart: entscheidet, ob die Tageszeit gilt, sonst bisherige Stimmung */
function envStart(n){const z=opt.tz||'einsatz';G.tzTxt='';TZ.on=false;
 if(z==='einsatz'||!['morgen','mittag','abend','nacht'].includes(n)){env(n);return}
 const now=Date.now();if(z==='jetzt')TZ.base=now;else{const p=sfParts(now);TZ.base=Date.UTC(p.y,p.mo-1,p.d,+z.slice(0,2),+z.slice(2))-p.off*36e5}
 TZ.t0=G.t;TZ.on=true;tzBuild()}
function tzUp(){fogPoll();if(!TZ.on||G.mode!=='fly')return;if(G.t<TZ.chk)return;TZ.chk=G.t+2;const s=sunCalc(tzNow());if(Math.abs(s.el-TZ.last)>.8*D){FOGQ.async=true;tzBuild()}}
