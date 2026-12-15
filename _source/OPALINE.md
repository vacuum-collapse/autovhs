# The second set of lights

The two Parisian offices have lamps from the same workshop. In some buildings a few of the wall lights around the doors are the last working bulbs in the second room. Even when the chandelier is dark, you can still make out the ribs in the glass. The gallery and passages carry smaller fittings from the same period.

## Details to look for

- `?start=salon&seed=2592&at=4.02&pan=-0.9&tilt=51.17&clean&paused` shows the curled stays, the crown above the arms and the folded plaster leaves of the ceiling rose.
- `?start=salon&seed=2592&at=16.19&pan=71.29&tilt=22.92&clean&paused` looks at a brass wall bracket with a ribbed glass chimney.
- `?start=salon&seed=2592&at=18.97&pan=-1.93&tilt=50.1&clean&paused` looks back up at the second chandelier.
- `?start=enfilade&seed=2599&layout=original&sequence=full&at=2.88&pan=-117.86&tilt=51.45&clean&paused` looks up under the milk glass basket in the first drawing room. Compare `?start=enfilade&seed=2599&layout=original&sequence=full&at=23.9&pan=106.44&tilt=50.5&clean&paused` in a later room.

## Construction and controls

The seed determines the profile of the office glass. The rolled edge of the tulip waves five times around the shade. On the chimney a pressed collar turns outward above a narrower hollow neck. The closed spherical shades have a much subtler rib. A slotted screw head holds each end of the oval wall plate. Three smaller screws grip the rim of the shade in the metal cup. Curved brass tubes conceal the wiring. The arms of the chandeliers and the corresponding wall brackets share the same shade patterns at different scales.

In the French drawing rooms a ring of brass surrounds a bowl of fluted glass. A chain of little hexagonal pendants hangs from the curved wire under the ring. As the rooms fall apart you can find empty places along the wire. `ornament` affects the suspended drops, the brackets, the ceiling relief and the scrolls on the arms. `wear` increases the chance of a lost drop. `cleanliness` affects the metal and the glass.

The original practical lights remain in position. The shades are modelled around them. The hot centre of a lit bulb falls off towards its socket, while an unpowered shade picks up light from the room and window. The brass picks up highlights from actual lamps. The streaks on the rim, cuts in the glass and distant room colours are surface approximations. The pendants stay solid and do not require a separate transparency or reflection pass.

## Photographs studied

- The [IKEA Museum 1996 catalogue](https://ikeamuseum.com/en/explore/ikea-catalogue/1996-ikea-catalogue/) shows the gallery and lip of TONAL on page 225. Page 229 shows different treatments of opal glass, scalloped tulip shades and the brass crook of the ADAGIO wall light.
- The [Sorbonne](https://commons.wikimedia.org/wiki/File:Sorbonne_-_Lustres_2.jpg) shows how the unlit, round, pressed globes read against the ceiling. The [photograph of the parlor of the Lycée Molière](https://commons.wikimedia.org/wiki/File:Parloir-lyc%C3%A9e-Moli%C3%A8re.jpg) shows the lower arc of the arms beneath each sphere.
- The [Mairie du 4e arrondissement](https://commons.wikimedia.org/wiki/File:Mairie_Paris_4e_-_Lustre_%28oct_2022%29.jpg) shows the small rolled waves around an open shade and the conspicuous metalwork between the bulb holders. [Bibliothèque Mazarine](https://commons.wikimedia.org/wiki/File:Interior_of_Biblioth%C3%A8que_Mazarine_016.jpg) shows how the ornamental leaves return into the cast arms.
- The [Théâtre de Douai](https://commons.wikimedia.org/wiki/File:Th%C3%A9%C3%A2tre_de_Douai_-_hall_d%27entr%C3%A9e.JPG) has a heavy milk glass bowl suspended under a broad metal rim. The [Montgolfière chandeliers](https://commons.wikimedia.org/wiki/File:Montgolfiere_chandeliers.jpg) show the alternating light and dark facets of hanging crystal.

All profiles, curves, surface treatments and cast motifs were built for this project. The photographs remain outside the game.

## Verification

Run `node --expose-gc check-opaline.mjs` to check the light plan and the centres, shade shapes, power states, mounting heights, cuts, missing pendants and packed coordinates on the generated geometry. This includes a landing, a raised drawing room and both ends of several controls. The ceiling roses and shades use the existing salon and apartment shader variants. To compare generated geometry with the single-file build, run `python3 pack-standalone.py /tmp/opaline.html` followed by `node --expose-gc check-hearth.mjs /tmp/opaline.html`.
