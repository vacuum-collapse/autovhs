# Houseplants

[House 2592](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&density=1&clean&at=7&paused) has a spider plant beside the television on a tall, bent-strip iron stand. Follow the fine runners out to the small new plants. [House 2](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2&density=1&clean&at=9&paused) has a peacock plant on a low folding stool. The stand and the growth of each household's plant stay the same beyond the tiled passage. Low furniture density leaves the spot empty.

## Photographs studied

- The [1996 IKEA catalogue, Swedish edition](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), pp. 146–147, shows glazed pots with broad rims, shallow saucers, a folding beech plant stool and a black iron pedestal with curled feet. The [1997 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1997-ikea-catalogue/), p. 43, shows the low stools in a furnished living room.
- Two period photographs of spider plants, [Buenos Aires in 1994](https://commons.wikimedia.org/wiki/File:Buenos_Aires,_bot%C3%A1nico_1994_04.jpg) and [Capri in 1995](https://commons.wikimedia.org/wiki/File:Capri_1995_13.jpg), show upright growth at the centre, overlapping rosettes at the edges and long runners. [An office specimen](https://commons.wikimedia.org/wiki/File:Chlorophytum_comosum_as_an_office_plant.jpg) and [a close view of a potted specimen](https://commons.wikimedia.org/wiki/File:Chlorophytum_comosum_in_a_pot.jpg) show the curled blades and cream stripes.
- [Calathea leaf detail](https://commons.wikimedia.org/wiki/File:20210605_Hortus_botanicus_Leiden_-_Calathea_makoyana_(leave).jpg) and [the plant in a bed](https://commons.wikimedia.org/wiki/File:Peacock_plant_(Calathea_makoyana)_1.jpg) informed the paired markings and bent leaf stalks.
- [A group of potted areca palms](https://commons.wikimedia.org/wiki/File:Areca_palm_1.jpg) and [a view of the ringed stems](https://commons.wikimedia.org/wiki/File:Bamboo_Palm_(4630837695).jpg) show how the fronds fan from separate canes. Later botanical photographs were used to study growth and surface details.

All models are generated locally. No reference images or remote assets are needed to play.

## Reusing the models

The functions exported by `dist/plants.js` take the room builder API, world coordinates in metres and a final options object. Include `plantShader` for whichever room types use the meshes.

| Function | Position and options |
| --- | --- |
| `foliage(api,x,y,z,options)` | Set z to the top of the soil. Choose `kind` from `cane`, `calathea`, `spider` or `palm`. The available height and full spread default to 0.35 and 0.50 m. |
| `pottedPlant(api,x,y,z,options)` | Set z to the supporting surface. The default `spider` and the `calathea` use a pot and saucer about 28 cm across. A `palm` has a 44 cm planter and reaches roughly 2 m. Change `scale` for the whole assembly, `color` and `glaze` for the vessel, or disable `shadow` on an open support. |
| `plantStand(api,x,y,z,options)` | Set z to the floor. Choose `iron` for the bent strap pedestal or `beech` for the folding stool. The return value is the support elevation. `scale` applies to the whole stand. |

Each plant accepts a numeric `seed`, `light` multiplier and local `occlusion` from 0 to 1. Two sets of directional probes supply the canopy. Light reaches the back of each blade and follows the room's switchable banks. The shader adds dry tips, striping, veins, wheel marks and mineral deposits.

| Geometry | Detail 0 | Detail 1 | Detail 2 |
| --- | ---: | ---: | ---: |
| Cane in a bed | 284 | 662 | 1,418 |
| Peacock plant in a bed | 297 | 1,020 | 1,875 |
| Potted spider plant | 630 | 1,810 | 5,002 |
| Potted peacock plant | 639 | 1,544 | 2,755 |
| Potted palm | 1,491 | 4,475 | 9,991 |

Counts are vertices, including the four-vertex pot contact when enabled. The compact setting is intended for repeated planting. Detail 1 is the default. Detail 2 adds bark and perlite in the soil, more growth and smoother leaves. Run `node check-plants.mjs` to verify counts, light response, normals and the space each plant occupies.
