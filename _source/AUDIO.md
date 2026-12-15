# Sound on the walk

Press **M** or the speaker button to enable the microphone. Headphones make the geometry easier to follow. Sound is synthesized locally. The player and packed HTML use the same Web Audio graph, with no samples to fetch.

The original continuous score plays by default. Clear **Music** in Tape settings or add `&score=0` to an opening to remove the recurring choir and bell phrases. The pager, ticket dispenser, PA horns, door mechanisms, individual story cues and environmental sounds still play. Turning the score off preserves the seeded choices of effects and footsteps. The speaker control silences everything.

## Listening routes

| Opening | What to listen for |
| --- | --- |
| `?seed=2592&start=municipal&score=0` | Near 7 seconds the red switch clicks. A thermal printer issues a ticket, a blade cuts it and a two-note call comes from overhead. The window intercom draws breath. Look back for a quieter answer from the same display. |
| `?seed=2592&start=salon&score=0` | A pair of doors starts before the other two. One pin binds and a leaf brushes the floor. After the crossing, separate latches seat behind the operator. Listen for air leaking through the tall casements. |
| `?seed=2592&start=school` | The PA changes from a muffled source through glass to a direct one as the camera passes the gym door. The return is much longer over the maple floor. |
| `?seed=37&start=columns&classic&score=0` | Empty carpet, energized fluorescent banks and the current of air under a return grille. Turn the camera in place to hear the closest row move across the stereo pair. |

Seeded space, camera gestures and story cues reproduce together. Playback rate, camera input, audio activation and browser scheduling can shift the exact sample at an event boundary.

## First pass · Moving mechanisms

The picture and sound share a local encounter clock. In the municipal hall the switch makes contact at 0.55 s, paper feeds from 0.80 to 2.45 s, the blade releases at 2.49 s and the board answers at 3.28 s. A nearby wall clock uses camera time and gets quieter as the operator walks away.

For the Parisian office each door leaf carries its own start, opening angle and return times. The acoustics follow the same hinge, room depth, pitch and ceiling as the doors. The second look starts the local clock at 20 s. The same hinge catches on the same rough spots in both directions. Wear controls the contact level. The centre pair briefly connects two rooms into one.

`dist/mechanics.js` excites damped material resonances with a 96-line step train for the printer and intermittent friction for each pin. Short generation slices warm the 24 kHz mono contacts while the operator approaches. Only the current set is cached. An unmute during a long sound resumes partway through it. Missed latches, switch clicks and clock ticks stay missed.

`dist/acoustic.js` computes five early reflection paths, including the angled municipal glazing and moving salon leaves. The later diffuse sound uses a pair of shared stereo impulse responses. Hall volume, wall area, glazing, seating, ceiling height and thresholds contribute to the sends. These paths approximate the main returns and absorption.

### Across the rates hall

The original registry on `?start=municipal&seed=2592&score=0` keeps its open intercom. Three other civic buildings change what happens at the window. Try these seeds on the same opening.

| Seed | Sound and location |
| --- | --- |
| 3 | About 25 seconds in, an air valve opens at the top of a brass delivery tube. The carrier falls onto felt. A receipt rustles across the court at the old cash window. |
| 4 | The carrier settles twice. Another rush of air draws it back up. |
| 13 | Beneath the low gallery the steel counter blind coils up behind glass. Each of its 23 folds passes the guide once. A wire trolley answers near the duplicate document. |
| 31 | A locker key and fob fall through the chute. A cast-iron turnstile stirs beside the same number on the far side. |

On seed 130 the registry keeps its intercom. A quieter paper edge betrays a second ledger around 45 seconds.

The tall pointed vault, concrete gallery and pitched roof each change the ceiling reflection as the microphone moves into a bay. Floor finish, occupied seat rails, concrete decking and archive stacks affect the later decay. At low weirdness the older equipment stays silent.

Run `node check-civic-sound.mjs` to check the four roof profiles, return visit, chute travel, rebounds, shutter pitch and clips across seeded variations. `node check-mechanics.mjs` also follows the walker through the extended route, including a late unmute.

## Second pass · A small handheld recorder

The direct path uses the lens's forward and right vectors, including pitch and roll. A fitting overhead now crosses the centre of the microphone pair smoothly. Wall obstruction softens the higher frequencies. `dist/field.js` reads powered lights, their circuits and actual openings in the current room and at adjoining thresholds. Source power drives a moving electrical buzz, fan and filtered airflow. Material, furnishing, age and wear change the early reflections and background.

`dist/recorder.js` measures changes in focal length. Only a moving zoom can engage its gears. A press on the rocker adds a small sound at the housing if the zoom actually starts, and the gear train coasts briefly when it stops. Focus shifts by themselves are silent. Compare the close look at the microwave display in `?start=house&seed=2592&at=23&score=0` with the same shot using `&zoom=0`. A loose strap occasionally touches the case after a turn. These sounds enter through the housing. The nearby operator's breathing sends only a small fraction into the room. Covering the camera darkens the microphone and the recorder recovers gradually after impacts.

A footstep now rolls across the ridges of the sole with changing pressure. Carpet, terrazzo, parquet, sealed maple, wet soles and bridge decking have different contacts. Existing footsteps from elsewhere in the building retain their distance. Camera handling draws from a separate seed stream to avoid rerolling the score.

## Wired service windows

Use `?start=reception&layout=linked&seed=2443&score=0&at=10` to hear a nearby window sliding along its guide around 11.32 seconds. Seed 35 has a vertical partition and an early slide around 3.08 seconds. On 2592 a window closes behind the operator at about 45.44 seconds. The wall in between softens it.

The guide catches briefly and the head and sill meet the stop a few milliseconds apart. The plate resonances follow the clear dimensions of the 8 mm glass. Both leaves affect sound from the next bay and the early reflection on this side. The moving one shares the shutter clock even across a pause, mute or visit to the other side. Run `node check-hatch-audio.mjs` to check all four directions, the obstructed and clear paths, damped rebounds, and starts during or after a slide.

