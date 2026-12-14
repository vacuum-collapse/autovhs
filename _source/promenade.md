# The covered walks

Westcross Shopping Centre is closed for the afternoon. Enter through the staff door with `?start=promenade&seed=13`. The two courts, walks, shop units and lift stops come from that tape's plan. The lettering on the directory, a bus destination blind and a redevelopment model behind glass use the same plan.

## Tapes to try

Times are approximate. They can shift a little with the operator's stride or a change to the layout.

| Link | What to watch |
| --- | --- |
| `?start=promenade&seed=13&zoom=1` | At 9 s a coin ride in the Rotunda has a destination in the next court. Look for its reflection inside the lift at 23 s and find it again in the planning display at 46–49 s. Keep an eye on the roadway. The clock stops at 62 s. A shutter lifts just enough to see a pair of children's shoes at 74 s. |
| `?start=promenade&seed=51&zoom=1` | Follow Pepper Street to the early-closing shop around 19 s. At 57 s the path passes over an information desk. Look back at the landing in the lift mirror at 92 s, then check the locator in Exchange Court at 104 s. |
| `?start=promenade&seed=96&zoom=1` | Check the red light on the map in Church Court at 8.7, 10.7 and 12 s. The bus is parked in St Jude's Square much further on. |
| `?start=promenade&seed=2592` | Take the long stair after the lift. A brass tree and a date plaque mark a past refit above the doors to Fountain Square at 58 s. Watch the second hand over the pendulum around 84 s. |
| `?start=promenade&seed=12` | Two shopping streets meet at a transverse walk. Take the turn, stop at the crossing lift around 66 s, and finish on the other side of the centre at a fixed locator. |
| `?start=promenade&seed=58&zoom=0` | A short, low-level precinct with all five stops, recorded wide. |

To jump straight to the model, use `?start=promenade&seed=13&zoom=1&at=45.4`. To look down over the desk, use `?start=promenade&seed=51&zoom=1&at=55.8`.

Append `&clean` to compare the same exposure without the tape transfer. `cleanliness` affects the surfaces and debris independently of that switch. The original photo booth and fountain remain on `?start=mall&seed=2592`.

## How the tape is assembled

The planner grows two polygonal courts with eight to fourteen frontages each. It chooses the ports for one or two curved streets, adds short branches, and tests whether a transverse route can reach the other street. A raised landing may allow a view down into a separate shopping aisle. The operator stays on one level at that junction. Court roofs, galleries, projecting bays, arches, stair nosings, ceramic friezes and brass handrails follow the local geometry.

The camera follows graph edges in order. A visit down a spur uses the same edge in reverse on the way out. Each court can have one central attraction and one stop on its perimeter. The stop order depends on which way the operator goes around the court. The lift and roller shutter can also interrupt a crossing. Secondary glances follow shop windows on the chosen route. The next doors lead to the Crescent cinema.

- `complexity` changes the chance of extra streets, spurs and upper galleries. `ornament` controls ribs, rails, cornices and metalwork.
- `density` affects freestanding furniture, counters and window displays. `clutter`, `rubble`, `disorder` and `cleanliness` affect loose stock by closed units. Pristine floors stay clear. `age` and `wear` still affect the finishes.
- `weirdness` allows the locator to visit the opposite court, a small model to move or a dated proposal to get ahead of the year. `drift` adjusts the walking line inside the measured clearances.
- `lighting` controls lamps and diffuse sky. `material` can replace the original terrazzo. Try `&hue=plum&colour=.82` to coordinate plaster, enamel and tilework. `zoom=1` keeps the full run of close views. `zoom=0` leaves the lens wide.

Run `node check-promenade.mjs` to check the plan, marked route, headroom, stairs, sightlines and reflected lift image. `PLANS=1800 ALL_MESH=1 node check-promenade.mjs` adds random plans, fallen stock, extreme controls and reduced-motion walks.

## Photographic studies

All geometry, signage layouts and compositions are original. The photographs informed proportions, period display practice and construction. They are linked here for comparison. No reference photographs are shipped in the player.

