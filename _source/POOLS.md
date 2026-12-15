# Riverside Leisure

The school pool is open and the changing rooms are dry. A lesson appears
to have finished. The depth tiles, stacked towels, coin keys and temporary
programme give different accounts of how recently anyone was here.

## Viewing notes

Use the query after the site's existing address, or after the name of the
packed HTML file. The times below are approximate seconds from the start
of each take at normal speed. The operator looks behind them in the school
version. Beginning inside the baths produces a different take.

| Query | Landmarks |
| --- | --- |
| `?start=pool&seed=2592` | Daylight through folded timber bays, a footbath and an oval annexe. Watch the water at 10.1 s, the lane reel around 22 s and locker 36 before the line opens at 37.7 s. |
| `?start=school&seed=2592` | The call from school continues through the changing corridor at 64.3 s. A second movement follows at 80.1 s. The operator finds the dry orange float before approaching the telephone at 105.3 s. The stairs begin around 113.3 s. |
| `?start=pool&seed=11` | A dark ridge lantern, pressed yellow lockers and an old rotary phone. Listen at 9.4 s and 36.3 s. |
| `?start=pool&seed=4` | The high barrel roof, curved hydrotherapy steps and a yellow rotary payphone. The stops fall at 9.2 s and 33.1 s. |
| `?start=pool&seed=14` | The low return layout leaves a whole extra basin behind the arcade. The operator stops at 6.2 s and 30.7 s before taking a blind turn. |
| `?start=pool&seed=3` | Low cross vaults, a parked lane reel and a quiet line. There is only one stop, at 8 s. |
| `?start=pool&seed=2592&density=0&cleanliness=1&wear=0&age=0&complexity=0&ornament=0&weirdness=0` | Fresh, sparsely equipped baths, original low skylights and the mandatory wet crossing. |

Append `&clean` for the direct rendering without tape processing. The
`cleanliness` value controls maintenance separately. The existing
`?classic=1` shortcut still starts the yellow office sequence.

## The second copy

One impact makes a ring, followed by a smaller one. Bubbles escape from
a kickboard resting at the bottom. The rounded end rises first, breaks the
surface, rocks and settles. The finger slots pass through all four foam
layers. A crooked strip of tape wraps around the split on the left side.

When this branch is selected, the same numbered, repaired board is
already dry on the bench beneath its numbered locker. The receiver has
remained on its hook. The line makes contact and plays back the pressure
signal through the restricted bandwidth of that receiver. Normal walking
resumes. There is no cut to the next landing.

The main pressure clock begins at the `water` stop. The impacts are at
+0.09 s and +1.72 s, and the board breaches at +2.14 s. The `poolLine`
stop starts the second section at encounter time 96. The line contact and
filtered playback begin 0.24 s and 0.54 s after arrival. The water clock
keeps running throughout. The shorter branch retains the original
disturbance and ordinary through walk. Playback continues without any viewer input.

## Beyond the arcade

Some of the longer baths continue past the old end wall. A cross aisle
can lead to a single long basin, two staggered tanks divided by a relay
deck or a pair of narrow lanes with separate outward and return walks.
The route still reaches the telephone. Look for an overturned ladder on
a tiled end wall, sometimes with the bed stripe continuing up behind it.

Use `?start=pool&panic=0&drift=1&zoom=1` with these seeds.

| Seed | What to watch |
| --- | --- |
| 2 | A vinyl ring drifting on the first pool. |
| 19 | A striped ball already turning in the water. |
| 32 | The crossing between two training pools. |
| 56 | Two long narrow lanes, numbered starting gear and an upended ladder. |
| 38 and 104 | A wall of showers and a mechanical return in the [learners’ baths](LEARNERS.md). |

The breeze on the loose floats starts before the first water cue. The
drift, small wake and underwater shadow use the same clock, so the object
is still in place on a direct seek. These floats can share a hall with
the old kickboard or the pressure pulse.

`FILE=pool.svg node pool-floor.mjs 2 56 38 104` draws a measured comparison
with the route, depths, fixed fittings and incidental sounds. Run
`node check-pool-links.mjs` to check seeded plans, body clearance in
the mesh, the extra wet edges and playback of both mechanical events.

## Layout and finish

The original route stream still chooses the approach, deep and shallow
ends, side arcades, access stairs and exit. A separate seeded stream fits
the new architecture to the dry space left by that route.

* `complexity` controls the chance of a broad barrel vault, asymmetrical
  lantern, folded timber roof or curved return bath. The two thresholds
  stay at the original height. Each seating row is checked against the
  slope of the soffit, nearby beams and exposed pipes.
* `density` selects working changing courts, additional shower bays,
  drying hoods, wall phones, towel stacks and a mobile lane reel. At
  zero, the original deep and shallow ends, rails and circulation remain.
* `clutter` changes towel and bottle counts. `disorder` changes the
  skew of supported stacks, chair angle, exposed locker interiors and
  parked equipment. The secondary items never draw from the route stream.
* `material=wood` favours timber doors and seats. `material=tile` adds
  glazed borders. `material=yellow` favours full-height enamel lockers.
  `ornament` changes the likelihood of an inset dado and thin ribbon.
* `age` affects the telephone generation and locker construction.
  `wear` can take suspended lamps out of service. `cleanliness` affects
  grout deposits and tide lines. `lighting`, `bounce` and `rays`
  retain the shared exposure and lighting controls.
* `weirdness=0` suppresses the double and the answering line.
  `weirdness=1` selects them whenever a changing court fits. A value
  above 0.105 for `density` is enough to fit the court in these plans.

