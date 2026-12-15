# Behind the next door

A school can continue into a library, a covered pool or a long line of classrooms. A hotel can share a wall with a ferry terminal. Take another route out of the same hotel and the doors can lead to banqueting rooms, a laundry or a glass bridge.

## Walks to try

* [Paris, seed 11](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=11&panic=0) visits four linked sections before leaving. A new suite can lead to a second office, a private flat, or several more rooms in a row. The same house key determines the oak, stone and daylight.
* [Paris, seed 5](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=5&panic=0) leaves through the records office. [Seed 44](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=44&density=1&clutter=1&panic=0) doubles back on the way out.
* [The house, seed 584](https://vacuum-collapse.github.io/autovhs/?start=house&seed=584&panic=0) passes through a bathroom and a narrow office floor. In the rooms beyond, a domestic kitchen and a sorting office share a doorway. Follow the hinges to see which way up the cupboards hang.

## Neighbours

`dist/districts.js` draws from six families of buildings. Each family has four groups of rooms that tend to appear together. The type of building, the use of the previous room and the recent history all affect the next room. Separate random streams choose the itinerary and build the rooms. Changing the amount of furniture leaves the destinations alone.

Most wings run directly into one another. Occasionally a passage takes on the incoming building’s floor, partitions, fittings and light. The boundary can run askew through several parallel rooms. A locker, hotel door, worktop, pinboard, stack of mail slots or set of service pipes from each wing occupies one side of the same opening. Sometimes one is inverted. The route through stays clear.

The operator shares a single clock for deliberate stops, glances and zooms across all the rooms. The next opportunity comes after a pause of roughly 36 to 49 seconds. The recording can go much longer between them. The equipment has its own timing. It can start up before it becomes visible and keep running after the operator has passed.

## Tape settings

**Consistency** changes the length and composition of a wing. **Mixedness** changes the likelihood that another use intrudes. Start in [a Parisian apartment with maximum consistency and zero mixedness](https://vacuum-collapse.github.io/autovhs/?start=enfilade&seed=12775&consistency=1&mixedness=0) for a longer visit. Even the longest chains have an exit after four sections, typically a two to three minute walk. Some visits end after just one suite.

Choose **Original** under **Floor plan** to follow the earlier itinerary. Seed 2592 also keeps its familiar opening. Older camera studies can request `&sequence=full` to include every directed cue.

## Checks

Run `node check-districts.mjs` inside `_source` to exercise each starting point, the thirty ordered changes of family, the finite window of upcoming rooms and the exits from both apartment starts. `node check-passages.mjs 2400 30` also tests the open connections, shutters and actual triangles traversed at walking and running pace.
