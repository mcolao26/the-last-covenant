'use strict';
// Mount Carmel: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 6, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Mount Carmel",
  ref: "1 Kings 18:20–45",
  bio: "Fire consumes the offering on the twelve stones. A small cloud rises and rain follows.",
  hazard: "Fire clears the altar. Later, rain sends runoff down the outer paths.",
  background: "a6",
  music: "carmel",
  tile: 1,
  floor: {x: 222, y: 611, width: 996, style: "bank"},
  platforms: [
    {x: 243, y: 586, width: 259, rise: -87, style: "bank"},
    {x: 552, y: 447, width: 336, style: "altar"},
    {x: 938, y: 499, width: 259, rise: 87, style: "bank"}
  ],
  shift: {at: 1680, warning: 180, duration: 130, cue: "A cloud rises over the sea", message: "Rain breaks the drought", sound: "water", effect: "rain"},
  weather: {kind: "runoff", force: 0.15, zones: [{x: 243, w: 259, y: 586, rise: -87, dir: -1}, {x: 938, w: 259, y: 499, rise: 87, dir: 1}]},
  hazards: {warning: {at: 1020, duration: 108, message: "Clear the altar", target: {x: 720},
    area: {x: 550, y: 355, w: 340, h: 119}, burst: {y: 400, radius: 155, damage: 14},
    effect: {y: 0, kind: "beam", color: "#ffdb73", size: 620, lifetime: 37}, sound: "earth"}},
  ambience: {particleColor: "#ffe68a94"}
});
