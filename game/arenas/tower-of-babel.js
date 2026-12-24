'use strict';
// Tower of Babel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 2, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Tower of Babel",
  ref: "Genesis 11:1–9",
  bio: "Builders on the plain of Shinar use fired brick and bitumen. Work stops as their speech divides.",
  hazard: "The outer scaffolds rise and fall.",
  background: "a2",
  music: "babel",
  tile: 2,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 260, y: 451, width: 206, motion: {frequency: 0.03, amplitude: 65, phase: 0}},
    {x: 574, y: 328, width: 290},
    {x: 974, y: 451, width: 206, motion: {frequency: 0.03, amplitude: 65, phase: 3.14}}
  ],
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
