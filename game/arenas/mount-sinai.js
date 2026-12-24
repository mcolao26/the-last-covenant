'use strict';
// Mount Sinai: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 5, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Sinai",
  ref: "Exodus 19:16–20",
  bio: "Fire and smoke cover the mountain. Thunder rolls as the horn grows louder above the camp.",
  hazard: "Thunder and dust warn that the upper ridge is shifting.",
  background: "a5",
  music: "sinai",
  tile: 5,
  floor: {x: 153, y: 657, width: 1134, style: "rock"},
  platforms: [
    {x: 360, y: 528, width: 263, style: "rock"},
    {x: 593, y: 463, width: 258, rise: -81, style: "rock", settle: {x: 643, y: 500}},
    {x: 788, y: 346, width: 234, rise: -76, ledge: true, style: "rock", settle: {x: 886, y: 407}},
    {x: 1032, y: 499, width: 159, style: "rock"}
  ],
  shift: {at: 1540, warning: 180, duration: 120, cue: "The horn sounds. Take the lower path!", message: "The mountain trembles", sound: "earth", effect: "dust",
    add: [{x: 776, y: 546, width: 202, style: "rubble", arrival: {y: -48}}]},
  weather: {kind: "thunder", cycle: 570, lead: 120, duration: 94, cue: "Thunder on the ridge"},
  hazards: {},
  ambience: {particleColor: "#ffb35f9d"}
});
