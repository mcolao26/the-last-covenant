'use strict';
// Red Sea Crossing: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 0, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Red Sea Crossing",
  ref: "Exodus 14:19–29",
  bio: "A night wind opens a dry path between walls of water. At daybreak the sea returns.",
  hazard: "At dawn, the returning sea covers the lower crossing.",
  background: "a0",
  music: "battle",
  tile: 0,
  floor: {x: 825, y: 538, width: 450, style: "bank"},
  spawns: [390, 1060, 595, 880],
  platforms: [
    {x: 177, y: 638, width: 480, before: true, solid: true, style: "bank"},
    {x: 652, y: 638, width: 205, before: true, removeAfter: 150, solid: true, rise: -100, style: "bank"},
    {x: 630, y: 547, width: 204, style: "rock"}
  ],
  shift: {at: 1560, warning: 180, duration: 165, cue: "The sea is returning", message: "Head for the far bank",
    sound: "water", effect: "flood", add: [
      {x: 425, y: 579, width: 209, ledge: true, style: "rock", arrival: {y: 79}},
      {x: 190, y: 550, width: 202, ledge: true, style: "rock", arrival: {y: 109}}
    ]},
  hazards: {},
  ambience: {particleColor: "#c5fcff99"}
});
