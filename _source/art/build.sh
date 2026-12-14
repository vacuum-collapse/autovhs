#!/bin/bash
set -e
cd "$(dirname "$0")/.."
clang++ -std=c++20 -ffast-math -O3 art/weave.cpp -o /tmp/throughway-weave
/tmp/throughway-weave
# The older analytic maps 0–2 are retained as experiments only.
for i in 3 4; do
  size=(2048 2048 2048 768 1536); cwebp -resize ${size[$i]} ${size[$i]} -quiet -q 88 -m 5 /tmp/throughway-map$i.ppm -o dist/map$i.webp
done