## The person behind the camera

For the approach to the terminal, try `?start=extension&seed=2592&panic=0&score=0&at=33.65`. The operator briefly checks their breath while reading. In `?start=door&seed=2592&panic=1&score=0&at=67.3` the run has stopped but the operator still needs to recover. Listen for a short draw followed by a longer, uneven exhalation.

Breaths during ordinary walking change with head angle, movement and exertion. Both inlet bands close before the release. On some hurried steps the strap slides against the sleeve, on others only the edge of a seam catches. The recording uses the original cadence, noise offsets and number of sound sources. `node check-field.mjs` checks 360 breaths with two head positions and verifies that the offsets match.

## Sustained runs

Try `?start=door&seed=2592&panic=1&score=0&at=17`. Listen for two palms on the corridor wall around 19.63 and 23.90 seconds, then the opposite walls around 26.71 and 30.54. For hard rail contacts compare `?start=switchback&seed=10&layout=original&panic=1&score=0` at 7.54 and 11.79. The linked plan moves the first two hits to walls around 9.89 and 14.22. `panic=0` disables the long runs. With a nonzero frequency, `runAt` selects a first onset in the first 600 seconds.

The fingertips land first, then the heel of the hand. A scrape stays where the operator pushed off while the cuff crosses the microphone. Each new print uses the contact material and speed on that frame. Breath cadence follows the operator across rooms, with a shorter draw, uneven releases and two small catches timed to actual exhalations. Skipping ahead discards missed catches. Run `node check-run-audio.mjs` to test all four materials, matching seeded breaths across playback rates, mid-run entry and live hand positions.

## Offline checks

Run these from the project root using Node 24. The first four tests have no external dependencies.

```sh
node check-mechanics.mjs
node check-field.mjs
node check-laundry-audio.mjs
node check-acoustic.mjs
python3 pack-standalone.py /tmp/no-through-way.html
node check-offline.mjs /tmp/no-through-way.html
```

The checks cover contact timing and fragmented synthesis, mid-feed unmute, source lifetime, power loss, movement during a turn, adjacent rooms, the score switch, school sightlines and the packed player.

### Long takes

Use `node --expose-gc check-audio-run.mjs 43200 municipal 2592` for twelve simulated hours at 72 movement ticks per second. An optional `CONTROLS` query string selects the mix and room settings. The scheduler check drops occasional frames, repeatedly mutes while walking, and pauses and resumes both clocks. It runs the real route, light plans, pressure synthesis and audio scheduling against mock audio nodes. It checks every source lifetime, parameter command, clip offset and the five-room streaming window. Browser DSP, GPU and speaker behavior require separate checks.

On the survey pass this run visited 992 rooms of 32 kinds and triggered 1,284 route events. It re-enabled sound 342 times. Of 890,195 scheduled sources, 890,133 had explicit stop times and 62 were the permanent ambient sources. At most five extra loops ran at once. The scheduled release queue peaked at 172. Half-hour samples of the test process’s JavaScript heap after forced garbage collection ranged from 10.2 to 11.9 MiB.

### Render the actual Web Audio graph

For an optional local comparison, install the offline renderer in a disposable directory outside the site. The study takes an opening, seed, duration in seconds and output path. Extra query parameters go in `CONTROLS`. Takes can last up to 120 seconds. The renderer schedules one second at a time so completed contacts and notes can retire.

```sh
study="$(mktemp -d)"
npm install --prefix "$study" --ignore-scripts --no-save --no-audit --no-fund --no-package-lock node-web-audio-api@2.3.0
export AUDIO_ENGINE="$study/node_modules/node-web-audio-api/index.js"
node art/audio/study.mjs municipal 2592 16 /tmp/hall.wav
CONTROLS='score=0' node art/audio/study.mjs salon 2592 25 /tmp/doors.wav
CONTROLS='classic&score=0' node art/audio/study.mjs columns 37 15 /tmp/carpet.wav
CONTROLS='at=12&score=0' node art/audio/study.mjs survey 2592 10 /tmp/model.wav
```

The utility uses the same mounted lights, wall plans, 72 Hz movement clock and bookmark code as the player. It samples modulation at 60 Hz and renders a stereo 44.1 kHz WAV. Event times are relative to the selected bookmark. It reports encounter times, peak, RMS and side-to-total energy. It rejects clipped, invalid or silent renders. A proxy supplies the scheduling clock and transport while the offline context implements the synthesis, convolvers and filters. Browser latency and a physical speaker's frequency response are outside this comparison.

Four matched takes of the first and second passes on the same geometry and earlier 120 Hz simulation gave the following levels in dBFS. These are comparison measurements. Later architectural edits can change a take.

| Take | First RMS | Second RMS | Second peak |
| --- | ---: | ---: | ---: |
| Municipal 2592, 16 s | −25.94 | −27.67 | −9.65 |
| Salon 2592, 25 s | −25.48 | −28.66 | −10.08 |
| School 2592, 24 s | −24.94 | −27.05 | −8.38 |
| Columns 37, 15 s | −25.76 | −27.20 | −10.62 |

Energy below 80 Hz fell by roughly 3–4 dB. The softer breath and reduced low rumble leave space for the paper, latches and shoe texture.

## Third pass · The survey model

Try `?seed=2592&start=survey&score=0`. In the first half minute, listen for a tiny pilot contact at the model and three rubber wheels rolling around its two corners. The moving source follows the same path as the camera on the miniature trolley. A short sequence of contact, spring rebound and loose cover occurs twice, first on the model wall, then at full size. The full-size fluorescent fitting leaves the electrical field as its relay opens.

The encounter clock starts at the model. The tally engages at 1.32 s, the carriage rolls from 2.46 to 5.66 s, the miniature lamp trips at 6.32 s and the tally releases at 6.85 s. The next stop marks the clock at 30 s. The larger fixture opens at 31.64 s.

