'use strict';
// The Lions’ Den: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 9, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "The Lions’ Den",
  ref: "Daniel 6",
  bio: "A stone seals the den. Daniel survives the night unharmed and answers the king at dawn.",
  hazard: "At dawn, a rope lift descends into the pit.",
  background: "a9",
  music: "lions",
  tile: 5,
  floor: {x: 315, y: 671, width: 810, style: "rock"},
  platforms: [
    {x: 246, y: 501, width: 220, ledge: true, style: "rock"},
    {x: 166, y: 371, width: 203, ledge: true, style: "rock"},
    {x: 962, y: 502, width: 232, ledge: true, style: "rock"},
    {x: 1069, y: 365, width: 200, ledge: true, style: "rock"}
  ],
  shift: {at: 1470, warning: 150, duration: 150, cue: "Daybreak above the den", message: "The stone is rolled away", effect: "dawn",
    add: [{x: 635, y: 462, width: 170, style: "lift", arrival: {y: -188}, motion: {frequency: 0.025, amplitude: 117, after: 1}}]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
