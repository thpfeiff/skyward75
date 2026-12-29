// SKYWARD 75 – Oberfläche der F/A-18: Blechstöße, Wartungsklappen, Verschmutzung, Ruß, Rauheit.
// Rein im Shader berechnet (keine Textur, keine zusätzliche Geometrie). uDet = 0 schaltet alles ab (Mobil Lite).
uniform float uDet;
varying vec3 vJ;
float jh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float jn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(jh(i), jh(i + vec3(1,0,0)), f.x), mix(jh(i + vec3(0,1,0)), jh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(jh(i + vec3(0,0,1)), jh(i + vec3(1,0,1)), f.x), mix(jh(i + vec3(0,1,1)), jh(i + vec3(1,1,1)), f.x), f.y), f.z); }
// Liefert x: Helligkeitsfaktor, y: Rauheitsfaktor
vec2 jetSurface(float dist){
  if (uDet < 0.5) return vec2(1.0);
  float fade = 1.0 - smoothstep(25.0, 90.0, dist);
  // Spanten quer zum Rumpf (unregelmäßige Abstände) und Längsstöße
  float fz = abs(fract((vJ.z + 0.35 * sin(vJ.x * 1.3)) / 1.45) - 0.5) * 1.45;
  float fx = abs(fract((abs(vJ.x) + 0.2) / 1.15) - 0.5) * 1.15;
  float line = (1.0 - smoothstep(0.006, 0.022, fz)) + (1.0 - smoothstep(0.006, 0.02, fx)) * 0.7;
  // Wartungsklappen: rechteckige Umrandungen an festen Stellen
  vec2 c = vec2(abs(vJ.x), vJ.z);
  vec2 d1 = abs(c - vec2(0.55, -1.2)) - vec2(0.32, 0.45);
  vec2 d2 = abs(c - vec2(1.05, 2.6)) - vec2(0.38, 0.7);
  float hatch = (1.0 - smoothstep(0.0, 0.02, abs(max(d1.x, d1.y)))) + (1.0 - smoothstep(0.0, 0.02, abs(max(d2.x, d2.y))));
  float n1 = jn(vJ * 1.7), n2 = jn(vJ * 7.3 + 3.1);
  float grime = 0.9 + 0.12 * n1 - 0.06 * n2;
  float soot = smoothstep(5.8, 8.6, vJ.z) * (0.55 + 0.45 * n1);           // Ruß am Heck
  float streak = smoothstep(0.55, 0.9, jn(vec3(vJ.x * 6.0, vJ.y * 6.0, vJ.z * 0.35))) * 0.06; // Längsschlieren
  float b = 0.8 * grime * (1.0 - min(1.0, line + hatch) * 0.34 * fade) * (1.0 - soot * 0.42) * (1.0 - streak);   // 0.8: Grundton Ghost Grey
  float r = 0.86 + 0.28 * n1 + soot * 0.25;
  return vec2(b, r);
}
