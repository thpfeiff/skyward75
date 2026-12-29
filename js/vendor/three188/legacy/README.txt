Sky.js und Water.js stammen aus three.js r128 (examples/js, MIT-Lizenz, siehe ../LICENSE).
Sie bleiben in der alten Fassung, weil das Spiel ihre Shader an festen Stellen erweitert
(Gerstner-Wellen, Wolkenschatten, Himmelsfarben). Angepasst für r188 wurden nur:
- Sky.js: #include <encodings_fragment> → #include <colorspace_fragment>
- Water.js: THREE.RGBFormat → THREE.RGBAFormat (RGBFormat gibt es nicht mehr)
