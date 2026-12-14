# Riverdale Borough Council

Open `?start=municipal&seed=31`. Watch the little number that comes out of the red machine. Have a look at the tickets above the old turnstile on the way out.

There are four generations of the borough's waiting hall. Each still has a working queue. The form of the building, the work carried out there and the evidence of its earlier use change together. A stop at an older counter can add a second crossing through the centre of the star.

## Tape notes

These are approximate times in seconds from a fresh start at normal speed and default settings. The clock starts on approach. A dash means the operator goes straight back to check the display.

| Start | Building | Ticket | Window | Earlier counter | Back of display | Exit |
| --- | --- | --- | --- | --- | --- | --- |
| `?start=municipal&seed=2592` | Registry | 6.78 | 23.46 | – | 37.51 | 52.25 |
| `?start=municipal&seed=130` | Registry | 6.72 | 24.01 | 44.26 | 57.36 | 71.94 |
| `?start=municipal&seed=3` | Rates office | 7.92 | 24.56 | 49.25 | 63.28 | 76.85 |
| `?start=municipal&seed=4` | Rates office | 7.78 | 26.26 | 51.78 | 66.93 | 80.96 |
| `?start=municipal&seed=13` | Records office | 7.56 | 22.57 | 44.26 | 55.24 | 70.13 |
| `?start=municipal&seed=11` | Riverside Baths | 6.89 | 26.29 | – | 40.60 | 55.03 |
| `?start=municipal&seed=31` | Riverside Baths | 6.97 | 24.14 | 47.38 | 59.53 | 73.79 |

### What to look for

* The **1938 registry** still has the original short walk on seed 2592. A second ticket hangs over the edge of the empty counter. On 130, pass under a glazed clerestory toward a curved wooden desk. Receipt 96 marks an entry in the visitors' book for October 1938.
* The **1895 rates office** has an iron and glass lantern, bands of mosaic, stencilled vaults and grouped stone columns. On 3 a carrier arrives by pneumatic tube. The older cashier's wicket has another carrier and a copy of the receipt. On 4 keep watching the tube after the carrier comes to rest. The two sides of the display agree on number 17 and disagree on the window. Try 6 for the last two digits of the council's example ticket.
* The **1967 records office** has a continuous gallery at 3.12 m. A shutter lifts under the concrete coffers. On 13, across the hall, a transfer case strapped to a trolley is already marked with the same number. Look through the folding gate at the empty place on the shelf.
* The **1908 swimming baths** retain tiles, timber trusses, patterned glass and the cast-iron turnstile. The notice announces a closure. On 31 a numbered locker key drops into the return tray. Across the hall the same number is still hanging beside the gate. Watch the second hand when the operator looks back. The two window numbers also disagree on 512.

## Generating another visit

* `weirdness=0` keeps the ordinary queue and its duplicate receipt. Higher settings can bring a moving delivery, a longer walk to the earlier counter and a change on the reverse face of the clock or sign.
* `complexity` affects the number of wings, their angles and the rise of the lantern. Six, eight and ten wings all retain an entrance and exit on opposite axes. `ornament` changes surviving glazing and clock fittings.
* `density` changes the number of waiting seats. `clutter` changes how much filing survives and `disorder` changes how neatly it sits on the shelf. `cleanliness`, `age` and `wear` can vary independently. Try `?start=municipal&seed=13&density=.1&clutter=.85&cleanliness=1&wear=0`.
* `material=auto` follows the building's finishes. `tile`, `wood`, `paint` and `yellow` override the floor. Yellow also removes the old service recesses.
* `&zoom=1` restores all planned close-ups. `&zoom=0` holds the lens wide. Append `&clean` to inspect the room without tape effects.

See [the two clocks at Riverdale](CIVIC-FITTINGS.md) for the machines, collection boxes, temporary notices, queue lanes and paused camera angles.

## Reproduction checks

Run `node check-municipal.mjs` and `node check-printing.mjs`. For a larger survey run the following command.

```sh
SURVEY=1600 HARD_MESH=1 node check-municipal.mjs 2592 3 4 13 11 31 130 127 323 520 763 512 108 694
```

The room test checks the sum of the wedge angles, desk, seat and pier clearances, the floor under the walk, the addresses of the four printed notices, the ticket and key numbers, both travel directions and every stop in both motion settings. It traces sightlines into the built room and checks a full encounter for camera jumps and clock resets.

## Photographic studies

The buildings, dates, council and printed material in the walk are fictional. Some references show older fabric photographed after 1996. The room uses original procedural models and locally packaged artwork. No reference photograph is fetched during playback.

* [Hornsey Town Hall, London](https://commons.wikimedia.org/wiki/File:Interior%2C_Hornsey_Town_Hall%2C_London_N8_%28geograph_4464259%29.jpg) informed the curved dark joinery, stepped etched bands, moulded cornices and globe pendants at the registry.
* [The stone corridor](https://commons.wikimedia.org/wiki/File:Manchester_City_Hall_Corridor.jpg), [its painted arches](https://commons.wikimedia.org/wiki/File:Manchester_Town_Hall_Corridor_%2849036494328%29.jpg) and [the cotton flower mosaic](https://commons.wikimedia.org/wiki/File:Cotton_flower_mosaic_on_Manchester_Town_Hall_floor_-_geograph.org.uk_-_1128602.jpg) at Manchester Town Hall informed the proportions, colours and small tesserae at the rates office.
* [The entrance hall](https://commons.wikimedia.org/wiki/File:Males_1st_Class_Entrance_Hall-geograph-3959169.jpg), [the turnstile](https://commons.wikimedia.org/wiki/File:Ticket_Office_and_Turnstile%2C_Males_1st_Class_Entrance_at_Victoria_Baths%2C_Manchester-geograph-3959143.jpg), [the inside of the ticket office](https://commons.wikimedia.org/wiki/File:Victoria_Baths_2008_Inside_The_Ticket_Office_%282914969487%29.jpg) and [the ticket window](https://commons.wikimedia.org/wiki/File:Victoria_Baths_2008_Ticket_Office_%282914959085%29.jpg) at Victoria Baths informed the castings, leaded lights, hardware and drawer fronts.
* [A pneumatic station](https://commons.wikimedia.org/wiki/File:Rohrpoststation.jpg), [bank tubes](https://commons.wikimedia.org/wiki/File:Bank_pneumatic_tubes.jpg) and [the installation at Schiphol](https://commons.wikimedia.org/wiki/File:Buizenpost_in_nieuw_stationsgebouw_Schiphol%2C_Bestanddeelnr_903-2339.jpg) informed the tube mouth, collars, carrier and sealing rings.
* [The National Theatre circulation space](https://commons.wikimedia.org/wiki/File:National_Theatre_-_interior%2C_view_of_circulation.jpg) informed the board-marked concrete, gallery rails, deep coffers and narrow daylight openings in the records office.
* [A 5 September 1995 office photograph](https://commons.wikimedia.org/wiki/File:Novell_interior_and_outside_of_window_exterior_Florham_Park_New_Jersey_office_--_5_September_1995.jpg), [a monitor rear](https://commons.wikimedia.org/wiki/File:Back_of_SHARP_14M-132C_Digital_RGB_monitor_%2816429258806%29.jpg), [a desktop PC](https://commons.wikimedia.org/wiki/File:Compaq_Prolinea_4-66_and_151FS.jpg) and pages 89 and 163 of the [1996 IKEA catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) informed the office equipment, seating and filing cases.
