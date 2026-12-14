# Shopping centre

Choose **Shopping centre** or open [The Precinct](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=12). The walk continues into the furniture showroom and banquet hall. A centre can also turn up on a longer walk through the hotel wing. The ordinary route out of classic yellow rooms stays unchanged.

## Viewing notes

| Start | First booth | Window | Second booth | Details |
| --- | ---: | ---: | ---: | --- |
| [12](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=12) | 8.19 s | 36.44 s | 65.32 s | Curved roof, red curtain and a second Ground floor sign above 23 steps |
| [13](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=13) | 8.76 s | 37.11 s | 67.04 s | Towngate, the opposite flight, hanging sails and 36 shop bays |
| [2592](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=2592) | 7.93 s | 36.79 s | 66.86 s | Northgate, broad shop windows, a blue curtain and a 28-bay gallery |

Times are approximate from a direct start at normal speed. Use [the clean view at Northgate](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=2592&clean=1&reflections=1) to inspect the joinery, skylight and glass. The `clean` flag switches off tape processing. `cleanliness` controls the condition of the room.

### The last picture kiosk

A shutter fires behind the curtain 2.11 seconds into **passport**. Look below the hem. A pair of stopped escalators leads past a furniture display. During **precinct** a chime sounds above the landing. The cases and clock on the information desk are visible on the descent. At **develop**, a machine with the same service plate feeds a four-exposure strip through its lower slot. The images show the court we just left. They come from a single off-axis render of this particular mall.

## Variation

- `complexity` affects roof pitch and bay count. `ornament` changes the chances of a cloth canopy and printed banners. Each seed selects glazing, direction, rise, tread, tile bond, sign system and independent tenant families.
- `density` changes the number of displays, stock, furniture and planted surrounds. `clutter` and `disorder` affect stacks, coins, pamphlets and loose objects. Try [a stripped, newly cleaned precinct](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=12&cleanliness=1&density=0&clutter=0&age=.03&wear=0&lighting=.82) or [a shop floor ready for closure](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=13&density=1&clutter=1&disorder=1&age=.94&wear=.88&cleanliness=.22&lighting=.33).
- `material=wood` lays staggered oak boards. `material=paint` uses a plain finish. `material=yellow` changes the plaster and aggregate. Auto and tile use the original stone scheme. `age` affects the room palette, `wear` the burnished surfaces and proportion of empty units, and `lighting` and `bounce` the overhead and reflected light.
- Below `weirdness=.213`, the floor signs agree with the stairs. Above `.683`, look closely at the red hand on the information clock.

## Engineering notes

The two routes use the same tread profile as the camera. The roof light samples each opening through the floor slab and the trusses of the machines. A brighter variant scatters direct light through the curved glazing. The planar floor reflection fades between ground and bridge elevations within one target. A separate vertical reflection covers the most visible shop or cabinet mirror. When the shot reaches the last booth, the monitor target captures the earlier court once. No external images or network services are used during playback.

Run `node check-mall.mjs` for seeded normal and reduced-motion walks, mesh checks, support and shoulder rays, photo framing, floor reflection heights and a simulation of the paper moving past its retaining lip. `ALL_MESH=1 node check-mall.mjs 12 13 2592 6` adds complete geometry at minimum and maximum settings.

## Visual studies

These photographs and catalogue pages informed scale, fittings, period typography and colour. Dates below refer to the photographs where known. Several later views record older buildings and equipment. All mall geometry and graphics were made for the project.

- [Manchester Arndale, 1977](https://commons.wikimedia.org/wiki/File:Manchester_Arndale_in_1977.jpg), [Kirkgate escalator](https://commons.wikimedia.org/wiki/File:Escalator_-_Kirkgate_Arndale_Centre_-_geograph.org.uk_-_984506.jpg) and [upper floor](https://commons.wikimedia.org/wiki/File:Upper_Floor_-Kirkgate_Arndale_Centre_-_geograph.org.uk_-_558171.jpg) informed the central safety plates, black returns, tile banding and low beds.
- [Bristol Galleries D0](https://commons.wikimedia.org/wiki/File:Bristol_MMB_D0_Galleries.jpg), [D1](https://commons.wikimedia.org/wiki/File:Bristol_MMB_D1_Galleries.jpg) and [Broadmead](https://commons.wikimedia.org/wiki/File:Escalators_in_the_Galleries%2C_Broadmead%2C_Bristol_-_geograph.org.uk_-_2237394.jpg) informed parapets, paired flights and glass.
- [North East Mall, 1999](https://commons.wikimedia.org/wiki/File:North_East_Mall_in_1999.gif) and [Broadmarsh, December 2000](https://commons.wikimedia.org/wiki/File:Broadmarsh_Centre_December_2000_%2850762562436%29.jpg) informed the draped roof, printed banners, information clock and wayfinding.
- [Century III court](https://commons.wikimedia.org/wiki/File:Century_III_Mall._3413.jpg), [pool](https://commons.wikimedia.org/wiki/File:Century_III_Mall._6713.jpg), [Randall Park](https://commons.wikimedia.org/wiki/File:Dead_Mall%2C_Randall_Park.jpg) and [Exton Square](https://commons.wikimedia.org/wiki/File:Exton_Square_Mall_Concourse_01.jpg) informed the drained mosaic, fittings, planters and worn stone reflections.
- [Bicester, 2001](https://commons.wikimedia.org/wiki/File:Photobooth_in_Bicester_2001.JPG), [Castle Court](https://commons.wikimedia.org/wiki/File:Castle_Court_Shopping_Centre_photo_booth.jpg) and [Fotoautomat](https://commons.wikimedia.org/wiki/File:Fotoautomat.jpg) informed the narrow mirror, replaceable light box, curtain, seat, controls and inset service door.
- [IKEA Museum, 1996 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) pages 43, 54, 60, 70, 80, 123, 154–155, 192, 198, 236, 239 and 303 informed upholstery, cushions, curtains, rugs, castor cabinets, shelving, footwear and electronics displays.
