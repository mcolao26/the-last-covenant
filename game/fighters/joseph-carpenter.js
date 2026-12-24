'use strict';
// Joseph — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 4, // Stable ID: used by art, saves and multiplayer.
  name: "Joseph",
  full: "Joseph",
  title: "The Carpenter",
  role: "Builder",
  ratings: { power: 9, speed: 4, weight: 8, range: 5, recovery: 6, difficulty: 6 },
  size: 122,
  col: "#ffc580",
  ref: "Matthew 1 • 13",
  bio: "The carpenter takes his family to safety in Egypt. His tools become shelter and a means of escape.",
  passive: "Craftsmanship",
  perk: "Each build strengthens your next structure.",
  traits: { platformGrowth: { baseLifetime: 160, maxBonus: 180, bonusPerBuild: 35 } },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Hammerfall",
      cooldown: 49,
      execute({ g, f, x, d, areaAttack, after, alive }) {
        f.vx=6*d;after(g,12,()=>{if(alive(f))areaAttack({x: f.x+d*74, y: f.y-20, radius: 108, damage: 20, force: 1.26})});
      }
    },
    side: {
      name: "Timber!",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 4, speed: 12, damage: 16, size: 45, verticalSpeed: -1.4, lifetime: 60, options: {spin:1,gravity:.055}});
      }
    },
    up: {
      name: "Scaffolding",
      cooldown: 34,
      execute({ g, f, platform }) {
        platform(g,f,3);
      }
    },
    down: {
      name: "Reinforcement",
      cooldown: 34,
      execute({ g, f, x, d, a, b, projectile }) {
        g.extra.push({x:a+d*72-61,y:b-22,w:122,tile:3,ttl:150+Math.min(170,f.builds++*28)});
        projectile({kind: 4, speed: 0, damage: 14, size: 53, verticalSpeed: 0, lifetime: 120, options: {wall:true}});
      }
    }
  },
  ultimate: {
    name: "The Master Builder",
    description: "Build a timber cage and bring it crashing down.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "earth",
    execute({ g, x, y, ultimateProjectile, ultimateBurst, after }) {
      for(let j of [-1,1])ultimateProjectile({kind: 4, x: x+345*j, y: y-72, vx: -j*6, vy: 0, size: 137, damage: 17, lifetime: 44, force: 1.37});
      after(g,24,()=>{ultimateProjectile({kind: 4, x: x, y: 0, vx: 0, vy: 19, size: 178, damage: 23, lifetime: 36, force: 1.37});after(g,24,()=>ultimateBurst({x: x, y: y, radius: 381, damage: 35, force: 1.33, lift: 0.83}))});
    }
  }
});
