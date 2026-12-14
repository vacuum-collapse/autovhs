# Borough Disposals

The public auction catalogue lists contents from recently cleared offices, two council estates and a school. Both ends of the building have a collection point. The staff have left the microphone on.

## Finding the aisle

* [Lot 417](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=417&density=1&clutter=.88&disorder=.94) fills the building. At about 10 seconds look at the filing cabinet. A parcel shifts. At 51 seconds listen to the announcement with **M**. At 123 seconds, look at the notice in the second aisle. The walk reaches the gallery at about 154 seconds.
* [Lot 218](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=4) turns left before doubling back through a shorter run.
* [Lot 649](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=2592&complexity=1&drift=.94) takes the camera along a different succession of transfer lanes.
* [After clearance](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=417&density=0&clutter=0) leaves just the repeated cabinet and the package. The exit and the roof still occupy the same places.

## The loads

Each half of the hall is 1,212 metres long. A seed sets the column finish, glass roof lights, warmth, dead lamps, aisle numbers, clearance lots, turning points and cross-aisle choices. A bounded collection of distinct stacks is settled in the builder. The stacks repeat across a grid with different orientation, colour, light levels and gaps. One pair deliberately repeats down to the upholstery and the printed stock. Only the tag is different.

A possible placement is swept vertically against the individual solids already present. The search clips edges of both bodies to their shared contact, including the contacts of a leg and the supports underneath a seat. If the object is precarious, a short search around its principal axes can find a stable lean. The resulting weight and moment must be supported by all the objects below it. The calculation works top to bottom. A candidate is rejected if its support polygon or the load limit of any object fails. This approximates settling rigid items before the shot. Fabric does not compress and impacts are not simulated on every video frame.

The worker bakes shadows of neighbours, two model-space contact areas per item and floor contact prints. Three detail levels share a transform buffer with frustum tests, per-item distance limits and a separate lens setting for zoom. Beyond the walking area large groups become silhouettes measured from their actual stacks. A quarter-kilometre of individual chairs and seams need not be sent to a distant pixel.

See [office furniture](LOT-OFFICE.md), [upholstery](LOT-LOUNGE.md) and [small goods](LOT-SMALL.md) for the construction studies. The glass uplighter, adjustable arm lamp, ceramic pair and green desk shade use proportions and construction observed in the [1993 Sears Home catalogue](https://archive.org/details/sears-home-1993), pages 318–324. The models and printed plates are original work.

## The same solver in smaller rooms

In office passages a broken ceiling tile can leave plaster, glazing and thin laths. Folders and binders can collect by a copier. Upright clocks and books can come to rest above other objects. A room reserves a set of convex areas, the types of stock, the source of the damage, a ceiling and a local seed. The worker further excludes walls, furniture, live walking lines, shelving, cables and earlier piles. The sparse office instance path and the kilometre hall use the same object and contact model.

The **Rubble** slider or `rubble=0…1` controls the broken material. **Clutter** governs loose possessions. **Furniture** governs the larger loads. **Disorder** allows larger angles and attempts to upend or lean things. **Cleanliness** governs the soil on the surfaces. The freshly cleaned preset clears rubble, while classic yellow excludes the whole collection.

## Verification

`node check-overflow.mjs` walks the reserved envelopes, sweeps compound solids, checks load paths and exercises the zoom and instance transfers. `node check-debris.mjs` tests individual fragments, piles, stock variation, clearances and pristine controls. `node --expose-gc check-resources.mjs 8 417 overflow` accounts for the room and instance buffers and checks their release. Frame stills use the same WebGL commands under Mesa GLES.

## The things that fall out

A drawing board loses set squares and a 30 cm rule. A coat hook can leave a nylon day pack with shoulder straps, a separate front pocket, two zip pulls and a stitched space badge. Chalk breaks into three sizes. A felt blackboard rubber has a wooden handle. Three different exercise books, a marked maths page and a bicycle pencil case use printed inserts. One printed pupil name also occurs on the house paperwork. The shape and colour references are the [1995 Argos catalogue](https://archive.org/details/argos-spring-summer-1995), printed page 506. The broken rim sections, handles and two broken mug bodies refer to the domestic ware on pages 340–344. The models and artwork were made for this project.

The broad collision shapes are deliberately conservative around fabric. A final test now measures contact points against triangles from the actual close-up models, on both sides of each contact. A book resting on a false step in the compound approximation of a raked chair back fails this test. The mesh and plane calculations are reused across all instances of that model. Try `node check-contact.mjs` to reproduce this case.
