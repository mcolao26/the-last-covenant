'use strict';
// Valley of Elah: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 1, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Valley of Elah",
  ref: "1 Samuel 17:1–51",
  bio: "Two armies hold the hills above the valley where David selects five stones from the streambed.",
  hazard: "Wide, steady ground. No hazards.",
  background: "a1",
  music: "elah",
  tile: 1,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 462, y: 414, width: 516}
  ],
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
