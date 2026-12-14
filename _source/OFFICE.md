# Extension 402

A red office phone rings down a blind aisle. Its lead ends in a loose modular plug, with the torn jack lying beside it on the carpet. A second call follows the operator down the aisle. On some visits the operator leans into a vacant workstation to check the line.

## Where to look

[Listen from the cross aisle](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&at=10). This opening follows the cubicles with a branching passage. Both the approach and the line state depend on the simulation clock, so a bookmark reproduces the call.

| Unfiltered frame | Detail |
| --- | --- |
| [23.5 s](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&clean&at=23.5&paused) | The red receiver, coiled flex and a message lamp at the side of the dial. |
| [26.01 s](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&clean&at=26.01&paused) | Look for a number on the loose cover. |
| [39.86 s](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&clean&at=39.86&paused) | A vacant desk under a call register. |
| [40.93 s](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&clean&at=40.93&paused) | The last line on the curved tube reads NO CARRIER. |
| [41.28 s](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=2592&clean&at=41.28&paused) | The terminal reports the new connection. |

[Seed 35](https://vacuum-collapse.github.io/autovhs/?start=extension&seed=35&at=36) turns towards the other bank. [The original phone walk](https://vacuum-collapse.github.io/autovhs/?start=phone&seed=2592&at=21) keeps its original timing. `start=cubicles` selects that same walk. The terminal inspection can also occur on a later return to cubicles. It is absent from the first prologue and the classic empty tape.

## Construction

The desktop set has a raised number plate, a sloping keypad with period lettering, separate cradle plungers, a contoured receiver with screw-on caps and a helical cord formed around a settled curve. Some incidental phones have slipped off the cradle. In the main aisle the black lead has a separate flat jacket and the jack exposes terminals, two torn wires and a labelled cover. The lens uses the same ring clock as the sound.

A tapering 15-inch CRT sits on a tilt swivel above a low desktop enclosure. The bezel surrounds convex glass. The reflected keyboard bank, dust, scan lines and overhead lights shift with the view. A diskette flap, optical tray, 101-key layout, two-button mouse and cable routes distinguish the individual parts. The worker ranks the desks by visibility from the actual walk. The occupied line gets full geometry. Far keyboards retain the same legends in strips of keys.

The `age` control changes the shift towards yellow in the moulded plastic. `wear` polishes the buttons. `cleanliness` affects dust and staining independently. `clutter` changes the loose forms and files. `disorder` changes how these sit on the worktop and how far the mouse has been moved. The dividers, phone, computers and story props remain part of the cubicle layout. The extension number appears on the phone, cover, forms and terminal.

## Reference study

Photographs and catalogue scans were inspected outside the project. Every mesh and printed surface is generated locally. No reference images are included in the player.

| Sources | Construction details |
| --- | --- |
| JCPenney Fall/Winter 1996, [p. 769](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/769), [p. 770](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/770) and [p. 771](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/771) | Visible glass smaller than the nominal diagonal, pale plastic cases about 37 cm wide, air grilles, recessed adjustment switches and desktop enclosures about 42 cm wide and 11 cm high. |
| [1996 IKEA catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), Swedish edition pp. 87 and 290–291, and JCPenney [p. 914](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/914) | Separation of the mouse mat, keyboard, binders and case on a work surface. |
| [IBM two-button mouse](https://commons.wikimedia.org/wiki/File:IBM_PS2_hiiri.jpg), [desktop and peripherals](https://commons.wikimedia.org/wiki/File:IBM_Aptiva_2144-M51.jpg) and [a 486 with a Samsung 4Ne](https://commons.wikimedia.org/wiki/File:IBM_Aptiva_486_com_monitor_Samsung_4Ne_e_impressora_Epson_Stylus_Color_480.jpg) | Tapered rear housing, swivel foot, split between the mouse buttons and tower-era drive bezels. |
| JCPenney [p. 762](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/762), [p. 765](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/765), [p. 767](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/767) and [Western Electric 2500](https://commons.wikimedia.org/wiki/File:AT%26T_push_button_telephone_western_electric_model_2500_dmg_black.jpg) | Handset grip and caps, PRS and WXY legends, clear number window, dark key wells, message lens and polished red plastic. |
| [Plug and socket](https://commons.wikimedia.org/wiki/File:Photo-RJ11-MF.jpg), [switch plate](https://commons.wikimedia.org/wiki/File:Phone_switch_plate.jpg), [compact socket](https://commons.wikimedia.org/wiki/File:Compact_Socket.jpg) and [surface jack](https://commons.wikimedia.org/wiki/File:Telephone_jack.jpg) | Small brass blades, flat cord, cream shell, terminal screw rows and exposed coloured wires. |
| [1992 workshop folder](https://commons.wikimedia.org/wiki/File:CICnet_Gopher_Workshop%2C_August_1992%2C_Ann_Arbor%2C_Michigan%2C_binder_closeup.jpg), [1997 meeting desk](https://commons.wikimedia.org/wiki/File:C%2B%2B_Standards_Committee_meeting_-_July_1997_London_-_Monday_study.jpg) and [lever-arch file](https://commons.wikimedia.org/wiki/File:Lever_arch_file.jpg) | Spine inserts, paper overhang, finger rings and punched stock. |

## Checks

`node check-office.mjs` measures the geometry at three distances, validates the handset and cable triangles, samples both handed routes and verifies sight lines to the glass. It checks the original phone cue times separately. `node check-openings.mjs` covers the shuffled opening deck. `node --expose-gc check-resources.mjs 8 2592 extension` tests the sliding room window and late mesh deliveries.
