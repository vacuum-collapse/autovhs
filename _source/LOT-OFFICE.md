# Office stock in the overflow hall

Six reusable pieces can land on their feet, sides, backs or tops. Each one retains a complete underside. Look for an inspection slip under the buttoned chair, a brass guard over each wooden chair caster and the empty year between 1993 and 1991 in the filing cases.

| Part | Construction | Close triangles | Medium | Far |
| --- | --- | ---: | ---: | ---: |
| `tube-stack` | Buttoned vinyl, rear veneer, bent chrome frame, glides, dust cover and ticket | 1,084 | 288 | 96 |
| `wire-shell` | Pressed pan with rolled front, bowed back, thin runners, clips and spreader | 1,084 | 312 | 86 |
| `spindle-chair` | Turned spindles, arched hoop, saddle seat, four wood spokes and ball casters | 1,080 | 304 | 96 |
| `tanker-desk` | Laminate, resilient edge, retracting boards, steel pedestals, bows and turned glides | 1,092 | 292 | 96 |
| `writing-desk` | Cherry or walnut, cabriole legs, three drawers, scalloped plates and drop bails | 1,098 | 208 | 78 |
| `card-file` | Powder-coated steel, folded seams, pressed pulls and pencilled index slips | 1,022 | 226 | 90 |

The worker shares one mesh per detail level. It selects a finish from each model’s palette for the individual piece. The solver receives the mass, approximate centre of mass and up to ten local collision boxes, including separate caster or runner contacts. The open space between chair legs and under desktops remains available to other pieces.

Run `node check-lot-office.mjs` to validate all 18 meshes, 108 principal contacts, 57 floor patches and 6,912 sampled directions of support. The six principal faces meet their specified bounds within a micrometre. Oblique contacts are approximate. Across those directions the maximum positive separation was 30 mm at close range and 40 mm across all levels. This measures a single object against its collision boxes. Clearances in a pile also depend on the neighbouring piece and solver.

For an unfiltered turntable study from the project root, run

```sh
LOTS=dist/lot-office.js PITCH=.316 ZOOM=1.09 python3 -B art/stills/render.py gallery 7 0.06,0.43,1.06,1.43,2.06,2.43,3.06,3.43,4.06,4.43,5.06,5.43 clean 748 /tmp/office-parts
```

The integer selects the part in table order, starting at zero. The fraction selects the camera’s turn around the part. Set `LOD=1` or `LOD=2` to check a lower detail level or `PITCH=-.765` to inspect the underside.

## Construction studies

These original models use the same visual studies as [office seating](SEATING.md) and [the desks and cases](CASEWORK.md). The photographs and scans are separate from the software.

- [1977 Steelcase brochure](https://commons.wikimedia.org/wiki/File:1977-Series-90001.png) and [Multiple 15 advertisement](https://commons.wikimedia.org/wiki/File:Multiple-15-Desk.png) for button depressions, chrome tubing, short steel legs and the proportions of the pedestal fronts.
- [Pressed seat and wire frame](https://commons.wikimedia.org/wiki/File:David_Rowland_40-4_Chair_with_Stack.jpg) for the angle of the pan, the bent runners and their spreaders.
- [Upholstery repair](https://commons.wikimedia.org/wiki/File:Leather_chair_upholstery_by_Eugene_Pik_%282022%29_03.jpg) for underside cloth, retaining strips and fasteners.
- [JCPenney Fall and Winter 1996, page 919](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/919) for the two-tone spindle secretary chair, swivel collar, caster guards and Queen Anne writing desk.
- [Steel filing cabinets](https://commons.wikimedia.org/wiki/File:Metal_File_Cabinet.jpg) for label frames, release latches and pressed bows.
