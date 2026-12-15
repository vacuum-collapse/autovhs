# Les deux exemplaires

In a former apartment in Quatre-Paliers, a clerk has left two copies of a
property request on two matching desks. The town plan hanging above the
drawers shows the two internal courts of parcel C 217. Registration line
579 appears twice. A reminder slip asks the clerk to retain both copies.

## Watching the register

The direct route `?start=salon&seed=2592` keeps the six original doors,
their timing and the second look back through the suite. Some other
two-room visits start with a short walk to the first desk. A single
register can also turn up in a [longer apartment](SALON-SUITES.md). A corner
of the register lifts in a draught and falls back. When the sheet finally
turns over, the two open pages still read 216 and 217. Even the crossed-out
entries and the red *DUPLICATA* strike are in the same places.

| Direct link | Approximate timing from the start |
| --- | --- |
| [2584](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=2584&layout=original&zoom=1) | At 4.9 s the plan and the binder pile line up with the ledger. The leaf first stirs at 6.3 s, stands up at 7.5 s and lands by 8.2 s. The first pair of doors moves at 13.8 s. |
| [2578](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=2578&layout=original&zoom=1) | The same request, in a less crowded office approached from the other side. The visit to the desk begins at 6.1 s. |
| [2595](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=2595&layout=original&zoom=1) | Green lining, low armchair and two index presses. The page turns between 7.2 and 8.6 s. |
| [2596](https://vacuum-collapse.github.io/autovhs/?start=salon&seed=2596&layout=original&zoom=1) | With the first chandelier off, the clerk’s lamp picks out the paper against a darker leather inset. |

The seed and `weirdness` select the visit. It needs a furnished desk
and loose paper, so it leaves the empty preset alone. The room still
responds to `density`, `clutter`, `disorder`, `ornament`, `wear`, `age`,
`lighting` and the other shared controls. A lower zoom frequency leaves
the page motion intact. The lifts keep their existing clocks and route.

## Construction

Both rooms use the same desk layout and the same offsets for the bound
volumes. The memo moves between desks. Each volume lies on the upper
board of the previous one. Turned corner columns, a recessed writing
skin with two gilt rules, paired drawers, drop rings, keyholes, fluted
legs and a cane-backed tub chair replace the old office furniture.
The stand beside the green lamp holds a red pad. Its stamp, a pressed
glass ink bottle, the pen, a wired cord eye, the letter, clipped papers,
files and a loose red reading ribbon sit on separate contact surfaces.

The turning sheet has two printed faces. It bends by integrating the
local tangent from the binding out to an edge 280 mm away along the
paper. The lower corner leads the movement. Paper on the right darkens
as the sheet crosses the path from the banker's lamp. Both sides take
their lighting from their final positions. The desk stop sets the local
clock to 100. At 0, the original door stop, the page has settled.
Material 829 moves within the visibility bounds and bypasses the static
light bake. Ordinary papers use 600 and varnished lettering uses 601.
The drawer labels and the town plan share the same 1536 × 1536 atlas.

The camera approaches the register only in one of the two offices.
At other desks the turnings have fewer sides and the smallest inset
tacks and collars are left out. A desk without a close view uses
about a third fewer vertices. Both copies keep the same proportions.

## Original artwork and visual studies

`art/registre.mjs` draws a fictional 1838 town plan, the 1996 letter,
form, register, clerk’s note, seals, wire marks, spine bands, filing
slips and ink labels. Every entry, street, municipal mark and signature
was made up for this scene. The town, property and people are fictional.
Historical scans and photographs were studied for drawing conventions
and construction. No image or identifying record was imported.

* [Joigny, 1823](https://commons.wikimedia.org/wiki/File:1823_-_Joigny_-_Cadastres_section_H_287-297.jpg)
  for street-facing red structures, angled plot numbers and hatching.
  [Mozac, 1809](https://commons.wikimedia.org/wiki/File:Bourg_de_Mozac_cadastre_de_1809.jpg)
  and [Bourg des Marais, 1825](https://commons.wikimedia.org/wiki/File:Bourg-des-marais-1825.jpg)
  for washed parcels, deep-coloured public buildings and the changing
  widths of the garden strips.
* [Plan extract, 1851](https://commons.wikimedia.org/wiki/File:1851_juin_Presbyt%C3%A8re_plan_extrait_cadastre.JPG)
  and [section B of L'Union](https://commons.wikimedia.org/wiki/File:Cadastre_d%27Union_%28L%27%29_-_Section_B_de_Cournaudric%2C_feuille_unique%2C_%C3%A9ch._1-2500..jpg)
  for off-centre handwriting, cloth folds and pen pressure.
* [French bell mould](https://commons.wikimedia.org/wiki/File:Boulard_cloche_08621.jpg),
  [swan mould](https://commons.wikimedia.org/wiki/File:Boulard_cygne_08621.jpg)
  and [1712 paper](https://commons.wikimedia.org/wiki/File:Angenoust_1712_filigrane_04865.jpg)
  for the two raised wires, slender loops and faint irregular impression.
* [Blue communal stamp](https://commons.wikimedia.org/wiki/File:Timbre_fiscal_communal_fran%C3%A7ais-30_francs.jpg)
  and [green communal stamp](https://commons.wikimedia.org/wiki/File:Timbre_fiscal_communal_fran%C3%A7ais-1%2C50_nouveau_franc.jpg)
  for horizontal engraved lines, a contrasting overprint and perforations.
  The scene substitutes an invented bell emblem for official insignia.
* [Grand Bureau armchair](https://commons.wikimedia.org/wiki/File:Fauteuil_Grand_Bureau.JPG)
  for the gathered leather, woven panel, turned feet and nailhead strip.
  [The room](https://commons.wikimedia.org/wiki/File:Grand_Bureau_in_Mus%C3%A9e_Nissim_de_Camondo_3.jpg)
  and [the secretaire](https://commons.wikimedia.org/wiki/File:Grand_Bureau_Secr%C3%A9taire.JPG)
  for the warm veneers, fine gilt outlines and round pulls.

## Rebuilding and testing

The atlas can be rebuilt with Node.js, Inkscape, ImageMagick 7 and
URW Base 35 fonts. The game reads only the resulting local WebP.

```sh
node art/registre.mjs /tmp/registre.svg
inkscape /tmp/registre.svg --export-filename=/tmp/registre.png --export-width=3072
magick /tmp/registre.png -background white -alpha remove -resize 1536x1536 \
  -quality 91 -define webp:method=6 dist/print-registre.webp
node --expose-gc check-salon-registre.mjs
node --expose-gc check-salon.mjs
node --expose-gc check-palier-mesh.mjs
node check-palier.mjs
```

The register check probes route clearance, reading direction, urgent
walks, reduced motion, seeking during the turn, bend length, face UVs,
atlas bleed, packed materials and the moving page's culling bounds.

