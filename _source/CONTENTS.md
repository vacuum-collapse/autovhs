# Objects left behind

A single writing desk can hold a sealed blotter, return paperwork, stamped forms, stationery, a mug, a pen pot, a row of ledgers or two unstable-looking towers of books. The lamp has a brass or nickel standard, a pull chain, a curved glass shade and an opal underside. Working lamps cast light onto the desktop and nearby walls. Some have gone out.

## Tape bookmarks

These frames use the continuous walk in a standard-motion browser. Each link opens paused with the camcorder filter off. Press **V** to see the tape or **Space** to continue. Earlier and later versions can frame a shot differently.

| Recording | What to look for |
| --- | --- |
| [Office 48 at 21.39 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=48&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=21.39&paused) | A green-shaded lamp stands beside a stack of books and correspondence. |
| [Office 37 at 19.5 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=37&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=19.5&paused) | Another green lamp. A check around a dark corner catches its warm spill across the writing surface. |
| [Office 37 at 31.5 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=37&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=31.5&paused) | A second work area with a pale shade, mug, stapler and rubber stamp. |
| [Office 56 at 21.11 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=56&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=21.11&paused) | Punched hand holes and gummed tape on the stacked cartons. One box is open. |
| [Archive 3 at 15.42 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=3&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=15.42&paused) | A single steel case of planning records. Rolled drawings rest in individual slots. |
| [Archive 3 at 23.19 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=3&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=23.19&paused) | The same storage system occupies both sides of an aisle. |
| [Archive 17 at 14.03 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=17&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=14.03&paused) | The operator looks up at a stack of returns and its removable nameplate. |
| [Archive 38 at 14.03 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=38&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=14.03&paused) | One of the personnel drawers has been left open in a wooden case. |

## Comparing arrangements

- Change `clutter` from 1 to 0 in the same link. The writing desk and lamp remain, the movable stock is gone. A carton chosen as a furnishing retains a minimal base.
- Set `disorder=0` to square the edges of the paperwork, stand books upright and close the filing drawers. A value of 1 allows askew bundles, open drawers and leaning books.
- Set `density=0` for a bare office. The classic yellow run also suppresses optional furnishings.
- `cleanliness` affects residue and grunge. `age` affects paper and case colours. An orderly office can still be old.
- In the records department, `material=wood` selects fitted woodwork. The automatic setting also allows painted steel. Raise `decoherence` above 0.67 and check the bay numbers.

## Filing systems

`dist/records.js` assigns a family of cabinets to an archive or dispatch department. Individual bays can turn up in nearby offices. The planner tests the floor alongside each suitable wall against props, cables, ceiling encounters and the full camera path. It rejects shelves behind partitions and favours contiguous runs on the approach. Even with a drawer open there is room for the operator's shoulder.

The plates name five collections. Each collection has its own mix of ring binders, clothbound ledgers, boxed files, indexed drawers, rolled plans and horizontal folder stacks. The placement pass limits each stack to the available clearance and centres each folder over the one below. Tilted rows of books share the same contact construction as desktop volumes. An empty shelf can survive the removal of its stock.

## How the stock settles

`dist/contents.js` runs in the mesh worker. It tries a seeded series of horizontal positions and rotations for each solid, then drops it onto the highest intersecting support. Four separating axes distinguish actual collisions from overlapping bounds. Each placement needs a sufficiently large contact area. The combined centre of gravity of every supported stack must remain over both touching surfaces, including after an additional book lands on top. The solver rejects a placement when no stable position remains. It uses approximate masses from solid volumes.

For a leaning row the bottom contact points are spaced by the book thickness divided by the cosine of the lean. The last volume meets a steel end stop. The books share a lean angle. This is a deterministic static arrangement, with no simulation during playback.

The same worker constructs the open and closed record cartons, index tabs, bottle shoulders, spray heads, trolley, wringer and wet mop. The load test treats assemblies such as a pot and its pencils as one object. Punched holes, surface wear, the text on a shipping slip and moving light do not change the placement order. Shadow decals share the existing depth-tested contact pass.

Run `node check-contents.mjs` to reconstruct the support graph, test oriented clearances and check generated coordinates even on inverted furniture. The test samples a range of clutter and disorder settings and checks all four supporting surfaces. It also checks mesh sizes and radial clearances with a stub graphics sink. It does not measure browser performance.

Run `node check-records.mjs --mesh` to sample shelf clearances, stock contacts and the generated camera path across 416 rooms. The optional mesh pass also checks the actual coiled cable geometry in archive 2592 for degenerate normals.
