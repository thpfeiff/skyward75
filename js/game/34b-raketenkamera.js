/* ---------- Raketenkamera (Bild im Bild) ----------
   Fenster oben links (rechts liegen Karte und Aussteigen-Knopf). Folgt der zuletzt abgefeuerten eigenen Rakete von hinten und blickt aufs Ziel; nach Treffer oder Fehlschuss bleibt das Bild 2,5 s stehen
   (TREFFER / VERFEHLT). Leistung: eigene, niedrig aufgelöste Bildfläche ohne Nachbearbeitung, ohne neue Schattenberechnung und ohne
   Wasserspiegelung; in den schnellen Stufen jedes 3. Bild neu gerechnet, sonst jedes 2.; angezeigt wird in jedem Bild (1 zusätzlicher Zeichenaufruf).
   Ein- und ausschalten in den Einstellungen („Raketenkamera“), Antippen des Fensters schließt es. */
const PIP={on:false,m:null,tg:null,t:0,hold:0,res:'',k:0,p:V(),d:V(0,0,-1),look:V(),
 cam:new T.PerspectiveCamera(46,4/3,2,14000),rt:null,w:0,h:0};
const pipQuad=(()=>{const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,0,1),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({depthTest:false,depthWrite:false}));s.add(m);return{s,c,m}})();
function pipStart(m){if(opt.pip===false)return;PIP.on=true;PIP.m=m;PIP.tg=m.target||null;PIP.t=0;PIP.hold=0;PIP.res='';PIP.k=0;PIP.p.copy(m.m.position);PIP.d.copy(m.dir);$('pip').hidden=false;pipLabel()}
function pipEnd(m){if(!PIP.on||PIP.m!==m)return;PIP.m=null;PIP.hold=2.5;PIP.res=m.hit?'TREFFER':'VERFEHLT';pipLabel()}
function pipStop(){PIP.on=false;PIP.m=null;PIP.hold=0;$('pip').hidden=true}
function pipLabel(){const l=$('pip-l');if(!l)return;if(PIP.res){l.textContent=PIP.res;l.className=PIP.res==='TREFFER'?'hit':'miss';return}
 const tg=PIP.tg&&foes.includes(PIP.tg)?PIP.tg:null;l.className='';l.textContent=tg?`RAKETE · Ziel ${(tg.pos.distanceTo(PIP.p)/1000).toFixed(1)} km · ${PIP.t.toFixed(1)} s`:`RAKETE · ohne Ziel · ${PIP.t.toFixed(1)} s`}
function pipUp(dt){if(!PIP.on)return;if(G.mode==='menu'){pipStop();return}if(G.mode==='pause')return;
 if(PIP.m){PIP.t+=dt;PIP.p.copy(PIP.m.m.position);PIP.d.copy(PIP.m.dir);if(PIP.m.target)PIP.tg=PIP.m.target}
 else{PIP.hold-=dt;if(PIP.hold<=0){pipStop();return}}
 const tg=PIP.tg&&foes.includes(PIP.tg)?PIP.tg:null,want=tg?tg.pos:PIP.p.clone().addScaledVector(PIP.d,200);
 /* Verfolgerblick hinter der Rakete, Blick weich aufs Ziel */const back=PIP.m?14:30,eye=PIP.p.clone().addScaledVector(PIP.d,-back).add(V(0,PIP.m?2.6:6,0));
 /* Zoom: weit entferntes Ziel enger einfangen */const dd=tg?tg.pos.distanceTo(PIP.p):600,fv=50-30*clamp((dd-300)/2200,0,1);PIP.cam.fov+=(fv-PIP.cam.fov)*Math.min(1,dt*3);
 PIP.cam.position.lerp(eye,PIP.t<.05?1:Math.min(1,dt*10));PIP.look.lerp(want,PIP.t<.05?1:Math.min(1,dt*6));PIP.cam.lookAt(PIP.look);
 if((PIP.k++&7)===0||PIP.res)pipLabel()}
function pipRender(){if(!PIP.on)return;const el=$('pip'),cw=R.domElement.clientWidth,ch=R.domElement.clientHeight;if(!cw)return;
 const top=cw<ch?96:64,w=Math.round(Math.max(150,Math.min(340,cw*(cw<ch?.44:.26),(ch*(cw<ch?.44:.41)-top)/.75))),h=Math.round(w*.75),x=12,y=ch-h-top;
 if(el.style.width!==w+'px'){el.style.width=w+'px';el.style.height=h+'px';el.style.left='12px';el.style.right='auto';el.style.top=top+'px'}
 const fast=GQ().fast;PIP.cam.aspect=w/h;PIP.cam.far=fast?7000:14000;PIP.cam.updateProjectionMatrix();
 const sa=R.shadowMap.autoUpdate,wo=(typeof water!=='undefined'&&water)?water.onBeforeRender:null;
 const pre=()=>{R.shadowMap.autoUpdate=false;if(wo)water.onBeforeRender=()=>{}},post=()=>{R.shadowMap.autoUpdate=sa;if(wo)water.onBeforeRender=wo};
 const ac=R.autoClear;
 if(!composer){/* schnelle Stufen: direkt in den Bildschirmausschnitt – gleiche Shader wie das Hauptbild, keine Zusatzkompilierung */
  pre();R.autoClear=false;R.setScissorTest(true);R.setScissor(x,y,w,h);R.setViewport(x,y,w,h);R.clear(true,true,false);R.render(S,PIP.cam);R.setScissorTest(false);R.setViewport(0,0,cw,ch);R.autoClear=ac;post();return}
 /* Stufen mit Nachbearbeitung: eigene kleine Bildfläche wie die Hauptbildfläche, nur jedes 2. Bild neu */
 const pr=R.getPixelRatio(),tw=Math.min(480,Math.round(w*pr*.8)),th=Math.round(tw*.75);
 if(!PIP.rt||PIP.w!==tw){if(PIP.rt)PIP.rt.dispose();PIP.rt=new T.WebGLRenderTarget(tw,th,{type:R.capabilities.isWebGL2?T.HalfFloatType:T.UnsignedByteType});PIP.w=tw;PIP.h=th;if(T.ToneMapSRGBShader&&!pipQuad.tm){pipQuad.tm=new T.ShaderMaterial({...T.ToneMapSRGBShader,uniforms:T.UniformsUtils.clone(T.ToneMapSRGBShader.uniforms),depthTest:false,depthWrite:false,toneMapped:false});pipQuad.m.material=pipQuad.tm}
  const mm=pipQuad.m.material;if(mm.uniforms)mm.uniforms.tDiffuse.value=PIP.rt.texture;else{mm.map=PIP.rt.texture;mm.toneMapped=false}mm.needsUpdate=true}
 if(pipQuad.tm)pipQuad.tm.uniforms.exposure.value=R.toneMappingExposure;
 if(PIP.k%2===0||PIP.res&&PIP.hold>2.4){pre();R.setRenderTarget(PIP.rt);R.clear();R.render(S,PIP.cam);R.setRenderTarget(null);post()}
 R.autoClear=false;R.setScissorTest(true);R.setScissor(x,y,w,h);R.setViewport(x,y,w,h);R.render(pipQuad.s,pipQuad.c);R.setScissorTest(false);R.setViewport(0,0,cw,ch);R.autoClear=ac}