Office footsteps now follow the material contract used by the renderer. The automatic setting can select a different floor in another wing. The municipal floor has distinct contacts for terrazzo, tile, parquet, resin and backed linoleum.

### Machine 17

Use `?start=laundry&seed=2592&score=0&transfer=direct&at=3.2` to approach the machine. At 7.5 seconds the camera settles. The load coasts to a stop and the starter clicks off. On seed 4, watch the electronic panel change its second digit from one to zero at the same instant. The basket briefly turns backwards before the catch seats. At `at=66` the operator recognises the machine. At `at=181` the glass is empty and the only sounds come from the room and the person holding the camera.

The spin follows the angle of the steel basket. Each of the three vanes can carry a fold past the lower shoulder without a clear impact. When it drops, the sound comes from the lower side of the glass. The door skin rings briefly and smaller trapped droplets can follow. The bearing, wet friction, pilot lamp and catch track the spin, coast and reverse independently. The electric starter is above and to the right of the shaft.

`node check-drum-audio.mjs` measures the shaft, vanes, glass and pilot on the generated machine. It checks contacts from 15 to 120 frames per second, including a late start in the pause. `node check-laundry-audio.mjs` exercises the three returns, checks the tiled-room decay and counts live sources.

### The finishing line

Try `?start=laundry&seed=2592&layout=linked&complexity=1&weirdness=1&density=1&panic=0&score=0&at=35`. The workroom opens out from a 2.62 m ceiling to a 5.46 m roof. Listen above the operator for one loaded trolley moving on the rail around 38 s and on the next visit around 139 s.

The yoke follows the actual 1.17 m traverse. It may be parked for the whole glance. In that case the webbing gives a quiet creak. The last visit stays silent. The overhead return follows each bay separately. Suspended cotton and garment rails absorb more of the sound than the enamel sides of a press.

`node check-sling-audio.mjs` measures the movement, all six ceiling heights, fabric and machine reflections, stationary holds and late starts.

### The cloakroom

At `?seed=2592&start=cloakroom`, a relay and a geared chain begin just after the camera reaches the claim counter. A half-inch roller chain advances by three garment pitches, matching the rotation of the 28-position ring. Three worn carriers tick as they round the guide wheel. The brake catches at 5.18 s on the encounter clock. The arriving empty hanger taps twice, more quietly the second time. Filled coats damp the return from the curved ceiling. Near the outer aisles the lower ceiling takes over.

### The lending library

The route `?seed=2592&start=library&score=0` reaches the return slot around 5 seconds, the lamp around 36 seconds and the ledger around 67 seconds. The volume slides under the brass flap and comes to rest on felt. Down in the reading hall a desk lamp starts up and paper rustles. A later sheet flexes, releases and lands. A quiet stamp follows from just behind the ledger on the right.

The local clock changes to 96 s at the lamp and 192 s at the ledger. The motions follow the volume and leaf. At the same horizontal position the camera may be climbing the curved ramp or crossing on the oak bridge above. The ceiling return follows the local height. A row of books dampens its bay. An open recess can send sound back from several metres farther away.

For a short recording of the last stop, use `CONTROLS='at=66&score=0' node art/audio/study.mjs library 2592 8 /tmp/ledger.wav` with the optional renderer above.

### Branch libraries

The original helical reading room is still at `?start=library&seed=2592`. To hear the new sites without the score, try these passages.

* `?start=library&seed=0&score=0&at=35` descends into the reserve store. Strips and pavement lights reach below the building datum. Around 37–40 seconds the operator crosses opaline glass. Each strike couples to the pane or the iron support according to its position. Skip to 53 seconds for the evening paper.
* `?start=library&seed=11&score=0&at=14` crosses a paved yard to glazed doors. The reader’s lamp comes on around 22 seconds. The carpeted lending floor above has a different return from the tiled floor below.
* `?start=library&seed=4&score=0&at=51` looks through the sloping glazed link above the court. Both walls and the underside of the deck cut the sound between levels.

The height, filled stacks, empty shelving, seats and materials of each space change the return. When a newspaper moves, the sound follows a point 360 mm from its fold. Listen for the corner lifting, several groups of creases, the broad landing and a second dry rustle. `node check-stacks-audio.mjs` exercises six plans, empty and full shelves, the quiet and animated papers, and enabling sound partway through a turn.

### Audio automation

A delay tap changing walls still crossfades immediately. Steady taps now continue toward their previous targets until the delay, pan or level has moved by a small amount. Motor and room gains go all the way to silence. This keeps the browser from queuing the same parameter command on every update.

On the library build, `node check-audio-run.mjs 300 school 2592` took 118,417 automation commands, down from 203,730 in the preceding version. Both runs scheduled 6,853 sources and 17 route events over the same seven rooms. This measures scheduling work. Frame rate depends on the device and scene. In matched offline stereo renders of the school entrance and ticket hall, the RMS of the sample-by-sample difference was below −97 dBFS.

### Teaching block

Try `?start=classrooms&seed=12&score=0`. After a pause around 7.7 seconds, a sum appears in chalk. On the other board around 28 seconds the writing resumes. The tip follows the same paths, speeds and breaks that draw the arithmetic. Its final underline comes from a different position on the slate.

In 2592 two drops strike a basin after the first pause. Later a single key on an upright depresses. Three slightly mistuned strings sustain B3 until the damper returns. In 15 a chair settles on a desk, a curtain tab moves just seven centimetres along the track, and a clock marks the repeated room number. In 5 listen for the second hand moving back.

In 1 and 8 listen for a beech bead sliding on a steel guide. It travels 47.2 centimetres and touches the row twice. The number already parked on that rod changes how the shock travels to the upright. Around 47 seconds into 164 one clock retreats in the room and another behind the observation pane.

The room measurements include glass above and beside the open doors, exposed casework, heaters and desks. They affect sound passing from one block into the next. The floor under each step can switch from corridor linoleum to parquet or tile.

