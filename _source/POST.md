# Last transfer, Westcross

A bell sounds over an empty desk. Through the wired glass, a red parcel cage on the lower floor answers in three pulses. The second call comes when the operator reaches the cage. From the inward chutes the operator looks back up at the desk. The same three panes are there, well above the height of the landing.

The sorting office keeps its original descent, climb and return to the continuous walk. The cage stays in its painted bay. The catch makes and breaks with each lamp contact. When the heavy release sounds, the welded mesh gives a little and the free end of the tie lifts.

## On the tape

These bookmarks use the ordinary camera. **Space** continues playback. **V** restores the tape effects.

| Recording | What to look for |
| --- | --- |
| [2592 through the glass](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2592&at=7.8&clean&paused) | Cage 17 directly below the gallery. There is a pencil on the sill. |
| [2592 on the upper turn](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2592&at=20.8&clean&paused) | A time recorder, the old card rack and a sign leading to the stairs. |
| [2592 at the second call](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2592&at=43.89&clean&paused) | A fluted amber lens, a Westcross routing tie, the latch, folded canvas and the chutes across the hall. |
| [2592 at the east wall](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2592&at=56.33&clean&paused) | Inward packets. One chute feeds a roller table, the other a canvas bag hanging from four clips. |
| [2592 looking back](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2592&at=57.4&clean&paused) | The operator is interested in the upper desk again. |
| [2578, opposite stair](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2578&layout=original&sequence=full&at=7.8&clean&paused) | The same signal from a mirrored gallery, with different sorting frames, light failures and workloads. |
| [845, before the descent](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=845&layout=original&sequence=full&at=9.2&clean&paused) | Green steel frames and trays of sorted mail. The operator studies the numbered plate below. |
| [42, a stripped hall](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=42&layout=original&sequence=full&density=0&clutter=0&wear=0&cleanliness=1&at=43.89&clean&paused) | An empty wire cart stands alone on a freshly cleared floor. The two calls still sound. |
| [2, collection desk](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=2&panic=0&zoom=1&clean&paused) | Two trays wait below a strip light. Beyond the gallery a conveyor carries a parcel towards the ceiling. |
| [3, the closed wicket](https://vacuum-collapse.github.io/autovhs/?start=sorting&seed=3&panic=0&zoom=1&clean&paused) | Follow the screens to the stair. A docket prints across from the lower doorway, just before the turn behind a pier. |

At Westcross, the night duty falls on 16 October 1996. A punched time, a reception address and a frame where all the cards along one shelf agree connect this room to the office recordings. The date and stamps were drawn specifically for these forms.

## What changes with the controls

- `density` places or removes sorting frames, inward hoppers, flatbed barrows, the time recorder and staff noticeboards. At zero, the stairs, loading door, safety signs and the empty story cage remain.
- `clutter` changes the weight of the post. At zero, envelopes, loose packages, sorted stacks, personal time cards and the contents of the cage disappear. The chutes keep their fixed receivers and the frames their tools.
- `disorder` affects overlapping letters, cards and the angle of parked equipment. Shifted paper must still clear its neighbours and dividers. Each smaller parcel higher in a stack stays on the parcel below.
- `complexity` opens up four layouts. Try seed 2592 for parallel rows, 845 for turned banks along the outer wall, 42 for a perpendicular end section or 0 for staggered desks. The room also varies which end receives the transfer barrow and whether the second inward run is fitted.
- `consistency` favours runs sorted by a single operation. A replacement bay can have a different finish or function. The four frame types handle letters, local delivery walks, packets and inward stacks.
- `age` favours surviving woodwork, warmer lamps and different clock cabinets. `wear` affects worn coatings and the chance of an out-of-service batten. `cleanliness` governs dirt on the glass, paint and machinery. `lighting` affects room illumination and the return from the two task lamps in each frame.
- `weirdness` lets a route reappear across a shelf, a clerk clock both in and out, or a stack carry mail for Reception. These details depend on the presence and occupation of the relevant furniture.
- `density=0&clutter=0` strips away the movable sorting equipment. Built-in counters, partitions, signs and rollers remain. The classic preset opens a yellow office instead. `clean` in a link disables the tape filter and is independent of `cleanliness`.

## How the hall is built

`dist/sorting.js` places the two stairs, the dispatch window, the signal cage and the exit. The camera descends 3.2 metres. The masonry pass tessellates only the walls bordering open space. A small margin accommodates the five-place rounding of the exit connector. Existing candidate rolls are still consumed in order, even when the equipment is absent.

`dist/post-route.js` lays out a closed wicket, an intake counter, a second bank of desks or a direct approach. From the gallery the operator can weave past staggered screens, follow a transfer line or head straight for the time recorder. Below, a weigh station divides the approach to the cart. One of three routes back to the observation desk runs around a powered roller table. The passages have their own seed stream. Emptying the frames leaves the walking route and its sightlines intact.

There can be one unattended machine running. A ticket emerges in five advances. The two kinds of roller track use the same eight contacts and coast to a standstill. On the curved variant the parcel turns with the rollers, both lower corners on the track. The short table by the loading door can run in either direction. A sensor lights up when the package reaches the last gate. Removing the mail turns all three movements off. See [Service passages](SERVICE-LEVELS.md) for the other stops on a transfer.

`dist/post-plan.js` gives each candidate frame, duty, work bay and compartment its own stable key. The frame origin is the centre of its feet. The local X direction is `[dx,dy]`, local Y is `[-dy,dx]` and the operator stands on the negative Y side. The floor is at `z = -3.2`. Worktops end at 839 mm, shelves start at 858 mm, and the 2.866 m usable span is divided into 6 to 13 compartments across and 4 to 7 levels. The two 4 ft battens on each frame are centred 1.426 m apart. Rotating a frame rotates the emitters, shafts and acoustic source together. A failed tube emits no light.

`post-assets.js` draws the cases, tools, trays and mail. It uses additional geometry on frequently visible frames and continuous partitions on distant ones. `post-stock.js` projects each envelope and its slips against the available pocket. Standing letters have a compressed bed beneath them. The canvas follows its own circumferential texture coordinates into a tight drawstring or the four corners of an open hoop. A full receiver supports loose letters on a surface bounded by the inside seam. For each box on a barrow or in the cage, `parcelSeat` tests the footprint in the axes of the parcel beneath, reducing the angle until all four corners bear on that parcel.

`post-cage.js` draws the signal cage and the smaller barrows. `post-inward.js` builds folded metal tracks over rollers and bag stands. `post-hall.js` and `post-clock.js` handle the wired gallery window supports, landings, staff notices, signs, shutters, clock mechanism and card rack. `post-kit.js` supplies transforms, local lighting and contact shadows. Each worktop casts its own shadow separately from the case above it. The barriers, trolley decks and individual loads also obstruct the light from the task lamps.

`post-finish.js` uses the freight shader group. Existing materials 81 through 84 describe the lens, blockwork, slab and paint. Materials 835 through 847 cover the steel, timber, canvas, lamps, rubber, paper, wrapping and glass. Material 848 is the spring mesh, 849 the catch and 850 the printed tie. The shutter and chute use 852 and 853. Materials 851 and 854 move small mechanisms and their indicator lamps on the room clock. The light, glass and moving surfaces stay out of the static ray field.

The latch contacts are 0.24, 1.44 and 2.64 seconds after the start of each call. The mesh yields at 3.25 seconds. Air moves the loose tie at 3.873 seconds. Seed 2592 reaches the two calls at approximately 7.264 and 42.236 seconds, then leaves the room at 78.208 seconds.

## Visual sources and artwork

The County Post depot is fictional. I used the following photographs to study how the working parts fit together. Later photographs of preserved equipment helped with the joins, finishes and hardware. No reference photograph is bundled with the game.

| Study | Details used |
| --- | --- |
| [London Chief Office in 1994](https://commons.wikimedia.org/wiki/File:London_Chief_Office%2C_St_Martin%27s_Le_Grand%2C_EC1A_1AA%2C_1994_-_Flickr_-_sludgegulper.jpg) and [the posting hall](https://commons.wikimedia.org/wiki/File:The_former_London_Chief_Post_Office_1994_-_Flickr_-_sludgegulper.jpg) | The proportions of the old signs, continuous strips of paint and the contrasting metal rails. |
| [The Postal Museum, Mount Pleasant, 1967, POST 118/15450](https://www.postalmuseum.org/wp-content/uploads/2025/07/POST_118-15450_Mount_Pleasant_Primary_sorting_at_the_Inland_Parcel_Section_1967-scaled.jpg) and [POST 118/15446](https://www.postalmuseum.org/wp-content/uploads/2025/07/POST_118-15446_Mount_Pleasant_Christmas_casuals_at_Inland_Section_1967-scaled.jpg) | Inward parcel handling, the position of trays and hoppers, mixed bundles waiting to be sorted. |
| [Mount Pleasant sorting area](https://commons.wikimedia.org/wiki/File:Post_office_sorting_area_%2813267536683%29.jpg) and [underground platform](https://commons.wikimedia.org/wiki/File:London_Post_Office_Railway_Mount_Pleasant_sorting_office_platform.jpg) | Green steel furniture under linked fluorescent battens, low rails and metal receiving equipment. |
| [British Rail W80300 sorting racks](https://commons.wikimedia.org/wiki/File:BR_Mk1_POS_W80300_-_sorting_racks.jpg) and [mail bag racks](https://commons.wikimedia.org/wiki/File:BR_Mk1_POS_W80300_-_mail_bag_racks.jpg) | Scalloped plywood separators, dark label rails, suspended bags and notes clipped at eye level. |
| [Bressingham travelling sorting office](https://commons.wikimedia.org/wiki/File:Post_Office_travelling_sorting_office%2C_Bressingham_Steam_Museum%2C_Norfold.jpg) and [Totnes trolley](https://commons.wikimedia.org/wiki/File:2013_at_Totnes_Littlehempstone_-_mail_trolley.jpg) | The stencilled canvas, neck ties and the shape of the bags on a low platform truck. |
| [Post Sorting Machine II](https://commons.wikimedia.org/wiki/File:Post_Sorting_Machine_II_%284479045269%29.jpg) and [a 1972 Finnish sorting desk](https://commons.wikimedia.org/wiki/File:Posti-Finland-assorting-1972.jpg) | Sloping pockets and the working reach of a seated or standing sorter. |
| [Pen-y-ghent clocking machine](https://commons.wikimedia.org/wiki/File:Clocking_Out_Machine%2C_Pen-y-ghent_Cafe_-_geograph.org.uk_-_427709.jpg) and [Gledhill-Brook recorder](https://commons.wikimedia.org/wiki/File:Gledhill-Brook_Time_Recorders_Ltd_-_53622362616.jpg) | Dial, brass bezel, card slot, lever and glazed inspection opening. |
| [Amber lens and exposed fitting](https://commons.wikimedia.org/wiki/File:Drehspiegelleuchte_Innenansicht.jpg) | The unequal spacing of the ribs and the dark socket and reflector visible inside the cold lens. |

The runtime image is `dist/print-post.webp`, a 2048 × 1792 atlas with 98 crops. It loads for this room and can be released with it. The standalone player embeds the same artwork. The forms, signs, stamps, printed packaging, equipment plates, shelf cards and poster typography are drawn by `art/post-press.mjs`. The six poster illustrations come from an original generated sheet.

To rebuild the image from the 1536 × 1024 three-by-two illustration sheet, install the URW Base 35 fonts and use Node, Inkscape and ImageMagick. The source sheet is an authoring asset and is unnecessary for playback.

```sh
node art/post-press.mjs post.svg illustrated-plate.png
inkscape post.svg -w 4096 -h 3584 -o print-post.png
magick print-post.png -resize 2048x1792! -strip -define webp:method=5 -quality 83 dist/print-post.webp
```

## Verification

- `node check-post.mjs` tests clearances for 240 plans, both orientations, alternate entrances, the four operations, empty and full settings, repeatable meshes, light and tube positions, tray supports, turned stacks, sheet bounds, the moving tie's full range and the location of plate 17.
- `node check-service-mesh.mjs` tests the transfer machinery, its sightlines and its full travel in the draw bounds.
- `node check-sorting.mjs` tests camera clearance, stair contact and the three sightlines on the production walk. `node check-overlook.mjs` checks the acoustic surfaces and practical lights.
- `node check-printing.mjs` checks crops and the lifetime of the shared texture. After packing, `node check-offline.mjs path/to/player.html sorting` tests the embedded player.
- For a multi-room allocation check run `CONTROLS='density=1&clutter=.94&disorder=.8' node --expose-gc check-resources.mjs 5 2592 sorting`.
