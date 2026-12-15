# The other households

The kitchen may have two short runs of cupboards and nowhere to sit. In another house the camera has to pass a counter twice before it can reach the microwave. Try following the checks on the floor. Some go all the way up the wall and back overhead.

## A few walks

These bookmarks use the existing full sequence and disable running so the turns are easier to compare. Play through the bookmark to see the rest of the room. Camera timing can vary slightly with reduced motion.

| Start | Look for |
| --- | --- |
| [4 at 5 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=4&sequence=full&panic=0&at=5&paused) | A reception room between the hall and the television. |
| [4 at 21 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=4&sequence=full&panic=0&at=21&paused) | Green and cream checks in a short kitchen. Stay for the passing headlights behind the plants. |
| [91 at 25 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=91&sequence=full&panic=0&at=25&paused) | A narrow galley. The pantry and the way out are through a side door. |
| [2 at 6 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2&sequence=full&panic=0&at=6&paused) | Two rows of lake prints. As the camera turns, count the television sets and look at the top shelf. |
| [2 at 20 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2&sequence=full&panic=0&at=20&paused) | Eight tables in two rows. Plates disappear one at a time as the settings repeat. |
| [7 at 21 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=7&sequence=full&panic=0&at=21&paused) | One stool at a long peninsula. A collection of tapes occupies the recess on the way out. |
| [49 at 19.5 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=49&sequence=full&panic=0&at=19.5&paused) | Past a single dinner table and a serving hatch, the cupboards turn back over two plants. The washer starts out of sight. |
| [207 at 17.5 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=207&sequence=full&panic=0&at=17.5&paused) | Cupboards bend up the wall. A cup and groceries hang from the inverted worktop. |
| [2592 from the house](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592) | The original two visits. For an older bookmark on a different seed, append `&layout=original`. |

## What changes

The entrance can lead past the settee, around its back or beside a low wall with turned spindles. In a long lounge, a second doorway and a window can separate the first group of chairs from the television. The reading chair goes beside the available stretch of wall. The settee, rug, coffee table, TV guides and remote turn together.

The working kitchen can be a short galley, a single open room, a room divided lengthwise or two rooms with a serving hatch. A peninsula sends the operator around one end. An island leaves a passage on both sides. The large kitchens have room for extra cupboards along the exit wall. The width, depth, wall openings, available light and walking route come from the same drawing.

A side recess can house a larder, a washer and dryer, a planted window, a tape collection or a dinner table. A plain wall closes the recess completely. Bar stools, a table near the hatch and a meal in the next room all use separate floor space. A house can have no eating area at all.

Higher `weirdness` and `decoherence` increase the chance of a crowded meal, repeated prints and sets, or a wall and ceiling sharing the floor pattern. A worktop can turn two right angles and come back over itself. The drawers and rails follow it around the corners. The ceiling cupboards stay directly above the lower ones, clear of the walking line.

The [lounge](PARLORS.md) and [kitchen](KITCHENS.md) still belong to one household. Its china, printed landscape, television, date and [appliance](APPLIANCES.md) models survive changes to the floor plan. The numbers on the archive cartons agree with the programme in the studio.

## Timing and checks

The washer and passing car follow the recorder clock. Their start times depend on the length of the way from the deck to the microwave. On the full walk through house 49, listen as the operator reaches the microwave. The motor starts about five seconds before the washer comes into view. A skipped recorder inspection leaves those cues idle. On a return through the bathrooms the answering machine retains its own cue.

Run `node check-house-plans.mjs` from this directory. The test samples 704 floor plans and selects finished rooms to cover each kitchen form in both hands. It checks the occupied volumes, door openings and supports under the furniture, traces the three sides of the folded laminate, and tests the timing and repeatability of both sound effects. A sightline test checks that each effect can start out of frame and come into view while the sound is still playing.

The test measures the camera against opaque triangles during normal walking, immediate flight and interrupted inspections. `node check-domestic.mjs` follows both visits through the bathrooms and checks the views of the displays.