Run `node check-class-sound.mjs` to check the moving contacts against the board, key, strings, curtains, clock and taps, measure the note and verify transmission through the actual high windows. `node check-mechanics.mjs` includes timed teaching-block walks with a late unmute.

### Across the school court

In `?seed=2592&start=school&score=0`, listen for air from two banks of ceiling grilles as the operator walks through the gym entrance around 17 seconds. The high-bay lights sound only where they are working. The compressor for the pair of drinking fountains is on the other side of the court.

Seeds 48 and 52 approach the court from opposite directions past a broken line of wired glass. The sound follows the individual spans and their sill heights. It falls away at the intervening piers and spills back through the open doorway. Seed 1 has a solid wall here. Run `node check-court-glass.mjs` to check both faces of the panes, the brickwork and the jambs.

At around 27 seconds, the 24 cm basketball rolls 4.8 metres over the maple floor. The grooves reach the floor at each quarter turn. The solver also reads the stagger of the boards and a seeded strip of rubber texture. As the ball slows, the grooves sound farther apart and the texture gets lower in pitch. On a wet return from the pool the roll is absent. Listen for a damp sole instead.

The away team’s case sometimes holds an empty felt ring. On the way back a brass medal hangs against the missing cup. Try `?start=school&seed=0&panic=0&drift=1&zoom=1&score=0`. After the run the operator holds a breath. The medal taps the stem at 1.13 s and 1.85 s into the close look. The second fall is shorter. The two taps excite the same thin bowl and the disc on its ribbon. On the court, a drawn vinyl divider softens the return while the open practice net lets sound through.

`node check-medal-audio.mjs` checks the two falls, the echo off the gathered folds, open mesh, the unchanged 2592 walk and a late start before the second impact.

### Starting from a bookmark

Dry contacts warm in small slices, even when the camera arrives just before two simultaneous movements. A late start compensates for the playback margin. When several moving parts share a start, each one keeps the same elapsed time. Expired warm copies are released as their motions end. On a particularly busy device, unmuting during a long sound can still miss a short part of its beginning.

### Delayed service

Use `?seed=2592&start=banquet&score=0` for the breakfast room. At about 6 seconds, a chafing dish opens above the boiler. Near 20 seconds, listen for a service lift chime, the two steel shutters and a trolley with a loose caster. The caster catches a joint in the floor twice. Saucers settle on the top shelf. The room mirrors with the seed, including the boiler, fan and car.

Near 39 seconds a ceiling track starts. Six folding panels on each side clear an opening into a much larger room. The rollers speed up as the folds become steeper. The gap, the reflections from each leaf and the sound from the next room all use the same opening angle. At about 53 seconds, a ripple of silver lids runs across 48 settings on three tiers. Seventeen settings carry distinct release and stop sounds. More distant contacts share a sound with a nearby dish.

`dist/catering.js` ties the moving sounds to the four stops. Their local clocks begin at 0, 100, 200 and 300 seconds. A late unmute can catch the trolley or a folding screen in the middle of its travel. Try `CONTROLS='at=18&score=0' node art/audio/study.mjs banquet 2592 11 /tmp/trolley.wav` for just the elevator sequence.

### The bedroom floor

The opening `?seed=2592&start=showroom&score=0` reaches a suspended price card near 5 seconds and a curtain near 20 seconds. The sleeve flexes around a 1.594 m pivot. The first card and its duplicate have identical dry audio. The second reaches the microphone through the glass. Two groups of rings gather along the pole as the cotton parts.

At about 39 seconds a spring gives under the duvet. The contact follows the depression and the small rebound of the quilt. Polished concrete, laminate and rugs change the sound of the operator’s shoes. The bedroom displays use tile with `material=tile` or carpet with `material=yellow`. The rugs still damp the heel strike in both cases. The tall roof keeps its return above all three bedrooms. A full pickup rack at the end dampens one side of the aisle.

### The last photo kiosk

Try `?seed=2592&start=mall&score=0`. Around 8 seconds, a contact closes in the first kiosk, a shutter trips and a motor winds the film. There is a quiet fan beneath the cabinet. A second booth toward the far end of the arcade uses the same motor to feed a print. A light catch releases the strip.

The operator climbs and descends two stationary escalators. A cast tread has a short hollow ring. A few have more play at the heel. On the balcony, a call sounds from a ceiling speaker near 38 seconds. A reflection follows from the opposite shopfront. Its delay follows the extra distance to the far display window. The upper slab muffles sound from below while the open well carries it up to the balcony.

The local clock starts at the first booth, changes to 96 s at the speaker and 192 s at the second booth. To render the final print, use `CONTROLS='at=65&score=0' node art/audio/study.mjs mall 2592 9 /tmp/strip.wav`.

### Across the glass

- At `?seed=2592&start=atrium&score=0` the lift moves near the six-second mark. The motor and bell move 5.4 m with the car, heard through the glass. Two guide rollers pass the same joints at different times. The enclosed gallery returns each step from the nearest panes. At the doglegs, a little air gets around the corner seals.
- At `?seed=2592&start=ramp&score=0` listen around eleven seconds. The sound from the next deck moves with the two pools of light. Each axle crosses the joints between the slabs, slowing as the light stops. The short reflection follows the curve of the concrete wall. The longer path crosses the central shaft. The ceiling follows the same grade as the ramp and flattens at the loading floor.
- At `?seed=2592&start=sorting&score=0` compare the upper window near seven seconds with the cage at floor level near 42 seconds. The distant machinery stays on the cage line while the operator crosses the hall. Behind the glass a muted contactor ticks with the amber lamp. On the floor the valve builds pressure under the last tick. The brake stays on. The latch releases and a puff of air moves the end of the tie. The open slots return less sound than the steel backs. On a turned frame this difference follows the short end of the aisle.
- Try `start=stairs` for the change from broadloom to rubber treads and quarry tile. A lighter metallic tick depends on where a shoe meets an aluminium nosing. In `start=narrow` the first overhead echo shortens as the camera ducks.

