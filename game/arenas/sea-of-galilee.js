'use strict';
// Sea of Galilee: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 3, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Sea of Galilee",
  ref: "Mark 4:35–41",
  bio: "A night crossing turns perilous as waves break over the fishing boat, then the water falls calm.",
  hazard: "The boats bob in the swell.",
  background: "a3",
  music: "galilee",
  tile: 3,
  floor: {x: 213, y: 588, width: 1014, motion: {frequency: 0.034, amplitude: 18, phase: 0}},
  platforms: [
    {x: 395, y: 397, width: 245, motion: {frequency: 0.045, amplitude: 38, phase: 0}},
    {x: 814, y: 446, width: 240, motion: {frequency: 0.045, amplitude: 38, phase: 3}}
  ],
  hazards: {},
  ambience: {particleColor: "#c5fcff99", rain: {cycle: 1400, from: 0, to: 953}, clearTint: "#ffbe6b1d"}
});