The water is 42 mm above the connecting floor. The tiled deck is at
205 mm with 2.15 m transitions. The footbath descends to −18 mm.
Opaque lining and grilles render first. The water shader refracts against
that resolved depth, rejects samples across dry edges, attenuates the
path through water and blends the actual mirrored hall at grazing angles.
The wet deck reuses that reflection with a small height correction.
The four arms of the seconds dial run continuously on the playback clock.

## Construction and checks

* `pool.js` retains the common basin and route datum. `pool-plan.js`
  lays out clearances, fittings, sources and movement anchors.
  `pool-shell.js` supplies the active soffits, benches, hydrotherapy
  cove, glass and lighting hardware.
* `pool-objects.js` supplies submerged fittings, floats, lane reel,
  pace clock and three printed notices. `pool-changing.js` builds
  alternate locker banks, a pressed-shell seat, hinged hood and showers.
  `public-phone.js` provides both wall phones to other wings.
* `pool-surfaces.js` keeps the existing 22–24 surface numbers. It uses
  540–544 for ceramic trim, slats, glass, enamel and timber, 547 and 549
  for louvres and diffusers, 550–553 for moving and dry foam, 555–557
  for terry cloth, air and spray, 558–561 for the moving inventory label,
  562 for the dial arms and 563–565 for cord, resin and drain matting.
  The three prints on the `pool` sheet use the shared 600 and 601
  materials.
* Run `node check-pool.mjs` for the layout sweep, surface and encounter
  checks. `ALL_MESH=1 node check-pool.mjs` also generates and probes all
  extreme-profile meshes. The checks exercise normal and reduced-motion
  playback and the full transition from school.
* `node check-wings.mjs` covers the adjacent stories.
  `node check-varnish.mjs` checks the shared reflection plan.
  `node --expose-gc check-resources.mjs 8 2592 pool` tracks uploads,
  stream retirement and live mesh buffers over later rooms.

## Visual studies

These photographs informed construction, proportions and period
details. The geometry is original. The files are not included in the
player, and no network request for a reference is made during playback.

* The public halls at [Tapiola in 1965](https://commons.wikimedia.org/wiki/File:Tapiolan-uimahalli-1965.jpg),
  [Pässiniemi in 1966](https://commons.wikimedia.org/wiki/File:Uimahallin_luovutus_P%C3%A4ssiniemess%C3%A4%3B_vesi_on_laskettu_altaisiin_1966_%28KUVKOSKN4876-1%29.jpg)
  and [Tikkurila in 1968](https://commons.wikimedia.org/wiki/File:Tikkurila-pool-opening-1968.jpg)
  show the older concrete terraces, dark roof lining, translucent end
  walls and suspended trough lights still found in later municipal halls.
* Later architectural photographs of the [Crystal Palace roof](https://commons.wikimedia.org/wiki/File:Crystal_Palace_NSC_-_Pool_roof.jpg),
  [Crystal Palace baths](https://commons.wikimedia.org/wiki/File:Crystal_Palace_Swimming_Pool_-_geograph.org.uk_-_3131935.jpg)
  and [Espoonlahti](https://commons.wikimedia.org/wiki/File:Espoonlahden_uimahalli.jpg)
  show preserved fittings, deep mullions, bulkheads and red drum ends on
  lane-line reels.
* [Helsinki in 1971](https://commons.wikimedia.org/wiki/File:Helsinki_1971%2C_Kasarmikatu_24_-_N49721_%28hkm.HKMS000005-km003wl2%29.jpg)
  shows the older timber lockers. Two photographs of the 1973 opening at
  Lappeenranta show the [wall pivot and timer](https://commons.wikimedia.org/wiki/File:Lappeenrannan_uimahallin_vihki%C3%A4istilaisuus_1973_%28KUVMIKN1-1_040%29.jpg)
  and the [whole changing aisle](https://commons.wikimedia.org/wiki/File:Lappeenrannan_uimahallin_vihki%C3%A4istilaisuus_1973_%28KUVMIKN1-1_041%29.jpg)
  with pressed yellow lockers, red chairs and perforated mats. The later
  [Dulwich retrofit](https://commons.wikimedia.org/wiki/File:Dulwich_leisure_center_lockers.jpg)
  informed the separate coin-lock detailing.
* [Post Office Telecommunications leaflet DLE 530](https://telephonesuk.org.uk/payphones/)
  gives the yellow and black model's 292 × 165 × 370 mm dimensions on
  page 4. The glazed version combines cues from [Portugal Street in
  1989](https://commons.wikimedia.org/wiki/File:Machin_%28x2%29_-_Portugal_Street%2C_WC2_-_March_1989.jpg),
  [two generations of covered phones](https://commons.wikimedia.org/wiki/File:Mercury_-_Machin_-_early_and_late_compared.jpg)
  and later photographs of [Penzance station](https://commons.wikimedia.org/wiki/File:Payphones_on_the_concourse_inside_Penzance_railway_station_-_geograph.org.uk_-_1547345.jpg).
* The [1996 IKEA Museum catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/)
  supplied comparisons for brackets, clocks, terry cloth and bath
  accessories on pages 142, 145, 154, 174 and 177.
* Later equipment studies cover [grip slots](https://commons.wikimedia.org/wiki/File:Swimming_kick_board.jpg),
  [worn laminate](https://commons.wikimedia.org/wiki/File:Worn_foam_kickboard.jpg),
  the [four-colour pool pace clock](https://commons.wikimedia.org/wiki/File:Women%27s_Diving_%2836260057332%29.jpg)
  and [lifebuoy pockets, grab line and lettering](https://commons.wikimedia.org/wiki/File:Spirit_Of_Gosport_lifebuoy_ring_1.jpg).

