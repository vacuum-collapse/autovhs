# The keys to the North Annex

In October 1996 Margaret Rowlands checked the keys returned from the North Annex. Four bear the same number. Her memorandum asks Estates to try the doors once more. Some copies still have a key lying across the signature. The stores requisition, a floppy disk, a yellow telephone message and the carbon copy of a time card tell other parts of the story. Nobody has signed off the hours.

## Tape bookmarks

These are unfiltered frames from the continuous walk. Press **V** to put the tape back in circuit or **Space** to continue. None requires a camera override.

| Recording | What to look for |
| --- | --- |
| [Archive 35 at 25.25 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=35&density=1&clutter=1&disorder=1&consistency=0&mixedness=.15&decoherence=0&lighting=.73&clean&at=25.25&paused) | An illuminated cherry desk in a nearly empty yellow office. Kestrel's catalogue lies open at pages 12 and 13 beside the delivery. |
| [Archive 31 at 12.55 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=31&density=1&clutter=1&disorder=1&consistency=0&mixedness=.15&decoherence=0&lighting=.73&clean&at=12.55&paused) | Central Stores cartons in the foreground. Beyond them is a solitary desk with its lamp still on. |
| [Archive 31 at 14.92 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=31&density=1&clutter=1&disorder=1&consistency=0&mixedness=.15&decoherence=0&lighting=.73&clean&at=14.92&paused) | The operator passes the registry desk with a two-tier tray. The lower drawer is open. An empty chair sits in the unlit passage behind it. |
| [Archive 31 at 29.75 seconds](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=archive&seed=31&density=1&clutter=1&disorder=1&consistency=0&mixedness=.15&decoherence=0&lighting=.73&clean&at=29.75&paused) | On the left, a different desk has the stores issue record and the matching delivery. Accounts and Records point in opposite directions. |

Changing `clutter` changes the quantity ordered and the number of copies. At zero, loose desk contents and shelf stock disappear. `density=0` removes the optional furnishings themselves. `disorder` changes the alignment of the towers, the lean of the books and the extension of the drawers. `age`, `cleanliness` and `wear` influence the finish of the colour printing independently. The unfiltered view still uses the materials and lighting of the room.

## What changes between visits

Each desk has a seeded job. Related rooms can share a subject even while their furniture, order quantities and arrangements differ. All loose items go through the desk's existing contact and load checks. A key, tray, cup or set of bound pages behaves as one object.

| Job | Work on the blotter | Nearby objects |
| --- | --- | --- |
| Orders | The 1996 Kestrel catalogue, open or closed, or the stores form | Packets of clips and staples, a stapler or a dispenser, unopened stock |
| Registry | A typewritten memorandum or a folder of correspondence | Expanding files with letter tabs, an Annex key or pencil, an incoming tray |
| Payroll | An incomplete pink time card or the double-entry ledger | A wire tray, stamp and a perpetual calendar pen stand |
| Survey | A 1991 architectural handbook or the property register | Survey books and planning records |
| Dispatch | A signed issue record | River Mill copier paper, South Lake writing paper and Kingsway manila folders |
| Returns | An unfiled copy of the Annex correspondence | The same key number can recur on unrelated desks |

The archives can turn a run of shelves back into the room. A short return doubles as a standing work surface. The planner tests its footprint against the other bays, objects, cable, walls and camera path. Cases can be timber or painted steel. Each row has an independent selection of labelled files, folios, drawing tubes, flat folders, cartons and indexed drawers.

## Using the objects from another scene

The printed stock uses one location sheet. The ordinary office families and `maze` share it. A room with another printed sheet needs a separate allocation before using this stock. The packed player embeds the same WebP.

`dist/contents.js` exports the following helpers.

- `officeBrief(room,prop)` returns the desk's job. A scene may supply one of the six lowercase job names in `room.officeBrief` or assign `prop.variant.brief` after dressing. This does not change the walk.
- `deskFolio(room,prop)` returns null for an unreadable or empty desk. Otherwise it returns the printed surface's `kind`, `art`, `brief`, world target `x,y,z`, `width`, `depth`, and the horizontal `normal` pointing towards the reader. A spread targets the gutter between the two illustrations. The `standing` array offers centre, left and right foot positions. The route generator checks their clearance and visibility.
- `officeSizes[kind]` gives the default width, depth and height in metres. `officeStock(room,api,items)` consumes a list from a scene's own support solver. Each item takes `kind,seed,x,y,z,a` and optional dimensions `w,d,h`. Its origin is the centre of its bottom face. An angle of zero faces negative Y. To sit on a slanted surface, supply `axes` as three orthonormal world vectors in the order right, back, up. The optional `gain` multiplies local light. `shade` specifies the available margin for a contact shadow, in metres. Set `exposed` to false for hidden paper and `free` to true only for the top sheet with room to curl. Suppress optional loose items by passing an empty list when clutter is zero.
- Supported kinds are `form`, `folder`, `book`, `ledger`, `survey`, `catalogue`, `spread`, `ream`, `folders`, `ivory`, `tray`, `carton` (also `box`), `open`, `row`, `mug`, `pot`, `pad`, `calendar`, `stapler`, `stamp`, `tape`, `disk`, `pencil`, `pencils`, `clips`, `staples`, `accordion` and `key`. A `form` can select `transfer`, `memo`, `register` or `timecard` in its `art` field. A `key` can specify a short tag number in `mark`.

