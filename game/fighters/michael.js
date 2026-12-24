'use strict';
// Michael — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 14, // Stable ID: used by art, saves and multiplayer.
  name: "Michael",
  full: "Michael",
  title: "The Archangel",
  role: "Aerial swordsman",
  ratings: { power: 8, speed: 8, weight: 5, range: 6, recovery: 10, difficulty: 6 },
  size: 129,
  col: "#ffe599",
  ref: "Revelation 12",
  bio: "Michael and his angels confront the dragon. He dominates the air with swift, sweeping attacks.",
  passive: "Wings of Heaven",
  perk: "Jump a third time before landing.",
  traits: { maxJumps: 3 },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "slash",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  dashHit: { interval: 4, offsetX: 34, offsetY: -54, radius: 63, damage: 9, force: 0.94 },
  specials: {
    neutral: {
      name: "Flaming Sword",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        f.vx=d*9;areaAttack({x: a+d*77, y: b, radius: 80, damage: 15});fx(g,a+d*70,b,'slash',f.r.col,125,17,d);
      }
    },
    side: {
      name: "Wing Dash",
      cooldown: 34,
      execute({ f, d }) {
        f.vx=17*d;f.dodge=10;f.dash=13;
      }
    },
    up: {
      name: "Heavenward",
      cooldown: 34,
      execute({ f, x, d }) {
        f.vx=(x||d)*9;
      }
    },
    down: {
      name: "Diving Blade",
      cooldown: 34,
      execute({ f, burst }) {
        f.vy=19;f.dash=19;if(f.ground!==-1)burst({radius: 108, damage: 14, force: 1});
      }
    }
  },
  ultimate: {
    name: "War in Heaven",
    description: "A host of radiant blades descends in formation.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "magic",
    execute({ g, x, y, ultimateProjectile, after }) {
      for(let i=0;i<11;i++)after(g,i*4,()=>ultimateProjectile({kind: 13, x: 110+i*129, y: -50, vx: 0, vy: 16, size: 80, damage: 24, lifetime: 58, force: 1.37}));
    }
  }
});
