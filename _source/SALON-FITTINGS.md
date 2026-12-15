# Salon casements and door furniture

The original pair of Parisian offices shares its casements, trim and
lighting with the [subdivided apartments](SALON-SUITES.md). Its two
chambers keep the six independent door motions and their sequence.
Some routes now include [a visit to the register](SALON-REGISTRE.md) before
the doors begin to move.

* `?start=salon&seed=2592` shows the striped blue-green brocade at 1.9 s.
  Look at the handles from 5.8 s as each lever moves before its leaf.
* `?start=salon&seed=2594&layout=original` has four closer, crimson-dressed bays at 2.4 s.
* `?start=salon&seed=2595&layout=original` uses enameled lock plates with oval handles.
* `?start=salon&seed=2600&layout=original` has a lift followed by plainer cloth and
  the aged oval lock set.

## Physical details

A 163 mm masonry return surrounds the privacy glass. Behind it a diffuse
image of the opposite service court shifts with the angle of view. There
are separate meeting stiles, mortise hinges, glazing beads, an iron and
brass espagnolette with a captive hook, and a stepped sill. Each cast-iron
radiator section returns around a real gap. Two joining pipes, the feet,
a handwheel, a shut-off valve and two floor collars complete the circuit.

The material follows the woven panels from pole to weighted hem. The
curtain cutter shared with the house sets the pleats, draw cords and
asymmetry. The offices have their own scalloped valance, short fringe and
woven stripe. Light through the lining contributes to the fabric. The
bottom of a hanging panel moves with the pressure change behind the doors.
The tied throat and heading remain still. The moving textile stays out of
the static ray pass.

The enamel finish uses a wood grain aligned to each rail or stile. It
wears fastest at the brass shoes and around the lever. Each moving handle
carries its offsets from the spindle. It starts to turn 218 ms before the
hinge moves, completes the drop at 16 ms and springs back between 184 and
539 ms. Followers move through a smaller angle. The fixed plate, keyhole,
slotted screws and hinge fittings move with the timber alone.

The room uses material 826 for the hanging panels, 827 for the cast
sections and 828 for the door finish. The lever lives in each leaf's
existing brass material with its own local UVs. No new texture or render
pass is needed.

## Photographic studies

All geometry is procedural. These references informed the design.

* [Grand Bureau, Musée Nissim de Camondo](https://commons.wikimedia.org/wiki/File:Grand_Bureau_in_Mus%C3%A9e_Nissim_de_Camondo_3.jpg)
  for full-height striped hangings, deep scallops and weighted tiebacks.
* [Paris office espagnolette](https://commons.wikimedia.org/wiki/File:Espagnolette_in_a_office_in_Paris_5e03e4dd6d835f205346bc123f1022b4.jpg)
  and [Louvre room 663](https://commons.wikimedia.org/wiki/File:Espagnolette_de_la_salle_663_du_Mus%C3%A9e_du_Louvre_1.jpg)
  for the long bolt, turned collars, holding hook and reeded boss.
* [Kerguéhennec radiator](https://commons.wikimedia.org/wiki/File:Radiator_Kerguehennec_01.jpg)
  and [refurbished cast-iron sections](https://commons.wikimedia.org/wiki/File:Cast_Iron_Radiator_Refurbishment.jpg)
  for repeated hollow ribs, pipe unions, feet and the gap under the sill.
* [Camondo lever](https://commons.wikimedia.org/wiki/File:Door_handle_of_the_toilet_door_in_the_Mus%C3%A9e_Nissim-de-Camondo.jpg)
  for the rounded crook, fine reeds and two crossed bands.
* [Marie Curie's office](https://commons.wikimedia.org/wiki/File:Door_knob_to_Marie_Curie%27s_office.jpg)
  and [Palais-Royal](https://commons.wikimedia.org/wiki/File:Palais-Royal_-_Conseil_d%E2%80%99%C3%89tat_-_10.jpg)
  for the darkened bronze oval, restrained lock furniture and a more
  ornate version with paired burgundy plates and gilded borders.

## Regression checks

Run `node --expose-gc check-salon-fittings.mjs` to exercise all three
handle and curtain styles, hem clearance, pressure travel, the spindle
and hinge transforms, visibility bounds and the compressed payload.
Use `node --expose-gc check-salon.mjs` and
`node --expose-gc check-palier-mesh.mjs` for the continuous route
and the measured thresholds.
