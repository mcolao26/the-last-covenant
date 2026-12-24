'use strict';
// Noah’s Ark: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 7, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Noah’s Ark",
  ref: "Genesis 6–8",
  bio: "A wooden ark bears Noah’s household and the animals above the flooded earth.",
  hazard: "Heavy waves wash over the deck.",
  background: "a7",
  music: "ark",
  tile: 3,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 534, y: 421, width: 372},
    {x: 280, y: 282, width: 211},
    {x: 940, y: 282, width: 211}
  ],
  hazards: {
    warning: {
      cycle: 685,
      trigger: 598,
      duration: 87,
      message: "Breaking wave",
      target: {x: 720},
      projectiles: [
        {kind: 15, x: -60, y: 531, vx: 10, vy: 0, damage: 10, size: 67, lifetime: 159}
      ],
      sound: "water"
    }
  },
  ambience: {particleColor: "#ffe68a94"}
});