`node check-overlook.mjs` walks these five routes across four seeds. It checks the wall and ceiling distances, timing of the two moving sources, practical lighting below street level, floor changes and both handed layouts. `node check-post-audio.mjs` measures each shelf, the curved outfeeds, the two sides of the worktops and all six latch contacts.

### The cassette

At `?seed=2592&start=house&score=0`, listen at eight seconds for a cassette entering the recorder. The carrier moves 104 mm, drops 20 mm and trips a spring gate. The first strike at 1.31 s and the smaller swing into the stop at 1.46 s follow the panel animation. The position of the sound follows the moving shell, then shifts to the flap. The TV grille or pair of grilles supplies the hint of static as the deck locks.

Try `?seed=6&start=house&score=0` for a faint change at the stereo receiver. On occasional sets with the illuminated 91.80 display and two actual bookshelf speakers, reception briefly narrows towards mono. Both channels share the change in signal strength. The noise in each cone differs. Cloth covers soften the treble. An unpowered recorder on a return visit makes no loading sound.

The lounge absorbs the overhead return and the floor changes from carpet to sheet vinyl across the kitchen threshold. Where there is a refrigerator, its low hum comes from the toe grille. The kitchen appliances, the cabinet and the recording use the same floor plan.

`node check-mechanics.mjs` checks the slot, the moving shell, gate timing, speaker positions, cassette loading after a late unmute, the return visit and the sound of both floor finishes.

### Visitor register and training cassette

Use `?start=offices&seed=1&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&sequence=full&score=0`. Near 27.65 s, the drive makes a short seek and the Return key clicks as the register changes. Neither touch repeats while the operator is still.

Use the same settings with `start=columns&seed=6`. At about 56.35 s the deck catches on the lower shelf of the A/V trolley. The right grille briefly carries a training film. Its indistinct voice is made from changing mouth resonances under hiss and unstable tape speed. There is no recorded dialogue. A bookmark can enter the middle of the film, and a sprint past the monitor can cut it short. Only a selected, timed screen can trigger these sounds.

`node check-office-audio.mjs` builds both placements, checks the sources in four orientations and tests muted, late and stationary playback. The offline recorder can build the selected room's furniture when `OFFICE=1` is set. For an isolated take with the optional native audio package, use

```sh
OFFICE=1 CONTROLS='layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&sequence=full&score=0&at=54.74' node art/audio/study.mjs columns 6 9.46 /tmp/trolley.wav
```

### Extension 402

In `?seed=2592&start=extension&score=0`, follow the disconnected extension down the aisle. Just before the status change, the operator holds a breath and the drive seeks twice. A small relay closes at 1.23 seconds on the encounter clock. The earlier telephone and callback keep their original timing. Seed 35 reverses the cubicle layout.

### Mute and pause

Press **M** while the operator is walking and the tape keeps moving. On a longer mute, the microphone discards delayed sounds from the time you skipped. An unanswered telephone keeps its three-second rhythm. A receiver picked up during the mute is silent. The original score holds its place. Pausing the tape or hiding the tab holds both clocks, including any sound already in progress.

At `?seed=2592&start=extension&score=0`, mute at 13 seconds and enable sound again at 28 seconds. Only the later callback should ring, close to 32 seconds. `node check-field.mjs` also tests a pause, two shorter mutes with the call still active, and a fresh event on the first frame back.

Try `?start=sorting&seed=2592&at=42.65&score=0`. The top of the first pulse has gone by. The other two lamp contacts and the spring release still belong to this take. At `?start=gates&seed=2592&at=10.28&score=0` the split flaps are partway through their cycle and the loudspeaker has yet to open.

`node check-rejoin-audio.mjs` walks through the sorting office, gates, hotel, security desk, cubicles, bathroom, stair landings, gym, atrium and ramp. It opens the microphone during each sequence and checks the remaining notes against the full schedule. Missed contacts stay silent. A pause preserves pending contacts. A first-frame arrival plays once.

### Behind the projection port

In `?seed=2592&start=cinema&score=0`, listen for five empty seats starting near 20 seconds. A strip of cloth rubs against each arm, followed by two sides of the pan striking the rubber stops. The metal spring returns on the same beat as the visible rebound. Near 30 seconds the curtain tracks pull apart and a 24 fps projector starts behind the operator.

The booth upstairs already has a projector running. Listen through the glass around 59 seconds for the same row of seats. Their rattles and the spaces between them repeat exactly, though the distance, direction and muffling change. Tile, broadloom and the painted service floor follow the walk. The height of the roof, amount of seating, curtains and circle affect the room response.

`node check-mechanics.mjs` checks the actual angles, both sides of the projection glass, matching dry samples, contact decay and two-second projector strips. To hear both takes with the offline recorder, set `CONTROLS='at=18&score=0'` and then `CONTROLS='at=54&score=0'` before `node art/audio/study.mjs cinema 2592 13 /tmp/stalls.wav`. Give the second recording its own filename.

### The classroom projector

Try `?start=projection&seed=2592&score=0&at=11`. The cart is already running on entry. A thick splice comes through just after 16.58 seconds. Walk down the centre aisle and listen behind you when the picture sticks around 26.37 seconds. A loose loop taps the case, then the blade drops across the light. The lamp fan keeps running.

The 16 mm machine pulls one perforation per picture at 18 fps. Both reels, the claw and the weave share tape time. The gate locks at 0.534 seconds on the screen clock and the safety blade travels between 1.182 and 1.308. Each sound stays on the cart. The cloth and velvet mask part of the end-wall return, with absorption depending on the number of seats in the room. Run `node check-projector-audio.mjs` to check the frame pulses, mirrored carts, travel times and a late unmute.

### The tiled baths

At `?seed=2592&start=pool&score=0`, wet steps in the footbath lead to two disturbances near 10 seconds. A small board breaks the surface. By about 38 seconds the operator reaches a telephone. A contact closes, and the same pressure waves return through the earpiece. Seed 4 has the older dial set below a barrel vault. Seed 3 has only the first disturbance, without the board or the call.

