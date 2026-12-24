'use strict';
// Goliath — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 7, // Stable ID: used by art, saves and multiplayer.
  name: "Goliath",
  full: "Goliath",
  title: "Champion of Gath",
  role: "Heavyweight",
  ratings: { power: 10, speed: 2, weight: 10, range: 8, recovery: 3, difficulty: 3 },
  size: 159,
  col: "#ff984f",
  ref: "1 Samuel 17",
  bio: "The armored Philistine challenges Israel from the valley. His reach is enormous, but he struggles offstage.",
  passive: "Bronze Armor",
  perk: "Resist light blows while charging a heavy strike.",
  traits: { armorDamageThreshold: 12 },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  dashHit: { interval: 4, offsetX: 34, offsetY: -54, radius: 63, damage: 9, force: 0.94 },
  specials: {
    neutral: {
      name: "Great Spear",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 'spear', speed: 14, damage: 18, size: 46, verticalSpeed: 0, lifetime: 26});
      }
    },
    side: {
      name: "Armored Charge",
      cooldown: 34,
      execute({ f, d }) {
        f.vx=17*d;f.dodge=10;f.dash=13;
      }
    },
    up: {
      name: "Titan Leap",
      cooldown: 34
    },
    down: {
      name: "Earth Stomp",
      cooldown: 34,
      execute({ burst }) {
        burst({radius: 156, damage: 17, force: 1.2});
      }
    }
  },
  ultimate: {
    name: "Champion of Gath",
    description: "Drive a spear through the ground, splitting the field.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "earth",
    execute({ g, x, y, c, areaAttack, fx, after }) {
      for(let i=0;i<8;i++)after(g,i*4,()=>{for(let j of [-1,1]){let a=x+98*i*j;fx(g,a,522,'rise',c,144,23);areaAttack({x: a, y: 534, radius: 105, damage: 25, force: 1.18, lift: 1.18, kind: 'ult'})}});
    }
  }
});
