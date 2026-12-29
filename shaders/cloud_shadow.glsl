// Wolkenschatten: wird in die Standardmaterialien eingesetzt und dämpft nur das direkte Sonnenlicht.
uniform sampler2D uCS; uniform vec2 uCO; uniform float uCK;
varying vec2 vCW;
float cloudShade(){ float n = texture2D(uCS, (vCW + uCO) / 7000.0).r; return 1.0 - uCK * smoothstep(0.48, 0.72, n); }