The first wave breaks at 0.09 s, the second at 1.72 s and the board rises at 2.14 s. The phone uses a local mark of 96 s. Its contact closes 0.24 s later and the transmission starts at 0.54 s. Air cavities between the droplets ring at different pitches according to radius and water depth. The listener hears the dry sound again with less low end, narrower bandwidth and a peak around 1.5 kHz.

The room return follows the actual vault or lantern, the tiled openings and the recessed glass. The locker fronts shorten the echo, and vents and side pools add separate sources of air. To compare the signals, use `CONTROLS='at=9&score=0'` then `CONTROLS='at=36&score=0'` with `node art/audio/study.mjs pool 2592 8 /tmp/water.wav`, changing the output filename between takes.

### Learners’ baths

For the long walk use `?start=pool&seed=31&panic=0&drift=1&zoom=1&score=0`. The valve opens around 9.2 s. Water falls 61 cm before it hits the pool about 0.35 s later. The same delay carries the last drops beyond shutoff. At 35.6 s a pressure wave crosses the lane. Listen near 70 s for the quiet strike of a ring heard through a pane below the surface. The return movement stops in midwater. Around 114 s a row of changing doors moves in succession. Each sprung door has a pin, a worn section of travel, a stop and a much lighter final tap.

For the first disturbance heard through glass, use seed 18 near 19 s. The sound enters through a finite section of submerged glazing. Moving behind the jamb cuts more of the upper frequencies. Nearby lamps, drains and the steel strips at the ends of the flight are on the dry side. The large tiled return fades on the stairs, leaving an early reflection from the observation windows. Seed 16 makes the descent at night.

Run `node check-learner-audio.mjs` to test the moving sources, drop time, stair and pane positions, surface and submerged listening paths, live clip offsets and sound enabled in mid-event. `node check-cue-order.mjs` tests the independent event clocks even when the next mark has a smaller number.

### Between the parlours

On `?start=enfilade&seed=2592&score=0`, a blind first moves near 4.4 s. The rolled edge of each vane clears the next when its projected width falls below the actual slat spacing. The pair of wooden doors begins moving around 14 s. The latch, old pivot and painted rebate have different sounds. Each leaf catches reflections and shades sources behind it.

On seed 2590 the tube relay trips at about 7.7 s, followed by little static discharges at the screen. At 21.5 s the picture loses one hook and the sound travels with its falling corner. On the axial plan of seed 2595, two pairs touch and separate in sequence starting near 20 s. The pair behind the first one sounds different once the direct path closes. Inspections of rubble and missing objects stay quiet.

On seed 2607 the carpet ends at a short oak flight. The lower tread has a brass protector with rubber ribs. Listen near 45 seconds as the operator crosses it on the way down. In 2599 the steps are stone. Apertures, room height, hinge and blind hardware, reflections and powered television sets follow the raised floor.

`node check-enfilade-sound.mjs` checks the marks, hinges, blind pitch, falling frame, powered sets, floor coverings and the dry pressures on 30 layouts. `node check-mechanics.mjs` also tests joining a blind already in motion.

### The message counter

At `?seed=2592&start=house&score=0`, listen near 78 seconds on the return visit. The answering machine’s relay closes and a small cassette winds for a second. A spring catch seats when the message count clears. The sound starts only on passing the cabinet, with no change to walking speed or to the timing of the unplugged microwave.

`node check-mechanics.mjs` walks the return twice. It checks the time of the relay relative to the parlor entrance and a late unmute during the rewind. Homes without the answering machine remain silent at this point.

### A duplicate on the writing desk

Try `?start=salon&seed=2578&layout=original&sequence=full&panic=0&drift=1&zoom=1&score=0`. The operator looks down at the register near six seconds. One edge starts to lift and settles halfway before the page finally turns. The thin flutter follows the curve of the moving paper. The edge brushes down at 2.43 seconds after arrival. The next spread bears the same folio number.

The doors keep their own opening clock. `node check-folio-audio.mjs` checks both orientations, six moving registers, the original direct walk, a late unmute and the next six doors. Seed 2592 keeps the original walk.

### The salon locks

In `?start=salon&seed=2592&score=0`, listen near six seconds. The brass spring in each of the six locks catches as its lever bottoms out. A softer tick follows it into the room as it returns to rest. The second lever in each pair makes the shorter movement. Only the leaf and its keeper sound when the doors close. Run `node check-lever-audio.mjs` to check the moving positions and contacts with and without a lift landing.

### The landing

In the converted apartments, `?start=salon&seed=2599&layout=original&sequence=full&panic=0&drift=1&zoom=1&score=0` reaches the lift near five seconds. The car descends while a neighbouring one rises. The fixed motor above them and the guide shoes moving along their rails are separate sources. The three clicks over the door follow the indicator’s three sweeps. The main car comes to rest at about 2.74 s on the encounter clock. The brass gate starts moving at 3.11 s and takes 1.67 s to open.

Fifteen sections move different distances along the same pitted runner. The vertical posts and their shoes create a series of small catches that follows the direction of travel. When the gate clears, the rear mirror returns sound from further inside the car. The marble landing and tall well have a longer return than the low hall beyond it. The flights have raised brass nosings, audible under the shoe. The original parquet and paired oak doors follow in the next room.

Seed 2587 has a single lift before the offices. Seed 2590 reaches the lifts after the doors, about 38 s into the walk. Seed 2592 keeps the original walk between the offices. Run `node check-palier-audio.mjs` to test both walk orders, guide shoes, catches, stationary cars, steps, early returns, late sound and audio timing.

### The quartz clock and front window

The clock above the telephone carries a one-second rotor and a second contact 11 ms later. The alternating strokes follow the hand on the dial even on the return visit. Only rooms where the case is fitted make this sound. Missing several seconds during mute cannot queue up old ticks.

