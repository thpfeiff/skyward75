// SKYWARD 75 – Gerstner-Wellen für den Ozean (WebGL 1 und 2)
// Sechs überlagerte Wellenzüge, Richtung abhängig vom Wind. Liefert Verschiebung, Normale und ein Maß für Wellenkämme (Schaumkronen).
uniform float uWT;      // Zeit in Sekunden
uniform float uWDir;    // Windrichtung (Bogenmaß)
uniform float uWaveK;   // Gesamtstärke (Qualitätsstufe × Wetter × Wind)
uniform float uWaveFar; // Entfernung, ab der die Wellen ausgeblendet werden (gegen Flimmern)

void gwave(vec2 p, float L, float a, float off, float Qm, float ph, inout vec3 d3, inout vec3 n, inout float crest){
  if (a < 0.0005) return;
  float k = 6.2831853 / L;
  float c = sqrt(9.81 / k);
  float ang = uWDir + off;
  vec2 d = vec2(cos(ang), sin(ang));
  float th = k * dot(d, p) - c * k * uWT + ph;
  float cs = cos(th), sn = sin(th);
  float q = min(Qm, Qm / (k * a * 6.0 + 0.0001));
  d3.x += q * a * d.x * cs;  d3.z += q * a * d.y * cs;  d3.y += a * sn;
  n.x -= d.x * k * a * cs;   n.z -= d.y * k * a * cs;   n.y -= q * k * a * sn;
  crest += q * k * a * sn;
}
vec3 gerstner(vec2 p, float amp, out vec3 N, out float crest){
  vec3 d3 = vec3(0.0); vec3 n = vec3(0.0, 1.0, 0.0); crest = 0.0;
  gwave(p, 168.0, 1.00 * amp,  0.00, 0.55, 0.0, d3, n, crest);
  gwave(p,  97.0, 0.62 * amp,  0.42, 0.60, 1.7, d3, n, crest);
  gwave(p,  61.0, 0.40 * amp, -0.37, 0.60, 3.4, d3, n, crest);
  gwave(p,  37.0, 0.23 * amp,  0.85, 0.65, 5.1, d3, n, crest);
  gwave(p,  23.0, 0.13 * amp, -0.95, 0.70, 6.8, d3, n, crest);
  gwave(p,  14.0, 0.075* amp,  1.60, 0.70, 8.5, d3, n, crest);
  N = n;
  return d3;
}
