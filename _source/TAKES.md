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
| `?start=lobby&seed=2592&panic=0&zoom=1` | Around 13 seconds, follow the lights going out on the trolley monitor. The room around it stays lit. |
| `?start=projection&seed=6&panic=0&zoom=1` | The film slips at 17 seconds. Look for the same corridor in reverse and the dark strip snagged at the top. |
| `?start=security&seed=6&panic=0&zoom=1` | At 18 seconds the monitor retunes. The camera comes back to the exact spot where the operator is standing. |
| `?start=ramp&seed=2&panic=0&zoom=1` | Headlamps appear at 12 seconds. Watch the beams dip as the brakes catch, then listen for the grille. |
| `?start=hide&seed=4&panic=0&zoom=1` | Watch the light behind the wired glass at 5 seconds and again at 17 seconds. Try seed 7 for a quiet second look. |
| `?start=narrow&seed=2&panic=0` | At 14 seconds listen for footsteps and watch the floor. |

The seed, entrance and settings determine which scenes can happen. Replaying a link gives the same take. Roll a fresh seed to change it. The operator may leave a sound unanswered, miss an encounter while running or pass through without stopping. Some versions of the baths show the tag from above before it reaches the lower window.

The original office mode keeps its own rules. Seed `2592` keeps the original sequence for the opening three sections of the published tour. Add `&sequence=full` to preserve the scripted stops in the older locations throughout a tape. Layout variations and panic runs still apply.

## Following the operator

These two links start at the movement examples in the preview.

- Use `?start=house&seed=0&panic=0&drift=.38&zoom=0&at=18.05` to follow the curve through the kitchen.
- Use `?start=offices&seed=37&panic=1&runAt=0&drift=1&zoom=0&at=3.8` to follow a sprint through the office maze.

## Checking a change

From `_source`, run `node check-scenarios.mjs` to sample all entrances and check repeated and interrupted takes. Run `node check-venues.mjs` to check the two new rooms for visibility, contact and clearance. `node check-stride.mjs` measures travel over a quarter of a second against the operator’s view at the midpoint. These three checks accept a larger sample count as their first argument.

`node check-signal.mjs` follows both security camera mounts, the lights behind the glass and the moment each screen goes dark. `node check-overlook.mjs` checks the suspension and the moving grille. `node check-rejoin-audio.mjs` starts the microphone partway through these scenes.
