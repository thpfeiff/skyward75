#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 uCol; uniform float uA;
varying float vE; varying float vF;
void main(){
  #include <logdepthbuf_fragment>
  gl_FragColor = vec4(uCol, uA * vF * (0.25 + 0.75 * vE));
}
