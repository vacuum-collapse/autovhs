# Service passages

A delivery tube or a numbered receiving hatch can turn up several wings apart. Transfers, the cold store, the laundry and the works office each buy their own enamel and fluorescent tubes. The building profile supplies the department. Mixed floors can borrow from a neighbour.

## Following a take

Use the usual `start` and `seed` parameters. These are places to look with `panic=0&zoom=1`. A different pace, entry or earlier pause can change what is still in view when the operator comes round the corner.

| Start | Seed | Landmark |
| --- | --- | --- |
| door | 4 | A roller door uncovers a pallet at the first return. Farther on, a passage continues on its side, complete with kick plates and ceiling lights. |
| door | 9 | The operator goes round the receiving booth on the way to the lock and comes back along a different passage. Look for the sideways doors down the long return. |
| arches | 1 | Cut through the freight shelves. After the clock, a second arcade leads back towards a set of knee-high openings. |
| arches | 7 | A long view through the vaults from the start. The station clock winds away as the operator walks underneath. |
| stairs | 2 | A transfer receiver on the upper landing. The lift and its indicator belong to the flight around the corner. |
| stairs | 8 | A closed hatch, followed by lockers and a separate collection counter downstairs. |
| plant | 4 | A pair of copper coils hides the turn. Watch the louvres beyond the orange extractor as the motor runs down. |
| ramp | 4 | Steel screens around the well give way to a loading gallery. The route crosses near the outer wall and doubles back. |
| sorting | 2 | From the intake desk, pass the dispatch window and turn towards the Westcross stair. A parcel rounds a bend in the rollers and starts up the wall. |
| sorting | 3 | The lower service doorway faces a weighing machine. A ticket feeds out on its own while the operator heads for the cage. |
| sorting | 8 | On the way to the loading door, a packet slides under the arch at the end of the short roller table. The sensor lights up green. |

The old floor plans are available with `layout=original`. The original opening take for 2592 uses those plans as well. The `sequence=full` rehearsal plays the scripted stops and leaves the unattended machinery idle.

## Construction

* In `fire-lane.js`, the clearances on either side of the door determine whether there is room for a second approach and one or two crossings through the loading court. The latch, the space for the pull and the sightline to the blue lamp all stay clear.
* In `vaults.js`, the files, counters and freight lanes feed separate clock and return aisles. A second walk through the arcade can cross back at several different rows. Only an unoccupied side bay can subdivide into miniature arches.
* In `service-landing.js`, the first stair can move sideways behind an office or a transfer receiver. The lower crossing can pass an island or weave through two screens. The indicator and the inspection distance follow the actual descending flight.
* In `plenum.js`, an intake hall, a pair of low ducts or a simple throat opens onto a grid. Three gates form a connected route, then pressure vessels, fuse panels and coils fill the unused cells. The operator can miss the louvres moving while turning away from the fan.
* In `loading.js`, either half of the helix can widen into a second lane. The lane runs around a pier or a glazed booth. Between the two wells, five passages share the same column grid. The acoustic survey follows the lane and the nearest side of the island.
* In `post-route.js`, the office above the parcel hall has four approaches and three routes from the viewing window to the stair. The lower route can pass either side of the weigh station and take a longer way round a live roller table. See [Westcross](POST.md) for the other equipment.

The more unusual sections depend on `weirdness` and `decoherence`. With both at zero the new routes still operate. The sideways passage, hanging stair, subdivided arches, compressed returns, vertical conveyor and wall-mounted second roadway disappear.

## Timing and checks

`service-kit.js` measures along the rounded walk. Crossing the approach mark starts a room clock once. The receiver lands on the last bolt contact, the roller door and clock follow eight chain contacts, and the louvres settle with the motor stop. There is no camera cue for these movements. Their solid parts travel in the vertex shader on materials 851 and 854. Static lighting excludes those materials, and the draw bounds include their travel.

Run `node check-service.mjs` for repeated seeds, entrance offsets, quiet variants, independent background clocks, curved walks and sprints. `node check-service-mesh.mjs` casts through the finished rooms and checks footing, views of the machinery and the motion bounds. `node check-landing.mjs` casts through the real moving lift. `node check-overlook.mjs` measures both lanes around the well. `node check-flight-clearance.mjs door arches stairs plant ramp sorting` checks the timed camera and interrupted holds.
