#!/bin/sh
# Baut js/vendor/three188/three-bundle.js aus three@0.188.0 (feste Version, siehe package.json).
# Aufruf im Ordner tools/three188:  npm ci && sh bauen.sh
set -e
mkdir -p ../../js/vendor/three188
npx esbuild entry.js --bundle --format=iife --minify --target=es2020 --legal-comments=none --outfile=../../js/vendor/three188/three-bundle.js
cp node_modules/three/LICENSE ../../js/vendor/three188/LICENSE
