'use strict';
// Tower of Babel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 2, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Tower of Babel",
  ref: "Genesis 11:1–9",
  bio: "Builders on the plain of Shinar use fired brick and bitumen. Work stops as their speech divides.",
  hazard: "A construction hoist climbs the tower, then parks at a crossing.",
  background: "a2",
  music: "babel",
  tile: 2,
  floor: {x: 471, y: 659, width: 498, style: "brick"},
  spawns: [545, 895, 640, 800],
  platforms: [
    {x: 354, y: 515, width: 226, ledge: true, style: "brick"},
    {x: 871, y: 452, width: 218, ledge: true, style: "brick"},
    {x: 440, y: 306, width: 231, style: "brick"},
    {x: 779, y: 175, width: 210, style: "brick"},
    {x: 657, y: 398, width: 137, motion: {frequency: 0.018, amplitude: 144}, style: "lift"}
  ],
  shift: {at: 1740, warning: 145, cue: "The builders are leaving", message: "The hoist comes to rest", effect: "dust"},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
