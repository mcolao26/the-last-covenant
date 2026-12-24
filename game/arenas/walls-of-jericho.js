'use strict';
// Walls of Jericho: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 4, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Walls of Jericho",
  ref: "Joshua 6:1–20",
  bio: "Seven priests carry ram’s horns. On the seventh day the shout comes and the wall falls.",
  hazard: "After seven signals the upper walls fall away.",
  background: "a4",
  music: "jericho",
  tile: 2,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 286, y: 397, width: 225},
    {x: 598, y: 397, width: 245},
    {x: 929, y: 397, width: 225}
  ],
  hazards: {
    collapse: {
      interval: 360,
      at: 2520,
      count: 7,
      message: "The walls fall!",
      warningPrefix: "Horn ",
      sound: "earth",
      shake: 7,
      effect: {offsetX: 130, kind: "impact", color: "#ffde98", size: 242, lifetime: 36}
    }
  },
  ambience: {particleColor: "#ffe68a94"}
});
