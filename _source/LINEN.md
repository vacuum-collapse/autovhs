# Westcross Linen Service

Follow [machine 17](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&zoom=1&panic=0&score=0) from the doorway. Press **M** for the mechanical sounds. Leave the picture wide with `zoom=0` or use `zoom=1` for the close views below. The same shift also runs with the default camera settings.

## Three visits

- [7.83 seconds](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&zoom=1&panic=0&at=7.83&clean&paused) shows a full basket. Find the selector set to spin and the date on the electrical inspection. Press Space. The operator looks up to check the lock lamp, then recoils when the basket reverses.
- [The safety poster](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&zoom=1&panic=0&at=14.4&clean&paused) is just beyond the idle extractors. The cart behind the window is on the other side of a clean divide. Look for its sewn Westcross tag.
- [The second wash](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&zoom=1&panic=0&at=68.9) begins with a longer view from the threshold. On this visit the operator takes the glazed aisle and checks the load through the window as they pass.
- [The dry run](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&zoom=1&panic=0&at=176.46) is silent. The same door now frames an empty, stopped basket. If the operator misses a stop during a sprint, the room waits for the next completed look.

## Construction

The fixed door has a dished transparent lens, inner seal, rolled lip, two hinge blocks and a latch. A rectangular annulus in the face of the extractor exposes the perforated steel basket and the three lifters. The glass draws over the contents after opaque surfaces, with shallow marks on the stationary lens. The tile glaze slopes towards each grout line. Wet areas use a tighter reflection of the real room.

Five lengths of linen turn through the actual opening. The edges between them curve through the drum with depth. Each towel has its own moving weave and borders. Gravity compresses the load during the mechanical coast, then relaxes it briefly on the short reverse. Restarting at a bookmark uses the tape time and the same continuous angle. The final dry visit collapses the fabric out of view and leaves the empty drum still. The player runs no cloth simulation between frames.

Two fascia types fit the lower case. The period selector knob sits directly against the printed ticks. The replacement panel has a dark display with four illuminated digits on a live machine. The switch caps and indicator lens have actual depth. Each piece of the case retains the light level of its own circuit. In the folding room, the towel piles use variable sizes, three compressed layers per towel, woven edge bands, changing stock and slight misalignment. The scene uses the same `density`, `disorder`, `wear`, `age` and `cleanliness` settings as the rest of the walk.

## Visual sources

- [Commercial extractor](https://commons.wikimedia.org/wiki/File:Milnor_commercial_washing_machine.JPG) for drum proportions, hinge axis and offsets at the latch.
- [Seven Dials launderette, Brighton](https://commons.wikimedia.org/wiki/File:Coin-operated_washing_machines_in_Seven_Dials_Launderette_%26_Dry_Cleaners%2C_Brighton.jpg) for the machines in a row and position of service plates.
- [Early 1990s laundry](https://commons.wikimedia.org/wiki/File:Anna_Menken_in_the_early_90s.jpg) and [the former Semmelweis laundry](https://commons.wikimedia.org/wiki/File:Semmelweis-Frauenklinik_interior_04.jpg) for finishes and working spaces.
- [Sears 1993, p. 1130](https://archive.org/download/sears-home-1993/page/1130.jpg) for contemporary printed panels, pointer knobs and dark lenses.

The references informed the models. The equipment, Westcross labels, posters, carton artwork and fictional Norfield brand are original. `art/equipment.mjs` draws the transfer layers. The four posters and six carton prints were generated for this room. The combined sheet lives in `dist/print-wash.webp`. It loads only when this space is prepared and travels in the standalone file.

## Verification

Run `node check-basket.mjs` for the real basket clearances, loaded and dry sight lines, pilot switch, press sheets and depth passes. `node check-laundry.mjs` follows eight seeds through all three visits at normal and reduced motion. It checks floor clearance and sight lines to the lamp and load through the actual panes. `node check-laundry-audio.mjs` checks the audio clock.

## The finishing line

On [the long route](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=4&zoom=1&panic=0&score=0&at=23), look above the first ironer for a number last seen on a washer. In the high rooms the travelling bag pulls at its webbing before swinging back. The trolley can be heard rolling over a joint in the overhead rail. Try the same walk with sound turned on partway through.

The generator lays out one to four bays after the sorting tables, each with its own floor plan, ceiling, openings, gantry pitch and lamp positions. It selects a continuous line between columns, reserves the operator's swept path and then fits presses, carts and wire cages. Some routes turn back on themselves. The low passages leave room for extraction ducts. Bags hang only in the tall halls. The two sides of the divide have different cart loads. Each dense load combines a photograph-like fabric print with a mesh pressed against the open wire and separate folds rising above the rim.

`layout=original` returns to the small laundry. `layout=linked` adds the processing floor on any seed. Seed 2592 retains the short route by default. [The same machines with three adjoining bays](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=2592&layout=linked&complexity=1&density=1&weirdness=1&zoom=1&panic=0&at=35) show the effect of a denser fit. `complexity` changes the number of bays. `density` alters the amount of plant. `disorder` changes the placement of loose stock.

References for staging, dimensions and materials include [the sorting line](https://commons.wikimedia.org/wiki/File:Industrial_laundry_sorting.jpg), [the exit from a linen press](https://commons.wikimedia.org/wiki/File:Industrial_laundry_linen_press,_exit.jpg), [a feeder](https://commons.wikimedia.org/wiki/File:Jensen_Supercentro_feeder.jpg), [ironer-folders](https://commons.wikimedia.org/wiki/File:Ironer-folders.jpg) and [an extraction duct](https://commons.wikimedia.org/wiki/File:Industrial_laundry_dryer.jpg). The game contains original geometry and two original fabric prints.

Run `node check-linen-plan.mjs 960` to check seeded paths, walking and running clearance, stock placement and lamp heights. The 1,920-case run generated 1,557 extended laundries with 1,515 distinct plans and 1,192 route patterns. The closest sampled walk was 0.536 m from an obstacle. `node check-sling-audio.mjs` checks the conveyor clock against the moving load.
