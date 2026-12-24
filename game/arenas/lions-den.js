'use strict';
// The Lions’ Den: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 9, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "The Lions’ Den",
  ref: "Daniel 6",
  bio: "A stone seals the den. Daniel survives the night unharmed and answers the king at dawn.",
  hazard: "Lions pounce across the lower level.",
  background: "a9",
  music: "lions",
  tile: 5,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 259, y: 448, width: 273},
    {x: 697, y: 354, width: 272},
    {x: 1040, y: 484, width: 190}
  ],
  hazards: {
    warning: {
      cycle: 685,
      trigger: 598,
      duration: 87,
      message: "Lion’s charge",
      target: {x: 720},
      projectiles: [
        {kind: 7, x: -60, y: 531, vx: 10, vy: 0, damage: 10, size: 67, lifetime: 159}
      ],
      sound: "swing"
    }
  },
  ambience: {particleColor: "#ffe68a94"}
});
