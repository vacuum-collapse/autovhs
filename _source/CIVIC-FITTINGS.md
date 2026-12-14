# The two clocks at Riverdale

The municipal hall is still one of the continuous walk’s four civic buildings. The visitor takes a number in 1996. A second slip has already reached the far side of the glass.

## Watch the take

These links start on a paused frame. Remove `paused` to keep walking or `clean` to see the tape. `zoom=1` allows the operator’s original close-ups. The timings are measured from the start of the named room.

| Query | In the frame |
| --- | --- |
| `?start=municipal&seed=2592&at=7.19&zoom=1&paused&clean` | The enamel machine with a separate estimate in minutes. Watch the pilot disappear as the key goes in. |
| `?start=municipal&seed=2592&at=9.43&zoom=1&paused&clean` | A thermal ticket curls over the two pickup windows. Its number is 26. |
| `?start=municipal&seed=2592&at=16&pan=-152.459&tilt=-9.698&zoom=1&paused&clean` | Look back at the maintenance sleeve, cable and inspection plate on the lid. |
| `?start=municipal&seed=2592&at=24.208&pan=6.2&tilt=8.3&zoom=1&paused&clean` | The suspension lights in the service glass move across the filing cabinets. |
| `?start=municipal&seed=13&at=10.22&zoom=1&paused&clean` | The later press has a bank of blank keys. Number 17 is waiting to be called. |
| `?start=municipal&seed=13&at=12.41&zoom=1&paused&clean` | A green matrix panel under a square-cased clock. The window card can be removed separately. |
| `?start=municipal&seed=13&at=23.333&pan=-6.2&tilt=8.3&zoom=1&paused&clean` | The shutter rises behind a training notice for Westcross District Council. Follow the little shadow under the grille. |
| `?start=municipal&seed=3&at=70.82&zoom=1&paused&clean` | A cast collection box on the way out. Compare the last collection with the appointment on the glass. |

On 3 and 4 the rates office has cream chain barriers. On 13 a later set of belt posts was installed. On 2592 there is room for a single rope. The upper branches of the star can receive different fittings, including a bronze and black clock in the rates office. The original delivery sounds, crossings, pressure tube, moving return key, shutter and second visit are described in [the hall notes](REGISTRY.md).

## Construction

* The seed chooses an earlier or later issue of the Crownway machine. The records office has the late one, the baths keep the earlier case, and the registry and rates office can have either. The inventory tag need not have the same age as the cover. The maintenance number uses a fictional telephone range.
* The pilot lens travels 6.8 mm into its bezel. Contact closes at 0.55 seconds. The paper moves in 96 steps from 0.80 to 2.45 seconds. The blade reaches the stock at 2.49 seconds and springs back. The two faces of the sign change at the chime, 3.28 seconds after the stop. The small red panel on an older machine displays minutes independently.
* Both display types take their figures from the same integer as the slips. The earlier lens covers seven-segment bars. A later one has rows of discrete emitters. Both have a second face with its own station card. A reverse clock can run its second hand the other way.
* Only the selected service pane needs a second camera. It uses the actual measured window and normal in the tilted bay. The crop follows the operator during a turn, a paused pan and a fresh bookmark. Its reflection stays behind the physical microphone, moulded feet and paper. At close range the stamped tray is recessed through the writing surface.
* Queue fittings are placed after the fixed seats and keep the counter turning space clear. The linked barriers use a catenary with equal distances along the curve. Alternate links are rotated through a quarter turn. The two ends of a velvet rope have metal clasps.
* Lower `density` to leave room around the desks. Below 0.19 the extra queue lines and standing box are removed. `material=yellow` omits these fittings and the temporary appointment notice. `clutter` changes filed binders and controls whether a notice can be left on the glass. `disorder` changes the misalignment of the files and paper. Ageing, wear and surface dirt vary separately. `weirdness` retains the service variations from the original civic plans.

## Reference photographs

These images were studied for shape, construction and wear. They are external research material. The site ships original models and fictional print designs.

* The [Qmatic company archive](https://www.qmatic.com/our-history-qmatic) dates its electric queue system to 1981 and its thermal printer to 1984. The archive photograph shows the small screw heads holding a cream face to the folded case, an estimate in minutes, a pointing hand and a lit rectangular key. It informed the order and scale of the controls.
* [A 1969 Vienna exhibition photograph](https://commons.wikimedia.org/wiki/File:Nummerautomaat_voor_dokterskamer_op_tentoonstelling_in_Wenen%2C_Bestanddeelnr_922-9108_%28cropped%29.jpg) shows a split number and the curled paper in the visitor’s hand. [The A&E queue system](https://commons.wikimedia.org/wiki/File:A_%26_E_Design_nr.jpg) and [the side of its reel](https://commons.wikimedia.org/wiki/File:Turn-o-matic_A%26E.jpg) show the polished coloured housing and deep hood on an older hand-operated model.
* [The C542 issuer](https://commons.wikimedia.org/wiki/File:Wartemarkendrucker_c542.jpg) and [the number panels](https://commons.wikimedia.org/wiki/File:Aufrufanlage_2x4.jpg) were photographed in 2010. The comparison informed the shoulders of the later cover, replaceable key blanks, small pilot windows and spacing of individual emitters. The dates on Riverdale’s equipment are fictional.
* Three views of London’s Chief Post Office in 1994 show [the illuminated line of public counters](https://commons.wikimedia.org/wiki/File:London_Chief_Office%2C_St_Martin%27s_Le_Grand%2C_EC1A_1AA%2C_1994_-_Flickr_-_sludgegulper.jpg), [the white barriers](https://commons.wikimedia.org/wiki/File:Post_Office_Letter_Boxes_-_London_Chief_Office_1994_EC1A_1AA_-_Flickr_-_sludgegulper.jpg) and [the rolled top and reflected light on a cast box](https://commons.wikimedia.org/wiki/File:The_former_London_Chief_Post_Office_1994_-_Flickr_-_sludgegulper.jpg). The payment box in the hall belongs to the fictional council.
* [Seattle Municipal Building in 1962](https://commons.wikimedia.org/wiki/File:Customer_service_counter_in_Seattle_Municipal_Building%2C_1962.jpg) shows the dark continuous kick strip and pale thickness of the writing shelf. [The former ticket office at White City](https://commons.wikimedia.org/wiki/File:Former_ticket_offices_at_White_City_tube_station.jpg) suggested the spacing of built-up signs and individual window cards.
* [The Old Library entrance at Guildhall](https://commons.wikimedia.org/wiki/File:The_Old_Library_entrance_Guildhall_City_of_London_England.jpg) and [the County Hall clock in Preston](https://commons.wikimedia.org/wiki/File:County_Hall%2C_Preston_09_-_clock_optimized.jpg) informed the darker Roman dial, opal plate and nested metal rims in the older offices.

## Reproduction checks

Run the following from the project directory.

```sh
node check-printing.mjs
node check-municipal.mjs
LAYOUTS=1651 HARD_MESH=1 QUERIES=1 node check-queue.mjs
```

The last command checks the corridor left around the fittings. It walks with each zoom setting, restores the first paused picture with an additional operator-relative angle and compares the reflected eye and crop at landscape, portrait and 4:3 aspect ratios. It also checks the actual geometry and atlas corners when `HARD_MESH` is set. The test prints direct bookmark queries when `QUERIES` is set.

The older four council posters occupy the upper 1,491 rows of the existing civic sheet. [The build-time typesetting source](art/civic-plates.mjs) makes six inserts for the 557 rows below them. The faceplates, badge, service number, inspection log and temporary notice use the same print texture and the same local offline path as the posters.
