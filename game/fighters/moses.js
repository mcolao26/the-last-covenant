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
  visualStyle: "moses",
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 8 },
  specials: {
    neutral: {
      name: "Serpent Staff",
      cooldown: 38,
      startup: 6,
      poseFrames: 24,
      execute({ projectile }) {
        projectile({kind: 1, speed: 12, damage: 15, size: 48, verticalSpeed: 0, lifetime: 30, options: {visual: "moses-serpent"}});
      }
    },
    side: {
      name: "Plague of Locusts",
      cooldown: 50,
      execute({ g, projectile, after, rand }) {
        for(let i=0;i<7;i++)after(g,i*4,()=>projectile({kind: 'swarm', speed: 7, damage: 3, size: 24, verticalSpeed: rand(-1.2,1.2), lifetime: 68, options: {force: 0.55, visual: "moses-locust"}}));
      }
    },
    up: {
      name: "Pillar of Fire",
      cooldown: 40,
      execute({ a, b, spawnProjectile }) {
        spawnProjectile({kind: 'fire', x: a, y: b, vx: 0, vy: -6, damage: 12, size: 54, lifetime: 30, options: {visual: "moses-pillar"}});
      }
    },
    down: {
      name: "Stone Tablets",
      cooldown: 90,
      execute({ g, f, d, a, b, spawnProjectile }) {
        // One structure per Moses player. Replace both parts of their former wall.
        const width = 150, lifetime = 240, center = a + d*72;
        g.extra = g.extra.filter(p => p.structure !== "moses-tablets" || p.owner !== f.i);
        g.shots = g.shots.filter(o => o.structure !== "moses-tablets" || o.f !== f);
        g.extra.push({x: center-width/2, y: b-22, w: width, tile: 2, ttl: lifetime, structure: "moses-tablets", owner: f.i});
        spawnProjectile({kind: 2, x: center, y: b, vx: 0, vy: 0, damage: 10, size: 53, lifetime, options: {wall: true, blockRadius: 55, structure: "moses-tablets", visual: "moses-tablets"}});
      }
    }
  },
  ultimate: {
    name: "Parting of the Red Sea",
    description: "Two walls of water crush toward the center.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 90,
    sound: "water",
    execute({ g, ultimateProjectile, ultimateBurst, after, fx }) {
      for(let j of [-1,1]){let a=720-810*j;ultimateProjectile({kind: 15, x: a, y: 415, vx: j*13, vy: 0, size: 188, damage: 30, lifetime: 64, force: 1.37, visual: "moses-tide"})}
      after(g,61,()=>{
        ultimateBurst({x: 720, y: 460, radius: 220, damage: 24, force: 1.33, lift: 0.83});
        const floor=g.plats[0];
        fx(g,floor.x+floor.w/2,floor.y,"moses-aftermath","#64e8ff",floor.w/2,90);
      });
    }
  }
});
