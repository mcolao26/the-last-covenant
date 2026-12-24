'use strict';
// Abraham — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 3, // Stable ID: used by art, saves and multiplayer.
  name: "Abraham",
  full: "Abraham",
  title: "Father of Nations",
  role: "Summoner",
  ratings: { power: 6, speed: 4, weight: 7, range: 8, recovery: 5, difficulty: 8 },
  size: 118,
  col: "#efabff",
  ref: "Genesis 15 • 22",
  bio: "The promise of descendants as numerous as the stars inspires his celestial traps.",
  passive: "Covenant",
  perk: "Land three hits to earn a protective star.",
  traits: { barrierEveryHits: 3 },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Ram’s Charge",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 3, speed: 11, damage: 16, size: 50, verticalSpeed: 0, lifetime: 68});
      }
    },
    side: {
      name: "Stars of Promise",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 'star', speed: 3.8, damage: 13, size: 39, verticalSpeed: 0, lifetime: 150, options: {trap:1}});
      }
    },
    up: {
      name: "Desert Wind",
      cooldown: 34
    },
    down: {
      name: "Altar of Stone",
      cooldown: 34,
      execute({ g, f, x, d, a, b, projectile }) {
        g.extra.push({x:a+d*72-61,y:b-22,w:122,tile:2,ttl:150+Math.min(170,f.builds++*28)});
        projectile({kind: 'stone', speed: 0, damage: 14, size: 53, verticalSpeed: 0, lifetime: 120, options: {wall:true}});
      }
    }
  },
  ultimate: {
    name: "As Numerous as the Stars",
    description: "A night sky opens and constellations rain down.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "magic",
    execute({ g, x, y, ultimateProjectile, after }) {
      for(let i=0;i<11;i++)after(g,i*4,()=>ultimateProjectile({kind: 'star', x: 110+i*129, y: -50, vx: -3, vy: 16, size: 61, damage: 24, lifetime: 58, force: 1.37}));
    }
  }
});
