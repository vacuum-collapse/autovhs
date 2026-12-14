# Clerical stations

A clerk's desk was left in use. The Westcross hearing list for 16 October 1996 is still in the roller, marked **DEFERRED**. A transit pass for October lies by the spectacles and keys. Other desks have a china mug, an open watch and a coffee ring on the message pad. The watch reads 4:02. The callback number is Reception 402.

Two unfiltered, paused views show how the pieces sit in the generated offices.

- [Seed 4 at 21.5 seconds](?start=offices&seed=4&layout=linked&density=1&clutter=.94&at=21.5&clean&paused) places a telephone and in-tray beside a cream CRT by the opening into a larger office.
- [Seed 2592 at 2.4 seconds](?start=reception&seed=2592&layout=linked&density=.82&clutter=.53&hue=red&at=2.4&clean&paused) looks past the cantilever chairs into the red waiting area and credit-slip counter.

## Laying out a room

`dist/lot-clerical.js` exports `clericalStation(kind,seed,profile={},options={})`, `clericalBounds`, `clericalLots` and `clericalByName`. The room chooses which stations to request, checks door swings and aisles, and supplies its transform and irradiance. The station places its own furniture, tools and personal effects in metres. A person standing on the −Y side faces +Y, with +X to the right and +Z up.

| Kind | Reserve X | Reserve Y | Contents |
| --- | ---: | ---: | --- |
| `typing` | ±0.76 | −1.08 to +0.39 | Steel desk, swivel chair, terminal or electronic typewriter, optional phone and files |
| `hearing` | ±0.915 | −1.13 to +0.375 | Panel table, two wooden armchairs and two recorders with flexible microphones |
| `meeting` | ±1.2 | ±1.26 | Clear 2.4 × 1.02 m table with two or three seats on each occupied side |
| `waiting` | ±0.915 | ±0.33 | Three continuous vinyl slings carried by a beam |
| `bank` | ±0.72 | ±0.31 | Standing counter with paired forms, trays and tethered pens |
| `trolley` | ±0.33 | ±0.30 | Wheeled stand, video recorder and swivel monitor |
| `task` | ±0.33 | ±0.33 | Five-spoke cloth swivel chair |
| `visitor` | ±0.305 | ±0.33 | Cantilever chair with bent chrome runners |
| `armchair` | ±0.305 | ±0.33 | Solid wood hearing chair |

The fixed reserve `clericalBounds[kind]` and the station's `bounds` both use `[xMin,yMin,xMax,yMax]`. Each empty meeting-table side shrinks its returned Y extent to 0.51 m. Desks and tables share a 0.742 m working plane. The counter stands 1.03 m high. The trolley's upper deck is at 0.921 m.

- Use the same `options.suite` integer to select matching desk finishes or upholstery across a run. Each station still needs its own seed for chair pulls, rotations, accessories and surface variation.
- `profile.disorder` changes the range of offsets and angles. `profile.clutter` controls the optional phone, paper tray, pen left across a form and personal items. Both take values from 0 to 1. At zero clutter the bank retains its socketed pens and each workstation retains its main machine. The room handles furnishing density.
- `options.machine` on a typing desk accepts `'crt'` by default, `'typewriter'` or `'empty'`. Use `options.chair=false` for an unoccupied typing or hearing station.
- For either desk, omit `options.effects` to let the seed choose. Setting it to `false` clears the cluster. Setting it to `true` forces the transit pass, keys and folded spectacles. Setting it to `'china-cup'` forces the watch and callback note. Explicit choices override clutter for planned encounters.
- `options.seats` on a meeting table is 4 or 6. `options.front` on −Y and `options.back` on +Y independently accept `'task'`, `'visitor'` or `'empty'`. Defaults are six places, task chairs at the front and visitor chairs at the back.

```js
const station = clericalStation('typing', 2592, {clutter: 1, disorder: .96}, {
  suite: 708, machine: 'crt', effects: 'china-cup'
})
for (const part of station.items) {
  const {item, origin, axes, color, id, shade, contacts} = part
  const p = lotBasis.plus(anchor, lotBasis.rotate(basis, origin))
  const frame = lotBasis.combine(basis, axes)
  stream.place(item, p, frame, color, lightAt(p), id, shade, contacts)
}
```

The example assumes the caller has reserved the area. Keep each complete station together when transforming it. `lotBasis.spin([0,0,a])` takes radians and rotates +X toward +Y. For an individual object, `clericalByName['meeting-table']` is the directly usable descriptor. These are upright station pieces. They have support cells for placement but no guarantee that a tipped assembly will balance.

## Screens and shadows

The station returns `height`, `look` and `screens` alongside `items` and `bounds`. Each screen has an item `index`, `center`, outward `normal`, `right`, `up`, `w`, `h`, and four `points` in top-left, top-right, bottom-right, bottom-left order. Points and centre already include the individual's swivel and support height. Apply the station transform once. For directions apply only its rotation.

| Surface | Width × height | Apex above support | Clearance |
| --- | ---: | ---: | ---: |
| `pc-terminal` | 271 × 204 mm | 343 mm | 1.8 mm |
| `av-monitor` | 382 × 286 mm | 247 mm | 1.8 mm |

The event plane clears the rounded glass even at its centre. At the extreme corners, sampled gaps reached 19.2 mm. Keep a little dark overscan when compositing programme material. Finish 23 keeps the glass dark between events and reflects a soft overhead bay as the viewer moves. Finish 22 turns the grain up the faces of the standing cabinet panels.

Pass each item's `contacts` through unchanged. In a stationary support the first radius is negative and selects the top surface's contact pattern. Tags −1, −2 and −3 distinguish a computer, typewriter and vacant desktop. Tags −4, −5 and −6 select a hearing desk, bank counter and trolley. The remaining fields encode accessory angles and the location of the cup. A second vector is needed only for a personal cluster. The older positive-radius shadows continue to serve loose objects.

