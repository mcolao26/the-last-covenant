'use strict';
// Pontius Pilate — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 5, // Stable ID: used by art, saves and multiplayer.
  name: "Pilate",
  full: "Pontius Pilate",
  title: "Governor of Judea",
  role: "Counterattacker",
  ratings: { power: 7, speed: 6, weight: 7, range: 5, recovery: 5, difficulty: 5 },
  size: 120,
  col: "#ff8764",
  ref: "Matthew 27",
  bio: "The Roman governor washes his hands before the crowd. His counter turns an attacker’s force against them.",
  passive: "Roman Authority",
  perk: "A successful counter empowers your attacks for six seconds.",
  traits: { counter: { boostFrames: 360, bonusDamage: 4, force: 1.1, lift: 0.62 } },
  ai: { ranged: false, counterSpecial: true, grabProbability: 0.12 },
  meleeSound: "slash",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  dashHit: { interval: 4, offsetX: 34, offsetY: -54, radius: 63, damage: 9, force: 0.94 },
  specials: {
    neutral: {
      name: "Legionary Thrust",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        f.vx=d*13;areaAttack({x: a+d*77, y: b, radius: 80, damage: 15});fx(g,a+d*70,b,'slash',f.r.col,125,17,d);
      }
    },
    side: {
      name: "Shield Bash",
      cooldown: 34,
      execute({ f, d }) {
        f.vx=17*d;f.dodge=10;f.dash=13;
      }
    },
    up: {
      name: "Imperial Leap",
      cooldown: 34
    },
    down: {
      name: "Wash My Hands",
      cooldown: 45,
      execute({ f }) {
        f.reflect=30;
      }
    }
  },
  ultimate: {
    name: "By Order of Rome",
    description: "Two shield formations advance with spears raised.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "strike",
    execute({ g, x, y, ultimateProjectile, ultimateBurst, after }) {
      for(let j of [-1,1]){let a=720-810*j;ultimateProjectile({kind: 5, x: a, y: 471, vx: j*13, vy: 0, size: 124, damage: 30, lifetime: 64, force: 1.37});ultimateProjectile({kind: 5, x: a-160*j, y: 488, vx: 13*j, vy: 0, size: 96, damage: 13, lifetime: 78, force: 1.37})}
      after(g,61,()=>ultimateBurst({x: 720, y: 460, radius: 192, damage: 19, force: 1.33, lift: 0.83}));
    }
  }
});
