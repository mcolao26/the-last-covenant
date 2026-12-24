'use strict';
// Red Sea Crossing: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 0, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Red Sea Crossing",
  ref: "Exodus 14:19–29",
  bio: "A night wind opens a dry path between walls of water. At daybreak the sea returns.",
  hazard: "Surges push fighters toward center stage.",
  background: "a0",
  music: "battle",
  tile: 0,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 334, y: 428, width: 227},
    {x: 880, y: 428, width: 227},
    {x: 608, y: 294, width: 224}
  ],
  hazards: {
    warning: {
      cycle: 685,
      trigger: 598,
      duration: 87,
      message: "Rising tide",
      target: {x: 720},
      projectiles: [
        {kind: 15, x: 1490, y: 540, vx: -10, vy: 0, damage: 10, size: 70, lifetime: 80},
        {kind: 15, x: -60, y: 531, vx: 10, vy: 0, damage: 10, size: 67, lifetime: 80}
      ],
      sound: "water"
    }
  },
  ambience: {particleColor: "#c5fcff99"}
});
