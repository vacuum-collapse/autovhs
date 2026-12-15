# Two clocks at 11:47

The Parisian offices and the French drawing-room variations of the connected living rooms keep their old mirror positions, room dimensions and timings. Look below the glass. The clock stands on a black slate plinth with a brass lip, floral inlay and a thumb catch beside III. Through the curved glass you can see both winding squares. Both offices show the exact minute recording began on 17 October 1996. If you have been walking for several minutes by now, check the tape counter again.

### Where to look

- `?start=salon&seed=2584&layout=original&at=8.18&pan=-61.66&tilt=20.46&clean&paused` faces the desk fireplace at the end of the page turn. The lamp and chandelier appear in the mirror.
- `?start=enfilade&seed=2594&layout=original&sequence=full&at=37.83&pan=44.33&tilt=-12.31&clean&paused` faces a second mantel in the drawing rooms. Look for an asymmetric set of ornaments and the bell on the casting.

## Architectural record

The office and apartment use different heights and chimney openings. There is 35–36 cm between the front of the fire slips and the rear brick. The splayed returns expose both long and short bricks. An iron plate leans back against the wall, with a cast cartouche over the grate. In some apartments the mark on the casting repeats the bell on the clerk's seal. The drawer lies under the grate and has room to slide between the feet of the two dogs.

The seed picks the stone and the household's remaining fittings. `ornament` affects the laurel stems and stone fillets. `clutter` and furnishing density affect the surviving garniture. `cleanliness` affects the grate. Deepening damage in repeated drawing rooms can leave spent coal, one surviving urn, or bare stone. Some of these rooms stand on a raised floor. Their fixtures, shadow volumes, mirror and sill all rise with them.

## Reference photographs

These observations informed the model. All geometry, motifs, surface functions and dial lettering are original. No reference photograph is in the game.

- The [Hôtel de Soubise](https://commons.wikimedia.org/wiki/File:Fireplace_in_the_Grande_chambre_de_la_princesse_in_the_H%C3%B4tel_de_Soubise.jpg) has a pale veined stone case, dark splayed iron lining and a narrow slab with inset borders. The [pavillon Boncourt](https://commons.wikimedia.org/wiki/File:Paris_-_fireplace_pavillon_Boncourt.JPG) also has coloured stone in the hearth and paired vessels.
- In the Musée Jacquemart-André [surround](https://commons.wikimedia.org/wiki/File:Detail_of_a_fireplace_in_the_Mus%C3%A9e_Jacquemart-Andr%C3%A9_%2802%29.jpg) the veins run straight through the mouldings. A [second lintel](https://commons.wikimedia.org/wiki/File:Detail_of_a_fireplace_in_the_Mus%C3%A9e_Jacquemart-Andr%C3%A9_%2803%29.jpg) shows a central pleated shell and a pair of opposed curling stems.
- The [iron fireback](https://commons.wikimedia.org/wiki/File:Fireback_firebacks_plaque_de_cheminee_-_034.jpg) shows the granular texture of a sand casting, low relief and a worn perimeter. The [panel with corner shields](https://commons.wikimedia.org/wiki/File:Taque_de_chemin%C3%A9e.jpg) shows how the relief catches light even on a blackened surface.
- A [black marble clock](https://commons.wikimedia.org/wiki/File:Marble_Clock%2C_fancy_shape%2C_gilt_engraved_lines%2C_inlaid_Malachite_reliefs.jpg) has a round movement on a low plinth, symmetrical volutes, a minute track outside the Roman numerals and pierced hands. [William Batty & Sons](https://commons.wikimedia.org/wiki/File:William_Batty_%26_Sons_Ltd_mantel_clock%2C_late_19th_century.jpg) gives a second view of winding holes, curved glass and the side catch.
- The [Grand Salon at Camondo](https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_Nissim_de_Camondo_-_Grand_Salon.JPG) shows an arrangement of a central object and blue and bronze vessels against a mirror.

## Checks

Run `node --expose-gc check-hearth.mjs` at the project root. It checks sight lines into the actual recesses, the front rail, the depth of the cheeks, the clock faces, keeping all new surfaces in the old footprint, packed vertex precision and the two shader feature sets. The mesh checks include a raised chamber and full-density office. The office lathe now shares vertices across smooth changes of tangent. It keeps intentional sharp edges and per-section paint coordinates.


To compare the worker payload with a packed page, run `python3 pack-standalone.py /tmp/hearth.html` followed by `node --expose-gc check-hearth.mjs /tmp/hearth.html`. This compares the meshes from both families byte for byte.
