'use strict';
// Noah’s Ark: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 7, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Noah’s Ark",
  ref: "Genesis 6–8",
  bio: "A wooden ark bears Noah’s household and the animals above the flooded earth.",
  hazard: "The ark grounds, revealing a rock shelf beside the hull.",
  background: "a7",
  music: "ark",
  tile: 3,
  floor: {x: 283, y: 644, width: 850, style: "hull"},
  platforms: [
    {x: 289, y: 492, width: 276, style: "deck"},
    {x: 657, y: 492, width: 476, style: "deck"},
    {x: 333, y: 341, width: 498, style: "deck"},
    {x: 920, y: 341, width: 212, style: "deck"}
  ],
  shift: {at: 1740, warning: 165, duration: 130, cue: "Land ahead", message: "The ark comes to rest", sound: "earth", effect: "ground",
    add: [{x: 1112, y: 532, width: 223, rise: 37, solid: true, style: "rock", arrival: {y: 110}}]},
  itemSpots: [448, 608, 825, 1040],
  hazards: {},
  ambience: {particleColor: "#c5fcff99", rain: {cycle: 108000, from: 0, to: 1740}}
});
