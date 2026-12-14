# The lamp beside the television

The same tenant has left the standard lamp on in both versions of the house. The torn wallpaper above and below it catches light at two different heights. A different family might have bought a paper shade or a pressed-glass uplighter. In the offices a warm pool of light can be visible on a wall before the green reading lamp comes into view.

## Short walks

- [Pleated brass standard, seed 2592](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&density=1&mixedness=0&decoherence=0&complexity=.42&clutter=1&disorder=.8&lighting=.65&clean&at=7&paused). The lamp stands to the left of the television. Look for its loop of cable on the carpet.
- [Parchment standard, seed 3](https://vacuum-collapse.github.io/autovhs/?start=house&seed=3&clean) and [pressed-glass uplighter, seed 0](https://vacuum-collapse.github.io/autovhs/?start=house&seed=0&clean) show the other two floor fixtures.
- [Desk light, office 37](https://vacuum-collapse.github.io/autovhs/?layout=original&hue=neutral&start=offices&seed=37&density=1&mixedness=0&decoherence=0&clutter=1&disorder=.8&clean&at=19.5&paused). Look for a concentrated pale area at one end of the coloured shade.
- [Parisian offices, seed 2592](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=2592&density=1&clean). A pair of matching banker's lamps occupy the two corresponding writing desks.

## Photographs and catalogues

The models were drawn in metres from a study of physical fittings. Only generated geometry, colour and material instructions ship with the game. All reference images stay outside the project.

| Material inspected | Details carried into the scene |
| --- | --- |
| [IKEA Museum, 1996 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/), Swedish edition, pp. 224–225 | The 40 cm paper sphere has a small open mouth, wire hoops and vertical joins. The creases catch the light unevenly. |
| Same catalogue, pp. 226–227 | A floor uplighter has a long slim tube, low plinth and rising glass bowl. A 39 cm enamel ceiling pendant suspends separate anti-glare baffles on thin pins. |
| Same catalogue, pp. 228–229 | The floor standard measures about 153 cm high, with a 45 cm lower shade. A shallow ceiling fitting combines a rolled brass edge and a frosted bowl. Turned collars catch much brighter bands of light than the flat surfaces beside them. |
| [JCPenney, Fall/Winter 1996, p. 871](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/871) and [p. 872](https://christmas.musetechnical.com/ShowCatalogPage/1996-JCPenney-Fall-Winter-Catalog/872) | Brass floor lamps around 59–60 inches tall, a 17–18 inch shade, knife pleats, stacked base, short beaded collars and a finial above the opening. The plated tube reflects long, thin vertical streaks. |
| [Emeralite, 1929 catalogue](https://emeralite.com/catalogs/1929-catalog/) and [surviving desk lights](https://emeralite.com/emeralite/desk-lamps/) | The green banker's light is an older design that could still be in use in 1996. Rounded end moulds, a cased shade with a white lining, side socket, heavy brass foot and a small acorn on the chain. |
| [A switched-on desk lamp photographed in 2014](https://commons.wikimedia.org/wiki/File:Desk_lamp.jpg) | A later lighting study of the concentrated pale area inside the green glass, dark ends, reflective foot and amber wall glow. |

## Construction and lighting

- `dist/lamps.js` builds pleated and parchment standards, an uplighter, flush opal bowl, ribbed paper globe and enamel pendant. The exposed cord follows the carpet around the base and passes through a floor switch.
- `dist/banker.js` supplies the office and the two Parisian desks. The outer hood and opal liner enclose a tubular bulb and socket. Brass side pivots carry the tilted glass. The pull hangs vertically. Power follows the desk seed and stays off on some desks.
- `dist/fittings.js` and `dist/build.js` use the same mounted light positions as the meshes. Soft directional falloff follows the open ends of the shade. On upside-down desks the beam faces the ceiling. The beam pattern is baked while the room streams in.
- Brass combines roughness, tarnish, a directional approximation of the room and highlights from the nearest lights. The simulated reflection does not trace a second scene. Transmission through paper and opal glass uses the lamp geometry and material coordinates. Existing age, cleanliness and wear controls affect the finishes.
- `node check-lamps.mjs` samples the geometry, checks mounts, normals and bulb heights, then matches emitters to 64 seeded houses. `node check-contents.mjs`, `node check-domestic.mjs` and `node check-salon.mjs` exercise the furnished meshes and their walks.