- The [octagonal rooflight](https://commons.wikimedia.org/wiki/File:Octagonal_rooflight_over_the_Wulfrun_Centre%2C_Wolverhampton_-_geograph.org.uk_-_1764007.jpg) and [vaults at Wulfrun](https://commons.wikimedia.org/wiki/File:Rooflights_over_the_Wulfrun_Centre%2C_Wolverhampton_-_geograph.org.uk_-_1764946.jpg) in Wolverhampton, [King’s Square in West Bromwich](https://commons.wikimedia.org/wiki/File:King%27s_Square%2C_Sandwell_Centre%2C_West_Bromwich_-_geograph.org.uk_-_107367.jpg), [the galleries at Merry Hill](https://commons.wikimedia.org/wiki/File:Merry_Hill_Mall_View_-_geograph.org.uk_-_6683742.jpg) and a [Birmingham roofscape photographed in 2000](https://commons.wikimedia.org/wiki/File:View_from_Rotunda%2C_Birmingham_-_2000-11-24_-_Andy_Mabbett_-_12.jpg) informed the sections and skylights.
- [Redditch’s suspended clock](https://commons.wikimedia.org/wiki/File:A_clock_in_the_Kingfisher_Shopping_Centre%2C_Redditch_-_geograph.org.uk_-_3938469.jpg), [its terrazzo borders](https://commons.wikimedia.org/wiki/File:Floor_finish%2C_part_of_Kingfisher_shopping_centre%2C_Redditch_-_geograph.org.uk_-_3939725.jpg), [a closed unit on Evesham Walk](https://commons.wikimedia.org/wiki/File:The_closed_Woolworths_store%2C_Unit_41_Evesham_Walk%2C_Kingfisher_Shopping_Centre_-_geograph.org.uk_-_1954386.jpg) and [the Crowngate arcade in Worcester](https://commons.wikimedia.org/wiki/File:Arcade_in_Crowngate%2C_Worcester_-_geograph.org.uk_-_4760661.jpg) informed the period of the fit-out. Several photographs document older buildings at a later date.
- [A postcard stand in 1993](https://commons.wikimedia.org/wiki/File:1993-05_Kreta_-_Wilma_Lippens_bij_oude_molen.jpg), [a video retailer in 1995](https://commons.wikimedia.org/wiki/File:Mosquito_Girl_at_Groovy_Movies_Halloween_1995.jpg), [a Haarlem bookshop in 1996](https://commons.wikimedia.org/wiki/File:Fred_Breedt_en_Maria_Holt_van_Standaard_Boekhandel_Coeberg_ten_tijde_van_het_100-jarig_bestaan._Gedempte_Oude_Gracht_70%2C_NL-HlmNHA_54036523.JPG) and [a gift shop in 1998](https://commons.wikimedia.org/wiki/File:Gift_shop._Ore_freighter_-_museum_Dulth%2C_MN._1998_%2810163421634%29.jpg) informed the density of stock and size of display lettering.
- [The old Harbour Park Mall map](https://commons.wikimedia.org/wiki/File:Old_map_of_Harbour_Park_Mall_in_Nanaimo.jpg), [the Abilene opening-day plan](https://commons.wikimedia.org/wiki/File:Opening_Day_Layout_Mall_Of_Abilene.jpg), [a granite information counter](https://commons.wikimedia.org/wiki/File:Information_desk_%28151519095%29.jpg), [a double-decker ride](https://commons.wikimedia.org/wiki/File:Kiddie_Ride_bus.jpg), [a steel lift landing](https://commons.wikimedia.org/wiki/File:OTIS_ELEVATOR_%2813%29.jpg), [its threshold](https://commons.wikimedia.org/wiki/File:OTIS_ELEVATOR_%285%29.jpg) and [a call plate](https://commons.wikimedia.org/wiki/File:OTIS_ELEVATOR_%2810%29.jpg) informed the moving exhibits and signage.

### Coachwork and lights

In seed 13 the machine stands on the old court inlay. At 8.7 s, look
through the lower opening. A second yellow tub fits inside the radiused
fibreglass shell. The upper windows carry two different strips of printed
faces. Lettering, the coachworks badge, service label and 20p ticket
are separate prints. The coin box is on its own plinth, away from the
motor pivot. Watch the moving centre, then the stationary outer frame.
The headlamps make a warm pool on the polished surface ahead as the
contact closes.

The [photographic reference](https://commons.wikimedia.org/wiki/File:Kiddie_Ride_bus.jpg)
shows the relative size of a rider's seat, the inset roof and the way
the coin mechanism sits beside a moving cab. All coachwork geometry
and printed designs in Westcross are original to this game.
