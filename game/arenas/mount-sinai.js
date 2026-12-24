'use strict';
// Mount Sinai: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 5, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Sinai",
  ref: "Exodus 19:16–20",
  bio: "Fire and smoke cover the mountain. Thunder rolls as the horn grows louder above the camp.",
  hazard: "Lightning strikes marked ground.",
  background: "a5",
  music: "sinai",
  tile: 5,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 300, y: 420, width: 212},
    {x: 641, y: 253, width: 188},
    {x: 868, y: 426, width: 282}
  ],
  hazards: {
    warning: {
      cycle: 685,
      trigger: 598,
      duration: 87,
      message: "Lightning",
      target: {randomFighter: true, minX: 246, maxX: 1190, fallbackX: 720},
      burst: {y: 430, radius: 168, damage: 14},
      effect: {y: 0, kind: "bolt", color: "#ffdb73", size: 620, lifetime: 37},
      sound: "earth"
    }
  },
  ambience: {particleColor: "#ffb35f9d"}
});
