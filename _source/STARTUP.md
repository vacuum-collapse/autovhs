# Starting and streaming the tape

The first worker request bakes the room under the camera. It derives the entry from the preceding plan on the worker, so lamps and floor finishes on both sides of the threshold can affect the first shot. The five-section window retains two rooms behind and asks for two ahead during both play and pause. A bookmark retains the operator's previous decisions.

The camera and streaming queue use the same field of view, including pitch, roll, zoom, temporal overscan and reflected floors. A monitor can require a second room before the camera reaches it. When a sharp turn or a slow print decode catches up with the worker, the player holds the last complete image. The next upload wakes playback at that exact exposure. The transport does not consume any extra simulation ticks while waiting.

The next building stays behind the ferry's wind lobby or the studio's offset loading doors until the camera reaches the approach. The renderer and the queue use the same test. A room can keep loading out of sight while the camera crosses the open deck. The entrance to the car deck still shows the previous room if you turn around.

Phones, touch screens, data-saving connections, unknown devices and machines reporting less than 8 GiB or six logical processors use one room builder. On a suitable desktop the player can use a second builder to prepare the opening approach. It releases that worker after one job. A rejected request for another worker falls back to the primary builder.

The web page starts the worker graph in parallel with the player and hints one low-priority texture. The offline file shares one embedded builder source and omits the network hints. A sheet for a known location can develop during the opening bake. Empty office layouts still wait for the real list of materials before requesting their paper.

## Saving a viewing angle

Pause with **Space** and drag the image. Turn as far as the room behind you without advancing the clock. Press **S** and then **Now**. The angle appears below the start settings and **Start paused** comes on. Copy the link, or use **Reset angle** for the operator's original view. Changing the room, seed or start time also clears the angle.

The URL stores the horizontal and vertical offsets from the operator's normal view as `pan` and `tilt`, in degrees. Positive values turn right and up. Try [looking back at the approach to the gym](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&pan=180&tilt=4&paused&clean). While a recording runs, the operator gently turns the camera back toward the walk. **Now** can bookmark the first ten minutes. The exact noise pattern and fraction of a field may change with the screen's refresh rate.

## Streaming and playback

- During a pause, dragging rotates the frozen camera. The tape counter, events, equipment, physical contacts and walking position stay fixed. Playback resumes looking in the new direction.
- In enclosed offices the culler projects the inner rectangles of opaque full-height walls across the whole floor. It can skip an unseen section only when the projected shadows overlap from side wall to side wall, two metres short of the far seam. The test stops as soon as the next room enters reflection range. It excludes open ceilings and specialist halls. The monitor feed remains independent.

## Background uploads

While the first room is playing, `dist/staging.js` shares a queue between the upcoming rooms, their furniture and their artwork. Large mesh buffers and texture rows cross into WebGL in pieces of at most 512 KiB. Each turn has a budget of about 2 ms of CPU work. The queue normally handles up to four pieces. It can handle eight when the browser reports over 8 ms of idle time or when an idle callback has expired. On a busy display, every callback can expire. WebGL fences let the driver work on one batch while the player submits the next, with at most two batches outstanding. The queue also runs during a pause.

Hidden rooms share one image worker. It decodes WebP sheets, reads the pixels and transfers the buffers to the renderer. Reusing the worker avoids repeatedly tearing down a canvas on the browser's main thread. Dropping the last reference cancels that sheet's request. Each request carries an ID so a late reply cannot overwrite a newer copy. Browsers without worker canvas support use the original image path. The current view still waits for any missing visible room, and a slow driver can stall while compiling a new material.

The same queue submits shaders for the next room. With `KHR_parallel_shader_compile`, the player polls for completion before reading the uniform table. Otherwise it asks the driver to validate the program in advance. If the preceding frame has finished, it can read the tables for the programs submitted before that frame's fence. If the GPU stays busy, the player collects the remaining visible tables together before drawing the rooms. Neither path binds a future room's program over the current picture.

The room builder also sends the available space on either side of the route, the sprint path and any wall contacts. The walker adjusts the line on entry for the encounters that survived the cut. In the laundry, previous visits change the aisle itself, so the operator surveys that room on entry.

`node check-staging.mjs` verifies chunk boundaries, overdue callbacks, a busy driver, cancelled and out-of-order images and the image fallback. `node check-stream.mjs` checks the visibility rules for moving between rooms. `node check-forecast.mjs` covers both shader paths and eviction. `node check-route-worker.mjs` compares the transferred surveys with the paths computed during a seek.

## Validation

- `node check-stream.mjs` covers the opening deck, explicit warm sheets, priority, worker refusal, reverse delivery, cue continuity, portrait and landscape turns, and a synthetic 4 m/s walk with late workers.
- `node --expose-gc check-resources.mjs 5 2592 school` exercises real compact meshes and the WebGL resource ledger, including delayed uploads and disposal. Add `CONTROLS='panic=1&runAt=0'` before the command to run from the first shot.
- `node check-occlusion.mjs` checks the optional wall test against independent line segments.
- `python3 pack-standalone.py /tmp/walk.html` builds a local file for `node check-pause-stream.mjs /tmp/walk.html`. This opens the school, holds the clock during a half-turn, checks that the actual concourse geometry is submitted and verifies that the pool and stairs are already prepared on resume.
- `node check-film.mjs /tmp/walk.html school classic` and `node check-offline.mjs /tmp/walk.html cinema school` cover bookmarked exposures and continuous playback.

## Measurements

Across 45 available starts at seed 2592, the serial opening gate required 134 meshes in total. With the optional wall test, the single-worker path issued 65 before playback. Twenty-five starts needed only the current mesh. A separate 252,113-ray check covered 1,604 screened viewpoints.

