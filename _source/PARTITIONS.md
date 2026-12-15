# Connecting offices

On a long walk, each new office wing can have a subdivided plan. In Tape settings, **Office plan** can keep the earlier passages, mix generations or favour adjoining rooms. Every crossing uses the same physical path in live playback and when opening a bookmark.

| Setting | What to expect |
|---|---|
| `layout=linked` | Select a floor plate divided into irregular bays in the ten office families. A passage can run sideways, visit a spur, double back, or take an open way between columns. |
| `layout=original` | Use the earlier plans. Leave the key out to mix both types according to the seed and complexity. |
| `drift=0` to `1` | Move from the survey line towards a freer walk. A wall, hatch, inner column or piece of furniture limits the available space. |
| `hue=red`, `blue`, `green`, `plum`, `apricot`, `gold`, `aqua` | Order a coordinated palette. By default the seed makes a choice, usually retaining the ordinary materials. `neutral` keeps the original range. |
| `colour=0` to `1` | Control how much of the dye order is used. At zero the old colours survive. Changing this does not change walls, seats or the walk. |
| `classic=1` | Clean, empty, yellow. The service window equipment, moving leaves and spare furniture stay out of these passages. |

## Samples from the survey

* [Meadow green](https://vacuum-collapse.github.io/autovhs/?start=columns&seed=4&layout=linked&hue=green&cleanliness=.94&wear=.24&clean) has a matching banker's lamp under old fluorescent fittings. The empty space between columns is part of the arrangement.
* [Claret](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=2592&layout=linked&drift=.94&clutter=.8&hue=red) follows a 73 metre route through the service counters. Listen around 45 seconds. One wired pane is on a different track at the next view. Compare the [shorter route through seed 19](https://vacuum-collapse.github.io/autovhs/?start=reception&seed=19&layout=linked&hue=blue).
* [The step in the sitting room](https://vacuum-collapse.github.io/autovhs/?start=enfilade&seed=2590&at=16&clean) uses a timber threshold with a brass protector. The [Paris apartment](https://vacuum-collapse.github.io/autovhs/?start=enfilade&seed=2588&at=9&clean) has a pale stone sill. The camera checks the step and slows briefly.

## How the plate is generated

The graph in `dist/lease.js` starts with unequal spans on a 50 mm module, reserves the entry and exit, links every bay and solves for several prospective walks. Alternative openings, a returning spur, half-height screens and exposed structural posts are site choices. The selected openings become both the masonry and the navigation constraints. The door casing, continuous ceiling moulding, timber shelf, wire-reinforced glass and recessed metal guide rails are separate parts. See [the ceiling fittings](CEILING.md).

The window event selects a service counter with a view from the route. It favours one that becomes visible again. A leaf slides behind its matching pane and settles against the stop. Both stay inside the jambs. The camera can look back at the second sighting without zooming. Sound travels through the remaining aperture.

The dye book draws on the coordinated greens, blues, roses and dark reds in the [1993 Sears Home catalogue](https://archive.org/details/sears-home-1993), especially the displays and samples on pages 21–26 and 112–115. Wall ink, carpet, trim and paint have individual reflectances. A ray that returns from a coloured wall can tint another surface. White ceilings, bulbs and printed stock keep their original materials. The bell cart carries cases based on the 1995 Argos sets around pages 472–476. A tray holds matching soft, rigid or pilot cases, with webbing, latches, hotel tags and railway labels. Its four castors, rolled edge and continuous bent tubing are modelled in metres.

## Checks

Run `node check-lease.mjs`, `node check-contracts.mjs`, `node check-luggage.mjs` and `node check-ceiling.mjs --mesh` to check the layouts, clearances, dye selection, shutter travel, packed loads and installed lights. The route drawings from `art/stills/lease-maps.mjs` show the walk in red.

## The last appointment

A new tenant takes whichever bays were fitted out together. Adjacent offices often share laminate and chairs. The circulation pattern determines whether a particular counter faces a row of seats or a back office. An open span is more likely to carry the same work into a neighbouring bay. A partition or door makes a change of department more likely. The six uses are cash counters, typing, public waiting, hearings, meetings and training. One building may have several uses or the same lesson on every floor.

`layout=linked` always selects the generated plate in the ten common office families. `layout=original` retains their earlier routes. Mixed walks choose both. `consistency` controls how often a department continues. `density` changes the fraction of occupied bays and the number of stations to try in each. `clutter` changes the removable personal and desk items. `disorder` changes angles, gaps, seats and the position of tethered pens. `weirdness` controls the chance of a monitor changing as you pass. The classic preset stays empty.

In the worker, `dist/office-zones.js` reserves each station against walls, posts, notices, the approach to each door, outlets, cables, the older props, shelving and both the running and the walking paths. The debris solver takes the remaining floor. `dist/zone-light.js` finds the strongest visible ceiling panels from each object, checking its rays against solid walls. Each lit instance adds two panel records, the four circuit contributions and one tube programme to the usual 28 floats. A disrupted circuit dims its own light and the reflection on a curved monitor or a polished leg. Penumbrae vary by support footprint. The original sale hall still uses 28 floats per item.

### A screen to watch

During ordinary playback the screens keep running whether the operator notices them or passes by. The two studies below include a deliberate close look using `sequence=full`.

* The visitor book is dated 17 October 1996. A wristwatch, message pad and the training film's catalogue number repeat 402. In [office 1](?start=offices&seed=1&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&sequence=full&at=25) it takes the computer less than three seconds to find the last record. Watch the light bounce onto the keyboard when the room goes dark.
* In [columns 6](?start=columns&seed=6&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&sequence=full&at=53), the training tape begins around 56.35 seconds. The film shows the actual route about a metre and a half ahead, before this tenancy. The second camera records only the architectural mesh, with the older fixtures still in place. Press **M** to hear the indexing and the training film's damaged soundtrack.
* One set can trigger per lease, selected by its visible angle and time in shot. The teal appointments screen, the two states of the amber terminal and the staff training title are original graphic plates. The tube shape, clipping, spill, interrupted vertical lock and the actual picture from the corridor run in the display shader. A quiet sideways look does not stop the walk. Panic suppresses the glance. Only the upper end of the zoom slider introduces a close-up.

Run `node check-stations.mjs`, `node check-tubes.mjs`, `node check-office-audio.mjs` and `node check-lot-clerical.mjs`. These cover furniture clearance, running, transfers, screen and audio marks, interaction with manual looks and the individual [desk and chair models](LOT-CLERICAL.md).
