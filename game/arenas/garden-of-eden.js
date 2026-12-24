'use strict';
// Garden of Eden: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 8, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Garden of Eden",
  ref: "Genesis 2–3",
  bio: "A river flows out from the garden where the tree of life and the tree of knowledge grow.",
  hazard: "The eastern canopy closes, shifting the fight toward the river.",
  background: "a8",
  music: "eden",
  tile: 4,
  floor: {x: 183, y: 582, width: 449, style: "bank"},
  spawns: [405, 1040, 545, 900],
  platforms: [
    {x: 808, y: 582, width: 449, solid: true, style: "bank"},
    {x: 558, y: 607, width: 326, ledge: true, style: "root"},
    {x: 324, y: 414, width: 262, style: "root"},
    {x: 561, y: 321, width: 287, style: "root"},
    {x: 846, y: 414, width: 244, before: true, style: "root"}
  ],
  shift: {at: 1530, warning: 160, cue: "The eastern path is closing", message: "The way is guarded", effect: "guard"},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
