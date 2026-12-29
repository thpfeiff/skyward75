// Regentropfen als Striche in einer Box um die Kamera. Die Tropfen sind in der Welt fest und fallen,
// die Strichlänge entspricht der Bewegung relativ zur Kamera (Bewegungsunschärfe).
#include <common>
#include <logdepthbuf_pars_vertex>
attribute float e;
uniform vec3 uC; uniform vec3 uVel; uniform vec3 uRel; uniform float uT; uniform float uB;
varying float vE; varying float vF;
void main(){
  vec3 w = position * uB + uVel * uT;
  vec3 base = uC - vec3(uB * 0.5);
  vec3 p = base + mod(w - base, vec3(uB));
  p -= uRel * 0.03 * e;
  vE = e; vF = 1.0 - smoothstep(uB * 0.25, uB * 0.5, distance(p, uC));
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  #include <logdepthbuf_vertex>
}