The centre of the glazed bay gives a later reflection than the splayed sidelights. Tied pleats, sheers and the bookcase soften the wall response. Air leaks at the sliding sash, with more air in a worn room. The lounge follows the actual sofa width, placement, cover and reading chair. Try the mirrored parlors at `?start=house&seed=2592&score=0` and `?start=house&seed=6&score=0`. Keep sound on for the return through the same family of rooms.

### Starting sound

The microphone hears the nearest five surfaces first. Two shared stereo impulse responses provide the more diffuse return. The 924 ms response loses treble faster than bass. A separate low-pass filter controls how much of a nearby sound reaches the 5.18 s response. The score still uses its original path. Absorption, room volume and the position of the listener set the balance.

Try the furnished room at `?start=house&seed=2592&at=3.2&score=0`, then the gym at `?start=school&seed=2592&at=20.8&score=0`. In the first recording the footsteps die out between steps. In the gym the lower part of the sound carries across the court. In `?start=pool&seed=18&at=15.4&score=0` the tiled gallery has a much shorter return than the pool above.

The two envelopes are recalculated exactly every 256 samples. `node check-field.mjs` compares them with direct calculations and checks the first recorder hiss sample at 44.1 and 48 kHz. `node check-room-decay.mjs` estimates decay in two bands from the time taken for the diffuse energy to drop from −5 dB to −25 dB. It leaves out microphone EQ, the direct sound and early taps.

### Tape sound

The tape sound control sets the transfer amount from 0 to 1. `?transfer=copy&tapeAudio=1` keeps most of the stereo room and rolls off the top of the spectrum. `?transfer=potato&tapeAudio=1` reproduces an old long-play linear dub with a soft recording knee, head resonance, hiss, low-level NTSC hum and a much narrower image. `?transfer=potato&tapeAudio=.34` matches the gentler second copy. Amount zero, camera and direct bypass the dub. The microphone, room geometry, events and optional score remain upstream in every mode.

Three components vary instantaneous tape speed at .723, 7.864 and 29.97 Hz. The dry and recorded signals share a single transport during changes. Repeated changes reuse the moving heads, whose six sources stop after fading to direct. There is no separate download, microphone input or automatic start.

Use the same optional `AUDIO_ENGINE` as the offline player study. `node art/audio/transfer-study.mjs 44100` and `node art/audio/transfer-study.mjs 48000` print RMS response to matched tones, a stereo difference tone, the mono noise floor and repeated switches. Values are dB relative to the input tone, except silence in dBFS and peak sample step in full-scale units. With the full dub, a 997 Hz centre tone remains within 1.3 dB of the original. The 6.5 kHz tone falls by more than 22 dB, stereo difference by about 20 dB and the noise floor is close to −50 dBFS.

### The covered bridge

`?start=gates&seed=2592&score=0` reaches the split-flap board at about 8.6 seconds and the pneumatic leaves at 18.6 seconds. The terminal is stone or green broadloom. The bridge has a piled runner, two bellows and ribbed rubber plates at y 23.13 and 30.05 metres. The operator looks over the apron at 27–28 seconds. Try `seed=3` for the mirrored, carpeted layout.

The opening admits an engine at deck height on the apron below the bridge. The generator and turbine load together and fade at the entrance to the far waiting room. Both fan grilles and a second bank of CRTs occupy their actual positions. The room returns shorten across the bridge, with a much softer reflection at the rubber collars. `node check-audio-run.mjs 900 gates 2592` also verifies that all six components retire when the operator leaves.

## Overflow

The first packing corner flexes at 0.83 seconds. The load shifts at 2.15 seconds and the rail catches it at 2.43. A caster, hangers and loose chain reply in sequence out to 84 m down the aisle. The return stack repeats the first two dry sounds exactly at a different position. The distant horn speaks the room's printed lot number after the line opens. Its delays include the measured source distance at 343 m/s.

The announcement is an original synthetic voice. Short glottal pulses drive changing resonances, breath noise and closures for ten digits. The voice uses the same incremental dry-clip builder as the moving objects. No speech engine, recorded person, network request or voice download is used.

The clear span, roof, girder spacing and soft stock control the ratio of the short and long returns. Delayed reflections from both directions of an aisle exchange strength as the camera passes each roof support. A bank of eight delay lines exists only while it can be heard. It has no feedback and is disconnected after the tail or a tape skip. `node check-mechanics.mjs` includes the marked digits, mirrored aisles, timing, matching return impacts and source retirement.

Direct starts with `?start=overflow&seed=417` reach the stack around 10 seconds, the call around 51 and the second stack around 107. Seed 4 faces the other way and calls 218. Seed 2592 calls 649.

## Long takes

At `?layout=original&hue=neutral&start=columns&seed=841&classic&score=0&transfer=direct`, a bank of old fluorescent lamps follows one electrical supply. Different housings bring out different upper harmonics. The low pressure from the air handler varies more slowly than air at the grilles, and across the room. Individual sustained noise paths use independent splice points and changing transport speeds in one shared buffer. The room still has a low undertone. The upper grille noise remains audible as the operator walks beneath it.

The camera pair has closer left and right responses at low frequencies and takes a little less of the room return. The original music and its timing are preserved. The direct and long-play transfers still use the same controls.

The operator can land on the outside edge of the heel or test the floor with the forefoot. The sole rolls forward, bends and releases as the other foot takes over. On a turn the direction of travel determines the pressure points. Turning the camera around reverses their position in the recording. Every step uses one short pressure buffer and the local finish sounds. The original walking pace, camera bob, score timing, wet steps, backsteps and distant replies are preserved.

### Ceiling grilles

Try `?start=columns&seed=841&at=2.98&layout=original&material=yellow&cleanliness=.28&age=.7&wear=.12&score=0&transfer=direct`. As the operator passes under the return, the angle of the steel blades changes how much of the upper hiss reaches the microphone. The fan remains audible through the gaps. Carpet pile brushes against the sole as the heel lands, then along the toe.

