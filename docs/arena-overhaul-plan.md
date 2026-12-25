# Arena overhaul

Red Sea Crossing sets the reference for authored joins, warning and movement beats, and Blender-rendered terrain aligned to the simulation. Keep its layout, artwork and timing intact. Retain each arena's existing distance painting and make separate terrain passes, with local animation and camera cues driven by the authoritative match clock and platforms.

| Arena | Opening layout | Transformation and art |
| --- | --- | --- |
| Valley of Elah | Streambed, climbable banks and uneven outcrops | A dust front accompanies a rockslide. A shelf descends into the stream and a raised gravel crossing forms above it. Limestone, alluvial gravel and dust. |
| Tower of Babel | Stepped brick terraces around a working hoist | Upper scaffolding descends and the hoist docks into a continuous middle walk. Fired brick, bitumen joints, scaffold planks and ropes. |
| Sea of Galilee | Two independently heaving fishing boats with a rigging route | The wind falls. The boats come alongside, lower a gangway and open a lateral route. Curved hulls, timber rigging, rain and wakes. |
| Walls of Jericho | Gate approach and high gate walks split around the entrance | Seven horn cues lead into a collapse. Battlements descend and the raised breach debris links them. Dressed limestone and fractured masonry. |
| Mount Sinai | Asymmetric terraces and a climb along the east ridge | The cloud descends, one high terrace shifts outward and a rock shelf uncovers a sheltered middle climb. Slate relief, mountain cloud and intermittent lightning. |
| Mount Carmel | Summit altar, lower saddle and sloped approaches | The warned altar fire is followed by rain. Side terraces settle and two banks open routes onto the wet saddle. Stone altar, ochre banks, smoke and runoff. |
| Noah’s Ark | Three timber levels with offset hatch gaps | The hull grounds and a boarding ramp descends toward a newly exposed rock shore. Heavy hull planks, sloping gangway and receding floodwater. |
| Garden of Eden | Forked canopy over a river and two banks | The eastern path closes while two roots become a bent crossing closer to the river. Moss, bark, leaf cover, mist and water. |
| The Lions’ Den | Staggered cavern walls over a deep chamber | The seal shifts at dawn, uncovering a high lip. A rope lift descends and a stepped passage opens at the chamber's right side. Cave limestone, rope, dawn beam and dust. |

## Scripture and level design

- The Elah stream and opposing camps, Babel's brick and bitumen, and Galilee's squall and calm come from the passages. The rockslide, moving construction rig and gangway are gameplay additions. [1 Samuel 17](https://www.biblegateway.com/passage/?search=1%20Samuel%2017&version=KJV), [Genesis 11:1–9](https://www.biblegateway.com/passage/?search=Genesis%2011%3A1-9&version=KJV), [Mark 4:35–41](https://www.biblegateway.com/passage/?search=Mark%204%3A35-41&version=KJV)
- Jericho's horns and falling wall, Sinai's cloud and thunder, and Carmel's fire and rain come from the passages. The specific breach, displaced shelves and traversable runoff channels are gameplay additions. [Joshua 6:1–20](https://www.biblegateway.com/passage/?search=Joshua%206%3A1-20&version=KJV), [Exodus 19:16–20](https://www.biblegateway.com/passage/?search=Exodus%2019%3A16-20&version=KJV), [1 Kings 18:20–45](https://www.biblegateway.com/passage/?search=1%20Kings%2018%3A20-45&version=KJV)
- The Ark grounds as floodwater recedes, Eden has a river and a guarded way, and the den is sealed with a stone until Daniel's rescue. The gangway, moving roots and lift rig are gameplay additions. [Genesis 8:1–14](https://www.biblegateway.com/passage/?search=Genesis%208%3A1-14&version=KJV), [Genesis 2–3](https://www.biblegateway.com/passage/?search=Genesis%202-3&version=KJV), [Daniel 6](https://www.biblegateway.com/passage/?search=Daniel%206&version=KJV)

## Progress

Implemented all nine layouts, their warning and transition phases, the Blender terrain atlases, and the phase-specific artwork. [Art sources and export guide](../art-source/arena-overhaul/README.md)

| Arena | Warning tick | Transition ticks | Scripted zoom | Opening and settled frames |
| --- | ---: | ---: | ---: | --- |
| Red Sea Crossing | 1260 | 1560–1920 | 0.80× | [Comparison](arena-overhaul/a0.jpg) |
| Valley of Elah | 1410 | 1620–1824 | 0.87× | [Comparison](arena-overhaul/a1.jpg) |
| Tower of Babel | 1560 | 1740–1970 | 0.86× | [Comparison](arena-overhaul/a2.jpg) |
| Sea of Galilee | 1320 | 1500–1746 | 0.86× | [Comparison](arena-overhaul/a3.jpg) |
| Walls of Jericho | 1855 | 2100–2244 | 0.82× | [Comparison](arena-overhaul/a4.jpg) |
| Mount Sinai | 1340 | 1540–1752 | 0.85× | [Comparison](arena-overhaul/a5.jpg) |
| Mount Carmel | 1500 | 1680–1868 | 0.88× | [Comparison](arena-overhaul/a6.jpg) |
| Noah’s Ark | 1550 | 1740–1968 | 0.82× | [Comparison](arena-overhaul/a7.jpg) |
| Garden of Eden | 1344 | 1530–1756 | 0.87× | [Comparison](arena-overhaul/a8.jpg) |
| The Lions’ Den | 1305 | 1470–1696 | 0.85× | [Comparison](arena-overhaul/a9.jpg) |

## Verification

- `npm test` passed before and after the overhaul. The final suite covered all 16 fighter kits, ten arenas, four boss fights, menus and rooms. The new terrain suite ran 882 bidirectional seam traversals at 3, 9 and 37 units per tick. It also checked delayed surfaces, drop-through and jump behavior, moving riders, edge recovery, and disabled stage hazards.
- `npm run build` passed. Chrome, Edge and a temporary copy of the existing Windows Electron shell rendered four team fighters from serialized guest snapshots at the opening, warning, active and settled phases of every arena. The paired Chrome captures show opening over settled. The desktop check loaded the built client through the app's local asset protocol and exercised Training with reduced motion and a 1280 × 720 viewport.
- Across the nine revised arenas in separate Chrome review runs, the original median frame interval was 5.6 ms. The updated per-arena medians were 5.5–5.6 ms. The slowest per-arena 95th percentile was 5.7 ms in both runs. Main-thread draw medians ranged from 0.2–0.4 ms before and 0.3–0.4 ms after. These figures are from one Windows workstation, with 75 measured frames per arena in a scripted four-fighter scene. The new compressed runtime art totals 1,157,014 bytes.
- The room suite exercised local creation, four seats, readiness, host controls, input relay and snapshots. Public room play and lower-end hardware remain unverified.
