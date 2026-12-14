# Flock, stripes and block prints

Fine stripes under the palmettes, small holes in the acanthus leaves and a moth on the climbing rose are cut into three original print masters. The hotel seed chooses the paper and joinery independently. The other papers occur with parquet in the quieter corridors.

| Opening | Installation |
| --- | --- |
| `?start=hotel&seed=2592&clean` | Ochre trellis and dotted pinstripes beside room 307. Try `&ornament=1` for the heavier ink. |
| `?start=hotel&seed=6&ornament=1&clean` | Sage flock above the timber dado. |
| `?layout=original&hue=neutral&start=columns&seed=2592&material=wood&ornament=1&clean` | The trellis installed between columns. |
| `?layout=original&hue=neutral&start=narrow&seed=5&material=wood&ornament=1&clean` | The pineapple damask appears past the low ceiling around 19 seconds. |
| `?layout=original&hue=neutral&start=offices&seed=2&material=wood&ornament=1&cleanliness=1&wear=0&clean` | Branches, old roses and the moth hiding between two sprays. |

`ornament` controls the strength of the print. `wear` frays the seam, dulls the finish and rubs away pigment. `age` yellows the backing and `cleanliness` affects soil. The `clean` flag bypasses tape processing. The classic yellow offices retain their original stock.

## Reference notes

The references were inspected for scale, construction and print character. The shipped texture contains original procedural drawings. It uses no source photographs or external requests.

* [University Arms Hotel, 1999](https://commons.wikimedia.org/wiki/File:University_Arms_Hotel_-_room_interior_1999.jpg) shows paler narrow vertical stripes on the wall, much darker floral curtains and small contrasting repeats on the carpet. The hotel keeps the wall print quieter than the floor.
* A [photograph from the Umaid Bhawan Palace Hotel, 1996](https://commons.wikimedia.org/wiki/File:1996_-214-31A_Jodhpur_Hotel_Umaid_Bhawan_Palace_%282234173426%29.jpg) shows the polished edges of warm brown door panels and the contrast between wood, brass and muted buff wall surfaces.
* The [American sample book, circa 1915](https://commons.wikimedia.org/wiki/File:Sample_Book_%28USA%29%2C_ca._1915_%28CH_18491413-25%29.jpg) shows a narrow dotted stripe beside faint damask and pronounced horizontal ribs. A [close view of real damask](https://commons.wikimedia.org/wiki/File:Damask_-_pearlescent_shine.jpg) shows the light changing between cloth and figure.
* The [J. Zuber sidewall](https://commons.wikimedia.org/wiki/File:J._Zuber_et_Cie_-_Sidewall_-_Google_Art_Project_%286848399%29.jpg) and a [damask wallpaper](https://commons.wikimedia.org/wiki/File:Damask_pattern_grey_wallpaper.jpg) helped set the balance of hanging garlands, open backing, alternating scales and central ornaments.
* A [US sidewall, 1890–1900](https://commons.wikimedia.org/wiki/File:Sidewall_-_Sample_%28USA%29%2C_1890%E2%80%931900_%28CH_18475273%29.jpg) shows short stems feeding asymmetric sprays, buds and small wildlife. [Morris & Company's Wreath study](https://commons.wikimedia.org/wiki/File:Morris_%26_COMPANY%2C_London_-_Wreath_-_Google_Art_Project.jpg) shows different printing passes defining shadow and bright folded leaf edges.

## Building the plates

Run `node art/brocade.mjs dist/map9.webp /tmp/ntw-proofs` with ImageMagick 7 to regenerate the texture and three proof sheets. The second argument is optional. The installed player needs only the local WebP. The renderer reads one 1024 × 1024 lossless texture, with separate red, green and blue height fields for the 53 × 66 cm trellis, 53 × 68 cm damask and 73 × 82 cm botanical repeats. Ink levels also separate light and dark dyes.

The generator follows curved midribs to place the teeth and veins of each leaf, wraps outlines across all four tile boundaries, then averages 16 subpixel samples. In the shader the joins follow individual strips of wallpaper. The pile, fine ribs and raised edge turn the reflected light from actual fixtures. The gradient comes from a single mip-filtered sample projected back into the plane of the wall.

Use `node check-brocade.mjs` to reprint with an alternate origin, compare the repeats, measure independence of the three designs and inspect the shipped lossless header. With ImageMagick available it also checks all 3,145,728 decoded ink values against the procedural source.
