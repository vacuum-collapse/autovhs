# Preparing the next section

Each worker still produces the complete room, including the same lamp banks, packed indices, animation bounds, print materials and instanced props. The same seed retains its vertex order and lighting. The camera, cue clock, walk and picture controls require no changes.

## Lighting and visibility

The light baker keeps the original two-metre cells and orders each cell's lamps as before. Each lamp now has a conservative list of reachable partitions and furniture. The bounds include the soft edges of rotated blockers and extend outwards at clamped room edges. Full-height partitions cast the same horizontal shadow at every height. A 512-entry cache requires an exact match on both offset coordinates and stores up to 32 lamps per entry. Any remaining lamps still receive the full intersection test. Furniture transmission, shading and colour are recalculated at each vertex height. A gridded face can reuse its own immediate light sample. Fittings can still retain and tint their individual samples. Construction returns only the section and any preceding lighting plan before tracing begins. The temporary placement helpers, light lists and padded scratch buffers can then be collected.

The triangle grid records axis-aligned planes in the two free bits of each twelve-float face address. The fast path keeps the signed normal factors in the distance calculation, including ties on shared edges. A tilted surface still uses the general equation. The probe map can reuse the finished grid bounds, and the final blend reuses the already consumed position table.

Visibility runs follow the same index order. Within each run a small table skips exact repeat indices. A collision simply causes an extra bounds check. Travel is recalculated when the material changes.

### The ferry and the sound stages

The car hold and the studio reuse the gym's doorway visibility test. Each builder records only the openings in walls that close off the entire width and height. The ferry stops using that test outside the hold. The open water, kitchen window and gap above the street façade must remain visible from a moving or manually turned camera.

The car deck and sound stages use the existing planar reflection target. At the rail it changes from the deck to the sea, 3.49 metres below. The blend fades out before changing planes. The carpeted passage and a crossing without a second ship can skip the extra view. When reflections are disabled, the water still catches scattered light from the windows.

Keep the moving print on the drums, window panes, rain and wake in the translucent pass. The glass needs the scene behind it to be complete. Static lighting skips these surfaces. `node check-locations.mjs 24` checks the material split, doorway masks, reflection planes, walk clearance, event timing and the line of sight from the kitchen.

## Reproducing the checks

- `node check-light-grid.mjs` compares the actual wall and solid transmission against full-cell tests at 11,200 points, including clamped edges, curved columns and rotated furniture. It also checks all three axis planes, reversed winding, coincident surfaces, distance cutoffs and a slight tilt at a shared edge.
- `node --expose-gc check-builder.mjs school offices salon:2578 showroom` checks the real worker input path for selected entrances, including the preceding section and backlight. Omit the names for every entrance. Add `ROUNDS=2` to check repeatability, `RAW=1` for full floating-point output or `CONTROLS='complexity=1&density=1&clutter=1&rays=1'` for a heavily furnished build.
- Supply `BASELINE=../prior/dist/build.js` from a complete tree containing the same scene content and the earlier builder. The harness alternates their order. It compares all typed data by SHA-256, all room metadata by deep equality and the lighting diagnostics apart from workspace size. It also checks that every outgoing buffer can be collected once the result is released.
- `node check-rays.mjs`, `node check-light-transfer.mjs`, `node check-payload.mjs` and `node check-visibility.mjs` independently verify intersections, the calibrated diffuse pass, mobile packing and animated bounds.

The timing fields in the comparison are milliseconds of CPU on the JavaScript thread (`thread`), total process CPU (`all`) and wall time (`elapsed`). The observer counts collections during the build. Explicit test collections before and after each sample are excluded. The `working` and `heap` values are the changes in allocated backing stores and JavaScript heap, in MiB, from just before to just after the build. They can fluctuate with garbage collection. The `shadowMB` value is the size of the typed ray workspace. These are Node measurements. Browser decoding and GPU frame rate are separate costs.


## Matched build measurements