## Geometry and tests

The 19 models have three detail levels each. Together the 57 meshes contain 43,316 vertices. The combined vertex and index buffers take 2,357,904 bytes when a single room uses the entire library. Repeating each model 64 times still uses one copy of those meshes. The 1,216 standard poses take 136,192 bytes. The lighting variant adds 64 bytes per pose.

| Part | Close triangles | Medium | Far |
| --- | ---: | ---: | ---: |
| `task-chair` | 1,098 | 272 | 86 |
| `visitor-chair` | 1,064 | 320 | 90 |
| `hearing-chair` | 1,064 | 280 | 80 |
| `typing-desk` | 880 | 124 | 72 |
| `hearing-table` | 646 | 122 | 72 |
| `meeting-table` | 992 | 152 | 72 |
| `waiting-beam` | 1,088 | 288 | 88 |
| `slip-counter` | 822 | 134 | 48 |
| `deposit-tray` | 1,082 | 308 | 84 |
| `loose-pen` | 1,026 | 308 | 84 |
| `av-cart` | 1,096 | 146 | 96 |
| `av-monitor` | 1,094 | 102 | 38 |
| `pc-terminal` | 1,054 | 142 | 74 |
| `electronic-typewriter` | 750 | 208 | 50 |
| `multi-line` | 1,068 | 122 | 36 |
| `in-tray` | 598 | 196 | 72 |
| `personal-effects` | 1,060 | 224 | 32 |
| `china-cup` | 1,088 | 218 | 52 |
| `dictation-unit` | 634 | 86 | 46 |

Run `node check-lot-clerical.mjs` for the short sweep. With `node check-lot-clerical.mjs 8192`, the sweep exercised 99,712 arrangements, 324,658 item placements and 17,093,707 pairs of oriented support cells. Cells are approximations. The largest distance from a mesh vertex to a cell was 20 mm. Separate tests check the outer footprint, support heights, 1,368 directions of stability, triangle winding, finish IDs, 594 screen rays and shared mesh storage.

To inspect the models without the camcorder pass, run

```sh
LOTS=dist/lot-clerical.js ITEMS=pc-terminal,china-cup PITCH=.55 ZOOM=1.13 python3 -B art/stills/render.py gallery 7 0.06,0.42,1.005,1.096 clean 896 /tmp/clerical-parts
```

The integer selects the model in module order after filtering. The fraction rotates the camera through one turn. Use `LOD=1` or `LOD=2` for the lower detail levels.

## Print and construction references

`art/clerical-press.mjs` generates 13 original designs covering the bottom 2048 × 256 pixels of the 2048 × 2048 overflow atlas. `node art/clerical-press.mjs /tmp/clerical.svg` produces the source strip. For the shipped artwork, Inkscape rasterized this at three times the target dimensions using the URW fonts before downsampling. The printed image shares the existing overflow texture and mipmaps. Run `node check-printing.mjs` after rebuilding the atlas.

The period catalogue scans establish proportions, details and colours. Other photographs show construction, including some later installations. The game contains original geometry and artwork. Reference photographs stay outside the package.

- Sears Home 1993 shows [modular desks](https://archive.org/download/sears-home-1993/page/357.jpg), [the five-star task chair](https://archive.org/download/sears-home-1993/page/359.jpg), [electronic writers](https://archive.org/download/sears-home-1993/page/1010.jpg), [portable sets](https://archive.org/download/sears-home-1993/page/1049.jpg) and [footed pottery with floral transfers](https://archive.org/download/sears-home-1993/page/451.jpg). The writer's shelf, sloped key bed, narrow LCD and exposed sheet follow the period compact models.
- JCPenney Fall and Winter 1996 shows [two-line telephones](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/765), [computer bundles](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/769), [office furniture](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/914) and [blue-faced quartz watches](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/259). The last supplied the two-tone bezel, lugs and open leather strap.
- [Aptiva desktop](https://commons.wikimedia.org/wiki/File:IBM_Aptiva_2144-M51.jpg), [horizontal PS/2](https://commons.wikimedia.org/wiki/File:IBM-PS2-8557-055.jpg), [corded handset](https://commons.wikimedia.org/wiki/File:AT%26T_push_button_telephone_western_electric_model_2500_dmg_black.jpg) and [paper trays](https://commons.wikimedia.org/wiki/File:Inbox_trays.jpg) informed the housing seams, sides and support details.
- [Cantilever construction](https://commons.wikimedia.org/wiki/File:Breuer-FREISCHWINGER.JPG), [Morelia terminal seating](https://commons.wikimedia.org/wiki/File:Morelia_Airport_Departures.jpg), [Anchorage hearing room](https://commons.wikimedia.org/wiki/File:Courtroom_with_cork_floor%2C_Federal_Building%2C_Anchorage%2C_Alaska_LCCN2010719243.tif) and [lectern](https://commons.wikimedia.org/wiki/File:LecternCourt.jpg) informed the returning sled, bent seat edges, timber panel joints and microphone spacing.
- [Covington savings counter](https://commons.wikimedia.org/wiki/File:First_Federal_Savings_and_Loan_Assn.%2C_501-503_Main_St.%2C_Covington%2C_Kentucky_%2880944%29.jpg), [pen stand](https://commons.wikimedia.org/wiki/File:Duofold_Desk_Set.jpg), [folded spectacles](https://commons.wikimedia.org/wiki/File:Reading_glasses.jpg) and [key ring](https://commons.wikimedia.org/wiki/File:Door_key_for_lock_type_BKS_Janus_on_keyring_%28cropped%29.jpg) informed the service counter, chained pen and forgotten objects.
