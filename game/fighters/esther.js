'use strict';
// Esther — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 13, // Stable ID: used by art, saves and multiplayer.
  name: "Esther",
  full: "Esther",
  title: "Queen of Persia",
  role: "Duelist",
  ratings: { power: 6, speed: 9, weight: 4, range: 6, recovery: 7, difficulty: 7 },
  size: 112,
  col: "#ff94d8",
  ref: "Esther 4–8",
  bio: "Esther risks approaching the king on behalf of her people. Her timing and quick footwork reward precision.",
  passive: "Royal Favor",
  perk: "Recover from dodges faster.",
  traits: { dodgeCooldown: 17 },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Scepter",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        f.vx=d*9;areaAttack({x: a+d*77, y: b, radius: 80, damage: 15});fx(g,a+d*70,b,'slash',f.r.col,125,17,d);
      }
    },
    side: {
      name: "Royal Escort",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 12, speed: 10, damage: 15, size: 64, verticalSpeed: 0, lifetime: 68});
      }
    },
    up: {
      name: "Regal Ascent",
      cooldown: 34
    },
    down: {
      name: "Queen’s Gambit",
      cooldown: 45,
      execute({ f }) {
        f.reflect=30;
      }
    }
  },
  ultimate: {
    name: "Royal Decree",
    description: "Mark enemy positions and call the royal guard.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "strike",
    execute({ g, x, y, c, targets, ultimateProjectile, ultimateBurst, fx, after }) {
      for(const b of targets){const a=b.x,h=b.y-40;fx(g,a,h,'target',c,111,37);for(let j of [-1,1])ultimateProjectile({kind: 12, x: a-j*327, y: h, vx: j*8, vy: 0, size: 85, damage: 18, lifetime: 43, force: 1.37});after(g,33,()=>ultimateBurst({x: a, y: h, radius: 165, damage: 29, force: 1.33, lift: 0.83}))}
    }
  }
});
