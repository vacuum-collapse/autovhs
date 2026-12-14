# Lost property

An unattended railway cloakroom opens under wired glass. The operator reads a little brass check. Something under the hanging sign takes up slack, advances three places, applies the brake and settles. The empty hanger is carrying the same number.

The gallery leads through a second arch. A station clock has stopped on the number, modulo sixty. Sometimes the hour hand has gone. A violin case stands open on a wooden bench in the lower room. The bow is still clipped inside.

## Tape bookmarks

Each link opens paused. Remove &clean to play the same moment through the camcorder.

| Recording | What to look for |
| --- | --- |
| [2592 at 1 second](https://vacuum-collapse.github.io/autovhs/?start=cloakroom&seed=2592&clean&at=1&paused) | A high ribbed roof, a lower side gallery and a circular counter. |
| [2592 at 5.8 seconds](https://vacuum-collapse.github.io/autovhs/?start=cloakroom&seed=2592&clean&at=5.8&paused) | The operator looks down between the register and the tray of keys. |
| [2592 at 10.15 seconds](https://vacuum-collapse.github.io/autovhs/?start=cloakroom&seed=2592&clean&at=10.15&paused) | Look at the carrier just as the brake goes on. |
| [2592 at 15.2 seconds](https://vacuum-collapse.github.io/autovhs/?start=cloakroom&seed=2592&clean&at=15.2&paused) | The public side of the left luggage racks. |
| [2592 at 29.6 seconds](https://vacuum-collapse.github.io/autovhs/?start=cloakroom&seed=2592&clean&at=29.6&paused) | A second check in the velvet well of the instrument case. |

## Variations

A building can have a lower or higher vault, different bay spacing and a mirrored public route. The glazing changes with the time of day. The rooms behind the portals are deliberately low and use their own fixtures.

- `density` sets how many carriers are in service. At zero the fixed counter and its check remain. The seating and luggage racks go away.
- `clutter` fills the rails, trays and luggage shelves. At zero the desk is cleared and the second stop is omitted.
- `disorder` affects storage angles, the hang of the clothes and the angle at which the case was set down.
- `material=wood` gives the station timber floors and dado panelling. The default terrazzo has an inlaid line following the curved counter.
- `ornament` controls the mouldings, inlays and foot rail. `cleanliness`, `age` and `wear` vary the glazing, painted plaster, fabrics, metal and luggage.

## Construction and checks

The coat conveyor is divided into 28 angular slots. The motor, hook, hanger, fabric and its label stay together. The suspended parts swing around each carrier’s axle during acceleration and braking. The room clock begins when the operator reaches the first stop. Walking more slowly elsewhere does not move the hanger early.

Cases are measured in their rotated position on a shelf. Only flat supports receive a second layer. The camera path reserves the front of the counter, foot rail, baggage and seats.

Run `node check-cloakroom.mjs --mesh` to check 192 layouts, six complete walks at different frame rates, four dense meshes and the label pass. The test checks the number in the camera’s field of view, clothing triangles against their moving pivot and upright baggage against shelf clearance.

