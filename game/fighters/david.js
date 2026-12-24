'use strict';
// David — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 6, // Stable ID: used by art, saves and multiplayer.
  name: "David",
  full: "David",
  title: "The Shepherd",
  role: "Sharpshooter",
  ratings: { power: 5, speed: 10, weight: 3, range: 9, recovery: 7, difficulty: 6 },
  size: 98,
  col: "#acf47b",
  ref: "1 Samuel 17",
  bio: "A shepherd faces a champion with a sling and stones. Keep moving and exploit a clear line of sight.",
  passive: "Sure Aim",
  perk: "Every fifth stone lands with extra force.",
  traits: {},
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Sling Stone",
      cooldown: 23,
      execute({ f, projectile }) {
        projectile({kind: 6, speed: 17, damage: ++f.shots%5?9:19, size: 19, verticalSpeed: 0, lifetime: 68});
      }
    },
    side: {
      name: "Ricochet",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 6, speed: 14, damage: 11, size: 24, verticalSpeed: 4, lifetime: 99, options: {bounce:1,gravity:.25}});
      }
    },
    up: {
      name: "Shepherd’s Vault",
      cooldown: 34
    },
    down: {
      name: "Low Sling",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 6, speed: 15, damage: 13, size: 22, verticalSpeed: 3, lifetime: 52, options: {bounce:1}});
      }
    }
  },
  ultimate: {
    name: "Giant Slayer",
    description: "Line up one devastating shot across the battlefield.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "shot",
    execute({ g, d, x, y, c, ultimateProjectile, fx, after }) {
      fx(g,x,y,'aim',c,1470,29,d);after(g,25,()=>ultimateProjectile({kind: 6, x: x, y: y, vx: 39*d, vy: 0, size: 68, damage: 51, lifetime: 41, force: 1.37}));
    }
  }
});
