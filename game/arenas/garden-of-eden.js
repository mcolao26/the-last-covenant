'use strict';
// Garden of Eden: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 8, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Garden of Eden",
  ref: "Genesis 2–3",
  bio: "A river flows out from the garden where the tree of life and the tree of knowledge grow.",
  hazard: "The eastern canopy closes above a safe bank. Roots descend to form a crossing over the river.",
  background: "a8",
  music: "eden",
  tile: 4,
  floor: {x: 183, y: 582, width: 449, style: "bank"},
  spawns: [405, 1040, 545, 900],
  platforms: [
    {x: 808, y: 582, width: 449, solid: true, style: "bank"},
    {x: 560, y: 668, width: 324, ledge: true, style: "root"},
    {x: 324, y: 414, width: 262, style: "root"},
    {x: 561, y: 321, width: 287, style: "root"},
    {x: 846, y: 414, width: 244, before: true, style: "root"}
  ],
  shift: {at: 1530, warning: 186, duration: 226, cue: "The eastern canopy is closing · The bank below stays open",
    message: "The canopy closes · Follow the roots over the river", effect: "guard", zoom: .87, mark: [4],
    add: [
      {x: 632, y: 582, width: 88, rise: 48, solid: true, style: "root", delay: 32, arrival: {y: -90}},
      {x: 720, y: 630, width: 88, rise: -48, solid: true, style: "root", delay: 32, arrival: {y: -90}}
    ]},
  collision: {connections: [["floor","shift-0"],["shift-0","shift-1"],["shift-1",0]]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
