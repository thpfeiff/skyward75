/* ---------- Gamepad, Maussteuerung, Tastenhilfe ----------
   EX ist eine zusätzliche Eingabequelle neben Tastatur, Touch und Neigung; das Flugmodell addiert sie (fly in 30-…js).
   Gamepad: Standard-Belegung (Xbox/PlayStation über die Gamepad-API). Maus: virtueller Steuerknüppel über Pointer Lock,
   nur auf Geräten mit Maus/Touchpad und nur wenn in den Einstellungen eingeschaltet. Hilfe: F1 oder ?, Knopf „Tasten“ im Menü und in der Pause. */
const EX={x:0,y:0,rz:0,thr:0,gun:false,ej:false,pad:false,lock:false};
const PAD={prev:[],dead:.12,name:''};
const MS={x:0,y:0,sens:.0026,down:false};
function padAxis(v){const a=Math.abs(v);if(a<PAD.dead)return 0;const t=(a-PAD.dead)/(1-PAD.dead);return Math.sign(v)*Math.pow(t,1.6)}/* Totzone und feinfühlige Mitte */
function padPoll(){let gp=null;try{for(const g of navigator.getGamepads?navigator.getGamepads():[])if(g&&g.connected&&g.buttons.length>=12){gp=g;break}}catch(e){}
 const mx=EX.lock?MS.x:0,my=EX.lock?MS.y:0;
 if(!gp){EX.pad=false;EX.x=mx;EX.y=my;EX.rz=0;EX.thr=0;EX.gun=EX.lock&&MS.down;EX.ej=false;PAD.prev.length=0;return}
 EX.pad=true;const b=i=>gp.buttons[i]?gp.buttons[i].value>.5||gp.buttons[i].pressed:false,val=i=>gp.buttons[i]?gp.buttons[i].value:0,press=i=>b(i)&&!PAD.prev[i];
 EX.x=clamp(padAxis(gp.axes[0]||0)+mx,-1,1);EX.y=clamp(padAxis(gp.axes[1]||0)+my,-1,1);EX.thr=val(7)-val(6);EX.rz=clamp((b(5)?1:0)-(b(4)?1:0)+padAxis(gp.axes[2]||0),-1,1);
 const fly=G.mode==='fly',onDeck=fly&&P&&(P.st==='deck'||P.st==='cat');
 EX.gun=(fly&&!onDeck&&!surv&&b(0))||(EX.lock&&MS.down);EX.ej=b(10)&&b(11);
 if(press(9)&&(G.mode==='fly'||G.mode==='pause'))pause();
 if(fly){if(press(0)&&onDeck)act.cat();if(press(0)&&surv)act.ctx();if(press(1))act.msl();if(press(2))act.flr();if(press(3))act.tgt();if(press(8))act.view();
  if(press(12))act.gear();if(press(13))act.hook();if(press(14))act.flap();if(press(15))act.brk()}
 for(let i=0;i<gp.buttons.length;i++)PAD.prev[i]=b(i)}
addEventListener('gamepadconnected',e=>{PAD.name=e.gamepad.id;radio('Gamepad verbunden. Belegung: F1 oder Knopf „Tasten“.',5)});
addEventListener('gamepaddisconnected',()=>{radio('Gamepad getrennt.',3)});
/* Maus: Klick ins Bild fängt den Zeiger, Bewegung verschiebt den virtuellen Knüppel; Esc gibt ihn frei */
const fineMouse=matchMedia('(pointer:fine)').matches;
function mouseWanted(){return fineMouse&&opt.mouse&&G.mode==='fly'}
addEventListener('pointerdown',e=>{if(!mouseWanted()||EX.lock||e.pointerType!=='mouse')return;if(e.target.closest('button,#panel,#keyhelp,dialog'))return;try{document.body.requestPointerLock()}catch(_){}} ,true);
document.addEventListener('pointerlockchange',()=>{EX.lock=document.pointerLockElement===document.body;$('mstick').hidden=!EX.lock;if(!EX.lock){MS.down=false}});
addEventListener('mousemove',e=>{if(!EX.lock)return;MS.x=clamp(MS.x+e.movementX*MS.sens,-1,1);MS.y=clamp(MS.y+e.movementY*MS.sens,-1,1);const r=Math.hypot(MS.x,MS.y);if(r>1){MS.x/=r;MS.y/=r}});
addEventListener('mousedown',e=>{if(!EX.lock)return;if(e.button===0)MS.down=true;if(e.button===2&&G.mode==='fly')act.msl();if(e.button===1){MS.x=MS.y=0;e.preventDefault()}});
addEventListener('mouseup',e=>{if(e.button===0)MS.down=false});
addEventListener('contextmenu',e=>{if(EX.lock)e.preventDefault()});
addEventListener('wheel',e=>{if(!EX.lock||G.mode!=='fly'||!P)return;P.thr=clamp(P.thr-Math.sign(e.deltaY)*.05,0,1)},{passive:true});
/* Anzeige des virtuellen Knüppels (nur bei Maussteuerung) */
function mstickUp(){if(!EX.lock)return;const d=$('mstick').firstElementChild;d.style.transform=`translate(${MS.x*34}px,${MS.y*34}px)`}
/* Tastenhilfe */
function keyhelp(show){const k=$('keyhelp');if(show===undefined)show=k.hidden;k.hidden=!show;if(show&&G.mode==='fly')pause();if(show&&document.pointerLockElement)document.exitPointerLock()}
addEventListener('keydown',e=>{if(e.key==='F1'||e.key==='?'){e.preventDefault();keyhelp()}else if(e.key==='Escape'&&!$('keyhelp').hidden){keyhelp(false);e.stopImmediatePropagation()}},true);
$('kh-close').onclick=()=>keyhelp(false);$('o-keys').onclick=()=>keyhelp(true);
$('o-pip').onclick=()=>{opt.pip=opt.pip===false;save();opts();if(opt.pip===false)pipStop()};$('pip').onclick=()=>pipStop();
$('o-mouse').hidden=!fineMouse;$('o-mouse').onclick=()=>{opt.mouse=!opt.mouse;save();opts()};
