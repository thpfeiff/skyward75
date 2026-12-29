/* SKYWARD 75 – Grafikbibliothek Three.js 0.188.0 als ein klassisches Skript (window.THREE).
   Gebaut mit tools/three188/bauen.sh (esbuild). Enthält Three.js selbst und die Nachbearbeitung
   (EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, FXAA, Gammakorrektur) aus three/addons.

   Kompatibilität zu r128, damit das Spiel genauso aussieht wie vorher:
   – Farbverwaltung aus (Farbwerte werden wie bei r128 unverändert genommen).
   – „Alte“ Lichtberechnung: Lichtstärken ×π wie früher, frühere Entfernungsabschwächung,
     keine zusätzliche Spiegelung von Himmels- und Umgebungslicht (gab es in r128 nicht).
   – Punkt- und Spotlichter haben wie früher die Abschwächung 1, wenn nichts angegeben ist.
   – capabilities.isWebGL2 wird wieder gesetzt (r188 kennt nur noch WebGL 2). */
import * as NS from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { LuminosityHighPassShader } from 'three/addons/shaders/LuminosityHighPassShader.js';

/* r188 hat keinen GammaCorrectionShader mehr: gleiche Umrechnung linear → sRGB wie in r128 */
const GammaCorrectionShader = { name: 'GammaCorrectionShader', uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform sampler2D tDiffuse;\nvarying vec2 vUv;\nvoid main(){ vec4 t = texture2D( tDiffuse, vUv ); vec3 c = t.rgb;\n gl_FragColor = vec4( mix( pow( c, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), c * 12.92, vec3( lessThanEqual( c, vec3( 0.0031308 ) ) ) ), t.a ); }' };
/* r128 hat auch beim Zeichnen in einen Zwischenpuffer (Nachbearbeitung) die ACES-Tonabbildung angewandt, r188 nur noch auf dem Bildschirm.
   Dieser Durchgang holt sie direkt nach dem Szenenbild nach (gleiche Formel wie r128), damit Leuchten und Helligkeit gleich bleiben. */
const ACES = 'vec3 rrtOdt( vec3 v ){ vec3 a = v * ( v + 0.0245786 ) - 0.000090537; vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081; return a / b; }\n' +
  'vec3 acesR128( vec3 c, float e ){ const mat3 I = mat3( vec3( 0.59719, 0.07600, 0.02840 ), vec3( 0.35458, 0.90834, 0.13383 ), vec3( 0.04823, 0.01566, 0.83777 ) );\n' +
  ' const mat3 O = mat3( vec3( 1.60475, -0.10208, -0.00327 ), vec3( -0.53108, 1.10813, -0.07276 ), vec3( -0.07367, -0.00605, 1.07602 ) );\n c *= e / 0.6; c = I * c; c = rrtOdt( c ); c = O * c; return clamp( c, 0.0, 1.0 ); }\n';
const ToneMapR128Shader = { name: 'ToneMapR128Shader', uniforms: { tDiffuse: { value: null }, exposure: { value: 1 } },
  vertexShader: 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float exposure;\nvarying vec2 vUv;\n' + ACES + 'void main(){ vec4 t = texture2D( tDiffuse, vUv ); gl_FragColor = vec4( acesR128( t.rgb, exposure ), t.a ); }' };
/* dasselbe plus Umrechnung nach sRGB – für kleine Zusatzbilder (Raketenkamera), die direkt auf den Bildschirm kommen */
const ToneMapSRGBShader = { name: 'ToneMapSRGBShader', uniforms: { tDiffuse: { value: null }, exposure: { value: 1 } }, vertexShader: ToneMapR128Shader.vertexShader,
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float exposure;\nvarying vec2 vUv;\n' + ACES + 'void main(){ vec4 t = texture2D( tDiffuse, vUv ); vec3 c = acesR128( t.rgb, exposure );\n gl_FragColor = vec4( mix( pow( c, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), c * 12.92, vec3( lessThanEqual( c, vec3( 0.0031308 ) ) ) ), t.a ); }' };
const T = Object.assign({}, NS, { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, CopyShader, FXAAShader, GammaCorrectionShader, LuminosityHighPassShader, ToneMapR128Shader, ToneMapSRGBShader });
T.ColorManagement.enabled = false;

const SC = NS.ShaderChunk, miss = [];
function patch(chunk, a, b) { const s = SC[chunk]; if (!s || s.indexOf(a) < 0) { miss.push(chunk + ': ' + a.slice(0, 50)); return } SC[chunk] = s.split(a).join(b) }
patch('lights_pars_begin', 'vec3 irradiance = ambientLightColor;', 'vec3 irradiance = ambientLightColor * PI;');
patch('lights_pars_begin', 'light.color = directionalLight.color;', 'light.color = directionalLight.color * PI;');
patch('lights_pars_begin', 'light.color = pointLight.color;', 'light.color = pointLight.color * PI;');
patch('lights_pars_begin', 'light.color = spotLight.color * spotAttenuation;', 'light.color = spotLight.color * spotAttenuation * PI;');
patch('lights_pars_begin', 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );', 'vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight ) * PI;');
{ const s = SC.lights_pars_begin, i = s.indexOf('float getDistanceAttenuation('), j = i < 0 ? -1 : s.indexOf('return distanceFalloff;', i);
  if (i < 0 || j < 0) miss.push('getDistanceAttenuation');
  else { const k = s.indexOf('}', j); SC.lights_pars_begin = s.slice(0, i) + 'float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n\tif ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );\n\treturn 1.0;\n' + s.slice(k) } }
{ const s = SC.lights_pars_begin, i = s.indexOf('vec3 getIndirectLightRadiance('), j = i < 0 ? -1 : s.indexOf('{', i);
  if (i < 0) miss.push('getIndirectLightRadiance'); else SC.lights_pars_begin = s.slice(0, j + 1) + '\n\treturn vec3( 0.0 );\n' + s.slice(j + 1) }
if (miss.length) console.warn('SKYWARD 75: Lichtanpassung unvollständig:', miss);

T.PointLight = class extends NS.PointLight { constructor(c, i, d, decay) { super(c, i, d, decay === undefined ? 1 : decay) } };
T.SpotLight = class extends NS.SpotLight { constructor(c, i, d, a, p, decay) { super(c, i, d, a, p, decay === undefined ? 1 : decay) } };
T.WebGLRenderer = class extends NS.WebGLRenderer { constructor(o) { super(o); this.capabilities.isWebGL2 = true } };
/* r128 kannte RGBFormat; die alte Wasser-Datei verwendet es für die Spiegelfläche */
T.RGBFormat = NS.RGBAFormat;
/* r128-Schreibweisen weiterhin erlauben: encoding / outputEncoding → colorSpace / outputColorSpace */
T.LinearEncoding = 3000; T.sRGBEncoding = 3001;
Object.defineProperty(NS.Texture.prototype, 'encoding', { configurable: true, get() { return this.colorSpace === NS.SRGBColorSpace ? 3001 : 3000 }, set(v) { this.colorSpace = v === 3001 ? NS.SRGBColorSpace : NS.NoColorSpace } });
Object.defineProperty(NS.WebGLRenderer.prototype, 'outputEncoding', { configurable: true, get() { return this.outputColorSpace === NS.SRGBColorSpace ? 3001 : 3000 }, set(v) { this.outputColorSpace = v === 3001 ? NS.SRGBColorSpace : NS.LinearSRGBColorSpace } });
SC.encodings_fragment = SC.colorspace_fragment;
/* weiche PCF-Schatten heißen jetzt PCFShadowMap; Multisample-Puffer sind ein normaler Puffer mit samples */
T.PCFSoftShadowMap = NS.PCFShadowMap;
T.WebGLMultisampleRenderTarget = class extends NS.WebGLRenderTarget { constructor(w, h, o) { super(w, h, Object.assign({ samples: 4 }, o)) } };
T.SKYWARD_LIB = 'r188';
window.THREE = T;