`dist/records.js` exports `recordsBay(room,options)` and `recordsFixtures(room,api,bays)`. An omitted list uses the automatic wall search. Each supplied bay has its own front-centre `x,y,z`, yaw `a`, width `w` from 0.82 to 1.35 m, two to seven `levels`, `key`, `number`, `series` from zero to four, `timber`, optional `worktop` and `lod`. The standing depth is 0.42 m. Leave 0.14 m in front for drawers, plus the required clearance for people. Height is 0.202 m plus 0.345 m per level. Use `worktop` on a short case beneath clear space.

- `lod=0` uses individual pulls, file eyes, cards, lips, collars and rolled edges.
- `lod=1` keeps separate binders and file stacks, with simpler drawers and drawing trays.
- `lod=2` uses one grouped illustrated front per occupied shelf. Reserve this for distant or obscured aisles. All three versions use the same seeded stock and counts.

## Source studies and artwork

The 1990s office uses the shape of the [punched stapler shoe](https://commons.wikimedia.org/wiki/File:1970s_stapler_Rapid_2_by_Isabergs_Verkstad_AB_Hestra_Sweden.jpg), the [rolled upper pressing and magazine](https://commons.wikimedia.org/wiki/File:Desk_Stapler_%2854123920024%29.jpg), the [turned handle of a circa 1960s stamp](https://commons.wikimedia.org/wiki/File:1960er_Jahre_circa_Stempel_der_Stempelfabrik_Heinrich_B%C3%B6necke_f%C3%BCr_die_Georg_A._Reinecke_Verwaltungs-GmbH_in_Hannover_%2848383%29.jpg) and a [wooden block with a rubber foot](https://commons.wikimedia.org/wiki/File:An_old_rubber_stamp%2C_photo_taken_by_Yogabrata_Chakraborty%2C_on_March_10%2C_2023.jpg).

Further studies covered [loaded trays and their binder clips](https://commons.wikimedia.org/wiki/File:Inbox_trays.jpg), [empty tray supports](https://commons.wikimedia.org/wiki/File:Empty_inbox_trays.jpg), [accordion gussets](https://commons.wikimedia.org/wiki/File:Alfabetmappe.jpg), the [1992 workshop binder](https://commons.wikimedia.org/wiki/File:CICnet_Gopher_Workshop%2C_August_1992%2C_Ann_Arbor%2C_Michigan%2C_binder_closeup.jpg), the [lever arch file](https://commons.wikimedia.org/wiki/File:Lever_arch_file.jpg), the [silver shutter on a DOS 6 disk](https://commons.wikimedia.org/wiki/File:MS-DOS_6_floppy_disks.jpg) and the [restrained letterhead of a corporate memo](https://commons.wikimedia.org/wiki/File:AT%26T_Bell_Laboratories_memorandum_stationery.jpg). The tagged keys draw on [stamped brass and plastic tags](https://commons.wikimedia.org/wiki/File:Various_keys_on_keyring.jpg) and [the overlapping return of a split ring](https://commons.wikimedia.org/wiki/File:Keyrings_%28ubt%29.JPG). The desk calendar borrows the [ribbed stand and paired brass pen sockets of a dial covering 1973 to 2000](https://commons.wikimedia.org/wiki/File:Perpetual_calendar.jpg). Several of the close-ups are later photographs of older objects. These photographs were viewed for construction and layout only. None is bundled.

The upper eight panels are original illustrations for fictional products. The lower panels are original forms, lettering, barcode patterns, wrappers and shelf elevations drawn with `art/office-press.mjs`. An extra strip carries eight luggage graphics and four posters. The finished 1536 by 2048 sheet is `dist/print-office.webp`. It is shared across visible offices and released after the last referencing room retires. Generating mipmaps takes approximately 16 MiB including the RGBA base level.

To regenerate the sheet from the original 1536 by 1024 eight-panel PNG, four-by-two baggage artwork and two-by-two poster sheet, use Node, Inkscape, ImageMagick and the URW Base 35 fonts from the project root.

```sh
node art/office-press.mjs supplied-sheet.png office.svg
inkscape office.svg --export-filename=office.png --export-width=3072
magick -size 1536x2048 xc:'#51352c' \
  \( office.png -filter Lanczos -resize 1536x1632! \) -geometry +0+0 -composite \
  \( baggage.png -filter Lanczos -resize 576x416! \) -geometry +0+1632 -composite \
  \( benefits.png -filter Lanczos -resize 960x416! \) -geometry +576+1632 -composite \
  -strip -quality 91 -define webp:method=6 dist/print-office.webp
```

## Verification

Run `node check-contents.mjs` for load paths, clearance, upright and inverted meshes, and direct checks that 64 reading targets land on actual page triangles. Run `node check-office-stock.mjs` for tilted stand-alone objects, UV orientation, job diversity and 162 file-case builds at mixed sizes and levels of detail. `node check-records.mjs --mesh` samples the production walk, shelf contents, drawer travel and return clearances across 416 rooms. `node check-printing.mjs` checks the sheet crops, shared acquisition and retirement. The mesh checks use a graphics stub. Camera views were reviewed separately with the unfiltered scene renderer.
