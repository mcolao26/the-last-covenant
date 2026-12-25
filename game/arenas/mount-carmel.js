'use strict';
// Mount Carmel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 6, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Carmel",
  ref: "1 Kings 18:20–45",
  bio: "Fire consumes the offering on the twelve stones. A small cloud rises and rain follows.",
  hazard: "A marked fire strikes the altar. Rain then opens routes into the saddle and pushes fighters downhill.",
  background: "a6",
  music: "carmel",
  tile: 1,
  floor: {x: 463, y: 635, width: 514, style: "bank"},
  spawns: [542, 902, 640, 796],
  platforms: [
    {x: 198, y: 570, width: 190, rise: 32, solid: true, style: "bank"},
    {x: 552, y: 447, width: 336, style: "altar"},
    {x: 1052, y: 594, width: 209, rise: -54, solid: true, style: "bank"},
    {x: 302, y: 431, width: 165, rise: 25, ledge: true, style: "rock", settle: {x: 277, y: 497}},
    {x: 927, y: 361, width: 187, rise: 55, ledge: true, style: "rock", settle: {x: 969, y: 446}}
  ],
  shift: {at: 1680, warning: 180, duration: 188, cue: "A cloud rises over the sea · Runoff is coming",
    message: "Rain breaks the drought · The saddle opens", sound: "water", effect: "rain", zoom: .88, mark: [3,4],
    add: [
      {x: 388, y: 602, width: 75, rise: 33, solid: true, style: "bank", delay: 58, arrival: {y: 55}},
      {x: 977, y: 635, width: 75, rise: -41, solid: true, style: "bank", delay: 58, arrival: {y: 55}}
    ]},
  collision: {connections: [[0,"shift-0"],["shift-0","floor"],["floor","shift-1"],["shift-1",2]]},
  weather: {kind: "runoff", force: .15, zones: [{x: 198, w: 190, y: 570, rise: 32, dir: 1}, {x: 1052, w: 209, y: 594, rise: -54, dir: -1}]},
  hazards: {warning: {at: 1020, duration: 108, message: "Clear the altar", target: {x: 720},
    area: {x: 550, y: 355, w: 340, h: 119}, burst: {y: 400, radius: 155, damage: 14},
    effect: {y: 0, kind: "beam", color: "#ffdb73", size: 620, lifetime: 37}, sound: "earth"}},
  ambience: {particleColor: "#ffe68a94"}
});
