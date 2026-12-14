# Upholstery in the overflow hall

Six household pieces can appear in the hall in piles or resting on either side. When the underside faces the lens, look for a maker’s ticket between dark retaining strips or the gaps between sanded pine slats.

| Part | Construction | Close triangles | Medium | Far |
| --- | --- | ---: | ---: | ---: |
| `scroll-settee` | Three separate seat pads, rolled arms, ticking, piping and bun feet | 1,078 | 316 | 96 |
| `chestnut-club` | Leather wing pads, double welts, a rear flap, corner tacks and block feet | 1,098 | 320 | 96 |
| `cushion-box` | Damask cover, a curved zipper and a brass pull | 392 | 120 | 48 |
| `cushion-scatter` | Plaid, contrasting cord, asymmetrical stuffing and covered buttons | 496 | 120 | 80 |
| `futon-bench` | Two timber skids, open slats, two front straps and three sewn tufts | 1,080 | 196 | 92 |
| `bow-lounger` | Laminated birch supports, a continuous quilt with five channels, headrest and visible fasteners | 1,096 | 288 | 96 |

## Construction studies

The [IKEA Museum’s Swedish 1996 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) supplied period photographs for these studies. The scene uses original geometry and locally generated fabric patterns.

- Pages 242–243 show narrow ticking, rolled arm profiles, upholstered boards and shallow feet. Page 247 shows the separate scattering of loose cushions.
- Pages 250 and 252–253 show the padding at the shoulders of leather chairs, low side panels, the depth of a cushion welt and the folds over an arm board.
- Page 254 shows the open pine base, loop ties and joined cotton pads of a convertible bench.
- Pages 258–259 show a bent laminated runner continuing into a wrist rail, a lighter inner shell and a quilted cover with a removable head cushion.

## Checking the stock

Run `node check-lot-lounge.mjs` to validate all 18 meshes, 216 drops onto the principal faces, 48 rotated stacks and 18,432 sampled contact directions. The three meshes per item touch the same principal planes within one micrometre. For tilted contacts against an isolated object the largest measured clearance was 38.1 mm and the largest compression was 23.4 mm. In a pile the contours on both sides of each contact affect these values. The checks include tipping a seat onto its head and balancing two loose cushions inside its arms.

To render an unfiltered turntable study from the project root, run

```sh
LOTS=dist/lot-lounge.js PITCH=.299 ZOOM=1.179 COLOR=2 python3 -B art/stills/render.py gallery 7 0.049,0.368,1.083,1.355,2.079,2.469,3.051,3.409,4.089,4.342,5.041,5.321 clean 596 /tmp/lounge-parts
```

The integer selects the table row, beginning with zero. The fraction selects the camera angle. Try `PITCH=-.65` for the underside or `LOD=1` and `LOD=2` to compare the silhouettes.
