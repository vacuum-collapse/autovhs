# The second kitchen

On seed 2592 the house starts with a tape and a television. The first kitchen looks recently used. The spoon has been set down on the till roll, a cup is in the sink and the lamp under the cupboard is on. The route through the bathrooms brings the operator to a similar rental with the same cassette, date and microwave. On the refrigerator list, two purchases have been crossed out. The microwave is unplugged.

For the short kitchens, serving hatches, enormous dining rooms and cabinetry on the ceiling, see [House plans](HOUSE-PLANS.md).

## Bookmarks

These bookmarks use the original floor plans with the tape filter disabled. Select Play to continue from each view. Reduced motion can move the shot a little.

| Link | Look for |
| --- | --- |
| [2592 at 23.42 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&clean&at=23.42&paused) | Painted sage cupboards, a row of cups under the dish shelf, a wide coil range with a tea towel on its handle. |
| [2592 at 25 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&clean&at=25&paused) | The first socket, the dated paper, a glass coffee pot and the cream microwave. |
| [2592 at 94.2 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&clean&at=94.2&paused) | On the return trip, follow the cord down from the socket. |
| [0 at 25 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=0&layout=original&sequence=full&panic=0&clean&at=25&paused) | Ivory doors, brass shell pulls and a front-control range. The second kitchen reverses the plan. |
| [2595 at 24 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2595&layout=original&sequence=full&panic=0&clean&at=24&paused) | Ash veneer, two canisters near a bowl of apples and a smoked microwave window. Look for the changed worktop beyond the bathrooms. |
| [2593 at 24 seconds](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2593&layout=original&sequence=full&panic=0&clean&at=24&paused) | Enamelled slab doors and a deeper tiled splashback, with the fridge at the opposite end. |
| [2591 from the house](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2591&layout=original&sequence=full&panic=0) | The first kitchen has an uninterrupted wall of cupboards. A refrigerator takes up the end of the run after the bathrooms. |

The lake print in the living room turns up in miniature on the refrigerator postcard and under the glaze on both sides of the coffee mug. Look for the red boat and jetty. The breakfast cupboards hold printed mint tea and rolled oats cartons with separate folded tabs and stock panels. The same packets can turn up on the refrigerator and in the larder. The date on the receipt comes from the same household seed as the tape.

## Controls and layout

* `material=wood` gives ash doors and a darker top. Use `material=paint` for ivory frames, `material=tile` for white doors over a tiled wall or `material=yellow` for the older sage cupboards. Leave it on `auto` for the household's own choice.
* `density` changes the set of portable appliances and the amount of open storage. `clutter` changes the number of loose dishes, jars, pieces of paper and groceries. `disorder` changes the angles and alignment of those objects and how far the drawers and cupboards sit open.
* `cleanliness` affects spills, crumbs and residue. `age` yellows the plastics, `wear` affects rubbed edges and roughness, and `ornament` affects the accent tiles and glazing. The battens under the wall units and the hood light follow `lighting`.
* A support test reserves the sink cutout, the microwave and its dropped plug. The width and angle of every extra object have to fit a free depth and width of worktop. Dish stacks settle on nested feet, the wire cradle supports the tilted plates and the fruit solver tests the lower apples before placing another one.
* The worktop is 941 mm high. A 610 or 760 mm range breaks the run of base units when there is room. Each variation keeps the oven, both receptacles and the clear doorway in the same relation to the walk. The second visit can change the width, direction, contents and proportions of the kitchen.

## Period photographs

The models and surface patterns are original. No catalogue photographs are shipped with the project.

* [IKEA Museum, Swedish catalogue for 1996](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), pp. 106–107. The REJÄL installation shows green recessed panels, checks behind divided glass panes, a narrow terracotta splashback, the shallow shelf of dishes and two rows of cup hooks.
* The same catalogue, pp. 110–111, shows arched glazing, shallow shell pulls and exposed hinges in an ivory finish. The ash, plain white and tiled variations draw on the lighter Scandinavian cabinet fronts and steel plinths on pp. 114–117. The slim yellow detergent bottle beside the tap on page 117 inspired the straight, snap-cap variation. A second design has a waisted body with a pull stop. Both carry the same printed lemon label wrapped to their actual cross-section.
* [Sears 1993 home catalogue](https://archive.org/details/sears-home-1993), p. 1071, shows textured doors, top freezers and long reversible refrigerator grips. Pages 1086 and 1090 show a narrow 24-inch range with front switches and a wider 30-inch model with a raised backguard. Page 1102 shows the pressed steel hood, fan grille and separate lamp.
* [JCPenney Fall and Winter 1996, p. 1010](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/1010) shows the tapering control panel of the 12-cup automatic brewer, steel carafe band, grip and deep filter basket. The wide-slot toasters have a raised metal crown, vertical lever and small browning dial. [Page 1009](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/1009) gives the exposed metal pan rims and dark moulded handles.

## Verification

Run `node check-kitchen.mjs` for both visits across 784 plans and eight built rooms. It checks the full, narrow and absent ranges, four cabinet families, non-overlapping worktop placements, clear doorways, sink height, support under the appliances and lighting at the extremes. Use `node check-appliances.mjs` for the pane, controls, mains plug and reflection geometry. `node check-domestic.mjs` follows the walking route and checks the framed views. The standalone packer follows the same imports as the player.
