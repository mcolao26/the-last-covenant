'use strict';
// Joseph — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 12, // Stable ID: used by art, saves and multiplayer.
  name: "Dreamer",
  full: "Joseph",
  title: "The Dreamer",
  role: "Illusionist",
  ratings: { power: 5, speed: 8, weight: 4, range: 8, recovery: 8, difficulty: 10 },
  size: 107,
  col: "#c990ff",
  ref: "Genesis 37 • 41",
  bio: "Jacob’s son interprets Pharaoh’s dreams of plenty and famine. Strike from unexpected angles.",
  passive: "Dream Echo",
  perk: "A dodge leaves a damaging echo behind.",
  traits: { dodgeEcho: { damage: 10, size: 47, lifetime: 40 } },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Phantom Grain",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 11, speed: 7, damage: 11, size: 39, verticalSpeed: 0, lifetime: 52});
      }
    },
    side: {
      name: "Mirage Step",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        fx(g,a,b,'echo',f.r.col,f.size,38,d,f.id);f.x+=d*163;f.ifr=14;areaAttack({x: f.x, y: b, radius: 94, damage: 13});
      }
    },
    up: {
      name: "Dream Flight",
      cooldown: 34,
      execute({ g, f, a, b, fx }) {
        fx(g,a,b,'nova',f.r.col,88);f.y-=88;f.vy=-15;f.ifr=12;
      }
    },
    down: {
      name: "Double Vision",
      cooldown: 34,
      execute({ x, a, b, spawnProjectile }) {
        for(let j of [-1,1])spawnProjectile({kind: 'clone', x: a, y: b, vx: 6*j, vy: 0, damage: 11, size: 50, lifetime: 53});
      }
    }
  },
  ultimate: {
    name: "Seven Years of Famine",
    description: "Grain traps enemies before an explosive harvest.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "magic",
    execute({ g, x, y, c, targets, ultimateProjectile, ultimateBurst, fx, after }) {
      for(const b of targets){const a=b.x,h=b.y-40;fx(g,a,h,'target',c,111,37);ultimateProjectile({kind: 11, x: a, y: h+100, vx: 0, vy: -4, size: 90, damage: 9, lifetime: 31, force: 1.37});b.stun=Math.max(b.stun,20);after(g,33,()=>ultimateBurst({x: a, y: h, radius: 165, damage: 29, force: 1.33, lift: 0.83}))}
    }
  }
});
