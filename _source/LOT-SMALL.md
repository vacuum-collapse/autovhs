# Small lots in the overflow hall

The two archive boxes belong to Finance and Leisure Services. Between them there are copies of the 1995 street guide, a Public Works binder dated 1992, and the same issue of the Evening Post. Its front page announces the closure of the baths. Turn a stack of Home Life over to find its house advertisement. Three discarded clocks still show 12.04. A clock turned against the floor can give the time away on its rear tag.

## Prototypes

```js
import {smallLots} from './dist/lot-small.js'
```

| Kind | Prototypes | Construction |
| --- | --- | --- |
| book | cloth-book, paperback, street-directory, atlas | Overhanging boards, recessed paper edges, headbands, gilt ruling and printed jackets |
| box | archive-box, shoe-box, parcel | Striped storage carton with pressed-in carry flaps, silk-screen bands over a shoe-box lid, taped slit between paired cardboard flaps |
| crate | open-tote, bottle-crate | Open ventilated walls, raised carries, moulded feet and a twelve-bottle grid with real partitions |
| file | ring-file, paper-folder | Finger hole, two wire arches through actual punched keepers, setting lever, die-cut folder tab and loose sheets |
| paper | broadsheet, magazine-bundle | Ties over seven folded newspapers, nine staggered issues with different spines and a printed reverse |
| clock | flip-radio, travel-alarm, clock-radio | Split numeral vanes and an FM dial, open hinged case with Roman hours, rounded acrylic lens and dormant LED clock |

Each descriptor is immutable in use. The hall selects models, placement and stock colour from its seed. A single mesh for each detail level can serve many instances. Each prototype supplies a local collision shape, nominal mass and optional off-centre balance point. The hollow carriers admit smaller objects. The bottle carrier includes its partitions in that shape. At distance the narrowest mechanical features and openings simplify. All seven main prints stay in place, even on the coarsest models. The two rear print crops share the existing magazine artwork.

## Checks

Run `node check-lot-small.mjs` from the project directory. It checks all sixteen models at three detail levels for repeatability, triangle budgets, finite unit normals, winding, palette masking, printed corners, exact dimensions, stable footing and contact against the solver cells in 48,000 sampled directions. It also exercises 550 drops including tilted candidates and six supported arrangements. Rejected tilted candidates are checked for penetration. Each of the six intended arrangements must balance under load.

To inspect the small lots using the GLES turntable, run the following from the project root.

```sh
LOTS=dist/lot-small.js ITEMS=flip-radio,travel-alarm,clock-radio PITCH=.38 \
  python3 -Bu art/stills/render.py school 2592 0.076,0.54,1.076,1.54,2.076,2.54 clean 704 /tmp/clock-study
```

The integer part of each turntable time picks a model in descriptor order. The fraction rotates the camera one revolution. Use `LOD=1` or `LOD=2` to inspect the reduced geometry.

## Photographic study

The geometry is original. The following photographs informed scale, mechanisms, proportions and finishes. Surviving examples and later records of the same kinds of objects supplement period catalogues. None of the linked photographs are shipped as textures.

- The [1996 IKEA Museum catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) shows cloth bindings on page 69, working files and paper stacks on pages 87–89, clock faces on pages 142 and 145, striped storage cartons on page 163, and bound papers and polymer bins on page 165. The 54 × 33 × 38 cm carton provided the reference dimensions for the larger record box.
- The [1986 component box](https://commons.wikimedia.org/wiki/File:Box_of_200_Soviet_1T305_transistors%2C_made_in_Minsk%2C_1986_01.jpg), [vintage shoe cartons](https://commons.wikimedia.org/wiki/File:Koyo_Bear_Sharpman_Vintage_Shoe_Box.jpg) and [taped carton](https://commons.wikimedia.org/wiki/File:Small_Cardboard_Moving_Box_Taped_Closed_%2847303025881%29.jpg) suggested folded edges, ruled livery and the tape wrapping down each end.
- [Ventilated tote](https://commons.wikimedia.org/wiki/File:Kafasi_crate.jpg) and [bottle crate](https://commons.wikimedia.org/wiki/File:Empty_Coca_Cola_crate_01.jpg) photographs show distinct post layouts, horizontal rails and raised hand grips.
- The [1992 workshop binder](https://commons.wikimedia.org/wiki/File:CICnet_Gopher_Workshop%2C_August_1992%2C_Ann_Arbor%2C_Michigan%2C_binder_closeup.jpg), [lever-arch file](https://commons.wikimedia.org/wiki/File:Lever_arch_file.jpg) and [open file](https://commons.wikimedia.org/wiki/File:Ordner_dicht_en_open.jpg) show the cover, nickel clips and working parts. [Paper folders](https://commons.wikimedia.org/wiki/File:File-folders.jpg), [stacked loose documents](https://commons.wikimedia.org/wiki/File:Document_File_Folders_%2823665323559%29.jpg), [maps in a carton](https://commons.wikimedia.org/wiki/File:Maps_in_a_shoebox.jpg) and [tied newspapers](https://commons.wikimedia.org/wiki/File:News_block_%2836336529835%29.jpg) informed the sheet edges and fastenings.
- The [flip clock front](https://commons.wikimedia.org/wiki/File:Emerson_DCF-80_Flip-Number_Alarm_Clock_Radio_Front.JPG) and [rear panel](https://commons.wikimedia.org/wiki/File:Emerson_DCF-80_Flip-Number_Alarm_Clock_Radio%2C_back.JPG), [travel alarm](https://commons.wikimedia.org/wiki/File:Vintage_Emerson_Clamshell_Travel_Alarm_Clock%2C_AM-FM%2C_Model_31P7C_%288329706158%29.jpg) and [clock radio](https://commons.wikimedia.org/wiki/File:Sony_ICF_C242.jpg) informed the vent spacing, setting controls, hinge barrels, tuner scales and lenses. The game uses unbranded variations.

