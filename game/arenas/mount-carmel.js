'use strict';
// Mount Carmel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 6, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Carmel",
  ref: "1 Kings 18:20–45",
  bio: "Fire consumes the offering on the twelve stones. A small cloud rises and rain follows.",
  hazard: "Flames erupt at the altar.",
  background: "a6",
  music: "carmel",
  tile: 1,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 240, y: 436, width: 265},
    {x: 924, y: 436, width: 264}
  ],
  hazards: {
    warning: {
      cycle: 685,
      trigger: 598,
      duration: 87,
      message: "Altar fire",
      target: {x: 344},
      burst: {y: 430, radius: 168, damage: 14},
      effect: {y: 0, kind: "beam", color: "#ffdb73", size: 620, lifetime: 37},
      sound: "earth"
    }
  },
  ambience: {particleColor: "#ffe68a94", rain: {cycle: 1300, from: 811, to: 1300}}
});
