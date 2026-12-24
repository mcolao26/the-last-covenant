'use strict';
// Valley of Elah: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 1, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Valley of Elah",
  ref: "1 Samuel 17:1–51",
  bio: "Two armies hold the hills above the valley where David selects five stones from the streambed.",
  hazard: "Open ground and low riverbanks. No hazards.",
  background: "a1",
  music: "elah",
  tile: 1,
  floor: {x: 406, y: 594, width: 628, style: "stream"},
  platforms: [
    {x: 148, y: 517, width: 262, rise: 77, solid: true, style: "bank"},
    {x: 1030, y: 594, width: 262, rise: -77, solid: true, style: "bank"}
  ],
  itemSpots: [520, 720, 920],
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
