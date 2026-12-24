'use strict';
// Garden of Eden: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 8, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Garden of Eden",
  ref: "Genesis 2–3",
  bio: "A river flows out from the garden where the tree of life and the tree of knowledge grow.",
  hazard: "Vines grow into temporary pathways.",
  background: "a8",
  music: "eden",
  tile: 4,
  floor: {x: 213, y: 588, width: 1014},
  platforms: [
    {x: 305, y: 408, width: 269},
    {x: 865, y: 408, width: 269},
    {x: 595, y: 270, width: 250, visibility: {cycle: 780, visibleFrom: 330}}
  ],
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
