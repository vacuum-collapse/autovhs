# The bathrooms beyond the kitchen

Open `?start=house&seed=2592` and cross the first kitchen. A chain of tiled suites starts around 38 seconds on the normal walk. The tap runs through its four drops around 44–47 seconds. At about 59 seconds the shallow mirror case clicks back into place. The same house reappears beyond the last gate. The glass, doors and running time use the normal continuous camera. Reduced motion can shift encounter times.

Use `?start=bathroom&seed=2592` to arrive at the suites directly. The direct entrance gives a different layout because it starts in a different room slot. Add `&clean` to inspect the geometry without tape processing.

## Variations

* Seed 2592 from the house has a blue border, dark cabochons, a chrome shower caddy and an ash washstand. The three alcoves hold a WC, a linen press and a frosted opening.
* From the house on seed 2591, look for a pedestal washstand, a dark pane of obscure glass and a second run of four bathrooms.
* Seed 2593 from the house puts the drip in the second bay. Try `&density=1&wear=.97&cleanliness=.11&age=.95&clutter=.94&lighting=.47` for the older laminate version.
* `complexity` changes the chance and width of recesses. `ornament` affects the decorative wall courses and cabochons. `density` affects the vanity, shelving and accessories. `clutter` changes the number of toiletries and folded or rolled towels. `disorder` changes the alignment of the fabric and contents. `age`, `cleanliness` and `wear` influence the glass and ceramic finish independently.
* `weirdness` helps choose the number of bathrooms and which carries the sound. `mixedness` varies the glaze along the passage. The washstands, lamp sockets and curtain prints use independent draws from each bay's key.

## Reference photographs

These original procedural fittings were developed from period photographs. The game contains no scans or downloaded photographs. The sources below informed proportions, construction and the placement of daily objects.

* [IKEA Museum, Swedish catalogue for 1996](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), pp. 168–169. The NORRSKÄR setting shows frame-and-panel woodwork, a raised ceramic deck, canted twin valves, small pale knobs, exposed hinges and a pair of brushes leaning in a tumbler.
* The same catalogue, pp. 170–171. The white UDDE washstand has a shallow curved apron projecting beyond the doors. The compact single lever, separate wall-mounted sockets, projecting lower rim and rolled towels informed the second configuration.
* Pages 174–175 show the long chrome-capped JOD opal lamp, pressed relief and keyed metal case of SÅGANÄS, clear pine mirror cabinet, outline printing on folded curtains and a wire shower caddy. The modelled opal tubes are about 10 cm across and 30 cm high. The little steel cabinet is approximately 24 × 11 × 35 cm.
* [Rotterdam ground-floor bathroom, RCE 20319116](https://commons.wikimedia.org/wiki/File:Int._begane_grond,_badkamer_-_Rotterdam_-_20319116_-_RCE.jpg). The photograph shows a shallow soap tray, a porcelain pull toggle, the overflow plate under the rolled enamel lip and a dark base course.
* [Utrecht bathroom, RCE 20340435](https://commons.wikimedia.org/wiki/File:Interieur,_badkamer_met_bad_-_Utrecht_-_20340435_-_RCE.jpg). A plain stepped bath apron, radiator near the corner, gathered curtain, deep sill and obscure glass inform the light-well variant.
* [Retiling a tub in Uptown New Orleans, 1990](https://commons.wikimedia.org/wiki/File:Retiling_bathtub_stall,_Uptown_New_Orleans_1990_02.jpg). The image shows a dark shower rose, isolated dark tiles, lamp hardware and conspicuous grout. [Maple Street, New Orleans, 1990s](https://commons.wikimedia.org/wiki/File:Maple_Street_House,_Carrollton,_New_Orleans,_1990s_-_17.jpg) shows a gathered curtain, wall-mounted towel bar and simple soap niche.

## Implementation and checks

`dist/bathroom.js` retains the alternating gates, approach nodes, two encounter targets and low-cost misted mirror fallback. The active cabinet exposes a 970 × 717 mm silver plane for the view renderer. `dist/washroom.js` supplies the alcove walls, floor runs, trim, tile joints, practical fixtures and the alcove contents. `dist/plumbing.js` generates continuous rolled enamel, divided aprons, cross valves, a perforated shower head, tension rings and a pinned curtain. `dist/vanity.js` adds the washstands, cabinet locks and folded linen.

The drop starts at 675 mm and reaches the bath surface at 418 mm after 0.21 seconds. The acoustic cycle chooses the second impact interval. The trap disturbance decays before the quieter pair. The indicator on the mirror latch uses the same cycle as its spring click. The tile joints reduce the floor reflection strength.

| Material | Surface |
| --- | --- |
| 118 | Mirrored glass only |
| 270 | Glazed floor and edge stones |
| 271–272 | Wall tile and decorative ribbon |
| 273 | Fired enamel and vitreous china |
| 274 | Printed curtain |
| 275–276 | Free drops and rippling bath surface |
| 277 | Cabinet spring indicator |
| 278 | Wired obscure glass |
| 279 | Towel and mat loops |

Run `node check-bathroom.mjs` for the eight direct entrances, extreme controls, aperture and basin checks, physical valve and floor probes, timed drop dimensions and mirrored glass corners. `node check-domestic.mjs` follows the complete house sequence with both camera settings. `node check-silver.mjs` and `node check-varnish.mjs` cover cabinet projection and the floor reflection handoff.