The following measurements cover the lighting, ray and visibility changes before the final lifetime adjustment. These are paired runs of the 45 direct entrances at seed 2592 on the same content snapshot, 2547bf4, with Node 24.22.3. Each pair alternated which builder ran first. All 369,845,836 payload bytes matched across the deck, including 7,083,227 vertices and 8,789,822 opaque triangles. The worker traced the same 8,536,720 rays. Metadata and lighting statistics matched for each room. Every outgoing buffer became collectible after release.

| Measurement | Previous builder | Revised builder |
| --- | ---: | ---: |
| JavaScript thread CPU, sum | 109.109 s | 90.142 s |
| Whole-process CPU, sum | 154.853 s | 129.371 s |
| Observed collections during builds | 2,567 | 1,828 |
| Major collections during builds | 48 | 28 |
| Vertex and bank growth steps | 135 | 17 |
| Vertex and bank allocation requests, mean per section | 23.98 MiB | 13.02 MiB |
| Previous vertex and bank data recopied, mean per section | 13.46 MiB | 3.07 MiB |
| Ray workspace, sum of 45 independent builds | 778.82 MiB | 648.46 MiB |
| Largest single ray workspace | 25.69 MiB | 21.83 MiB |

Median paired JavaScript CPU fell by 14.5%. The revised builder was faster in 32 of 45 individual pairs. The shared machine was busy, and timings for a given entrance varied considerably between repetitions. The vertex allocation and copy counts follow the actual capacity sequence and vertex counts. They omit indices, the final payload and allocator overhead.

Some post-build readings showed higher JavaScript heap use between collections. Mean heap growth before the forced cleanup increased from 13.39 to 16.38 MiB. Mean backing-store growth fell from 38.97 to 36.49 MiB. A single post-build sample cannot show peak or retained memory by itself.

A follow-up check at the construction boundary used school, linked offices and cinema on db9954e. It forced collection at the same point in both workers before allocating the ray grid. After shortening the lifetime of the construction helpers, the observed mean change in live backing stores at this point fell from 16.38 to 12.82 MiB. The corresponding JavaScript heap change went from 2.13 to 1.10 MiB. This small sample tests collectability. The player leaves collection scheduling to the browser.

The complete worker was then tested against f891ca5 in raw floating-point mode on ten additional generated entrances. Linked offices, maximum furnishing and disorder, worn surfaces, full ray strength, strong colour overrides and the running operator were combined. All 128,500,208 payload bytes, all room metadata and all 1,974,669 traced rays matched. Total JavaScript thread CPU was 33.315 s before and 28.334 s after. This smaller run saw lower post-build backing-store growth (20.5% less) and heap growth (14.8% less). Temporary ray storage summed to 183.44 MiB before and 149.34 MiB after.

To reproduce that comparison, point `BASELINE` to an unmodified copy of the matching scene tree.

```sh
BASELINE=../prior/dist/build.js RAW=1 \
CONTROLS='complexity=1&density=1&clutter=1&disorder=1&age=.99&wear=1&cleanliness=0&weirdness=1&ornament=1&lighting=.73&rays=1&hue=red&colour=1&material=wood&layout=linked&drift=1&zoom=1&panic=1&runAt=0' \
node --expose-gc check-builder.mjs offices:1 salon:2592 pool:131 school:2592 promenade:13 reception:2592 showroom:1996 cinema:7 classrooms:17 overflow:991
```


A separate Node worker-thread comparison used ten consecutive sections starting from linked offices at seed 1. Both runs transferred the same 94.6 MiB of compact mesh data, including instance poses. Each detached all 167 source buffers and released the corresponding wrappers. The worker's final backing-store reading after forced collection was 3.55 MiB in both runs. Summed JavaScript CPU was 32.107 s before and 22.639 s after. Sampling heap and backing stores just before each send gave largest combined readings of 122.02 MiB and 117.78 MiB respectively. These samples exclude the renderer, textures and allocations between readings.
