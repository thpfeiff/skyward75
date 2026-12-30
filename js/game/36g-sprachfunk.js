/* ---------- Sprachfunk: Tower-Meldungen sprechen ----------
   Nutzt die Spracherkennung des Browsers (Chrome auf Android und am PC; braucht Mikrofonfreigabe, Chrome schickt die Aufnahme
   zur Erkennung an Google). Mikrofon-Schaltfläche neben dem Tower-Funk oder Taste I: einmal drücken, sprechen, fertig.
   Erkannt werden englische Sprechfunk-Wendungen und deutsche Stichworte, z. B.
   „request landing“ / „Landung“, „request taxi“ / „rollen“, „ready for departure“ / „startbereit“, „going around“ / „durchstarten“,
   „leaving the zone“ / „Abflug“. Passt die Meldung nicht zur Lage, antwortet der Tower „say again“.
   Ohne Spracherkennung (z. B. Firefox, iPhone-Safari teils) bleibt die Schaltfläche weg; die Funk-Schaltflächen funktionieren immer. */
const SPR={rec:null,on:false,ok:!!(window.SpeechRecognition||window.webkitSpeechRecognition),lang:'en-US'};
const SPRK=[['land',/request(ing)? land|inbound|full stop|landing|landen|landung/],['ga',/go(ing)? around|missed approach|durchstart/],['taxi',/taxi|roll(en|freigabe|weg)|pushback/],
 ['ready',/ready|holding point|departure|startbereit|start ?frei|abflugbereit/],['dep',/leaving|frequency|good ?day|switching|abflug melden|verlasse|tschüss/]];
function sprIntent(t){t=t.toLowerCase();for(const[k,re]of SPRK)if(re.test(t))return k;return null}
function sprHandle(t){const k=sprIntent(t),o=twrOpts().map(x=>x[0]);radio('Du: „'+t+'“',4);
 if(k&&o.includes(k))return twrDo(k);
 /* Alternativen: „ready“ während des Rollens, „landing“ bei laufender Anfrage */if(k==='ready'&&o.includes('taxi')&&!o.includes('ready'))return twrDo('taxi');
 const a=(APT.on&&APT.rw)||twrNear(),tw=a?aptName(a):'Tower';setTimeout(()=>say(tw,o.length?`Station calling, say again.`:`Station calling, unable, say intentions when in range.`),1400)}
function sprStart(){if(!SPR.ok||SPR.on||G.mode!=='fly')return;const R=window.SpeechRecognition||window.webkitSpeechRecognition;try{const r=new R();r.lang=opt.sprLang||SPR.lang;r.interimResults=false;r.maxAlternatives=3;
  r.onresult=e=>{const alts=[...e.results[0]].map(x=>x.transcript);const best=alts.find(x=>sprIntent(x))||alts[0];if(best)sprHandle(best.trim())};
  r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')radio('Mikrofon nicht freigegeben. Sprachfunk geht erst nach Freigabe im Browser; die Funk-Schaltflächen funktionieren weiter.',7);else if(e.error==='no-speech')radio('Nichts gehört. Noch einmal versuchen.',3);else if(e.error==='network')radio('Spracherkennung braucht eine Internetverbindung.',5)};
  r.onend=()=>{SPR.on=false;sprUi()};SPR.rec=r;SPR.on=true;sprUi();squelch();r.start()}catch(e){SPR.on=false;sprUi()}}
function sprStop(){if(SPR.rec&&SPR.on)try{SPR.rec.stop()}catch(e){}}
const SPRB=(()=>{if(!SPR.ok)return null;const b=document.createElement('button');b.type='button';b.id='b-spr';b.setAttribute('aria-label','Sprachfunk: sprechen');b.textContent='🎙';
 const st=document.createElement('style');st.textContent='#b-spr{position:absolute;right:calc(100% + 6px);top:0;width:38px;height:34px;padding:0;font-size:17px;background:#1b555f;opacity:.9}#b-spr.on{background:var(--sig);color:#250a02;animation:sprp 1s infinite}@keyframes sprp{50%{opacity:.55}}';document.head.appendChild(st);
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SPR.on?sprStop():sprStart()});b.addEventListener('click',e=>e.preventDefault());
 const d=document.getElementById('twr');if(d){d.style.position='fixed';d.appendChild(b)}return b})();
function sprUi(){if(SPRB)SPRB.classList.toggle('on',SPR.on)}
KM.i='spr';act.spr=()=>SPR.on?sprStop():sprStart();
window.__spr={SPR,sprIntent,sprHandle};
