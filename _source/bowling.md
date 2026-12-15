# Tenpin

The club may occupy a single hall, two separate league rooms, opposing wings or an L-shaped unit. Some visits take the service passage beside the pinsetters on the way in. Others end in that passage, with a view back through the windows. A short route can take you straight onto the maple.

## Tape links

Paste a link into the seed field. These examples leave running off. The occasional sound behind a wall can be easier to follow with headphones.

| Link | What happens |
| --- | --- |
| `?start=bowling&seed=0&panic=0&zoom=1&at=13.08` | The lane oiler rolls back towards the approach. At the far end of the room another set of lanes shows through two doors. |
| `?start=bowling&seed=1&panic=0&zoom=1` | A ball rises into the return. In the second hall the pinsetter starts on the opposite side of the building, around 35 seconds. |
| `?start=bowling&seed=5&panic=0&zoom=1` | Walk past the backs of the pin decks. After the last service door a cabinet of cups comes into view. One lane ends far short of its neighbours. |
| `?start=bowling&seed=7&panic=0&zoom=1&at=5.46` | Follow the orange ball coming from the pins. It slows as it approaches the foul line. |
| `?start=bowling&seed=9&panic=0&zoom=1` | Leave the first run of four lanes past the shoe desk. The next eight run at right angles. Two lanes meet solid walls. |
| `?start=bowling&seed=11&panic=0&zoom=1` | Pass the scoring hoods, then follow the gallery out beside the pin decks. |
| `?start=bowling&seed=12&panic=0&zoom=1&at=31.49` | Listen for a short burst from the receipt printer near the return. |
| `?start=bowling&seed=31&panic=0&zoom=1` | Two rooms, no game in progress. |

The sound can start before the equipment is in sight. The walk can continue while the mechanism runs, even if the operator never turns towards it. Some visits are quiet. Seed 2592 opens the original fourteen lanes. Add `&layout=original` to see that plan with another seed.

## Survey

Each room has its own entrance, ceiling grid and openings to the next room. Each group of lanes has a local direction of play and a separate order for lane numbers. A pair of lanes shares a return, scoring monitor and crossing by the approach. A wall can cut off a disused lane. A working lane needs a clear path for its ball, oiling machine or pinsetter. The lane direction also sets the sweep motion, equipment sounds, wood grain and floor underfoot.

Run these from `_source`. The floor drawing shows the full route. The green dot marks where the tape begins if this is the first location.

```sh
FILE=/tmp/tenpin.svg node bowling-floor.mjs 0 1 5 9
node check-bowling-plans.mjs
node check-bowling-sections.mjs
node check-venues.mjs
LP_NUM_THREADS=1 CONTROLS='panic=0&drift=1&zoom=1' python3 -B art/stills/render.py bowling 7 5.45,6.4,7,7.6,8.1 tape 448 /tmp/tenpin
```

The first check compares the survey with walking and running lines at the entrance, on the approach and between the returns. The second checks the built mesh, floor, camera, event clocks, moving ball and entry from another section. The venue check follows the three main mechanisms in normal and full takes.
