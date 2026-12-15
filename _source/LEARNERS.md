# Learners’ Baths

A brass plate in Riverside Baths dates the school gallery to 4 July 1987.
Down the stairs, the camera can see the swimmers’ side of the glass, right
down to the drain covers. A teaching pool through the next passage has a
tap that nobody has quite closed.

This is a variation of the [existing school pool](POOLS.md). There is no
extra menu entry. The early visits on seeds 3, 4, 11, 14, 2578 and 2592
keep their original layout, including the continuous school walk on 2592.
The classic office sequence and the standalone short pool also keep their
existing routes.

## Watching a particular take

Use the query after the public site address or the standalone file name.
These takes use the wider walking line and the original frequency of lens
moves. Panic is off so the operator has time to complete each observation.
Times are seconds from the beginning of the take.

| Query | What to watch |
| --- | --- |
| `?start=pool&seed=18&panic=0&drift=1` | Follow the first descent. A key comes to the window at 21.56 s. Read the number at 23.5 s, then watch it drift up past the frame. |
| `?start=pool&seed=6&panic=0&zoom=1` | Two marks appear on the pool side of the window. Watch what happens to the first one as the second lands at about 14.4 s. |
| `?start=pool&seed=31&panic=0&drift=1&zoom=1&sequence=full` | This night visit begins in the teaching room. Follow the tap at 8.8 s, look across the long lane at 36.3 s, then look back through the same window at 70.9 s. The last row of cubicles opens after the tiled showers. |
| `?start=pool&seed=6&panic=0&drift=1&zoom=1&sequence=full` | On the complete route, the camera finds the numbered key behind the glass first. Look for an empty hook on the return rail. The last sound is water falling into the shallower bath. |
| `?start=pool&seed=52&panic=0&drift=1&zoom=1&sequence=full` | The changing court comes first. Follow the return rail to see the same side of the pool from above and then below. |
| `?start=pool&seed=52&panic=1&runAt=128.6&drift=1&sequence=full` | A sudden run interrupts a look through the lower windows. The stairs and tiled rims remain physical constraints. |

For a quieter visit, try `?start=pool&seed=38&panic=0&drift=1&zoom=1`.
Listen along the shower wall as the camera passes the first pillars. On
seed 104, look for a short training lane near the tap and a length of
coloured rope under a small return motor. These two events can start out
of sight. The complete sequence setting leaves them switched off.

Append `&clean` to see the picture before the tape transfer. Append
`&at=23.5&paused` to begin on a particular frame. The camera can still
look around a paused frame. The control `cleanliness` is independent of
the tape transfer.

## How the route is made

The same seeded function sets the section bounds for the mesh builder
and the lightweight playback plan. Longer school visits can join two
or three of the following spaces in either direction of traversal.

* The main hall has three paths. One descends 16 to 19 ceramic steps,
  follows a dry gallery next to the deep lane and climbs back to the
  deck. The others run along the opposite side of the water and behind
  the two open stairs. A walk can follow just the gallery or cross the
  hall twice and come back along a different side.
* The changing room has three or four parallel aisles with cross
  passages. A short route may go straight through one aisle. A long
  one can double back twice, passing a shower and payphone, laminate
  cubicles, pressed lockers and hooks for towels. Panel hinges, catches
  and indicators share the motion of the individual leaves. A side
  chamber can extend either end of the changing room. The altered route
  threads a bank of ceiling showers and screened washing stalls before
  it reaches the next doorway. The pressure in one pipe can briefly
  recover, sending drops across the tile.
* Some teaching rooms have a second, narrower training tank behind the
  footbath. Its starting end can face either way. When the reel runs,
  the collars on the lane rope travel towards the housing and vanish
  beneath its lip.
* The teaching room can have a second, still smaller pool past the
  first one. A low tiled opening over a wet ramp makes the operator duck.
  A wall of dark glazed tiles carries a swimmer in glass mosaic, and
  the float belts hang above a bench facing the changing court.

The number on a cubicle becomes the number on a loose tag in the deep
lane. The key can rise into view under the surface, then hang in dry air
inside the cubicle. When the walk reaches the open deck first, the lens
finds the tag again through the corresponding observation pane. Some
changing courts have a return rail with just that hook empty. The brass
depth signs in the gallery may keep adding depth as the operator walks
along a level floor.

| Control | Effect on these visits |
| --- | --- |
| `complexity` | Selection of the longer layout, window count, number of courts, footwash and return paths. |
| `weirdness` | Narrow replacement windows, incompatible depth signs, a second practice pool and the likelihood of an active tap or row of cubicles. |
| `density` | Locker runs, tiered seating, stools, a lane reel, the return rail, a dry key, ladders and the clock. |
| `clutter` and `disorder` | Which towels remain on pegs or seats, how they hang and how the trolley wheels have settled. |
| `cleanliness`, `wear` and `age` | Condition of grout, tide marks, deposits at the glass edges, metal finishes, lamp outages and the payphone model. |
| `lighting` and `bounce` | Direct and indirect light in the gallery, including light transmitted through individual apertures. |
| `material` and `ornament` | Retiling and trim choices. The learner pool keeps a wet ceramic floor. |
| `drift`, `zoom` and `panic` | Sideways wandering, lens changes and whether an encounter can be interrupted. |

