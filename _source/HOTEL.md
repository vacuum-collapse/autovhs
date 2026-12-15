# The terminal hotel

The number above the lock appears twice in two separate corridors. Two keys for that room are still hanging behind reception. On some tapes the operator pauses at the desk or tries the handle. On others the only sign of activity is a phone calling from the next room.

## Watching the sequence

| Link | Details |
| --- | --- |
| [2592, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean) | Look for room 307 at 5.3 seconds, the green lounge suite around 11.4 seconds, reception around 14–17 seconds and the light beneath the door around 24–25 seconds. |
| [7, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=7&clean) | The lift landing leads past a glass office. Look for an electronic clock at the light timber desk and a second 418 in the passage beyond. |
| [845, unfiltered](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=845&clean) | A garden divides the lounge. The other corridor has a four-digit room number and reception has four city clocks. |
| [Recently cleaned](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean&cleanliness=1&wear=0&age=0&clutter=0&disorder=0) | The same route with clean carpet, even finishes and a cleared desk. |
| [After a long shift](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=2592&clean&cleanliness=.2&age=.85&wear=.8&clutter=1&disorder=.91) | Letters, guidebooks, the guest register and coffee service. |

Times are approximate and run from a direct hotel start. Remove `&clean` to see the tape treatment. The `cleanliness` control changes the physical condition of the room.

## Other routes through the hotel

The reception and guest corridors use separate centre lines. An arriving lift, house phone or directory can introduce a turn before the first door. The outgoing landing can lead somewhere else again. The same colour choices appear on the signs in the glazed walks. The examples below start at walking pace. The equipment runs on tape time, even when the operator looks away.

| Start and seed | Where to look |
| --- | --- |
| [Hotel 3](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=3&panic=0&clean) | Pass the island counter as the left luggage grille closes. |
| [Hotel 8](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=8&panic=0&clean) | A trolley is already in the lift. The car closes up as the walk turns past the house phone. |
| [Hotel 11](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=11&panic=0&clean) | Watch the message lights in the first of two lounges. One room number stays lit. |
| [Hotel 51](https://vacuum-collapse.github.io/autovhs/?start=hotel&seed=51&panic=0&clean) | Look through the curtains. The floor of the adjoining passage is on its side. |
| [Atrium 2](https://vacuum-collapse.github.io/autovhs/?start=atrium&seed=2&panic=0&clean) | Pass the telephone booths and the nearer of two parallel crossings. |
| [Atrium 12](https://vacuum-collapse.github.io/autovhs/?start=atrium&seed=12&panic=0&clean) | Follow the baggage arrow into a switchback across the well. |
| [Atrium 18](https://vacuum-collapse.github.io/autovhs/?start=atrium&seed=18&panic=0&clean) | A cleaning cradle comes down outside the first bend. |
| [Atrium 61](https://vacuum-collapse.github.io/autovhs/?start=atrium&seed=61&panic=0&clean) | A baggage carrier passes the end window. Steel frames twist through a quarter turn on the crossing ahead. |

## Construction and checks

* Patterned carpet borders follow the corridor and lounge widths. Each door uses a real frame, panels, hinges, a lock plate, hardware and a brass number. The handle moves around its spindle on both attempts.
* The desk is fitted from the same measurements as the lighting and shadow volumes. The veneer, key count, mail, directory, standing lamp, telephone and clocks vary across hotels. The analog second hands and the optional LED seconds display advance with tape time.
* Cushions have independent sprung surfaces, rolled seams and recessed buttons. Curtain headers are fixed to brass clips above a loose weighted hem. The windows open onto service courts or passages with their own floors, lights and numbered doors.
* `node check-hotel.mjs` walks both camera modes and tests the lock, number, peephole and luminous threshold in the opaque mesh. `node check-front-desk.mjs` covers mirrored entrances, extreme controls, paired fobs, drapery continuity, carpet coordinates and shoulder clearance.
* The atrium merges intersecting spans and waiting rooms before constructing the floor. Only the outside edges receive glass, handrails and acoustic reflections. At the two overlooks the build leaves clear picture windows in line with the lift and the distant galleries.
* `node check-hotel-floor.mjs` checks both sections for repeatable plans, continuous spans, event timing, carriage travel, culling bounds and shoulder clearance along ordinary and hurried camera paths.
