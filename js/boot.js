/* SKYWARD 75 – Startlader für das Webprojekt
   Reihenfolge: Landschaftsdaten und Shader → Grafikbibliothek → Kartenimport (skymaps.js) → Spielmodule.
   Die Spielmodule in js/game werden in der Reihenfolge von MODS zu einem Skript verbunden (wie ein Bundler,
   ohne Build-Schritt). Das letzte Modul startet das Spiel. tools/build_single.py erzeugt daraus eine Einzeldatei. */
(()=>{
/* Grafikbibliothek: Three.js 0.188.0 (Standard). Mit ?three=128 in der Adresse startet zur Sicherheit die alte Fassung r128. */
const OLD=/[?&]three=128/.test(location.search);
const VENDOR=['three188/three-bundle.js','three188/legacy/Sky.js','three188/legacy/Water.js'];
const VENDOR128=['three/three.min.js','three/examples/Sky.js','three/examples/Water.js','three/examples/CopyShader.js','three/examples/LuminosityHighPassShader.js','three/examples/FXAAShader.js','three/examples/GammaCorrectionShader.js','three/examples/EffectComposer.js','three/examples/RenderPass.js','three/examples/ShaderPass.js','three/examples/UnrealBloomPass.js'];
const VLIST=(OLD?VENDOR128:VENDOR).map(f=>'js/vendor/'+f);
const SHADERF={gerstner:'shaders/ocean_gerstner.glsl',rainV:'shaders/rain.vert.glsl',rainF:'shaders/rain.frag.glsl',cloudShadow:'shaders/cloud_shadow.glsl',jetSurface:'shaders/jet_surface.glsl'};
const MODS=["00-start.js", "01-einstellungen.js", "02-grafik-grundlage.js", "03-lichter.js", "04-f-a-18-modell.js", "04b-verkehrsflugzeuge.js", "05-gegner-im-stil-russischer.js", "06-welt.js", "06b-personen.js", "07-bucht-von-san-francisco.js", "07b-ozean-gerstner.js", "07c-gelaende-baeume.js", "07d-bodentexturen.js", "08b-geodaten.js", "09-stadt-gebaeude-als-instanzen.js", "09b-fassaden-pbr.js", "10-wahrzeichen.js", "11-bruecken.js", "12-alcatraz.js", "13-flughafen-sfo.js", "13b-flughafenbetrieb.js", "13c-flughafen-osm.js", "14-containerhafen-oakland-mit-kraenen.js", "15-schiffsverkehr-auf-echten-routen.js", "16-ziviler-flugverkehr.js", "16b-flughafenleben.js", "17-moewen.js", "18-brueckenverkehr.js", "19-nebelbaenke-am-golden-gate.js", "19b-wetter-wolkenschatten.js", "19c-tageszeit.js", "20-ton.js", "21-hintergrundmusik-eigene-komposition-live.js", "22-militaerfunk.js", "23-cockpit.js", "24-spielzustand.js", "25-ausbildung-manoever.js", "26-einsaetze.js", "26b-einsaetze-flughafen.js", "26c-messflug.js", "26d-kampagne.js", "27-effekte.js", "27b-bordverteidigung.js", "28-aktionen.js", "29-flug.js", "30-flugmodell-quaternionen-anstellwinkel-auftrieb.js", "30b-wind-und-bodenwarnung.js", "30c-kollision-tcas.js", "31-explosionen-rauch-wasser-schaden.js", "31b-kondensation.js", "31c-partikel.js", "32-schleudersitz-fallschirm-ueberleben-und.js", "32b-pilot-details.js", "33-ueberschall.js", "33b-flugdeck-leben.js", "33c-hawkeye-tanker.js", "34-kamera.js", "34b-raketenkamera.js", "35-anzeigen.js", "36-eingabe.js", "36b-grafik-engine.js", "36c-eingabe-gamepad-maus.js", "36d-komfort.js", "36e-towerfunk.js", "36f-haptik-doppler.js", "36g-sprachfunk.js", "99-schleife-und-start.js"].map(f=>'js/game/'+f);
window.DATA={};window.SHADERS={};
const say=t=>{const e=document.getElementById('loadStory');if(e)e.textContent=t};
const get=async(u,how)=>{const r=await fetch(u);if(!r.ok)throw new Error('Datei fehlt: '+u);return how==='json'?r.json():r.text()};
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ok;s.onerror=()=>no(new Error('Datei fehlt: '+src));document.body.appendChild(s)});
(async()=>{try{
  DATA.coast=await get('data/coast.json','json');
  let o={};try{o=await get('data/optional.json','json')}catch(e){}
  for(const k of ['dem','buildings','airports'])if(o[k])try{DATA[k]=await get('data/'+k+'.json','json')}catch(e){}
  await Promise.all(Object.entries(SHADERF).map(async([k,u])=>{SHADERS[k]=await get(u)}));
  for(const f of VLIST)await load(f);
  await load('js/skymaps.js');
  const src=await Promise.all(MODS.map(async u=>'/* ==== '+u+' ==== */\n'+await get(u)));
  const sc=document.createElement('script');sc.textContent=src.join('\n')+'\n//# sourceURL=skyward75-spiel.js';document.body.appendChild(sc);
 }catch(e){say('Startfehler: '+e.message+' – das Spiel muss über einen Webserver geöffnet werden (nicht per Doppelklick). Für den Doppelklick gibt es die Einzeldatei SKYWARD75.html.')}})();
})();
