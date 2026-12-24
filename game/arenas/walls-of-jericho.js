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
  floor: {x: 248, y: 659, width: 944, style: "brick"},
  platforms: [
    {x: 294, y: 414, width: 311, ledge: true, style: "wall", settle: {x: 244, y: 566, style: "rubble"}},
    {x: 833, y: 414, width: 311, ledge: true, style: "wall", settle: {x: 885, y: 586, style: "rubble"}},
    {x: 545, y: 526, width: 124, style: "brick", settle: {x: 480, y: 510}},
    {x: 788, y: 522, width: 115, style: "brick", settle: {x: 857, y: 517}}
  ],
  shift: {at: 2100, warning: 210, duration: 144, signals: 7, cue: "The walls are shaking", message: "The wall falls!", sound: "earth", effect: "dust",
    add: [{x: 613, y: 599, width: 221, rise: 23, style: "rubble", arrival: {y: -100}}]},
  hazards: {},
  ambience: {particleColor: "#ffe68a94"}
});
