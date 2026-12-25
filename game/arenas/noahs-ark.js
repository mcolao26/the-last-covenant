'use strict';
// Noah’s Ark: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 7, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Noah’s Ark",
  ref: "Genesis 6–8",
  bio: "A wooden ark bears Noah’s household and the animals above the flooded earth.",
  hazard: "The ark grounds. The lower hatch opens and a gangway connects the hull to shore.",
  background: "a7",
  music: "ark",
  tile: 3,
  floor: {x: 271, y: 641, width: 845, style: "hull"},
  platforms: [
    {x: 277, y: 487, width: 316, ledge: true, style: "deck"},
    {x: 769, y: 488, width: 350, style: "deck"},
    {x: 340, y: 334, width: 361, ledge: true, style: "deck"},
    {x: 701, y: 334, width: 157, rise: 63, style: "deck"},
    {x: 981, y: 338, width: 166, ledge: true, style: "deck"}
  ],
  shift: {at: 1740, warning: 190, duration: 228, cue: "Land ahead · The lower hatch is opening",
    message: "The ark grounds · Access to the shore is opening", sound: "earth", effect: "ground", zoom: .82,
    add: [
      {x: 1116, y: 641, width: 130, rise: -62, solid: true, style: "deck", delay: 88, arrival: {y: -76}},
      {x: 1246, y: 579, width: 137, rise: -19, solid: true, style: "rock", delay: 50, arrival: {y: 102}},
      {x: 593, y: 487, width: 176, rise: 1, style: "deck", delay: 35, arrival: {y: 112}}
    ]},
  collision: {connections: [[2,3],[0,"shift-2"],["shift-2",1],["floor","shift-0"],["shift-0","shift-1"]]},
  itemSpots: [448, 608, 825, 1040],
  hazards: {},
  ambience: {particleColor: "#c5fcff99", rain: {cycle: 108000, from: 0, to: 1740}}
});
