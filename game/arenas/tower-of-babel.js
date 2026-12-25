'use strict';
// Tower of Babel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 2, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Tower of Babel",
  ref: "Genesis 11:1–9",
  bio: "Builders on the plain of Shinar use fired brick and bitumen. Work stops as their speech divides.",
  hazard: "The scaffold descends and the hoist docks between the brick terraces.",
  background: "a2",
  music: "babel",
  tile: 2,
  floor: {x: 457, y: 666, width: 526, style: "brick"},
  spawns: [545, 895, 640, 800],
  platforms: [
    {x: 278, y: 545, width: 199, solid: true, style: "brick"},
    {x: 477, y: 541, width: 153, rise: -78, solid: true, style: "brick"},
    {x: 790, y: 463, width: 317, solid: true, style: "brick"},
    {x: 346, y: 349, width: 226, ledge: true, style: "deck", settle: {x: 309, y: 438, delay: 36}},
    {x: 850, y: 264, width: 250, ledge: true, style: "brick"},
    {x: 630, y: 395, width: 160, motion: {frequency: .018, amplitude: 127}, settle: {y: 463}, ledge: true, style: "lift"}
  ],
  shift: {at: 1740, warning: 180, duration: 230, cue: "The builders are leaving · The hoist will dock",
    message: "The scaffold lowers · Cross when the hoist docks", effect: "hoist", zoom: .86, mark: [3,5]},
  collision: {connections: [[0,1],[1,5],[5,2]]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
