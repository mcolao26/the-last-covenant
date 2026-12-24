'use strict';
// Red Sea Crossing: coordinates in game units; time in 60 Hz simulation ticks.
defineArena({
  id: 0, // Permanent ID used by saves, boss encounters and multiplayer.
  name: "Red Sea Crossing",
  ref: "Exodus 14:19–29",
  bio: "A night wind opens a dry path between walls of water. At daybreak the sea returns.",
  hazard: "At dawn, the returning sea covers the lower crossing.",
  background: "a0",
  music: "battle",
  tile: 0,
  floor: {x: 825, y: 538, width: 450, style: "bank"},
  spawns: [390, 1060, 595, 880],
  platforms: [
    {x: 177, y: 638, width: 475, solid: true, style: "bank"},
    {x: 652, y: 638, width: 173, solid: true, rise: -100, style: "bank"},
    {x: 430, y: 517, width: 180, ledge: true, style: "rock"}
  ],
  shift: {at: 1560, warning: 300, duration: 360, cue: "The sea is returning · The crossing will break",
    message: "The crossing breaks · Ride the rising stone", sound: "water", effect: "flood",
    beats: {rampBreak: 1620, collapse: 1680, rise: 1740, crest: 1800, cameraEnd: 2040},
    add: [
      {x: 177, y: 402, width: 230, solid: true, style: "bank"},
      {x: 485, y: 558, width: 245, solid: true, style: "bank"},
      {x: 770, y: 386, width: 173, solid: true, style: "bank"},
      {x: 445, y: 305, width: 180, ledge: true, style: "rock"}
    ]},
  collision: {
    stepUp: 10, stepDown: 12, contact: 3, seam: 2, landing: 2, epsilon: .01,
    maxSlope: Math.tan(35*Math.PI/180),
    connections: [[0,1],[1,"floor"],["pinnacle","channel"],["channel",1],["channel","remnant"],["remnant","floor"]]
  },
  itemSpots: [300, 550, 680, 810, 1050],
  hazards: {},
  ambience: {particleColor: "#c5fcff99"}
});

function redSeaEase(start,end,t){
  const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return u*u*(3-2*u);
}

function redSeaTerrain(arena,t,platform){
  const {floor,platforms:[bank,ramp,shelf],shift}=arena;
  const [left,channel,remnant,high]=shift.add;
  const {rampBreak,collapse,rise}=shift.beats,end=shift.at+shift.duration;
  const lift=redSeaEase(shift.at,rampBreak,t);
  const strainY=bank.y+(floor.y-bank.y)*lift;
  const split=redSeaEase(rampBreak,collapse,t);
  const riseUp=redSeaEase(collapse,end,t);
  const highUp=redSeaEase(rise,end,t);
  return [
    platform(floor,'floor'),
    platform({...left,y:strainY+(left.y-floor.y)*riseUp},'pinnacle'),
    platform({...channel,x:407+(channel.x-407)*split,y:strainY+(channel.y-floor.y)*riseUp},'channel'),
    t<rampBreak
      ? platform({...ramp,y:strainY,rise:floor.y-strainY},1)
      : platform({...remnant,x:ramp.x+(remnant.x-ramp.x)*split,y:floor.y+(remnant.y-floor.y)*riseUp},'remnant'),
    platform({...high,x:shelf.x+(high.x-shelf.x)*highUp,y:shelf.y+(high.y-shelf.y)*highUp},2)
  ];
}

function redSeaSuccessor(key,x){
  if(key===0)return x<407?'pinnacle':'channel';
  if(key===1)return 'remnant';
  return key;
}
