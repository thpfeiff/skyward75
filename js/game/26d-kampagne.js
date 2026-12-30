/* ---------- Kampagne „Pacific Watch“: acht Tage an Bord der Truman ----------
   Eine zusammenhängende Geschichte aus vorhandenen Einsätzen, mit eigenem Lagebericht vor jedem Tag, eigener Tageszeit,
   Freischaltung Tag für Tag, Punktekonto, Kampagnenrang und gespeichertem Stand (opt.camp, im Gerät gespeichert).
   Die Flugaufgaben selbst sind die bekannten Einsätze; neu sind Reihenfolge, Geschichte, Fortschritt und Abschluss. */
const CAMP=[
 ['e1','morgen','Unbekannter Kontakt','Ein Flugzeug ohne Kennung nähert sich der Bucht.',
  'Willkommen an Bord, Lieutenant Pfeiffer. Die Truman liegt seit gestern in der Bucht von San Francisco; offiziell eine Routinewoche mit Übungen.\nSeit Mitternacht meldet die Luftraumüberwachung ein Flugzeug, das ohne Transponder und ohne Funkkontakt von Norden kommt. Finde es, geh auf 300 m heran und identifiziere es.\nRegeln für heute: Schieß nur, wenn auf dich geschossen wird.'],
 ['f2','mittag','Funkstille','Ein Verkehrsflugzeug reagiert nicht mehr auf Funk.',
  'Der Kontakt von gestern war kein Zufall: Jemand testet, wie schnell wir reagieren.\nHeute Mittag hat ein Verkehrsflugzeug kurz nach dem Start den Funkkontakt verloren und hält auf die Innenstadt zu. Vermutlich nur ein Funkausfall – aber wir gehen kein Risiko ein.\nAbfangen, Sichtzeichen geben und nach SFO geleiten.'],
 ['wind','abend','Drohnen am Golden Gate','Drei Kampfdrohnen fliegen auf die Brücke zu.',
  'Die Auswertung zeigt: Das Funkproblem von heute Mittag war eine Störung von außen.\nAm Abend starten drei Kampfdrohnen von einem Frachter vor der Küste und halten auf die Golden Gate Bridge zu. Sie fliegen tief und schnell.\nAbfangen, bevor sie die Brücke erreichen.'],
 ['e2','morgen','Geleitschutz','Air Force One überquert die Bucht.',
  'Trotz der Lage hält das Weiße Haus am Besuch fest: Air Force One fliegt heute Morgen über die Bucht nach Norden.\nDie Aufklärung erwartet Angriffe in mehreren Wellen. Du fliegst als enger Geleitschutz.\nBleib bei ihr, bis sie den Sektor im Norden verlassen hat.'],
 ['e3','mittag','Gestohlene Jets','Zwei F/A-18 wurden von einem Stützpunkt gestohlen.',
  'Schlechte Nachrichten: In der Nacht wurden auf einem Stützpunkt im Landesinneren zwei F/A-18 gestohlen. Die Täter kennen unsere Verfahren.\nDie Jets sind über der Bucht aufgetaucht. Fordere sie zur Landung auf – und wenn sie fliehen, halte sie auf.'],
 ['night','nacht','Nachtwache','Zwei Abfangjäger greifen im Dunkeln an.',
  'Die gestohlenen Jets waren nur die Vorhut. Heute Nacht greifen zwei feindliche Abfangjäger die Truman an.\nRadar und Täuschkörper sind deine besten Freunde. Halte die Täuschkörper bereit und lande danach bei Nacht.'],
 ['e4','abend','Marschflugkörper','Tieffliegende Marschflugkörper halten auf die Truman zu.',
  'Der Gegner setzt jetzt alles auf eine Karte: Mehrere Marschflugkörper fliegen dicht über dem Wasser auf die Truman zu.\nDie Nahbereichsabwehr der Truman schafft nicht alle. Fang so viele ab wie möglich, bevor sie den Träger erreichen.'],
 ['e6','abend','Der Tauchträger','Finale: Jäger und ein tauchfähiger Träger.',
  'Jetzt wissen wir, woher die Drohnen und Jäger kamen: ein tauchfähiger Flugzeugträger, der vor der Küste wartet.\nHeute Abend taucht er auf, um seine letzten Jäger zu starten. Schalte die Jäger und den Tauchträger aus, solange er an der Oberfläche ist.\nDas ist der letzte Tag der Woche. Bring die Truman sicher durch.']];
