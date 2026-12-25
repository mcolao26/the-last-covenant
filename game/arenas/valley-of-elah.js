'use strict';
// Valley of Elah: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 1, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Valley of Elah",
  ref: "1 Samuel 17:1–51",
  bio: "Two armies hold the hills above the valley where David selects five stones from the streambed.",
  hazard: "A dust surge brings down a shelf and raises a gravel route above the stream.",
  background: "a1",
  music: "elah",
  tile: 1,
  floor: {x: 406, y: 594, width: 628, style: "stream"},
  platforms: [
    {x: 148, y: 517, width: 262, rise: 77, solid: true, style: "bank"},
    {x: 1030, y: 594, width: 262, rise: -77, solid: true, style: "bank"},
    {x: 249, y: 385, width: 225, rise: 25, ledge: true, style: "rock"},
    {x: 575, y: 413, width: 255, rise: 28, ledge: true, style: "rock", settle: {x: 726, y: 560}},
    {x: 962, y: 431, width: 219, rise: -55, ledge: true, style: "rock"}
  ],
  shift: {at: 1620, warning: 210, duration: 204, cue: "Dust on the ridge · The middle shelf will slide",
    message: "Rockslide · The stream is still open", sound: "earth", effect: "dust", zoom: .87, mark: [3],
    add: [
      {x: 452, y: 548, width: 153, rise: -51, solid: true, style: "rubble", delay: 58, arrival: {y: 46}},
      {x: 605, y: 497, width: 209, solid: true, style: "rubble", delay: 58, arrival: {y: 80}}
    ]},
  collision: {connections: [[0,"floor"],["floor",1],["shift-0","shift-1"]]},
  itemSpots: [520, 720, 920],
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
