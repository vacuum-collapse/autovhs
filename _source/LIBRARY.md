# Reference Library

Open `?start=library&seed=2592`. The vestibule opens onto the returns desk after closing. Watch from the ramp as the desk lamp comes on below. The operator looks back into a glazed office that should be on the ground floor. A route over the original entrance leads to a second index desk, then down a service stair and into the next part of the continuous walk.

Other seeds lead to [three more Riverdale libraries](BRANCHES.md). Use seed 15 for the reserve store, 11 for the covered court or 4 for the glazed crossing and Friday's newspaper.

## Tape notes

Times are approximate normal-speed playback. The sound and the moving geometry share encounter clocks triggered by the walk, so a change of approach cannot separate a sound from its source.

| Take | Return hatch | Reading light | Ledger | Last stair and exit |
| --- | --- | --- | --- | --- |
| `?start=library&seed=2592` | 5.04 s | 36.28 s | 67.44 s | 91.60 s |
| `?start=library&seed=13` | 4.65 s | 36.85 s | 65.94 s | 90.93 s |
| `?start=library&seed=19` | 4.63 s | 33.72 s | 63.24 s | 88.71 s |

On 2592 the opening metal flap starts moving at about 5.8 s. The survey book slides out and comes to rest in the tray. Check the accession number. A glance up at 26–28 s takes in a circular leaded roof light. A second book return appears around 47 s. At 55 s the landing opens onto a parquet bridge. About 71.1 s into the tape the desk stamp presses once. The date on the circulation slip is one day later than the date on this tape. Both descending landings claim to be the ground floor.

The quieter route on lower weirdness settings keeps the slip static and can omit the second machine. Setting `weirdness=1` favours an extra copy behind the glass and a further ground-floor sign high above the reading tables. The date stamped on a book belongs to the fictional events of 17–18 October 1996. Returning to the library hours into a recording does not rewrite it.

## Survey

A 25 by 50.4 m footprint contains roughly 95 m of walking. The same horizontal coordinates occur twice at both crossings. The route distance resolves whether the walker is on a bridge, is underneath the bridge, or is on the winding ramp. The outer rail and the inside curb follow the actual gradient. The first landing is 19 or 20 risers above the foyer. Seven to nine steps lead to the bridge. Three independent flights bring the operator back down through the original 26 to 29 risers.

A separate stream from the floor plan packs each edition, shelf and drawer. The last leaning volume has a real bearing edge, with the lean limited by the free length left on the shelf. Individual bindings include title bands, shelf labels and gilt lines. The brass return flap has its own hinge and clearance past the book. The ruled leaf turns by a changing arc length and casts a travelling shadow on the pasted slip. A desk lamp's emerald shell, lining and pull chain are separate parts. The aluminium clocks share the waiting hall's quartz movement.

| Setting | Effect in this room |
| --- | --- |
| `complexity` | Changes the number of cases, the vault, lateral gallery width, the depth of the reading room and provision of the high gallery. |
| `ornament` | Changes the vault height, balustrade pattern, panelling and number of high lamps. |
| `density` | Controls the ratio of open to shuttered cases, reading tables and the returns trolley. The three story positions keep their essential furniture. |
| `clutter` | Fills bookshelves and supplies paper bundles, book piles and cardboard archive trays. |
| `disorder` | Changes the number and depth of pulled drawers, the rotation of chairs, the spread of paperwork and how far end volumes lean. |
| `cleanliness`, `age`, `wear` | Affect surface dirt and sheen, fading of plaster and bindings, and the number of failed bulbs independently. |
| `lighting`, `bounce` | Set the available light and reflected spill without removing the timed desk-lamp cue. |
| `material` | Retains the stone finish by default. Wood, paint or yellow finishes can be selected. The bridge keeps its woven-block parquet. |
| `weirdness` | Adjusts the chance of an out-of-place return cabinet and sign, and enables the extra date when above 0.24. |

## Visual references

These were studied outside the project. Every model, surface, lettering arrangement and movement here is generated locally. No reference photograph is bundled, fetched at runtime or used as a texture.

- The [IKEA Museum 1996 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) includes brushed aluminium clocks on page 142, room-height modular shelving on 264, desk and drawer construction on 291 and adjustable office chairs on 293. The task chair's dark five-spoke base and separate blue pads distinguish the staff desk from the older reading tables.
- The [1983–84 catalogue photograph](https://commons.wikimedia.org/wiki/File:Card_Catalog_1983-84_%286987807222%29.jpg) shows the placement of drawer labels and sectional signs. The [Muskiz library's 1987–95 files](https://commons.wikimedia.org/wiki/File:Cat%C3%A1logo_de_la_biblioteca_de_Muskiz_%281987-1995%29.jpg) show the mix of coloured cardboard boxes, cream index slips and staggered dividers. [Manchester's older wooden catalogue](https://commons.wikimedia.org/wiki/File:2010_ManchesterUK_4467481711_card_catalog.jpg) shows the raised legs, bail pulls, retaining rod heads and the nearby wooden floor.
- A [stamped date-due slip](https://commons.wikimedia.org/wiki/File:Library_date_due_slip.jpg), [1990s library loan record](https://commons.wikimedia.org/wiki/File:WPL_due-date_slip_%28Journey_through_Genius_William_Dunham%29_1.jpg) and [1975–2001 record tipped into a book](https://commons.wikimedia.org/wiki/File:Library_check-out_card_%281975-2001%29_in_Spinozas_Korte_verhandeling_van_God%2C_de_mensch%2C_en_deszelvs_welstand_-_KB_75_G15.jpg) informed the ruling, uneven strike-throughs, changing ink colours and occasional upside-down impression. Dates and catalogue numbers in the game are fictional.
- [Pressed glass and a brass pedestal](https://commons.wikimedia.org/wiki/File:Bankers_lamp_by_Rob_Pongsajapan.jpg), [the weighted bead chain](https://commons.wikimedia.org/wiki/File:Bankers_lamp_by_Melanie_Tata.jpg) and a [steel book trolley](https://commons.wikimedia.org/wiki/File:Book_cart_from_Poland.jpg) informed the lamp knuckles, rolled edges, folded cheeks and different wheel diameters.
- The [Literary and Philosophical Society of Newcastle](https://commons.wikimedia.org/wiki/File:Literary_and_Philosophical_Society_of_Newcastle.jpg) shows upper stacks behind a crossed balustrade and the radial leading of its roof lights. The [Bodleian stacks](https://commons.wikimedia.org/wiki/File:Books_in_the_Bodleian.jpg) and [catalogued shelf spines](https://commons.wikimedia.org/wiki/File:Different_types_of_books.jpg) show how colours, labels and bindings vary. These photographs of surviving fittings are additional construction references, distinct from the period documents above.

## Verification

Run `node check-library.mjs 2592 13 16` to test both walk directions, reduced motion and extreme profiles. Prefix the command with `ALL_MESH=1` to build every finish variation and ray-test physical support, shoulder clearance, sightlines and the flap travel. The renderer can generate a clean contact sheet with `python3 art/stills/render.py library 2592 5.25,8.81,26.61,38.67,48.2,55.38,66.84,71.73 clean 704 /tmp/library`. The additional room modules work in the existing offline packer without external assets.