On the original four-route comparison snapshot with seed 2592, these cold Node runs measured JS-thread time from importing the player to the first submitted draw. Each process used the real single-worker builder and compact transfers with a mock graphics ledger. These figures exclude network transfer, image decode and driver compilation. Mesh sizes exclude render targets, textures and instance-driver overhead.

| Start | Prior JS time | Revised JS time | Prior first mesh set | Revised first mesh set |
|---|---:|---:|---:|---:|
| School | 3.25 s | 1.26 s | 19.85 MiB | 5.53 MiB |
| Mall | 5.58 s | 2.57 s | 28.58 MiB | 9.70 MiB |
| Survey | 6.86 s | 5.10 s | 26.58 MiB | 18.61 MiB |
| Cinema | 7.10 s | 2.49 s | 26.80 MiB | 10.44 MiB |

A separate cold-connection model used a shared 8 Mb/s multiplexed connection, 140 ms round trips, gzip for code, actual WebP sizes, a single worker, and the measured bake costs. Estimated school transfer on the path to first playback fell from 7.34 MB to 6.37 MB and mall from 8.01 MB to 7.47 MB. Estimated times fell from 7.82 s to 6.51 s for school and from 8.48 s to 7.61 s for mall. Cache reuse, speculative background traffic and device-specific compilation can change those estimates.

## Preparing the next room during lighting

Once the section builder has placed all its objects it tells the player exactly which shaders, images and instanced furniture that room uses. The player can start preparing them while the worker traces the light. The short message carries a section number and material flags. Geometry still crosses the worker boundary only once. Skipped and failed jobs give up their reservations. If a browser cannot compile Tape Lab the walk and the rest of the camera still work.

At startup the player requests the selected recording stages together, waits for the base textures and then reads the shader tables. The renderer strips inactive finish blocks from the source it sends to WebGL. It keeps line positions so a driver's shader error still refers to the same part of the original source. On devices exposing `KHR_parallel_shader_compile` it can retrieve a completed program before its first draw without asking the GPU to finish a busy one.

Run `node check-forecast.mjs` to test incomplete workers, late images, the seven-sheet cap, missing optional WebGL features and the active shader source for combinations of materials. `node check-offline.mjs /tmp/walk.html mall overflow` exercises the embedded worker's preparation messages.

## Rendering the room and its reflection

### Vertical glass

A small piece of silver can cover only a few degrees of the camera's view. The mirror texture still has the same 384 × 384 resolution and update schedule. The CPU now tests each run against the actual four cropped edges, with a margin for numerical precision and the current field's jitter. A run behind the pane can be discarded only when its entire bounding box lies on the rejected side. Borrowed rooms transform both the eye and the surface.

The random projection test includes CRTs, display windows, pitched cameras, roll and displaced apartments. Of 196,608 probes in 2,048 cameras, all 136,127 potentially visible points survived. The separate apartment test covered 600 floor plans and 1,212 projections.

### Submitting separated runs together

With WEBGL_multi_draw, successive opaque ranges for a single mesh share one call. The byte offsets and triangle counts remain in the original order. Hidden triangles stay excluded. Transparent details, contact shadows, instanced furnishings, water and tape processing retain their existing paths. Two 96-entry Int32 lists take 768 bytes per supported view. The extension adds no render target or mesh buffer.

Without the extension, or with `?multi=0`, the renderer uses ordinary indexed draws. This also handles a partially exposed extension with a missing entry point. The loss listener discards the extension handle. On context restoration the existing player reloads, recreating the view and querying its new context.

### Reproduction

```sh
node check-pane.mjs
node check-silver.mjs
node check-silver-target.mjs
node check-enfilade-recall.mjs
node check-batch.mjs
python3 pack-standalone.py /tmp/walk.html
node check-pause-stream.mjs /tmp/walk.html
node check-offline.mjs /tmp/walk.html mall
MULTI=1 node check-offline.mjs /tmp/walk.html mall
```

- [WEBGL_multi_draw specification](https://registry.khronos.org/webgl/extensions/WEBGL_multi_draw/)
- [Indexed multi-draw offsets](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_multi_draw/multiDrawElementsWEBGL)
- [WebGL context loss](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextlost_event)
- [EXT_multi_draw_arrays for native verification](https://registry.khronos.org/OpenGL/extensions/EXT/EXT_multi_draw_arrays.txt)

### Validation on the moving walk

On the 923-exposure, 4.49 m/s panic trace used for the preparation change, the main-camera command digest matched in all three runs. With the new glass planes, expanding the 2,412 multi-draw calls recovered the complete 60,340-command digest, including all tape passes, byte offsets and texture identities. Commands in the table are JavaScript mesh submissions. Drivers may execute a group as several hardware draws.

| Renderer | Mesh submissions | Mirror triangles | Estimated peak graphics allocation |
| --- | ---: | ---: | ---: |
| Prepared programs | 49,145 | 22,511,402 | 197.91 MiB |
| With pane crop | 50,187 | 12,224,810 | 197.91 MiB |
| With crop and extension | 5,870 | 12,224,810 | 197.91 MiB |

On Mesa 25.0.7 OpenGL ES 3.2, three unfiltered 480 × 360 mall captures at 3.8, 6.17 and 7.88 seconds on seed 2592 retained all 518,400 RGB pixels exactly. The baseline was a50780d. The second version added preparation and the mirror crop. The third submitted the actual recorded grouped offsets and counts through native glMultiDrawElementsEXT. The offline WebGL tests check the JavaScript entry point, including missing support, context loss and view recreation. These measurements do not establish browser frame rate.

In the packed mall → showroom → banquet walk, supported and unavailable extension paths both loaded 15 images, issued 16,082 overlay passes and expanded to 39,559 indexed ranges. The supported path used 2,301 groups. Paused playback retained its four expected sections with one worker.
