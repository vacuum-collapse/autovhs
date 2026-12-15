# Alternate takes

Press **S**, paste a line from the Tape link column into the seed field and choose **Start tape**. Press **M** to listen. These examples disable panic runs so you can see the encounters through. The times are approximate seconds from the start of each recording. Add `&at=23.5&paused` to hold on the number at the pool window, for example.

| Tape link | What to watch for |
| --- | --- |
| `?start=school&seed=0&panic=0` | At 27 seconds, watch the net under the empty rim. Wait for the second hit. |
| `?start=school&seed=1&panic=0` | The PA opens. At 36 seconds the scoreboard starts counting, loses the time and resets. |
| `?start=school&seed=3&panic=0` | At 26 seconds a whistle sounds. A pair of shoes answers from across the court. |
| `?start=school&seed=4&panic=0` | The ball rolls out at 40 seconds. Listen for a later echo of the bell. |
| `?start=school&seed=5&panic=0` | The bell rings at 26 seconds. The court stays still. |
| `?start=bowling&seed=1&panic=0&zoom=1` | At 7 seconds a house ball returns. A pinsetter cycles at 20 seconds. At 38 seconds look up at the scoring monitor. |
| `?start=glasshouse&seed=2&panic=0&zoom=1` | The irrigation line opens at 8 seconds. At 20 seconds a lily opens on the pond. Watch the roof ventilator at 40 seconds. |
| `?start=pool&seed=31&panic=0&drift=1&zoom=1&sequence=full` | At 36 seconds the tag surfaces in the long lane. Find it again from below at 71 seconds. |
| `?start=pool&seed=18&panic=0&drift=1` | Around 19 seconds a locker tag comes up to the submerged window. It taps against the glass, turns in the water and drifts away. |
| `?start=pool&seed=6&panic=0` | At 11 seconds, wait for a second hand to touch the glass. |
| `?start=projection&seed=6&panic=0` | At 17 seconds the film slips in the gate. Watch the exposed frames. |
| `?start=security&seed=6&panic=0` | At 18 seconds a monitor retunes. Compare the picture with the empty room. |
| `?start=ramp&seed=2&panic=0` | Headlamps appear at 12 seconds. Watch the beams after the engine stops. |
| `?start=hide&seed=4&panic=0` | Watch the pane when the operator looks back at 17 seconds. |
| `?start=narrow&seed=2&panic=0` | At 14 seconds listen for footsteps and watch the floor. |

The seed, entrance and settings determine which scenes can happen. Replaying a link gives the same take. Roll a fresh seed to change it. The operator may leave a sound unanswered, miss an encounter while running or pass through without stopping. Some versions of the baths show the tag from above before it reaches the lower window.

The original office mode keeps its own rules. Seed `2592` keeps the original sequence for the opening three sections of the published tour. Add `&sequence=full` to preserve the scripted stops in the older locations throughout a tape. Layout variations and panic runs still apply.

## Following the operator

These two links start at the movement examples in the preview.

- Use `?start=house&seed=0&panic=0&drift=.38&zoom=0&at=18.05` to follow the curve through the kitchen.
- Use `?start=offices&seed=37&panic=1&runAt=0&drift=1&zoom=0&at=3.8` to follow a sprint through the office maze.

## Checking a change

From `_source`, run `node check-scenarios.mjs` to sample all entrances and check repeated and interrupted takes. Run `node check-venues.mjs` to check the two new rooms for visibility, contact and clearance. `node check-stride.mjs` measures travel over a quarter of a second against the operator’s view at the midpoint. The checks accept a larger sample count as their first argument.
