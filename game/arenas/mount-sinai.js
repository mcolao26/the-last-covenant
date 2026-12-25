'use strict';
// Mount Sinai: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 5, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Sinai",
  ref: "Exodus 19:16–20",
  bio: "Fire and smoke cover the mountain. Thunder rolls as the horn grows louder above the camp.",
  hazard: "Thunder warns of a shifting ridge. A lower shelf opens a sheltered crossing.",
  background: "a5",
  music: "sinai",
  tile: 5,
  floor: {x: 154, y: 663, width: 339, style: "rock"},
  spawns: [365, 1110, 614, 809],
  platforms: [
    {x: 493, y: 663, width: 170, rise: -99, solid: true, style: "rock"},
    {x: 663, y: 564, width: 237, solid: true, style: "rock"},
    {x: 991, y: 529, width: 260, rise: -67, solid: true, style: "rock"},
    {x: 338, y: 466, width: 200, rise: -46, ledge: true, style: "rock"},
    {x: 620, y: 418, width: 210, rise: -75, ledge: true, style: "rock", settle: {x: 666, y: 393}},
    {x: 833, y: 343, width: 240, rise: -64, ledge: true, style: "rock", settle: {x: 933, y: 330}}
  ],
  shift: {at: 1540, warning: 200, duration: 212, cue: "The horn sounds · Take the lower terraces",
    message: "The ridge shifts · A shelf emerges below", sound: "earth", effect: "cloud", zoom: .85, mark: [4,5],
    add: [{x: 900, y: 564, width: 91, rise: -35, solid: true, style: "rock", delay: 96, arrival: {y: 65}}]},
  collision: {connections: [["floor",0],[0,1],[1,"shift-0"],["shift-0",2]]},
  weather: {kind: "thunder", cycle: 570, lead: 120, duration: 94, cue: "Thunder on the ridge"},
  hazards: {},
  ambience: {particleColor: "#ffb35f9d"}
});
