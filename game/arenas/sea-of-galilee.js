'use strict';
// Sea of Galilee: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 3, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Sea of Galilee",
  ref: "Mark 4:35–41",
  bio: "A night crossing turns perilous as waves break over the fishing boat, then the water falls calm.",
  hazard: "A squall separates the boats. The water then grows calm.",
  background: "a3",
  music: "galilee",
  tile: 3,
  floor: {x: 205, y: 552, width: 698, style: "boat", motion: {frequency: 0.036, amplitude: 18}},
  spawns: [490, 1130, 670, 815],
  platforms: [
    {x: 1030, y: 557, width: 253, solid: true, style: "boat", gustOffset: 52,
      motion: {frequency: 0.033, amplitude: 39, horizontal: 31, phase: 1.9}, settle: {x: 923, y: 548}},
    {x: 413, y: 396, width: 205, style: "rigging", motion: {frequency: 0.036, amplitude: 18}}
  ],
  shift: {at: 1500, warning: 170, duration: 180, cue: "The squall is easing", message: "The waters grow calm", effect: "calm"},
  weather: {kind: "squall", cycle: 390, lead: 78, duration: 108, force: 0.16, cue: "A wind gust is coming"},
  itemSpots: [525, 790, 1120],
  hazards: {},
  ambience: {particleColor: "#c5fcff99", clearTint: "#ffd79c1c"}
});
