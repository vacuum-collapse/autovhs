# The terminal hotel

The number above the lock appears twice in two separate corridors. Two keys for that room are still hanging behind reception. The camcorder operator checks the desk on the way through and tries to see what moves behind the other door.

## Watching the sequence

| Link | Details |
| --- | --- |
| [2592, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean) | Look for room 307 at 5.3 seconds, the green lounge suite around 11.4 seconds, reception around 14–17 seconds and the light beneath the door around 24–25 seconds. |
| [7, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=7&clean) | The light timber desk and electronic local-time display come into view around 16 seconds. Room 418 appears again around 23 seconds. |
| [845, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=845&clean) | The opposite corridor, a four-digit room number and four city clocks. |
| [Recently cleaned](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean&cleanliness=1&wear=0&age=0&clutter=0&disorder=0) | The same route with clean carpet, even finishes and a cleared desk. |
| [After a long shift](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean&cleanliness=.2&age=.85&wear=.8&clutter=1&disorder=.91) | Letters, guidebooks, the guest register and coffee service. |

Times are approximate and run from a direct hotel start. Remove `&clean` to see the tape treatment. The `cleanliness` control changes the physical condition of the room.

## Construction and checks

* Patterned carpet borders follow the corridor and lounge widths. Each door uses a real frame, panels, hinges, a lock plate, hardware and a brass number. The handle moves around its spindle on both attempts.
* The desk is fitted from the same measurements as the lighting and shadow volumes. The veneer, key count, mail, directory, standing lamp, telephone and clocks vary across hotels. The analog second hands and the optional LED seconds display advance with tape time.
* Cushions have independent sprung surfaces, rolled seams and recessed buttons. Curtain headers are fixed to brass clips above a loose weighted hem. The terminals visible outside the lounge still use the full service-court geometry.
* `node check-hotel.mjs` walks both camera modes and tests the lock, number, peephole and luminous threshold in the opaque mesh. `node check-front-desk.mjs` covers mirrored entrances, extreme controls, paired fobs, drapery continuity, carpet coordinates and shoulder clearance.

