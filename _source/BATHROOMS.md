# The bathrooms beyond the kitchen

Open `?start=house&seed=2592` and cross the first kitchen. A chain of tiled suites starts around 38 seconds on the normal walk. The tap runs through its four drops around 44–47 seconds. At about 59 seconds the shallow mirror case clicks back into place. The same house reappears beyond the last gate. The glass, doors and running time use the normal continuous camera. Reduced motion can shift encounter times.

Use `?start=bathroom&seed=2592` to arrive at the suites directly. The direct entrance gives a different layout because it starts in a different room slot. Add `&clean` to inspect the geometry without tape processing.

## Follow the pipework

Each door sets the position of the next room. A chain can have two to five rooms. A short washroom can give most of its floor space to the entrance hall and a return past the linen cupboards. In a wider suite, try following the two tiled screens to the far wall. The walk can come all the way back on the other side of the glass.

These examples start at the bathrooms with running disabled. The shower and the pressure gauge use the ordinary walk. Leave `sequence=full` off to see them.

| Start | What to look for |
| --- | --- |
| [0 at the entrance](https://vacuum-collapse.github.io/autovhs/?start=bathroom&seed=0&panic=0) | Two quiet rooms and a long way out. |
| [2 at 3.7 seconds](https://vacuum-collapse.github.io/autovhs/?start=bathroom&seed=2&panic=0&at=3.7&paused) | Copper pipes and a bank of hot-water cylinders. Play through the first knock to follow the gauge needle. |
| [20 at 3.5 seconds](https://vacuum-collapse.github.io/autovhs/?start=bathroom&seed=20&panic=0&at=3.5&paused) | A pair of baths flanks the next door. Look above the approach for a third rim. |
| [25 at 15.8 seconds](https://vacuum-collapse.github.io/autovhs/?start=bathroom&seed=25&panic=0&at=15.8&paused) | Find the shower rose below the taps. After a second the water starts travelling up to the drain. |

The spray follows the sixteen holes in the rose. Two short pulses travel along separate arcs. The first reaches the tray about half a second after the valve opens. In the boiler room a knock moves one gauge needle on its spindle. The walk continues past both mechanisms without waiting.

## Variations

* Seed 2592 from the house has a blue border, dark cabochons, a chrome shower caddy and an ash washstand. The three alcoves hold a WC, a linen press and a frosted opening.
* From the house on seed 2591 with `&layout=original&sequence=full`, look for a pedestal washstand, a dark pane of obscure glass and a second run of four bathrooms.
* Seed 2593 from the house with `&layout=original&sequence=full` puts the drip in the second bay. Try `&density=1&wear=.97&cleanliness=.11&age=.95&clutter=.94&lighting=.47` for the older laminate version.
* `complexity` changes the chance and width of recesses. `ornament` affects the decorative wall courses and cabochons. `density` affects the vanity, shelving and accessories. `clutter` changes the number of toiletries and folded or rolled towels. `disorder` changes the alignment of the fabric and contents. `age`, `cleanliness` and `wear` influence the glass and ceramic finish independently.
* `weirdness` and `decoherence` increase the chance of paired tubs, upside-down plumbing and repeated cabinets. `mixedness` varies the glaze and the bond of the tiles along the passage. The washstands, lamp sockets and curtain prints use independent draws from each bay's key.

## Reference photographs

These original procedural fittings were developed from period photographs. The game contains no scans or downloaded photographs. The sources below informed proportions, construction and the placement of daily objects.

* [IKEA Museum, Swedish catalogue for 1996](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), pp. 168–169. The NORRSKÄR setting shows frame-and-panel woodwork, a raised ceramic deck, canted twin valves, small pale knobs, exposed hinges and a pair of brushes leaning in a tumbler.
* The same catalogue, pp. 170–171. The white UDDE washstand has a shallow curved apron projecting beyond the doors. The compact single lever, separate wall-mounted sockets, projecting lower rim and rolled towels informed the second configuration.
* Pages 174–175 show the long chrome-capped JOD opal lamp, pressed relief and keyed metal case of SÅGANÄS, clear pine mirror cabinet, outline printing on folded curtains and a wire shower caddy. The modelled opal tubes are about 10 cm across and 30 cm high. The little steel cabinet is approximately 24 × 11 × 35 cm.
* [Rotterdam ground-floor bathroom, RCE 20319116](https://commons.wikimedia.org/wiki/File:Int._begane_grond,_badkamer_-_Rotterdam_-_20319116_-_RCE.jpg). The photograph shows a shallow soap tray, a porcelain pull toggle, the overflow plate under the rolled enamel lip and a dark base course.
* [Utrecht bathroom, RCE 20340435](https://commons.wikimedia.org/wiki/File:Interieur,_badkamer_met_bad_-_Utrecht_-_20340435_-_RCE.jpg). A plain stepped bath apron, radiator near the corner, gathered curtain, deep sill and obscure glass inform the light-well variant.
* [Retiling a tub in Uptown New Orleans, 1990](https://commons.wikimedia.org/wiki/File:Retiling_bathtub_stall,_Uptown_New_Orleans_1990_02.jpg). The image shows a dark shower rose, isolated dark tiles, lamp hardware and conspicuous grout. [Maple Street, New Orleans, 1990s](https://commons.wikimedia.org/wiki/File:Maple_Street_House,_Carrollton,_New_Orleans,_1990s_-_17.jpg) shows a gathered curtain, wall-mounted towel bar and simple soap niche.

## Implementation and checks

`dist/bath-plan.js` draws the rooms, their lighting and the walk. `dist/bath-service.js` builds the screens, airing shelves, shower cabins and hot-water plant. `dist/bathroom.js` retains the original alternating gates and the misted mirror fallback. Each cabinet exposes a 970 × 717 mm silver plane for the view renderer. `dist/washroom.js` supplies the alcove walls, floor runs, trim, tile joints, practical fixtures and the alcove contents. `dist/plumbing.js` generates continuous rolled enamel, divided aprons, cross valves, a perforated shower head, tension rings and a pinned curtain. `dist/vanity.js` adds the washstands, cabinet locks and folded linen.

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
| 1002 | Shower spray and impact rings |
| 1003 | Pressure gauge |

Run `node check-bath-suites.mjs` for 480 floor plans and a sample of finished rooms in both hands. It checks the running route against opaque triangles, both inspection sightlines, shelf and jamb clearances and the two automatic cues. `node check-bathroom.mjs` checks eight original entrances, extreme controls, apertures, basins, valve and floor probes, timed drop dimensions and mirrored glass corners. `node check-domestic.mjs` follows the complete house sequence with both camera settings. `node check-silver.mjs` and `node check-varnish.mjs` cover cabinet projection and the floor reflection handoff.

