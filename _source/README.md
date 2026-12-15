# No Through Way
[New reels, bookmarks and settings](REELS.md) · [GitHub Pages and offline builds](PUBLISHING.md)

A continuous first-person walk filmed on a fictional handheld camcorder, starting at 11:47 pm on 17 October 1996. On each refresh a fresh seed changes the route, sounds and encounters. The opening cycles through 49 starting areas in a shuffled order in the same tab. The First room menu groups related openings under Office maze, Records rooms, Service levels and Cubicles & phones. A link always identifies the individual opening. The operator starts on a clear approach to the first encounter.

## Playback
Serve the `dist` directory as static files. For a local preview run `python3 -m http.server 8362 --bind 127.0.0.1 --directory dist` and open [the local site](http://127.0.0.1:8362/). Use a browser with WebGL 2, ES module workers and Web Audio. No package installation or compilation is needed.

Sound starts after the viewer selects **Enable sound** or presses **M**. **Space** pauses or resumes. Press **S** for Tape settings, presets, bookmarks and seed links. **F** toggles fullscreen on supported browsers. Drag to look around and release to return to the operator's gaze. To hold the frame still, pause first. Drag, open **S**, press **Now** and copy the link to save the angle too. [Playback and streaming](STARTUP.md) covers loading and camera controls. The experience contains brief light flickers and simulated camera falls. Reduced-motion mode softens camera movement and removes cable trips. Hidden tabs pause.


## Alternate takes

Use **S** to select a location and the die next to the seed to roll another take. Find the overnight car ferry under **Public buildings** and the television studio, bowling alley and glasshouse under **Shops and leisure**. Some things start out of sight or carry on after the operator passes. The [field notes](TAKES.md) include the [night crossing and the studio floor](TAKES.md#night-service), a winch on the far court and a storm outside the boarding bridge.

Both new locations keep time independently of the lens. Change the seed for different equipment, pauses and sightlines. Run `node check-locations.mjs` for mirrored walks, standing clearance, accelerated routes, the sightline through the kitchen and events with the camera turned away. Run `node check-rejoin-audio.mjs` to check the contacts after the microphone is switched on mid-take.

## Panic runs
Occasionally the walk turns into a run for about a minute. Listen for a sleeve brushing the microphone, then watch the camera bank as the operator pushes off a wall. Most discoveries go unexamined. The operator still opens obstructing doors and slows for short steps. Under **S**, Panic runs controls the frequency. Use `?panic=0` to turn these runs off, `?panic=1` to begin one at five seconds or `?runAt=25.15` to choose the first onset. See [running and recovery](FLIGHT.md) for precise timings and tests.

## The camera and the tape
[Tape Lab](VIDEO.md) runs locally. Fluorescent is the default. Press **N** to cycle between Fluorescent, Tungsten and Original, or **B** to compare with the original on the left. **S** includes a strength control. Selecting a stock explicitly lets you see it with VHS switched off. A plain `?clean` link still gives an ungraded picture.

The wide desktop view now opens in 4:3. Press **W** to fill the window. **V** bypasses the recording and display shaders, including the viewfinder. These controls also work on pause. Add `?wide` or `?clean` to the URL to choose the starting view.

The room is rendered at full scene resolution and reconstructed before exposure. The recorder integrates camera movement and light spill, then filters luminance and colour separately at a 704 × 480 sampling gate for 4:3. It follows a 60000/1001 field clock. Full-height field estimates stabilise fine detail. The transfer discards stale exposures across cuts, missed fields and motion. See [the recorder study](VIDEO.md) for photographic sources and reproducible comparisons.

## Rebuilding the CRT lobby
Run from the repository root with Node.js, Python 3.13, NumPy 2.3.4 and bpy 5.3.1. The browser does not need Blender installed.

```sh
node art/cycles/export.mjs
SPP=96 python3 art/cycles/bake.py
python3 art/cycles/encode.py
W=1600 SPP=48 STILLS=24,329 python3 art/cycles/study.py
```

The CRT lobby uses a fixed seed so its mesh matches the light bake. Rebuild the diffuse pass after changing the walls, light positions, occluders or their vertex ordering. The worker blends the bake into the procedural light field across the doorway. Later rooms, flicker, the live CRT feed, reflections and contact shading remain dynamic. The separate packed Blender file is a lighting study of the lobby with the opening 15 seconds of camera keys at 24 fps. Its monitor uses a rendered still from the far end of that room. It omits the browser's tape processing, audio, corridor blackout and generated continuation.


## Storyboard and generation

Use `?start=lobby` to see the original sequence from the beginning.

1. A red stacking chair stands under a bright fitting. The CRT on a trolley shows the corridor ahead. Its lights go out one bank at a time, starting at the far end. The picture breaks up.
2. Footsteps answer the operator's last step. They recoil, turn to look back, then make for the EXIT sign. A steel bar blocks the double doors. The operator studies the padlock, braces the camcorder at their shoulder and looks up at the wired glass. Two pulls rattle the bar below the frame. They back away, retrace the corridor and hear the rattle repeated down a side passage.
3. Somewhere among the cubicles a telephone rings. It stops as the operator arrives. They crouch, trace the cord to a loose plug and start to leave. It rings behind them.
4. A strip of light narrows behind wired glass. The operator slips behind a partition and peeks around the edge. Footsteps pass out of sight. On some takes the light changes again from the other side.
5. The corridor ends at a four-metre gap. The operator looks down, hears running, backs up, sprints and jumps. The camera clears most of the opening, grazes the opposite lip, slips and hits the machinery floor. It comes to rest on its side. When the operator stirs, they look up through the opening, get their feet under them and take the stairs.
The next wing depends on the shuffle. In the sorting hall, follow the signs to bay 17 and look back up at the observation window from the floor. A school bell can lead across an empty gym, past a footbath and down to a service landing. The hotel opens onto a glazed bridge over a many-storey atrium and continues into an airport concourse. A live camera in a security booth points at the very desk the operator is standing in front of. Two half-helices lead around the freight shafts to a plant room. See [the shooting script](STORYBOARD.md) for precise timings and starts.

A civic wing now leads past an unattended ticket printer into two adjoining offices. The matching ticket and the independently moving doors have their own timelines. See [Window two](STORYBOARD.md#window-two) for a direct start and [Objects left behind](CONTENTS.md) for close views of the work surfaces.

The itinerary alternates wings and short stretches of quieter offices. On later visits some routes reverse, shorten or play differently depending on what the operator just saw. Other sequences include vaulted records aisles, a projector with a film jam, and an unanswered telephone. Later falls can leave the camera on the floor for two minutes. A cable trip requires a real lead across the route and a running operator.

Two later runs put the same detail in different places. In the [reference library](LIBRARY.md) there is a book return on the wrong floor. In the [hotel winter garden](BANQUET.md) a key has been served with breakfast. In the [kitchen](APPLIANCES.md) look for the plug when the clock comes back on.

## Start at a scene

Add `?start=jump&seed=2578` to the page URL to start just before the crossing. Other entry points include `mall`, `extension`, `showroom`, `banquet`, `library`, `cloakroom`, `survey`, `municipal`, `salon`, `house`, `bathroom`, `forks`, `laundry`, `sorting`, `school`, `atrium`, `security`, `ramp`, `lobby`, `door`, `phone`, `hide`, `hotel`, `projection`, `narrow`, `pool`, `arches`, `stairs`, `plant`, `gates`, `islands`, `dogleg`, `reception`, `archive`, `switchback`, `columns`, `offices`, `gallery` and `blind`. These links start a fresh continuous take and load the room behind the operator for backward glances. The approach geometry and timecode can differ from a full run. With a scene name alone, each visit rolls a new seed. A seed alone starts the original route in the lobby. Both leave the shuffled order untouched.

## Connected scenes and offline builds

- `itinerary.js` schedules connected wings. `school.js`, `atrium.js` and `ramp.js` define the large halls and their animated details. The security suite is a second kind of assembly room in `places.js`.
- `node check-acoustic.mjs` follows the school PA signal through the gym and out across the school boundary. It checks wall and ceiling reflections, speaker placement, framing, turn direction and signal continuity on eight seeds in both motion settings. `node check-laundry-audio.mjs` also tests the school walk with a mock audio clock.
- `node art/audio/page.mjs 2592 /tmp/page.wav` renders an isolated 90-second stereo study of the PA using real walker events and signal paths. The oscillator, noise and filter models approximate Web Audio. It omits reverb, other sources and master dynamics. Try `?start=school&seed=2592` with sound enabled for the full scene.
- `node check-laundry.mjs` follows three visits in the same take, including both sides of the glass, the return aisle, the idle third pass and the floor under each step. Try `?start=laundry&seed=2592`.
- `node check-hotel.mjs` checks both numbered doors, the undercut, the return to the peephole and clear walking space on eight seeds in both motion settings. Try `?start=hotel&seed=2592` for room 307.
- `node check-gates.mjs` tests 8 seeds in both motion settings, the moving door clearance, bridge floor and views of the board, luggage and beacon. Add `?start=hotel&seed=2592` to see the Amsterdam row catch up with the tape clock.
- `node check-sorting.mjs` casts rays against the actual sorting hall mesh to verify stair clearance, footing, the warning lamp and the upstairs window. It also checks camera framing and cue order.
- `node check-wings.mjs 2592 2578 7 0 1 59101` checks the three new routes with actual mesh data, both motion settings, power, water and landmark framing.
- `python3 pack-standalone.py /tmp/No-Through-Way-Offline.html` embeds all modules and maps. `node check-offline.mjs /tmp/No-Through-Way-Offline.html` runs the packed program and worker through generated and original routes with a simulated DOM and graphics interface. The player and mesh worker share one copy of their common module source in the download. Each initializes its own state. Use `PACKED=/tmp/No-Through-Way-Offline.html node check-builder.mjs school:69 atrium:61 salon:11` to compare the transferred geometry, lighting bytes and metadata with the ES modules.
- For an independent graphics check on Linux with Node 24, Python, Pillow, Mesa EGL and GLES 3, run `python3 -B art/stills/render.py school 2592 1,2.4,17.8,24,33.1,35.99,51,78.2,116.3 tape 704 /tmp/ntw-review`. Replace `tape` with `clean` to skip the analogue filter. This records the actual draw commands from the site and rasterizes them on a surfaceless EGL context. It tests still frames without the HTML overlay, audio, browser image decoding or real-time field history. It cannot measure playback performance. Use short takes for this test.

- `node check-showroom.mjs` checks the display floor, bedding motion, matching quantity and rack geometry. [The bedroom floor](SHOWROOM.md) gives the four furniture sets and photo sources.
- `node check-television.mjs`, `node check-kitchen.mjs` and `node check-plants.mjs` check the new [television cabinets](APPLIANCES.md), [fitted kitchens](KITCHENS.md) and [houseplants](PLANTS.md). `node check-overlook.mjs` checks reflections in the taller spaces.

- `node check-rays.mjs` compares the actual ray grid to direct intersections, verifies diffuse colour and exercises six lit meshes. [Light transport notes](RAYS.md) cover the tuning range. `node check-mall.mjs` checks the [shopping centre](MALL.md) and its moving photo strip. `node check-office.mjs` checks [Extension 402](OFFICE.md). `node check-gym.mjs` covers the [district gym](SCHOOL-1996.md) and locker room.

## Where to edit

- `acoustic.js` traces source paths against the floor plan. `sound.js` runs the moving reflections, room sends and original instruments. `horn.js` builds the PA horns and `incidents.js` scores the incomplete call.

- `plan.js` joins the floor plans. `turns.js` searches for clear return paths after furniture is placed. `build.js` creates meshes and bakes occlusion in a worker. `main.js` keeps a moving window of rooms around the camera.
- `decisions.js` ties the stops and the operator's eyeline to real locations. `plunge.js` controls the jump, fall and recovery. `witness.js` sets up the backlit glass and cover.
- `detours.js` builds the barricade, record stacks and ductwork. `places.js` builds the phone maze and screening room.
- `node check-openings.mjs` checks the shuffle, scene overrides, sightlines, wall clearance, transitions and offscreen handle framing.
- `node check-story.mjs` tests the original route and its direct entry links with multiple seeds. It checks sounds, sightlines, movement, the failed crossing and recovery, including a reduced-motion jump. You can pass one or more additional integer seeds as arguments to select those runs.
- `chair.js`, `objects.js` and `maintenance.js` build furniture and work equipment. `concourse.js`, `hotel.js`, `pool.js`, `stairs.js` and `below.js` build special environments.
- `gaze.js` tests sightlines. `walker.js` controls the path, lens, movement, timed events and reactions. `view.js` renders materials, antialiasing and reflections. `tape.js` exposes and records the image. `display.js` draws the camcorder display.
- `sound.js` and `incidents.js` synthesize ambience, music, footsteps, breathing and encounters. No microphone or camera is used.
- `node check.mjs 240 3571908897` simulates four hours of movement and checks mesh data, room joins, eye position, steps and falls. The arguments are minutes and seed. The first 18 sections build full meshes. The remainder use the same floor plans and walker without GPU rendering.

## Rendering
Each new room gets a lighting pass in the mesh worker. Occlusion from walls, chair backs, shelves and cabinets affects the light that reaches the floor. The renderer uses the nearest fittings for moving highlights and the resolved multisample depth for contact shadows. The fabric, plaster, paper, carpet and wood use procedural surface maps at real-world scales.

Each of four light banks contributes separately to surface lighting so a power cut affects the actual fittings and their spill. The baths use a camera reflected across the waterline and a second colour and depth resolve for refraction above the submerged surfaces. The CRT uses a separate 384 × 288 view of the next passage or the security desk at up to 15 frames per second. It captures only the generated scene. Both extra views are conditional. The primary view uses up to four samples per pixel and adaptive resolution.

## Asset provenance
Geometry, icons, viewfinder lettering, CRT images, sounds and music are generated from original code. Maps 0, 1, 2, 5, 6 and 7 are original AI-generated material studies for this project, depicting wheat-print wallpaper, loop carpet, acoustic tiles, damaged plaster, the CRT fascia and a fluorescent diffuser respectively. No source photo was supplied to the image generator. Maps 3 and 4 are layered procedural wear from `art/weave.cpp`. To regenerate those two maps run `bash art/build.sh` with Clang and cwebp installed. The site uses browser APIs directly. Additional room sheets contain original illustrated packaging, posters, lettering, AI-generated artwork and procedural prints. Building and furnishing references are listed in the individual room notes. The sign atlas includes shapes from Liberation Fonts. The [licence](dist/lettering-license.txt) is included in both release formats.

The transit lounge draws on the arrangement of seating and sightlines in two historical and contemporary reference photographs. Neither image is distributed or used as a texture.

- Jack Delano, [Chicago, Illinois. In the waiting room of the Union Station](https://www.loc.gov/item/2017844155/), February 1943. The Library of Congress lists no known restrictions. [FSA/OWI rights statement](https://www.loc.gov/rr/print/res/071_fsab.html).
- Father Pitt, [Interior, Allegheny County Airport terminal](https://commons.wikimedia.org/wiki/File:Interior,_Allegheny_County_Airport_terminal,_2026-09-26.jpg), 2026. The creator used the CC0 1.0 Universal Public Domain Dedication.

These records describe the references only. The project makes no claim that other Backrooms stories, images or games are public domain.

## The service landing and rendering checks

Try [the short lift approach](https://vacuum-collapse.github.io/autovhs/?start=stairs&seed=1) or [the school through to the basement](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592). Press **M** early. Only the first working lift in a take answers the up call by descending. The booth remains a separate landing.

- `node check-landing.mjs` walks both handed layouts in standard and reduced motion. It checks floor support, the sightline through the parted leaves, the indicator before and after the change, and the sound order.
- `node check-visibility.mjs` compares per-run culling to a corner test, including the reflected lens. `frustum.js` bounds consecutive runs of opaque triangles on the mesh worker. It preserves index order, leaves translucent contacts and water alone and allows for all moving vertices. The CCTV feed uses the full mesh. Set `UNCULLED=1` when running the stills renderer to compare against drawing every opaque run in the same room set.
- `node --expose-gc check-resources.mjs 20 2592 school` runs the main loop, deliberately delaying some worker responses. It measures live vertex and index payloads, draw ranges, collection of retired rooms and reuse of completed video fields at high refresh rates. Repeat with `30 59101 hotel` and `14 2578 lobby`. This WebGL ledger excludes render targets, textures, driver allocations and timing.

## Replaying a building

A seed fixes the layout and the operator’s decisions. Open the root without parameters for a fresh draw. [The house](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592) runs through a suite of Jack-and-Jill bathrooms and returns to a familiar television. [The directories](https://vacuum-collapse.github.io/autovhs/?start=forks&seed=2592) offer 12 ways through three banks of rooms. All candidate aisles are built. The seeded operator chooses one at each junction. The aisles rejoin in a cross hall before the next decision.

Each neighbourhood passes a common palette, scale, furnishing style and wear to its rooms. Local deviations and decisions about each object use separate random streams. Classic rooms shortlist locations seen from the actual route. A bounded binary optimisation chooses a high-scoring set with a count limit, at most one placement per viewing interval and exclusions for intersecting footprints. Fixed narrative props and hand-built routes keep their own placement rules. The baked lobby stays fixed.

Append a value from 0 to 1 to override a setting. Leave it out to let the generator choose. The controls affect the relevant spaces and later choices, so comparisons can diverge over a long recording.

| Parameter | Effect |
| --- | --- |
| `consistency` | Larger values keep the same finishes longer and typically lengthen related runs. |
| `density` | Sets a furnishing budget and affects books, locker contents, bottles, keys and seating. |
| `weirdness` | Influences court boundaries, room depth, signage and repeating bathrooms. |
| `mixedness` | Allows another department’s signs and equipment to intrude. |
| `decoherence` | Encourages repeated destinations, displaced details and a ceiling encounter where a clear sightline exists. |

Compare a [quiet office](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=15&density=.2&mixedness=0&decoherence=0) with [the same start under stress](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=15&density=1&mixedness=1&decoherence=1). Press M early.

## Signal and diffuse lighting

After up to 4× MSAA, a WebGL2 pass reprojects the preceding clean exposure using the camera pose, focal length and resolved depth. It reconstructs subpixel samples with a five-fetch cubic approximation. It limits the colour history to a local range and rejects mismatched depths, bright changes and transitions between rooms. Time-base drift and tape noise stay out of this history. The effect also runs in clean mode. Append `&aa=msaa` for the lower-cost path. This omits the two full-resolution colour histories and their extra shader pass. The moving props have no per-object motion vectors.

The room worker runs a 12-unit neural network trained locally on the original lobby's Cycles diffuse pass. It predicts one bounded gain per eligible surface vertex. The mix is at most 44% in wallpapered passages and the directory halls, 21% in the house, fading to zero at connecting thresholds. Other scenes keep their dedicated lighting. `&bounce=0` disables the learned contribution. All weights are in the worker. There are no calls to an inference service. To reproduce the fit from the existing bake, run `python3 -B art/cycles/fit.py` from the repository root with Node, NumPy and scikit-learn 1.8, then run `node check-light-transfer.mjs`.

- `node check-profiles.mjs` exercises the small solver against exhaustive solutions, checks long-run drift and traces actual sightlines to inverted furnishings.
- `node check-variation.mjs` sweeps 256 schools and hotels and checks the chosen doors and both views of the signs.
- `node check-domestic.mjs` checks walking clearance, sound order, both clocks, the tap, the mirror and the return across three connected sections.
- `CONTROLS='density=1&mixedness=1&decoherence=1' python3 -B art/stills/render.py offices 15 3,5,7,7.02,7.04,9,24,30 tape 576 /tmp/ntw-inverted` records close fields around the desk. Use successive times less than 72 ms apart to exercise temporal reconstruction.

## Playback and finish checks

- `node check-transport.mjs` compares the operator, cues and clock at fixed and irregular refresh rates. `node check-cues.mjs 600 municipal 2592` compares fast cueing with full mesh building, then follows both cameras for another 45 seconds. The DOM remains responsive by yielding between batches of ticks.
- `dist/palette.js` collects the finishes in each room as the worker completes it. Programs link on demand and a cache retains up to twelve combinations. Compare the selected shader with the full one in a clean checkout via `WIDTH=640 python3 -B art/stills/compare.py /tmp/paint-tests school survey house pool hotel`.
- `dist/varnish.js` shares a half-resolution mirrored render between waxed floors and water. A filtered footprint grows with coating roughness and viewing angle. `node check-varnish.mjs` probes changing floor heights, transitions, water priority and the low-resolution fallback.
- `node check-front-desk.mjs` and `node check-survey.mjs` test the [terminal hotel](HOTEL.md) and [drawing office](SURVEY.md) geometry. The [microphone notes](AUDIO.md) cover room changes and local audio studies.


## Left luggage and transfer study

* [The teaching block](CLASSROOMS-1996.md), [the covered walks](promenade.md) and [the registry](REGISTRY.md) have floor plans and encounters that change with the seed. Run `node check-classrooms.mjs`, `node check-promenade.mjs` and `node check-municipal.mjs` to check their walks.
* [The station cloakroom](CLOAKROOM.md), [the mirrored bathrooms](BATHROOMS.md), [wallcoverings](BROCADE.md) and [recorder comparisons](VIDEO.md) all have reproducible takes. [Tape notes](REELS.md) list controls and earlier stops.
* `node check-cloakroom.mjs --mesh` tests the luggage solver, hanging tags, camera poses and packed shelves. `node check-bathroom.mjs` checks the three kinds of recess, body clearance and basin equipment. `node check-silver.mjs` projects cabinet corners into the reflection.
* `node check-brocade.mjs` checks the three repeats generated in `art/brocade.mjs`. Map 9 stores the independent height fields, sampled separately by the finish shaders.
