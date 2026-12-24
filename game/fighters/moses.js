'use strict';
// Moses — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 1, // Stable ID: used by art, saves and multiplayer.
  name: "Moses",
  full: "Moses",
  title: "The Deliverer",
  role: "Ranged control",
  ratings: { power: 7, speed: 4, weight: 6, range: 10, recovery: 6, difficulty: 6 },
  size: 121,
  col: "#64e8ff",
  ref: "Exodus 14",
  bio: "He led the Israelites out of Egypt. His staff and the plagues inspire his long-range attacks.",
  passive: "Promised Land",
  perk: "Stand your ground to resist knockback.",
  traits: { groundedKnockback: 0.86 },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Serpent Staff",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 1, speed: 12, damage: 15, size: 53, verticalSpeed: 0, lifetime: 24});
      }
    },
    side: {
      name: "Plague of Locusts",
      cooldown: 34,
      execute({ g, projectile, after, rand }) {
        for(let i=0;i<7;i++)after(g,i*4,()=>projectile({kind: 'swarm', speed: 7, damage: 3, size: 24, verticalSpeed: rand(-1.2,1.2), lifetime: 68}));
      }
    },
    up: {
      name: "Pillar of Fire",
      cooldown: 34,
      execute({ x, a, b, spawnProjectile }) {
        spawnProjectile({kind: 'fire', x: a, y: b, vx: 0, vy: -3, damage: 14, size: 54, lifetime: 24});
      }
    },
    down: {
      name: "Stone Tablets",
      cooldown: 34,
      execute({ g, f, x, d, a, b, projectile }) {
        g.extra.push({x:a+d*72-61,y:b-22,w:122,tile:2,ttl:150+Math.min(170,f.builds++*28)});
        projectile({kind: 2, speed: 0, damage: 14, size: 53, verticalSpeed: 0, lifetime: 120, options: {wall:true}});
      }
    }
  },
  ultimate: {
    name: "Parting of the Red Sea",
    description: "Two walls of water crush toward the center.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "water",
    execute({ g, x, y, ultimateProjectile, ultimateBurst, after }) {
      for(let j of [-1,1]){let a=720-810*j;ultimateProjectile({kind: 15, x: a, y: 415, vx: j*13, vy: 0, size: 188, damage: 30, lifetime: 64, force: 1.37})}
      after(g,61,()=>ultimateBurst({x: 720, y: 460, radius: 192, damage: 19, force: 1.33, lift: 0.83}));
    }
  }
});
