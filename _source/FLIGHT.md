# Flight and recovery

The tape can contain a sustained run. The ordinary short bursts after a noise, a lock or a glance back are independent of this clock.

## Controls

| Setting | Result |
| --- | --- |
| Auto | First onset about 3 to 6 minutes in. An ordinary walk continues for about 5 to 9 minutes after each run. |
| `panic=0` | Disable sustained runs. |
| `panic=.22` | Normal frequency. The slider in Tape settings shows this as 22. |
| `panic=1` | First onset at 5 seconds. Later episodes are still spaced apart. |
| `runAt=25.15` | Set the first onset exactly, from 0 to 600 seconds. A frequency of zero still takes precedence. |

The trigger uses the same tape time as bookmarks. Pausing pauses the operator. Changing the Panic runs slider clears an explicit onset. Reduced motion scales down camera sway and removes the abrupt wall contacts.

## Takes

* [The blue passage](https://vacuum-collapse.github.io/autovhs/?start=switchback&seed=16&layout=original&panic=1&score=0) runs from 5 to 59.47 seconds. A right-hand contact at 6.36 seconds is followed by a left at 10.69 and a right at 15.54. The wall is close enough to make out the grain of the printed paper. Press **M** for the breathing and scuffs.
* [The unanswered phone](https://vacuum-collapse.github.io/autovhs/?start=phone&seed=2592&runAt=25.15&at=22&zoom=1) interrupts an inspection. The operator pulls back from a crouch, lets go of the zoom rocker and leaves without hearing the return call.
* [Across the sports hall](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&panic=1) skips the ball and takes the nearest way out. On the way through the pool the pace changes on the wet tiles.
* [On the other side](https://vacuum-collapse.github.io/autovhs/?start=enfilade&seed=2590&panic=1) keeps the door movements between successive flats and brakes before the short stairs.

## Implementation

Every 51.4 to 68.2 second stretch has its own clock for fatigue and quick glances. A fall or an attempt to hide already in progress takes precedence. In each section a second path samples usable clearance at intervals of at most 14.3 cm. Walls, fitted shelves, furniture, turns, thresholds, changes of level and equipment each limit the offset. Rooms without an audited margin keep their ordinary route. The debris solver protects the area swept between both paths.

The feet change lines gradually with distance traveled. Changing pace while stationary leaves the feet planted. Where two doors are slightly offset, the operator takes a continuous forward curve between them. The lens leads a bend by part of a stride. The operator can turn for an inspection and slows down to face the way ahead before resuming the run. Manual camera control remains free.

Each push has a real contact point 1.07 to 1.39 m above the floor on a solid wall face. The camera checks the landing point, rolls and recoils. No hand is drawn over the footage. The impact, sleeve and breath are heard on the microphone. The [sound notes](AUDIO.md) explain the separate material responses.

A stop that moves an obstructing door or reverses the route has to finish. Other inspections, radio calls to stop and look, and zooms can be left behind. Missing the phone cancels its callback. Missing the ball or the first release of a floating locker tag also cancels the follow-up. A school page can still be heard in passing. The operator takes shorter steps on steep slopes and brakes before a turn. A stumble over a lead preserves the lateral position of the fall.

## Checks

* `node check-stride.mjs` measures the direction of actual travel against the camera on ordinary and forced runs. `node check-route-worker.mjs` compares the transferred floor surveys with a saved take.
* `node check-panic.mjs` measures cadence and line clearance, checks the impact points against real faces, and compares an interrupted walk with irregular display timing and three bookmarks.
* `node check-flight-clearance.mjs` walks the opening catalogue, including interruptions at the phone, pool, miniature office, door releases and split levels.
* `node check-run-audio.mjs` checks material choice, stereo contact position and the timing of the operator's breath.
* `node check-story.mjs` runs the full prologue with continuous runs disabled. `node check.mjs 720 2592` exercises the default mix for twelve simulated hours.
