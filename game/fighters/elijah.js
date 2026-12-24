'use strict';
// Elijah — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 10, // Stable ID: used by art, saves and multiplayer.
  name: "Elijah",
  full: "Elijah",
  title: "The Tishbite",
  role: "Elementalist",
  ratings: { power: 8, speed: 6, weight: 4, range: 9, recovery: 8, difficulty: 6 },
  size: 116,
  col: "#ff803d",
  ref: "1 Kings 18 • 2 Kings 2",
  bio: "A prophet calls down fire on Carmel. A fiery chariot later separates Elijah from Elisha.",
  passive: "Burning Coals",
  perk: "Specials leave a brief burn.",
  traits: { burnFrames: 80, moveDuringUltimate: true },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Fireball",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 'fire', speed: 10, damage: 13, size: 37, verticalSpeed: 0, lifetime: 68});
      }
    },
    side: {
      name: "Lightning",
      cooldown: 34,
      execute({ g, x, d, a, b, areaAttack, fx }) {
        const q=a+d*217;fx(g,q,0,'bolt','#fbeea2',610,25);areaAttack({x: q, y: b, radius: 114, damage: 16});
      }
    },
    up: {
      name: "Flame Pillar",
      cooldown: 34,
      execute({ x, a, b, spawnProjectile }) {
        spawnProjectile({kind: 'fire', x: a, y: b, vx: 0, vy: -3, damage: 14, size: 54, lifetime: 24});
      }
    },
    down: {
      name: "Embers",
      cooldown: 34,
      execute({ x, a, b, spawnProjectile }) {
        for(let j of [-1,1])spawnProjectile({kind: 'fire', x: a, y: b+16, vx: 6*j, vy: 0, damage: 12, size: 40, lifetime: 42});
      }
    }
  },
  ultimate: {
    name: "Chariot of Fire",
    description: "Steer three passes of a blazing chariot.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "fire",
    execute({ g, f, d, x, y, ultimateProjectile, after, clamp }) {
      for(let i=0;i<3;i++)after(g,i*23+1,()=>{let dir=i%2?-d:d;ultimateProjectile({kind: 9, x: 720-822*dir, y: clamp(f.y-77,130,535), vx: dir*30, vy: 0, size: 110, damage: 22, lifetime: 58, force: 1.37})});
    }
  }
});