const CAMPR=[[0,'Ensign'],[150,'Lieutenant (junior grade)'],[320,'Lieutenant'],[500,'Lieutenant Commander'],[680,'Commander']];
function campSt(){opt.camp=opt.camp||{pts:{},t0:0};return opt.camp}
function campSum(){const c=campSt();return CAMP.reduce((s,_,i)=>s+(c.pts['k'+(i+1)]||0),0)}
function campDone(){const c=campSt();return CAMP.filter((_,i)=>c.pts['k'+(i+1)]).length}
function campRank(p=campSum()){let r=CAMPR[0][1];for(const[a,n]of CAMPR)if(p>=a)r=n;return r}
CAMP.forEach(([base,env,title,d,story],i)=>{const B=MIS.find(m=>m.id===base);if(!B)return;const m=Object.assign({},B,{id:'k'+(i+1),sec:'K',env,n:`Tag ${i+1} · ${title}`,d,camp:i+1,base});
 Object.defineProperty(m,'b',{enumerable:true,get(){const c=campSt(),prev=i?c.pts['k'+i]:null,sum=campSum();
  return (i?`Lagebericht nach Tag ${i}: ${prev} Punkte. `:'')+`Kampagne bisher: ${sum} Punkte · Rang ${campRank(sum)}.\n\n`+story+(B.b?'\n\nAuftrag: '+B.b.split('\n')[0]:'')}});MIS.push(m)});
/* Freischaltung, nächster Tag, Abschlussbericht */
{const u0=unlocked;unlocked=function(m){if(m.sec!=='K')return u0(m);if(!opt.qual)return false;return m.camp===1||!!campSt().pts['k'+(m.camp-1)]}}
{const n0=nextOf;nextOf=function(i){const m=MIS[i];if(m&&m.sec==='K'){return m.camp<CAMP.length?idx('k'+(m.camp+1)):null}return n0(i)}}
{const e0=end;end=function(ok,text,grade){const m=G.m,was=G.mode;const r=e0.apply(this,arguments);if(was!=='fly'||!m||m.sec!=='K')return r;
  const c=campSt();let add='';if(ok&&ok!=='rescue'){const g=grade||60,old=c.pts[m.id]||0;c.pts[m.id]=Math.max(old,g);if(!c.t0)c.t0=Date.now();save()}
  const sum=campSum(),n=campDone();add=`\n\nKampagne „Pacific Watch“: ${n} von ${CAMP.length} Tagen geschafft · ${sum} Punkte · Rang ${campRank(sum)}.`;
  if(ok&&ok!=='rescue'&&m.camp===CAMP.length&&n===CAMP.length)add+=`\n\nKampagne abgeschlossen! Die Truman ist sicher. Auszeichnung: Spange „Pacific Watch“${sum>=680?' mit goldenem Stern':sum>=500?' mit silbernem Stern':''}.`;
  else if(!ok)add+='\nDer Tag kann beliebig oft wiederholt werden; es zählt das beste Ergebnis.';
  $('p-t').textContent+=add;return r}}
/* Menü: Abschnitt „Kampagne“ ganz oben, mit Fortschritt und Neubeginn */
{const mn0=menu;menu=function(){mn0();const c=campSt(),L=$('list');if(!L)return;const nx=CAMP.findIndex((_,i)=>!c.pts['k'+(i+1)]);
  const h=`<h2 class="sec">Kampagne „Pacific Watch“ · ${campDone()}/${CAMP.length} Tage · ${campSum()} Punkte · ${campRank()}${!opt.qual?' · nach bestandener Qualifikation':''}</h2>`+MIS.map((m,i)=>{if(m.sec!=='K')return'';const u=unlocked(m),p=c.pts[m.id];return`<button data-i="${i}" class="${u&&m.camp===nx+1?'next':''}" ${u?'':'disabled'}><b>${m.n}${p?` · ${p} Punkte`:''}</b>${u?m.d:'Gesperrt: vorherigen Tag schaffen.'}</button>`}).join('')+(campDone()?`<button data-i="-1" class="campreset"><b>Kampagne neu beginnen</b>Fortschritt und Punkte der Kampagne löschen.</button>`:'');
  L.insertAdjacentHTML('afterbegin',h)}}
{const b0=brief;brief=function(i){if(i===-1){if(confirm('Kampagne wirklich neu beginnen? Punkte und Fortschritt der Kampagne werden gelöscht.')){opt.camp={pts:{},t0:0};save();menu()}return}return b0(i)}}
window.__camp={CAMP,campSum,campRank,campDone};
