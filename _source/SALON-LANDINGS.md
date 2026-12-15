# The lift landings

The lift can serve one of the [subdivided apartments](SALON-SUITES.md)
or the original pair of offices. Seed 2592 takes the short route. Other
tapes start at an old ascenseur or find it after leaving the parquet rooms. The master seed,
architectural complexity and weirdness control whether the lift appears.
The classic clean preset keeps the short route.

## Viewing notes

Approximate times from a direct start, at normal walking speed. Set
`&zoom=1` for every intended optical close-up.

| Start and seed | What to watch |
| --- | --- |
| `?start=salon&seed=2592` | Original 32.4 m pair. The first doors wake at 5.76 s. The second chamber answers at 20 s. |
| `?start=salon&seed=2587&layout=original` | Side flight and wrought iron at the opening. The car starts to move at 5.8 s. The doors in the parquet office wait until 34.1 s. |
| `?start=salon&seed=2590&layout=original` | A lobby after both salons. Look for the full gallery around 34 s, then the open gate and car interior at 43–44 s. |
| `?start=salon&seed=2599&layout=original` | Cars travelling in opposite directions from 6.3 s. The gate at the landing begins to retract around 8.3 s. |
| `?start=salon&seed=2600&layout=original` | The fifth floor approaches on an enamel dial. At 10.5 s, the back mirror holds a desk. Watch for that desk beyond the letter boxes. |
| `?start=salon&seed=2593&layout=original` | Single lift at the start. |
| `?start=salon&seed=2591&layout=original` | Single lift after the salons, on the same level. |

## Construction and motion

* `palier.js` reserves 14.4 m or 19.2 m in the existing plan. Two halls
  meet at a displaced arch. The gallery, portal width, paired shafts,
  porter’s stair, marble or ochre paving and optional upper return vary
  independently within the available space. One version has two to five
  stone risers, level paving and another flight down before the exit.
* The camera crosses the actual nosings on the rounded path. Feet,
  head height, downward glance and the floor reflector use the same
  survey. At a flight midpoint the reflection fades while the rendering
  plane changes. A quiet glance on the level may find the same tenant’s
  name on every box.
* The car travels 3.12 m. The floor indicator ticks across three
  positions, then oscillates on its pin. The second car can ascend while
  the first descends. Only the door of the stopped car opens. Fifteen
  spaces between sixteen standards compress as the grip travels 907 mm.
  Each pin slides vertically to keep its connecting strip the same length.
  The car’s diffuser lights its own cabin in local coordinates.
* The lift sequence uses an encounter offset of 200 ahead of the salons
  and 400 after them. The original room’s clock still starts at zero,
  with the reprise at 20. Scrubbing can therefore recover the same
  positions without integrating mechanical motion each frame.
* The mantel glasses and lift share the normal nearby-mirror target.
  On some tapes the back glass takes a view from an adjoining bureau
  after the car starts moving. This is the same office the operator
  traverses, without a second copy of its geometry.
* Surface numbers 810–817 handle the gate, needle and car. Number 818
  is the overmantel. Numbers 819–825 cover quarried stone, blackened
  iron, mahogany, tinted glass, broadloom, paving and pale trim. The
  animated surfaces and mirrors are excluded from static shadow casting.

## Photographic studies

These pictures informed construction details. No photographs are packed
into the game.

* [Galeries Lafayette](https://commons.wikimedia.org/wiki/File:GaleriesLafayetteFahrstuhl.jpg)
  for close-spaced concertina standards, diagonal strips, curved brass
  shoulders and central capacity badge.
* [Cour Damoye](https://commons.wikimedia.org/wiki/File:Cour_Damoye_and_elevator.jpg)
  for the guide frame and diagonal shaft braces.
* [Opéra Garnier, ascenseur de l’Aga Khan](https://commons.wikimedia.org/wiki/File:Op%C3%A9ra_Garnier_-_Ascenseur_de_l%27Aga_Khan.jpg)
  for the red carpet, polished side glass, deep timber panels, brass
  handrail and dentils in the car.
* [Musée Nissim de Camondo, lift](https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_Nissim_de_Camondo_ascenseur.JPG)
  and [stair rail](https://commons.wikimedia.org/wiki/File:Railing_detail_in_the_Mus%C3%A9e_Nissim_de_Camondo.jpg)
  for jointed cream stone, dark doors, gilt pendants among iron loops
  and the black and pale marble floor.
* [La Résidence Les Terrasses](https://commons.wikimedia.org/wiki/File:La_R%C3%A9sidence_Les_Terrasses_-_boites_aux_lettres.jpg)
  and [French mailboxes](https://commons.wikimedia.org/wiki/File:Mailboxes%2C_France.jpg)
  for oak and stove-enamel fronts, black letter flaps, cylinder locks,
  key rings and narrow tenant slips.

## Checks

Run `node check-palier.mjs` for plan envelopes, nosing heights, reflected
planes, door timing, interrupted walks and mid-motion seeks. Run
`node --expose-gc check-palier-mesh.mjs` for the worker-built triangles,
including a sweep through the gate, fixed strip lengths, path clearance and
step heights. Keep `node --expose-gc check-salon.mjs` in the same pass for
the original pair. To exercise player and worker bundling, build with
`python3 pack-standalone.py tape.html` and run
`node check-offline.mjs tape.html salon`. The last check uses a stubbed GL
context. Inspect real renders separately.
