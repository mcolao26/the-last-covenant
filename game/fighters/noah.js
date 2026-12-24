'use strict';
// Noah — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 9, // Stable ID: used by art, saves and multiplayer.
  name: "Noah",
  full: "Noah",
  title: "Keeper of the Ark",
  role: "Summoner",
  ratings: { power: 6, speed: 4, weight: 7, range: 9, recovery: 6, difficulty: 7 },
  size: 119,
  col: "#74eff2",
  ref: "Genesis 6–9",
  bio: "Noah builds an ark to shelter his household and the animals through the flood.",
  passive: "Two by Two",
  perk: "Every second animal charge summons a partner.",
  traits: {},
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Stampede",
      cooldown: 34,
      execute({ g, f, projectile, after }) {
        projectile({kind: 7, speed: 10, damage: 12, size: 46, verticalSpeed: 0, lifetime: 68});if(++f.charges%2===0)after(g,12,()=>projectile({kind: 7, speed: 10, damage: 10, size: 40, verticalSpeed: 0, lifetime: 68}));
      }
    },
    side: {
      name: "Water Burst",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 15, speed: 8, damage: 14, size: 60, verticalSpeed: 0, lifetime: 68});
      }
    },
    up: {
      name: "Rising Tide",
      cooldown: 34
    },
    down: {
      name: "Floodgate",
      cooldown: 34,
      execute({ g, f, x, d, a, b, projectile }) {
        g.extra.push({x:a+d*72-61,y:b-22,w:122,tile:0,ttl:150+Math.min(170,f.builds++*28)});
        projectile({kind: 15, speed: 0, damage: 14, size: 53, verticalSpeed: 0, lifetime: 120, options: {wall:true}});
      }
    }
  },
  ultimate: {
    name: "The Great Flood",
    description: "Ride a sweeping wave behind the Ark.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "water",
    execute({ d, x, y, ultimateProjectile }) {
      ultimateProjectile({kind: 15, x: x-d*100, y: 435, vx: d*15, vy: 0, size: 166, damage: 25, lifetime: 95, force: 1.37});ultimateProjectile({kind: 8, x: x-290*d, y: 380, vx: d*15, vy: 0, size: 174, damage: 31, lifetime: 95, force: 1.37});
    }
  }
});
