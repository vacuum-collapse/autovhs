# Above the occupied floor

The light over the reception counter is usually one of a hundred identical units. A few have been replaced. An old three-tube prismatic fitting survives among shiny parabolic reflectors. A new board, much less yellow than the rest of the ceiling, carries a steel cover where there used to be a return grille. A loose lead, wrapped in tape, moves very slightly in the draught.

## Walks

- [Reception 9, 2.17 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=9&layout=original&zoom=1&clean&at=2.17&paused) shows a pair of ribbed recessed lights, the patched opening and a bank of louvres over the counter.
- [Reception 9, 18.92 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=9&layout=original&zoom=1&clean&at=18.92&paused) catches the edge of a cell reflector at grazing incidence as the operator walks towards the files.
- [Reception 2, 12.08 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=2&layout=original&zoom=1&clean&at=12.08&paused) shows a different installation, with long wraparound diffusers.
- [Opening, 0.75 seconds](https://vacuum-collapse.github.io/autovhs/?start=lobby&seed=2592&layout=original&zoom=1&clean&at=0.75&paused) keeps the old prismatic fluorescent units and the familiar yellow finish.

The links use the original floor plans and bypass the recorder for inspection. Removing `clean` restores the tape. Removing `paused` resumes the walk. The ordinary office layouts and the leased variations share the same fitting rules.

## Construction

Each luminaire takes its position, circuit and brightness from the room's existing list. The room seed and building family decide which lamps were installed together and which bays have been repaired separately. The opening and classic style retain prismatic doors. A warm, shallow return of light along the ceiling follows the real banks, disappears with a relay and falls off faster beyond a closed end cap. The leakage is strongest at the exposed long sides of wraparound lenses and weakest under the deep reflectors. Two recessed cans illuminate their individual surrounds.

- Prismatic doors have paired hinges opposite recessed finger catches, a rolled enamel frame, and a slight sag in the acrylic. Tubes fade towards the sockets. Older lenses yellow differently around the perimeter.
- Parabolic sets have curved aluminium troughs, polished cross blades, raised centre ribs, sockets and separate tubes. A single spent tube can sit among working ones. Reflections inside the cells use the blade profile and angle of view.
- Surface units carry a ribbed acrylic cover, metal cheeks, retaining clips and sometimes a conduit run with clips and a junction box. Round lamps have concentric baffles and a warm centre.
- Air returns have a dark interior behind angled blades and a set of narrower tie bars. Supply diffusers are pressed into overlapping cones. A linear version has turned vanes and small transverse spacers.
- Missing panels reveal a channel, straps, remnants of fibreboard and a hanging lead fastened into the rim. The opening uses local view parallax for the deeper ductwork. The cable is real geometry with fixed ends and less than 7 mm of drift under the air return. There is no new camera stop.
- Fissured acoustic panels vary from bay to bay. Steel tees have bright rolled edges, joints and darker side flanges near the route. Cleanliness, age and wear independently control dirt, discolouration and damaged edges.

## Construction references

The period photographs established spacing, proportions and colour. Later close-ups helped with mechanical details that were hard to resolve in the wide shots. No reference photograph is bundled. The lens and mineral-fibre surfaces reuse the project's existing texture maps.

| Study | Detail |
| --- | --- |
| [DDC International, 1990](https://commons.wikimedia.org/wiki/File:DDC_International_corridor_1990.jpg) and [the corridor in 1992](https://commons.wikimedia.org/wiki/File:DDC_International_corridor_1992.jpg) | Repeating bays, narrow metal grid and centres of light relative to the walls. |
| [Iona Technologies, 1994](https://commons.wikimedia.org/wiki/File:Iona_Technologies_headquarters_main_work_area_1994.jpg) and [Unix System Laboratories, March 1994](https://commons.wikimedia.org/wiki/File:Office_within_the_Unix_System_Laboratories_building_in_Summit,_New_Jersey--March_1994.jpg) | Dense banks of louvres and bright broad prismatic diffusers above open desks. |
| [SCO, Florham Park, April 1996](https://commons.wikimedia.org/wiki/File:SCO_corridor_in_Florham_Park_New_Jersey_office_guarded_by_SCOland_Sheriff_April_1996.jpg) | Colour of a fluorescent passage against yellowed surfaces. |
| [SCO, Watford lobby, July 1996](https://commons.wikimedia.org/wiki/File:SCO_office_lobby_Watford_England_July_1996.jpg) and [meeting room, July 1996](https://commons.wikimedia.org/wiki/File:SCO_office_meeting_room_Watford_England_July_1996.jpg) | Small ceiling spots, square cellular reflectors, dark linear slots and the difference between lit and unlit bays. |
| [SCO, Cambridge, July 1997](https://commons.wikimedia.org/wiki/File:SCO_office_interior_Cambridge_England_July_1997.jpg) | Narrow channel fittings in an ordinary office. |
| [Four-lamp cell reflector](https://commons.wikimedia.org/wiki/File:4x18W_with_Minisensor2.JPG), [metalwork](https://commons.wikimedia.org/wiki/File:Deckenlampe_20100201_001.JPG) and [reflector seen from below](https://commons.wikimedia.org/wiki/File:Deckenlampe_20100201_002.JPG) | The lower blades return broken strips of the lamps beside them. |
| [Service opening](https://commons.wikimedia.org/wiki/File:Suspended-ceiling-0a.jpg) and [suspended grid](https://commons.wikimedia.org/wiki/File:Suspended-ceiling-VGA.jpg) | Tee depth, panel thickness and the changing view into the space above a missing board. |
| A recessed fluorescent lamp [behind its cover](https://commons.wikimedia.org/wiki/File:Recessed_U_fluorescent_bulb_ceiling_lighting_with_guard.JPG) and [with the cover removed](https://commons.wikimedia.org/wiki/File:Recessed_U_fluorescent_bulb_ceiling_lighting_without_guard.JPG) | Return lip, aperture and cavity depth. |

## Building variable-height spaces

`dist/ceiling.js` accepts the same `api` as the ordinary mesh worker. Dimensions are metres. Positive world Z is up. Angles are radians. The long local X axis is `[cos(a), -sin(a), 0]` and local Y is `[sin(a), cos(a), 0]`. All positions are centres in plan.

```js
import {ceilingSchedule,ceilingGrid,fitCeiling} from './ceiling.js'

const plan=ceilingSchedule(room,room.lights)
ceilingGrid(room,api,[{x:0,y:6,z:3.18,w:9.6,d:12,a:0}],plan)
fitCeiling(room,api,plan)
```

- A panel region uses `x,y,z,w,d,a`. Here `z` is the underside of the board and defaults to 2.76. The first joint starts at the negative local corner. Boards are 1.2 by 0.6 metres or 0.6 by 0.6 with `square:true`. A regular pattern of drilled holes can be selected independently with `perforated:true`. Regions can be cut at arbitrary widths and depths. Use `existing:true` only if the legacy board and flat tee grid already exist.
- A fitting uses `x,y,w,d,a`, with default footprint 1.2 by 0.6. The optical source `z` defaults to 2.734. Its ceiling `height` defaults to `z + .026`. If only `height` is specified, the optical centre is 26 mm below it. The tests cover widths 0.54–1.51 and depths 0.25–0.72. Ordinary luminaires extend up to 0.122 below the ceiling. Reserve 0.4 for an open bay.
- The room planner supplies `type` as `light`, `dead`, `vent` or `hole`, plus `energy`, `warm` and `circuit` for powered fittings. The optional `style` is one of `prismatic`, `louvred`, `wrap`, `downlight`, `return`, `supply`, `slot`, `missing`, `patch`. An integer `key` can pin manufacturing variation for repeated installations.
- Pass the fitting specifications to `ceilingSchedule`. In the lighting pass the corresponding member of `room.emitters` is matched by position to the nearest mounting height. Multiple floors may share XY coordinates. The panel sampler passes `plan.patches` to `api.light` as the sixth argument. A custom sampler can use `ceilingSpill(plan.patches, emitter, dx, dy, z)` where `dx,dy` are emitter minus sample and `z` is the sample height. Multiply the result by that emitter's visible power before apportioning circuits.
- `fitCeiling(room,api,fittings)` also accepts an array and returns its computed plan. Neither helper changes the source list, the exposure schedule, the route or the random stream of the surrounding room. Material IDs 720–739 use `NTW_OFFICE`.

## Cost and verification

Detail is fixed at build time. There is no level change as the camera approaches. A fitting with an unobstructed view from within 3.36 m of a walk segment gets its small hardware. Up to 7.94 m it keeps the formed shell and the large blades. Distant fittings use a filtered face. A caller can force `lod:0`, `1` or `2` on any fitting or panel. Nearby fittings are submitted together so the existing frustum runs can cull whole sections.

`node check-ceiling.mjs` checks 378 rotated and height-varied installations, anchoring, spill and mesh integrity, followed by a 24 × 32 m office with 80 fitted bays, an offset aisle and two tall partitions.

| Fitting geometry | Vertices | Triangles |
| --- | ---: | ---: |
| All close | 22,166 | 18,908 |
| Route detail, 23 close, 27 middle and 30 distant | 9,371 | 8,086 |
| All distant | 416 | 232 |

On the same floor, the side flanges supplementing an existing ceiling add 2,152 vertices and 1,076 triangles. A completely new panel region at close detail, including boards and tees, costs 14,249 vertices and 18,650 triangles. A distant panel region uses 972 vertices and 1,820 triangles.

Use `node check-ceiling.mjs --mesh` to compare actual lobby, office, archive and reception meshes with the route and emitter plans. `node check-light-transfer.mjs` checks the calibrated lobby surfaces. The Cycles export maps the new parts back to the calibrated opening-room materials.
