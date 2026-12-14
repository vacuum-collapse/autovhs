# Riverdale Borough Libraries

[The old library](https://vacuum-collapse.github.io/autovhs/?start=library&seed=2592) still has its spiral reading room. Three other buildings can turn up on the same continuous walk. The seed fixes which building you visit. All four use `?start=library`, the same book return and the same 912 reference collection.

## A walk through local history

- [Reserve Store, seed 15](https://vacuum-collapse.github.io/autovhs/?start=library&seed=15). Go down two short flights under the street. Follow the carriage tracks through the steel rolling stacks to a desk lamp. Look for the number on the small metal plates above the handwheels. The borough used it at the counter too. A short walk on luminous iron-framed glass leads to the map room. Another set of lights shows through the panes.
- [Northgate Branch, seed 11](https://vacuum-collapse.github.io/autovhs/?start=library&seed=11). Pass the loading shutter in the covered court and go in through the open centre doors. Beyond the newspaper screen, turn round and take the stairs back towards the entrance. The local history exhibition is upstairs. Compare the picture in the 1967 opening brochure to the building in Thursday's paper.
- [Riverdale Central, seed 4](https://vacuum-collapse.github.io/autovhs/?start=library&seed=4). The corridor overhead crosses the court at an angle. A flight of open stairs leads back to it. Look down at the green reading lamp through the wired glass. Find the two floor signs on the crossing and count how many steps lie between them.

### Playback notes

These times in seconds are the start of each investigation on an ordinary walk. Approach, sprinting and other changes to the walk can move them.

| Seed | Building | Book return | Light | Register | Newspaper | Exit |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2592 | [Original reading room](LIBRARY.md) | 5.04 | 36.28 | 67.44 | — | 91.60 |
| 15 | Reserve Store | 4.90 | 25.39 | 42.99 | 53.79 | 73.69 |
| 0 | Reserve Store | 4.74 | 25.69 | 42.71 | 53.47 | 73.49 |
| 11 | Northgate Branch | 4.83 | 20.67 | 52.10 | 70.39 | 91.78 |
| 17 | Northgate Branch | 4.47 | 20.19 | 52.76 | 71.79 | 93.21 |
| 4 | Riverdale Central | 4.78 | 23.56 | 69.33 | 85.72 | 113.33 |
| 12 | Riverdale Central | 4.69 | 23.13 | 69.85 | 86.79 | 115.19 |

The clean-lens links below pause at a particular frame. Press Space to resume. Add `&zoom=1` for all close studies. `&clean` bypasses the tape processing. The independent `cleanliness` setting controls surface dirt.

| Building | Pause points |
| --- | --- |
| Store | [Rolling stacks](https://vacuum-collapse.github.io/autovhs/?start=library&seed=15&clean&at=20.44&paused) · [Reading light](https://vacuum-collapse.github.io/autovhs/?start=library&seed=15&clean&zoom=1&at=27.34&paused) · [Pavement lights](https://vacuum-collapse.github.io/autovhs/?start=library&seed=15&clean&at=37.83&paused) |
| Northgate | [The new building](https://vacuum-collapse.github.io/autovhs/?start=library&seed=11&clean&at=14.68&paused) · [Today's papers](https://vacuum-collapse.github.io/autovhs/?start=library&seed=11&clean&zoom=1&at=28.61&paused) · [The exhibition](https://vacuum-collapse.github.io/autovhs/?start=library&seed=11&clean&zoom=1&at=61.76&paused) |
| Central | [The link from below](https://vacuum-collapse.github.io/autovhs/?start=library&seed=4&clean&at=13.43&paused) · [Looking down](https://vacuum-collapse.github.io/autovhs/?start=library&seed=4&clean&at=56.84&paused) · [The turn](https://vacuum-collapse.github.io/autovhs/?start=library&seed=4&clean&zoom=1&at=87.84&paused) · [Friday](https://vacuum-collapse.github.io/autovhs/?start=library&seed=4&clean&zoom=1&at=89.49&paused) |

### The late edition

The Riverdale Echo of Thursday 17 October 1996 has a photograph of the branch with the doors standing open. The date appears below its masthead. The same issue is on the oak newspaper rest in the local history section. In some buildings the unbound edge lifts and a second edition appears underneath. The camera follows the curl for a moment, then tries to read the new headline. Look at the doors again.

The exhibition prints include a local history pamphlet showing the old baths, a Northgate opening leaflet, both papers, an exhibition panel and the reference-room rules. Page 14 carries a line drawing of the original baths and the autumn gala advertisement. As the page settles, look for a training session at 4.02 pm, a missing library book and somebody trying to match a yellow carpet. The borough bird emblem is also worked into the building signs. Bound volumes, drawer numbers and shelf marks link the baths, the bridge, the rates office and the street index. All eight prints live together in `dist/print-library.webp`. The browser only requests that sheet for a library using these prints. The standalone packer includes it alongside the other local sheets.

## Reproducing a building

Keep the seed and `start=library` while changing the following controls. The numeric controls use 0 to 1.

| Controls | Changes |
| --- | --- |
| `density`, `clutter`, `disorder` | Extra study tables, maps and occupied bookcases, numbers of folios, cartons and slips, drawer openings, volumes tipped against neighbours and paperwork angles. The return cabinet, lamp desk, register and periodicals are permanent fittings. |
| `age`, `wear`, `cleanliness` | Fading, abrasion, failed tubes and surface dirt. A maintained library can still have old bindings and worn steps. |
| `complexity`, `ornament` | The height of the roof over the court, projecting stair details, the map room ceiling, extra borders and fitted hardware. |
| `material` | Auto chooses finishes room by room. `wood` lays oak, `tile` hard tile, `paint` sealed resin and `yellow` carpet. The opaline glass and stair nosings keep their construction. |
| `lighting`, `bounce` | Brightness and indirect light. The lamp's switch, bead chain and warm pool of light follow the walk. |
| `drift` | Lateral movement between landmarks. A table, chair, sign or wheel can narrow the available track. The drift is smaller by default when reduced motion is enabled. |
| `panic` | Changes the frequency of sustained runs. `&panic=1&runAt=23.44` starts a run at 23.44 seconds. A missed investigation stays behind the operator. |
| `weirdness` | At or below 0.203 the fourth investigation stays quiet. Higher values allow a second paper and an inconsistent level sign. Above 0.24 the issue desk can also stamp a second date. Seed 2 gives a quiet store with the default controls. |

## Building studies

The buildings and their council, publications and events are fictional. The following photographs informed the proportions, materials and details. Historical pictures supplied period evidence. Later photographs of surviving buildings and equipment helped with their construction. All the photographs stayed outside the game.

- [Birmingham Central Library in 1970](https://commons.wikimedia.org/wiki/File:BCL_1970_Interior.jpg) and [the court in the 1970s](https://commons.wikimedia.org/wiki/File:BCL_1970s.jpg) show the scale of the parapets, the dark window bands and the service level. [A later view of the covered court](https://commons.wikimedia.org/wiki/File:Birmingham_Central_Library_interior_-_geograph.org.uk_-_334608.jpg) and [its glazed crossing](https://commons.wikimedia.org/wiki/File:Interior_Birmingham_Central_Library.jpg) show the character of the later roof enclosure.
- [The 1983–84 card catalogue](https://commons.wikimedia.org/wiki/File:Card_Catalog_1983-84_%286987807222%29.jpg) and [Muskiz's 1987–95 files](https://commons.wikimedia.org/wiki/File:Cat%C3%A1logo_de_la_biblioteca_de_Muskiz_%281987-1995%29.jpg) informed the drawer and box labels. The [1996 IKEA Museum catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) on pages 291 and 293 shows desk construction and adjustable office seating.
- [Burlington House pavement lights](https://commons.wikimedia.org/wiki/File:BurlingtonHousePavementWindow.jpg) show iron-framed groups of small cast lenses. [The glass walk](https://commons.wikimedia.org/wiki/File:Glass_Floor_%288712837138%29.jpg) and [its bookcases](https://commons.wikimedia.org/wiki/File:Book_Shelves_%288712833696%29.jpg) show the green-grey diffusion of the glass, dark joints and pierced iron shelf brackets.
- [The National Archives](https://commons.wikimedia.org/wiki/File:Movable_shelving_at_The_National_Archives.jpg) and [a Compactus installation](https://commons.wikimedia.org/wiki/File:2007-04-04_Compactus.jpg) show the relationship between the steel fronts, crank handles, three-spoke wheels, safety stops and projecting labels.
- [Surviving Emeralite desk lamps](https://emeralite.com/emeralite/desk-lamps/), [a green shade on a brass pedestal](https://commons.wikimedia.org/wiki/File:Bankers_lamp_by_Rob_Pongsajapan.jpg) and [the weighted bead chain](https://commons.wikimedia.org/wiki/File:Bankers_lamp_by_Melanie_Tata.jpg) show the dark rolled edge, reflected strips of light and a pull suspended from the end of the shade.
- [Farsley Library](https://commons.wikimedia.org/wiki/File:Interior_of_Farsley_Library_-_Old_Road_-_geograph.org.uk_-_4891934.jpg) shows ceiling light rows and the mixture of seating and paper. [Newcastle's Literary and Philosophical Society](https://commons.wikimedia.org/wiki/File:Literary_and_Philosophical_Society_of_Newcastle.jpg), [the Bodleian](https://commons.wikimedia.org/wiki/File:Books_in_the_Bodleian.jpg) and [book bindings](https://commons.wikimedia.org/wiki/File:Different_types_of_books.jpg) supplied examples of older ironwork and the spacing, heights and colours of a working collection.

## Developer notes

`dist/stacks-plan.js` records the rooms, partitions, slabs, stair flights and fittings. Path distance distinguishes two visits at the same floor-plan position. The floor reflection uses the current level and fades between flights. The lamp and its reflection share an encounter clock. Geometry, the lighting field and the acoustic field all use the same positions. The sloping paper stand uses a travelling bend across the sheet and a brief recoil at the far edge. The first three encounter clocks are retained. The newspaper uses the fourth interval at offset 288.

The inside newspaper pages are original typesetting. Their source is `art/riverdale-pages.mjs`. It uses URW Base 35 Nimbus Roman and Nimbus Sans metrics to set each line, then exports SVG. The two pages occupy the lower 512 pixels of the library sheet. No local fonts are needed during playback.

Run `node check-stacks.mjs` for level changes, headroom, route clearance, tread support, print registration, material counts, deterministic layouts, camera sightlines, clock order and exits. `ALL_MESH=1 SURVEY=1450 node check-stacks.mjs 15 2 11 17 4 12` also builds the most sparse and crowded meshes. `RUSH=1 SURVEY=0 node check-stacks.mjs 15 11 4` probes both walking lines and interrupts the route at four different times. Run `node check-library.mjs 2592 13 16 19` separately for the original spiral. A contact sheet can be rendered with `CONTROLS=zoom=1 python3 art/stills/render.py library 4 13.43,21.49,49.17,53.42,56.84,59.1,81.27,87.84,90.23 clean 704 /tmp/library-link`.
