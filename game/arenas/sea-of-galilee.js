'use strict';
// Sea of Galilee: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 3, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Sea of Galilee",
  ref: "Mark 4:35–41",
  bio: "A night crossing turns perilous as waves break over the fishing boat, then the water falls calm.",
  hazard: "Gusts push airborne fighters. When the squall ends, a gangway joins the boats.",
  background: "a3",
  music: "galilee",
  tile: 3,
  floor: {x: 170, y: 553, width: 665, style: "boat", motion: {frequency: .036, amplitude: 18}},
  spawns: [402, 1140, 637, 780],
  platforms: [
    {x: 1025, y: 557, width: 280, solid: true, style: "boat", gustOffset: 38,
      motion: {frequency: .033, amplitude: 36, horizontal: 28, phase: 1.9}, settle: {x: 978, y: 551}},
    {x: 322, y: 387, width: 252, ledge: true, style: "rigging", motion: {frequency: .036, amplitude: 18}},
    {x: 574, y: 387, width: 139, rise: 67, style: "rigging", motion: {frequency: .036, amplitude: 18}},
    {x: 1063, y: 423, width: 180, rise: -22, style: "rigging", gustOffset: 38,
      motion: {frequency: .033, amplitude: 36, horizontal: 28, phase: 1.9}, settle: {x: 1016, y: 417}}
  ],
  shift: {at: 1500, warning: 180, duration: 246, cue: "The squall is easing · Stay aboard as the boats draw near",
    message: "The waters grow calm · The gangway lowers", effect: "calm", zoom: .86, mark: [0],
    add: [{x: 835, y: 553, width: 143, rise: -2, solid: true, style: "deck", delay: 132, arrival: {y: -63}}]},
  collision: {connections: [[1,2],["floor","shift-0"],["shift-0",0]]},
  weather: {kind: "squall", cycle: 390, lead: 78, duration: 108, force: 0.16, cue: "A wind gust is coming"},
  itemSpots: [525, 790, 1120],
  hazards: {},
  ambience: {particleColor: "#c5fcff99", clearTint: "#ffd79c1c"}
});
