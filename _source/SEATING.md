# Public and office seating

The red button chair still waits in the opening lobby. The room keeps its original path, camera timing, floor contacts and baked architectural lighting. A close look now shows the bend in the seat pan, a stitched roll around the upholstery, two buttons sunk into the back, the veneered rear board, slotted screws, rubber shoes and a stapled dust cover with an old inspection slip underneath.

## Places to look

- [The lobby at 5.11 seconds](?start=lobby&seed=2578&clean&at=5.11&paused) shows the original silhouette under the ceiling panels.
- [The gallery at 26.92 seconds](?layout=original&hue=neutral&start=gallery&seed=3&density=1&decoherence=1&clean&at=26.92&paused) has the operator stop for a ceiling-mounted sled chair.
- [The gallery at 9.54 seconds](?layout=original&hue=neutral&start=gallery&seed=5&density=1&decoherence=1&clean&at=9.54&paused) substitutes a task chair with offset twin wheels.

Remove `clean` to watch through the camcorder. Use `cleanliness` to vary dust and hand marks. `wear` changes the grain of the vinyl, compressed folds, small splits, scuffed lacquer and plating. The age of the padding changes its compression. A consistent building buys matching frames and fabric. Reducing `consistency` permits mixed sets. `classic` and zero-density passages keep their existing empty layouts.

## Construction

Each existing chair position receives a frame from the building and item style. Construction follows the camera route at mesh-build time, so moving the camera never swaps geometry.

| Family | Distinguishing details | Distant vertices | Near vertices |
| --- | --- | ---: | ---: |
| Upholstered stack | Vinyl over a shaped plywood deck, continuous tubing and four glides | 1,344 | 2,982 |
| Cantilever | Upholstered arm pads, tufted contract fabric, skid blocks and two spring rails | 1,464 | 3,078 |
| Task | Ribbed adjustment bracket, height control, cast collar and four stamped channels | 1,566 | 3,072 |
| Shell | Thin pressure-moulded panels, a bowed spreader and fine steel runners | 1,182 | 1,806 |
| Secretary | Contoured hardwood seat, three or five turned spindles, arched crest and brass caster guards | 1,680 | 2,324 |

The fixed red chair uses 5,478 vertices. The same quadrilateral grid describes the foam, edge welt and board. A button fits to the exact triangle below its centre. Separate material coordinates cover the piping and upholstery. The cloth shader filters both directions of the weave, and the vinyl reflects nearby fittings with a broader highlight across worn patches.

Run `node check-seating.mjs` to verify dimensions, all four floor or ceiling contacts, triangle integrity, normals, lighting banks, the fixed opening and the view through to each seat. Crossbars and fasteners are checked against the top of the thin shell. `node check-light-transfer.mjs` and `node check-profiles.mjs` cover the opening bake and inverted encounters.

## Visual studies

The models are original geometry. The references were studied outside the game and add no image requests or bundled photographs.

- [1977 Steelcase office brochure](https://commons.wikimedia.org/wiki/File:1977-Series-90001.png) and [Multiple 15 desk photograph](https://commons.wikimedia.org/wiki/File:Multiple-15-Desk.png) for steel runners, arm pads, four-point bases and colour pairings.
- [1975 office chairs](https://commons.wikimedia.org/wiki/File:Jobber_Chairs_designed_by_Charles_%26_Jane_Dillon%2C_1975.jpg) and a [rear view of a task chair](https://commons.wikimedia.org/wiki/File:Office_chair_%284444288246%29.jpg) for the angle of the pan, adjustment bracket and hardware.
- [Stacking chair side views](https://commons.wikimedia.org/wiki/File:David_Rowland_40-4_Chair_with_Stack.jpg) for thin pressed shells and the location of their spreaders.
- [JCPenney Fall and Winter 1996, page 919](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/919) for two-tone spindle chairs, arch profiles, shaped spokes and ball casters.
- [Contract fabric](https://commons.wikimedia.org/wiki/File:Atlas_range_Kvadrat.jpg), [underside label](https://commons.wikimedia.org/wiki/File:Aufkleber_an_Polsterstuhl_DSCF2644.jpg), [upholstery repair](https://commons.wikimedia.org/wiki/File:Leather_chair_upholstery_by_Eugene_Pik_%282022%29_03.jpg) and [worn veneer](https://commons.wikimedia.org/wiki/File:Just-a-broken-chair_hg.jpg) for construction and wear.