Air from farther away loses more treble among furnishings than it does over bare tile. The hiss at the recorder stays on its own path. `node check-plenum.mjs` traces 10,005 listening positions across the slats, checks both sides of a doorway and verifies the spectral changes, the number of sources and the original random choices.

### Underfoot

Try `?start=municipal&seed=2592&at=12.06&score=0&cleanliness=1&wear=0&age=.12`. Listen as the operator walks away from the ticket counter. The rubber edge of the sole can briefly stick to the polished floor. Repeat with `cleanliness=.02&wear=.94&age=.88` for the sparse scrape of grit under the same walk. Carpet pile softens the strike and brushes the toe. A clean but worn wooden floor can still move at a joint.

The divided terrazzo, one-foot composition tile, grouped oak strips, chevrons, herringbone, maple court and welded sheets use their floor coordinates. The wider patches of wax or worn pile and individual grains are generated locally for sound. The classic yellow preset keeps the earlier underfoot response. `node check-sole.mjs` exercises both strike orders, four states of upkeep, the floor divisions, the stereo response and the seven shared random choices per dry contact.

To compare takes, use the same optional `AUDIO_ENGINE` as the other studies. The recorder now reads the player's actual transfer defaults. Select `transfer=direct` for the microphone or `transfer=potato` for the long-play track.

```sh
MEASURE=1 STILL=1 CONTROLS='at=3&classic&score=0&transfer=direct&density=0&lighting=1' node art/audio/study.mjs columns 841 23 /tmp/empty.wav
MEASURE=1 CONTROLS='score=0&transfer=direct' node art/audio/study.mjs municipal 2592 24 /tmp/terrazzo.wav
MEASURE=1 CONTROLS='at=40&score=0&transfer=potato' node art/audio/study.mjs mall 2592 24 /tmp/escalator.wav
```

`STILL=1` holds a positive bookmark with no further walk events. Pick a quiet spot outside a story cue. `MEASURE=1` compares the upper-band sound with itself 5.03 seconds later, the old noise buffer period. It also reports the 95th percentile of left-right level difference in 200 ms windows. For moving takes it aligns 9 ms energy envelopes to the operator's contact times. The final figures give median pairwise envelope correlation and 10th, 50th and 90th percentile peak times in milliseconds. Use them with listening tests. A bell, word or moving machine can dominate some windows.

For the first two examples above the former stationary noise correlated at 0.96 after 5.03 seconds. In the revised take that correlation was below 0.01. The ticket hall had 32 walking contacts in both passes. Median similarity of their envelopes fell from 0.90 to 0.54. The 95th percentile left-right level difference in the same take fell from 6.0 dB to 1.2 dB. In the mall take, 27 walking contacts went from 0.82 to 0.42 median similarity. These are measurements from this offline renderer and these seeds only.

The ambient graph now uses 36 continuous sources on the direct microphone and 42 with the long-play transfer. A 2,400-second accelerated scheduler run starting at the gates on seed 2592 covered 54 rooms of 31 kinds, including 19 mutes. The 18,878 scheduled sources included 18,836 with explicit stops and the 42 continuous ones. Only the six additional apron sources were live at the peak.

## Local sound paths

Freshly generated mall and corridor networks can have hundreds of wall segments near dozens of lights and return grilles. A six-metre grid records only the nearby slabs reachable by those short rays. A source farther away still uses the full survey. The room owns the cache and wall intersections retain their original order. A roller mounted on a shutter can exclude the last few centimetres of its own collision slab while remaining audible through the actual opening. `node check-field.mjs` compares 4,096 local and adjacent-room rays with a separate exhaustive segment test.

## Sound between connected rooms

The microphone crosses each doorway at its actual position. The lintel briefly lowers the first overhead reflection. Soft furniture, drapes, exposed plaster and the fitted floor change the short and long returns in each adjoining volume. An open door admits some of the next room before the camera passes it. A source just out of sight bends toward the nearest edge of the opening. The detour length determines the loss. Two sealed walls still block the sound.

Rotating door leaves catch reflections while they turn and shade a television farther along the axis. A blind has a different response from a wooden leaf. The air at an exterior window stays tied to the frame. `node check-portals.mjs` compares the same plan with three kinds of opening, a partly open pair, a third room behind it, a television going dark and a classroom off a lower passage.

## Shopping promenade

In 24 the operator reaches the upper rail near 38 seconds. In 66 look down the crossing from street level near 61 seconds. The empty information sign has a quiet ballast. The open well carries a longer return into the street. On the way up in 2592, listen for a heel reaching the bronze edging of a curved step. An open lift returns sound from the back of the car.

Run `node check-promenade-sound.mjs` to check the height and opening on each side, the glass rail, the sign, the lift and both curved stair flights.

With `?start=promenade&seed=13&score=0`, listen for rain striking individual roof panes above the rocking ride at 9.2 seconds. A relay engages just before the induction motor. The crank takes up the load on each reversal. At the lift, a single metal gong precedes the rollers. Later a pendant clock misses a beat and makes up four teeth. The shutter runs over the same damaged guides in reverse. The two-note locator on seed 12 comes back from a high loudspeaker after the extra path delay. Seed 2592 has a clear roof, a raised crossing and a quiet walk upstairs.

Each court uses its actual floor area, roof pitch, glazed drum and gallery opening to estimate the late return. Arcades use their surveyed centre lines, shop fronts and ceiling heights. The source over the crossing moves up to the correct deck. Under a balcony the short soffit cuts into the sound of the roof. The lift leaves continue changing the reflected path as they open. The same motion functions operate the carriage, door and shutter artwork and the worn bearings. Tones, rollers and isolated rain hits use separate random streams and leave the score untouched.

`node check-mechanics.mjs` walks three routes, including a mute during playback, and checks 32 layouts, the upper deck, six stop types, weather, the clock and the position of moving sources. The featured route on seed 13 starts the ride near 9.2 s, lift near 18.65 s, clock near 60.95 s and shutter near 72.1 s. The optional score and analogue transfer controls can be left on.
