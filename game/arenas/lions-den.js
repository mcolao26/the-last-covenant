'use strict';
// The Lions’ Den: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 9, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "The Lions’ Den",
  ref: "Daniel 6",
  bio: "A stone seals the den. Daniel survives the night unharmed and answers the king at dawn.",
  hazard: "The seal rolls aside at dawn. A rope lift descends and an outer shelf opens.",
  background: "a9",
  music: "lions",
  tile: 5,
  floor: {x: 315, y: 671, width: 810, style: "rock"},
  platforms: [
    {x: 236, y: 523, width: 242, rise: -43, ledge: true, style: "rock"},
    {x: 158, y: 389, width: 210, ledge: true, style: "rock"},
    {x: 960, y: 504, width: 218, ledge: true, style: "rock"},
    {x: 1116, y: 356, width: 169, rise: -31, ledge: true, style: "rock"},
    {x: 472, y: 354, width: 142, rise: -34, ledge: true, style: "rock"}
  ],
  shift: {at: 1470, warning: 165, duration: 226, cue: "Daybreak · The seal is about to move",
    message: "The seal rolls away · A rope lift descends", effect: "dawn", zoom: .85,
    add: [
      {x: 630, y: 438, width: 180, ledge: true, style: "lift", delay: 48, arrival: {y: -204},
        motion: {frequency: .022, amplitude: 107, after: 1}},
      {x: 1125, y: 671, width: 128, rise: -74, solid: true, style: "rock", delay: 88, arrival: {x: 108}},
      {x: 1253, y: 597, width: 115, rise: -3, solid: true, style: "rock", delay: 88, arrival: {x: 108}},
      {x: 632, y: 259, width: 171, ledge: true, style: "rock", delay: 78, arrival: {y: -42}}
    ]},
  collision: {connections: [["floor","shift-1"],["shift-1","shift-2"]]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
