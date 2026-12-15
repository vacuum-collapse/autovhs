# Visibility inside individual pieces of furniture

A chair has several layers of shadow. The floor darkens where it touches the feet. Its position changes the available light on neighbouring items. Less light also reaches the chair itself under its seat and down beside the cushion. This third component travels with the model, even if the chair is on its side or on top of a wardrobe.

## How it works

The build tool traces a cosine-weighted hemisphere at every model vertex. A tree of bounding boxes prunes triangles outside the ray. Both sides of the actual triangles count. Decals and lamps are omitted from the blockers. The sampling positions step a short distance into their faces to avoid darkening an entire wide panel because of one screw at the corner. The contribution falls smoothly to zero over 42 cm. The current data covers 91 models, each at three levels of detail. It includes 125,301 vertices at 192 samples each.

The worker checks a fingerprint of the vertex positions and index order. New and edited models use their original lighting until the next bake. A match multiplies the existing ambient channel and adds a slight warmth in the occluded regions. Labels retain their exact texture coordinates. Generated emitters stay at full strength. Each shape is shaded once when it enters the model cache. This does not add a texture, a draw, or another per-frame pass.

## Reproducing the bake

From the repository root on a little-endian host, with Node and a C++17 compiler available, run

```sh
g++ -O3 -std=c++17 -ffp-contract=off art/lot-ambient.cpp -o /tmp/ntw-furniture
node art/lot-ambient.mjs /tmp/ntw-furniture dist/lot-relief.js 192
node check-relief.mjs
```

The check compares 273 meshes against their original geometry and material coordinates. It verifies the emitter exception and moves one vertex on each mesh to confirm stale visibility data is rejected. The existing contact and clearance checks exercise the same cached models.

## Where to look

* [The visitor terminal](https://vacuum-collapse.github.io/autovhs/?start=offices&seed=1&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&sequence=full&at=27.5&clean&paused) shows the underside of the tube, gaps under the keys and the return on the handpiece.
* [The overflow hall](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=417&density=1&clutter=.88&disorder=.94&clean) has the same chairs, settees and desks lying in many different orientations. Contacts with the floor and with other items still come from the placement solver.
