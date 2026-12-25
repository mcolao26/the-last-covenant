'use strict';
// Walls of Jericho: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 4, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Walls of Jericho",
  ref: "Joshua 6:1–20",
  bio: "Seven priests carry ram’s horns. On the seventh day the shout comes and the wall falls.",
  hazard: "Seven horn cues warn that the battlements will fall into the breach.",
  background: "a4",
  music: "jericho",
  tile: 2,
  floor: {x: 248, y: 672, width: 944, style: "brick"},
  platforms: [
    {x: 294, y: 414, width: 311, solid: true, style: "wall", settle: {x: 244, y: 566, style: "rubble"}},
    {x: 833, y: 405, width: 311, solid: true, style: "wall", settle: {x: 885, y: 566, style: "rubble"}},
    {x: 545, y: 526, width: 170, rise: -40, style: "brick", settle: {x: 462, y: 452}},
    {x: 753, y: 502, width: 148, rise: 20, style: "brick", settle: {x: 838, y: 475}}
  ],
  shift: {at: 2100, warning: 245, duration: 144, signals: 7, cue: "The walls are shaking · The lower gate road is safe",
    message: "The wall falls · A route opens through the breach", sound: "earth", effect: "breach", zoom: .82, mark: [0,1],
    add: [{x: 555, y: 566, width: 330, solid: true, style: "rubble", delay: 65, arrival: {y: 92}}]},
  collision: {connections: [[0,"shift-0"],["shift-0",1]]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
