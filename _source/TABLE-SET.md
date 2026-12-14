# Channel three

The small reception television has been put away with its lead wound up. On a few sets a faint green 03 remains in the glass. The two blades of the plug are in full view.

## Walks

- [Reception 30, 21.22 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=30&density=1&mixedness=1&decoherence=.4&clutter=.88&disorder=.83&ornament=.8&layout=linked&zoom=1&clean&at=21.22&paused) looks at a steel cupboard with a property label, a little electronic receiver and an unplugged lead. At close range the digits are just visible at the upper right of the screen.
- [Reception 30, 45.68 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=30&density=1&mixedness=1&decoherence=.4&clutter=.88&disorder=.83&ornament=.8&layout=linked&zoom=1&clean&at=45.68&paused) comes upon a second set, with rotary selectors and a spider plant beside it.
- [Reception 2, 7.22 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=2&density=1&mixedness=1&decoherence=.4&clutter=.88&disorder=.83&ornament=.8&layout=linked&clean&at=7.22&paused) catches the hunter-green cupboard under the fluorescent strip. [At 13.63 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=2&density=1&mixedness=1&decoherence=.4&clutter=.88&disorder=.83&ornament=.8&layout=linked&clean&at=13.63&paused) the cabinet is oak and the set is smaller. [At 18.78 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=2&density=1&mixedness=1&decoherence=.4&clutter=.88&disorder=.83&ornament=.8&layout=linked&clean&at=18.78&paused) it stands in front of two bays of records.
- [Reception 9, 2.89 seconds](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=9&layout=original&zoom=1&clean&at=2.89&paused) is on the original floor plan.

Remove `paused` to continue the walk and `clean` to restore the recording. The two links for seed 30 explicitly enable the closer camera moves.

## Construction and variation

| Receiver | Diagonal | Width × depth × height | Features |
| --- | ---: | --- | --- |
| Sable | 13 in | 16⅛ × 14⅝ × 12⅝ in | VHF and UHF knobs, fine scale marks, tall speaker grille |
| Fenway | 13 in | 14 × 14¼ × 12½ in | Single key strip, infrared eye, optional remote |
| Riverton | 9 in | 10½ × 11¾ × 10¼ in | Portable case, stepped front moulding, two key banks, removable cord |

The glass curves in both directions. The seal follows the glass, then the casting flattens out to meet the square cabinet. The light glints follow nearby emitters. A softer ceiling reflection uses an approximate 1.2 × 0.6 m grid. The dark tube never emits light. At higher weirdness some electronic sets retain a weak static afterimage, which disappears with `weirdness=0`. It does not trigger a camera stop.

The four cupboard fronts have different construction. A long utility drawer has a carved oak pull. A cherry pair has brass bails. Turned wooden knobs stand out against dark green paint. On the ventilated steel version the property label matches the serial number on the back of the receiver. The little plant is usually a striped spider plant. A broad-leaved calathea is more likely when furniture from other floors is mixed in.

`dist/table-set.js` accepts an existing `sideboard` prop. Its floor origin, cabinet width, height, walking clearance and facing agree with the original placement. `tableSetPlan(room,prop)` controls shelf positions and `tableSetHulls(room,prop)` supplies the floor and wall lighting pass with two oriented blockers. The shelf possessions can change sides independently of the controls and lettering. The pot, lead and handset stay on the shelf. An empty clutter setting suppresses the remote. Age influences the receiver style, disorder the angles, and cleanliness and wear the surface finish. At zero furnishing density the kit adds no props.

`node check-table-set.mjs` checks 8,192 placements and 52 combinations of receiver, side, plant, channel mark, lead and remote. It checks the glass curvature, top clearance, handset position and the actual supporting surfaces under all four rubber feet. On the measured examples the complete assembly takes 4,301–5,813 vertices close to the route and 1,761–2,378 farther away. The builder fixes the level at generation time. `node check-table-set.mjs --mesh` also compares both reception plans with the generated paths, props and emitters. Materials 748–751 use the office group. The glass is excluded from static ray lighting.

## Photographs and measurements

- [Sears Home 1993, page 1049](https://archive.org/download/sears-home-1993/page/1049.jpg) gives case dimensions and photographs of the LXI rotary set, the Magnavox compact set and the Zenith portable. These informed the control layouts, placement of the ribs and vents, and proportions of the new designs.
- [A 1990s portable television seen from behind](https://commons.wikimedia.org/wiki/File:Sony_portable_90s_TV_rear_info_with_BEAB_Approved_%28i%29.jpg) shows the dark rating plate, screw recesses, socket opening and ventilation.
- JCPenney Fall and Winter 1996, [page 914](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/914) and [page 919](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/919), shows the green paint, wooden knobs, raised panels and brass furniture pulls.
- The [1994 and 1995 spider plant photographs and botanical studies](PLANTS.md) supplied the growth habits and details of the pots.

The models, names and labels are original. No reference photograph is bundled or fetched during play.
