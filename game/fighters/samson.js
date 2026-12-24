'use strict';
// Samson — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 8, // Stable ID: used by art, saves and multiplayer.
  name: "Samson",
  full: "Samson",
  title: "The Judge",
  role: "Grappler",
  ratings: { power: 10, speed: 6, weight: 9, range: 3, recovery: 5, difficulty: 4 },
  size: 139,
  col: "#ff7462",
  ref: "Judges 15–16",
  bio: "Samson’s strength is remembered in the account of the jawbone and the collapse of the temple.",
  passive: "Strength Unbound",
  perk: "Your throws hit harder as your damage increases.",
  traits: { throwForce: { base: 1.3, damageDivisor: 320 } },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.29 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Jawbone",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        f.vx=d*9;areaAttack({x: a+d*77, y: b, radius: 80, damage: 15});fx(g,a+d*70,b,'slash',f.r.col,125,17,d);
      }
    },
    side: {
      name: "Lion’s Grip",
      cooldown: 34,
      execute({ f, d, projectile }) {
        projectile({kind: 'grip', speed: 9, damage: 19, size: 49, verticalSpeed: 0, lifetime: 12, options: {grab:1}});f.vx=d*8;
      }
    },
    up: {
      name: "Rising Fist",
      cooldown: 34
    },
    down: {
      name: "Pillar Break",
      cooldown: 34,
      execute({ burst }) {
        burst({radius: 124, damage: 17, force: 1.2});
      }
    }
  },
  ultimate: {
    name: "Final Strength",
    description: "Pull two pillars inward and collapse the roof.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "earth",
    execute({ g, x, y, ultimateProjectile, ultimateBurst, after }) {
      for(let j of [-1,1])ultimateProjectile({kind: 14, x: x+345*j, y: y-72, vx: -j*6, vy: 0, size: 137, damage: 17, lifetime: 44, force: 1.37});
      after(g,24,()=>{ultimateProjectile({kind: 4, x: x, y: 0, vx: 0, vy: 19, size: 178, damage: 23, lifetime: 36, force: 1.37});after(g,24,()=>ultimateBurst({x: x, y: y, radius: 381, damage: 35, force: 1.33, lift: 0.83}))});
    }
  }
});
