# The rooms between the rue and the cour

A start at `?start=salon` can put the camera in a winter garden, on a lift
landing or beside a row of chairs waiting for a clerk. A wall with a
service grille might lead into a music room through an opening two bays
along. Sometimes you walk back towards the street and see where you
started, through the grille.

## Walks to try

| Start | Watch for |
| --- | --- |
| `?start=salon&seed=5` | A ladder, a register and a winter garden with a pitched glass lantern. Listen for the change in room size. |
| `?start=salon&seed=13&density=1&clutter=1&panic=0&sequence=full&at=3&tilt=28&paused` | Three chairs overhead. The upper doors stand upside down against a parquet ceiling. |
| `?start=salon&seed=24&density=1&clutter=1&panic=0&sequence=full` | A cut through plaster exposes splintered laths, a piano and two brass counters. A draught goes through a side door. |
| `?start=salon&seed=44&density=1&clutter=1&panic=0&sequence=full` | Six rooms in three files. The walk doubles back past the earlier rooms. |
| `?start=salon&seed=2592` | The paired offices and their six moving leaves. Use `&layout=original` on other seeds to replay the earlier plans. |

On a longer run you can go from these rooms to a [second apartment](ENFILADE.md) through a narrow service passage. For a continuous example, start at `?start=salon&seed=13&density=1&clutter=1&panic=0&sequence=full`. The first passage gives way to a television and a hearth mirror before the next suite.

## Building the floor

* `salon-grid.js` reserves the outer dimensions before any furniture is
  selected. Half-width rooms, an intact salon across the entire floor,
  low corridors along the court and occasionally three parallel files
  can fit the same frontage. A short apartment can have a [lift
  landing](SALON-LANDINGS.md) at either end.
* `salon-plan.js` intersects the actual faces of neighbouring rooms.
  A shared record carries each cut through both wall skins. Some piers
  divide a run into as many as five openings. Only the walked opening
  needs a clear path. The rest can hold paired shutters, brass grilles
  or arched fanlights. A new suite never needs a door to open before
  the operator can walk through.
* `salon-fit.js` tests the rounded route against every wall fitting,
  swung door and freestanding ensemble. A piano has space for its
  stool, a bookcase for its rolling ladder, and a dinner table for
  chairs on both sides. The upright has 52 natural keys and 36
  accidentals. Books, case bindings, porcelain, stacks of files and
  loose papers follow the existing furnishing controls.
* The wind in the brocade and the loose leaves follows the tape clock.
  The upper apartment and the damage to a partition already exist when
  you arrive. Their chance varies with weirdness and decoherence.
  Every chamber has its own mouldings, glazing, light sources and
  ceiling reflection. Joined sections retain the same oak, court
  light and mantel stone under one house key.

## Checks

From `_source`, run `node check-salon-suites.mjs 2400` for both hands
of the plan and the displaced walking and sprint lines. Run
`node check-salon-suite-mesh.mjs` to walk the generated triangles,
trace rays through the thresholds, check the packed materials and
sweep the animated hardware through its draw bounds. The original
paired plan remains covered by `node check-salon.mjs` and the landing,
furniture and register tests.