## Development notes

`dist/learner-plan.js` owns the two floor levels, doors, route, cues and
equipment anchors. A retaining wall separates the walk from the deep
water. Its openings are cut through to the wet lining in
`dist/learner-shell.js`. A second light calculation keeps the ceiling
slab from leaking light between the levels. The underwater image uses
the existing colour and depth targets, with local refraction, absorption
and reflected lamp streaks. This is a screen-space approximation. Light
from outside the captured view is estimated.

`dist/learner-lens.js` clips complete runs beyond offset doorways, using
the same horizontal opening for ordinary and mirrored views. It omits
the upper reflection pass under the covered portion of the gallery and
the extra water resolve when no water or glass is in the shot. Light
selection still considers the neighbouring halls.

The camera, submerged sound source and vertex shader use the same path
in `dist/bath-tag.js`. Seen from above, the tag surfaces and stays afloat.
At a window, the current pushes it against the pane. Its ring makes two
contacts before the tag slides along the glass and floats out of reach.
A second sighting starts where the upper one ended. The individual clocks
start only when the walker reaches the stop and survive the next cue. The changing panels begin in sequence, spaced 334 ms
apart. The tap opens over 390 ms. Water reaches the pool 353 ms after
it leaves the nozzle. Motion is evaluated from the recorded clocks so
a seek can reconstruct it without simulating a previous visit.

To generate a measured comparison of the plans and elevations, run

```sh
FILE=/tmp/learner-plans.svg CONTROLS='panic=0&drift=1&zoom=1' node bath-section.mjs 18 31 52
```

The path shown is the walking line with the actual encounter marks.
The last panel shows the window sizes and stair runs. Furniture
footprints are schematic.

| Check | Coverage |
| --- | --- |
| `TRIALS=1200 node check-learner-plans.mjs` | 2,400 seeded visits with different floor plans, route directions, extreme profiles, walking and flight offsets, headroom and the original takes. |
| `node check-learner.mjs` | Mesh and lightweight plan parity, body clearance on the real stairs, moving cubicle sweeps, glass sightlines, the key at its highest point and interruptions. |
| `node check-learner-lens.mjs` | Ordinary and mirrored sightlines through openings, with different focal lengths, manual pan, tilt, roll and room offsets. |
| `CONTROLS='panic=0&drift=1&zoom=1' node check-cues.mjs 128.34 pool 52` | Continuous playback compared with a direct seek into the return encounter and its continuation. |
| `node check-pool.mjs` | Earlier Riverside layouts and the existing school connection. |
| `node --expose-gc check-resources.mjs 8 18 pool` | Mesh uploads, buffer lifetime and stream retirement across subsequent rooms. |

## Photographic studies

The player contains original models. These photographs were consulted for
proportion, materials, period fittings and how equipment was left in a room.

* Spijkenisse’s municipal archive shows the [empty teaching bath in 1969](https://commons.wikimedia.org/wiki/File:SP_ZWEMBAD_051_Zwembad_Herman_Gorterstraat_Spijkenisse_1969.jpg)
  and the [same pool during a lesson](https://commons.wikimedia.org/wiki/File:SP_ZWEMBAD_052_Zwemles_in_instructiebad_Herman_Gorterstraat_Spijkenisse_1969.jpg).
  The low grilles, openwork wall above the tiles, shallow ceiling beams,
  individual stools and spacing of the fluorescent lights informed the
  teaching room.
* A [colour view from around 1975](https://commons.wikimedia.org/wiki/File:DIA42153_Spijkenisse_voormalig_overdekt_zwembad_Herman_Gorterstraat_%C2%B11975.jpg)
  and the [1977 poolside](https://commons.wikimedia.org/wiki/File:SP_ZWEMBAD_063_Zwembad_Herman_Gorterstraat_Spijkenisse_1977.jpg)
  informed the deep blue glaze, brown deck, yellow floats, long skirting
  grilles and brightly lit window surrounds.
* The [Rivièrabad in 1994](https://commons.wikimedia.org/wiki/File:SP_ZWEMBAD_027_Rivi%C3%A8rabad_1994.jpg)
  and [the mid-1990s hall](https://commons.wikimedia.org/wiki/File:SP_ZWEMBAD_029_Rivi%C3%A8rabad_Spijkenisse_%C2%B11995.jpg)
  suggested the contrast between a bright recently tiled enclosure and
  the older structure beyond, printed timetables, tubular fittings
  projecting over water and the warm colour of lit translucent panels.
* The older Finnish halls and changing rooms listed in
  [Riverside Leisure](POOLS.md#visual-studies) informed the timber bays,
  high window dividers, metal changing gear and folding towel rails.
  The dates and names on the Riverside plaques are fictional.

