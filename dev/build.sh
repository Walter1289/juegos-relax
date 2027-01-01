#!/bin/bash
# Compila todo el sitio desde la raíz del repo. Uso: bash dev/build.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$D")"
cd "$D/rio3d-src"
# 3D: Three.js en un fragmento compartido con nombre por contenido (se cachea una vez para Río y Cabaña)
rm -f "$R"/rio3d/three-*.js "$R"/cabana3d/three-*.js
npx esbuild main.js cabin.js --bundle --splitting --define:VER="\"$(sed -n "s/^const VERSION = 'v\([0-9.]*\)'.*/\1/p" "$R/sw.js")\"" --format=esm --minify --target=es2019 \
  --outdir="$R/.out3d" --entry-names=[name] --chunk-names=three-[hash] --log-level=warning
CH=$(ls "$R/.out3d"/three-*.js | head -1); CN=$(basename "$CH")
mkdir -p "$R/shared"; rm -f "$R"/shared/three-*.js; cp "$CH" "$R/shared/$CN"
# los fragmentos importan "./three-XXXX.js": reescribir a la ruta compartida
sed "s#\./$CN#../shared/$CN#g" "$R/.out3d/main.js" > "$R/rio3d/app.js"
sed "s#\./$CN#../shared/$CN#g" "$R/.out3d/cabin.js" > "$R/cabana3d/app.js"
rm -rf "$R/.out3d"
# shared/carga.js cuenta bytes para la barra de avance: necesita el nombre del fragmento y los tamaños
for p in "index.html rio3d" "cabin.html cabana3d"; do set -- $p
  sed "s#\(shared/carga.js\" data-k=\"[a-z]*\"\)#\1 data-t=\"../shared/$CN\" data-n=\"$(stat -c %s "$R/$2/app.js"),$(stat -c %s "$R/shared/$CN")\"#" "$1" > "$R/$2/index.html"; done
# 2D
python3 "$D/tools/b2d.py" "$R"
sed -i "s#\./shared/three-[A-Za-z0-9]*\.js#./shared/$CN#" "$R/sw.js"
echo "ok · chunk: $CN"

# versión visible en el menú: la misma de sw.js
sed -i "s#<small id=\"ver\">[^<]*</small>#<small id=\"ver\">V $(sed -n "s/^const VERSION = 'v\([0-9.]*\)'.*/\1/p" "$R/sw.js")</small>#" "$R/index.html"
