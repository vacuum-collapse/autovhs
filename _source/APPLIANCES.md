# The mains clock

[Enter the house](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592) and watch the clock below the television. In the kitchen, the microwave has exactly the same fault. Both displays flash twelve with the same phase. On the way back something is missing from the wall socket.

The appliance studies below use the original layouts. The same models also appear in the [other households](HOUSE-PLANS.md).

| Direct entrance | Cabinet and controls |
| --- | --- |
| [2592 · first kitchen](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=25.9&clean&paused) | Porcelain finish, white perforated inner door and printed membrane strip |
| [1 · walnut](https://vacuum-collapse.github.io/autovhs/?start=house&seed=1&layout=original&sequence=full&panic=0&at=25.9&clean&paused) | Wide cabinet with wood veneer and a dark glass door |
| [7 · smoked glass](https://vacuum-collapse.github.io/autovhs/?start=house&seed=7&layout=original&sequence=full&panic=0&at=25.9&clean&paused) | Smaller cabinet and recessed tinted glass |
| [2592 · second kitchen](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=94.82&clean&paused) | The plug is beside the oven and every segment of the clock is on |

The cabinet drives the door opening, membrane size, clock position, feet, vents and cable origin. The outer pane reflects the actual room. Its angle changes as the camera moves. The shielding mesh, enamel, grime on the touch surface and ageing plastic respond differently to light and upkeep. The route back reuses the appliance choice and moves the cable and plug onto the counter. The clock switches from the blinking oscillator to a steady red 88:88.

## Period study

The [1993 Sears Home catalogue](https://archive.org/details/sears-home-1993/page/1084/mode/1up) and [the following page](https://archive.org/details/sears-home-1993/page/1085/mode/1up) give the size ranges, proportions and finishes. Photographs of a [Quasar](https://commons.wikimedia.org/wiki/File:Quasar_Limited_Edition_Microwave.jpg), a [Panasonic](https://commons.wikimedia.org/wiki/File:Panasonic_The_Genius_Microwave.jpg) and a [Samsung](https://commons.wikimedia.org/wiki/File:Samsung_RE_738TC_01.jpg) show the window seals, key graphics and release catches at a larger scale. The models combine observations from several appliances. All the geometry and printing are generated locally.

## Verification

Run `node check-appliances.mjs` to check clearances across cabinet sizes, probe the door, plug, clock and work surface on both visits, and test the reflected view in rotated panes. Run `node check-domestic.mjs` for repeated-room layout and camera clearance. Try `python3 -B art/stills/render.py house 2592 25.9,94.82 clean 1120 /tmp/ntw-kitchen` to compare both visits without the tape transfer.

## The television cabinet

[Seed 2592](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=7.92&clean) has a grey 27-inch set with a cylindrical tube. Watch the little green channel number and the light on the tape deck. As the motor starts the operator crouches to see what the machine is loading. The title is readable [just before the flap closes](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=9.18&clean&paused). The cassette is dated 18 October. The camera still thinks it is Thursday the 17th.

[Seed 1](https://vacuum-collapse.github.io/autovhs/?start=house&seed=1&layout=original&sequence=full&panic=0&at=8.24&clean&paused) pairs the wider stereo set with a compact deck. [Seed 16](https://vacuum-collapse.github.io/autovhs/?start=house&seed=16&layout=original&sequence=full&panic=0&at=8.61&clean&paused) has the older wood cabinet, a single side grille and a bank of channel selectors. Each family keeps its equipment on the second visit. The second screen shows snow and the cassette reappears on the shelf in furnished rooms.

The CRT mask follows the actual curve of the tube on both axes. The cabinet renderer opens a wider view for this glass. Each screen pixel projects its own reflected ray back through the recorded room. Close reflections use a depth estimate of 5.2 metres for parallax. Individual lamps, a little dust, a rolling exposure bar and the display's own scan rhythm remain visible in the clean picture.

The cassette is 188 × 103 × 25 mm. It moves into a slot in the pressed steel deck and then descends 20 mm. The hinge, moulding, lettering and shadow follow the same clock as the loading motor. The flat top shelf and cabinet sides support the screen, equipment and recordings. The remote lives on the coffee table.

### Visual references

* The [1993 Sears equipment pages](https://archive.org/details/sears-home-1993/page/1028/mode/1up) supplied the receiver layout, component widths, tuning displays and several bookshelf speaker arrangements.
* [Pages 1043–1045](https://archive.org/details/sears-home-1993/page/1044/mode/1up) show the jog dial, control groups, audio and video jacks, memories, feet and slot proportions of contemporary VHS decks.
* [Pages 1052–1054](https://archive.org/details/sears-home-1993/page/1053/mode/1up) give the cabinet sizes for small, standard and large colour sets. [A close view of a curved tube](https://commons.wikimedia.org/wiki/File:Sony_KV-32S42.jpg) shows the lower speaker casting and deep reveal. [A back panel](https://commons.wikimedia.org/wiki/File:Sony_portable_90s_TV_rear_info_with_BEAB_Approved_(i).jpg) shows a typical injection-moulded case.
* Photographs of an [Akai](https://commons.wikimedia.org/wiki/File:Akaivs37.jpg), [Blaupunkt](https://commons.wikimedia.org/wiki/File:Blaupunkt-videorecorder.jpg) and [Metz](https://commons.wikimedia.org/wiki/File:Metz_VH48_v2.jpg) clarify the front relief, upper ventilation, labelling and control size. These photographs are useful for construction details even where the exact model year differs.

Run `node check-television.mjs` to trace the curved tube on all three sets, verify the folded glass view and check the flap and cassette clearance through the complete load. The paired `node check-domestic.mjs` traces the operator's line of sight to the clock after the tape settles.
