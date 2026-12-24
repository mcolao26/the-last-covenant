'use strict';
// Satan — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 15, // Stable ID: used by art, saves and multiplayer.
  name: "Satan",
  full: "Satan",
  title: "The Adversary",
  role: "Trickster",
  ratings: { power: 8, speed: 9, weight: 5, range: 7, recovery: 8, difficulty: 8 },
  size: 124,
  col: "#ff506a",
  ref: "Revelation 12",
  bio: "The dragon battles Michael in heaven. Teleports and bursts of flame keep opponents guessing.",
  passive: "Dark Pursuit",
  perk: "Hit a stunned opponent to gain extra charge.",
  traits: { stunnedHitCharge: 4 },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Serpent Fang",
      cooldown: 34,
      execute({ f, d, projectile }) {
        projectile({kind: 1, speed: 12, damage: 12, size: 53, verticalSpeed: 0, lifetime: 17});f.vx=d*12;
      }
    },
    side: {
      name: "Shadow Step",
      cooldown: 34,
      execute({ g, f, x, d, a, b, areaAttack, fx }) {
        fx(g,a,b,'echo',f.r.col,f.size,38,d,f.id);f.x+=d*163;f.ifr=14;areaAttack({x: f.x, y: b, radius: 94, damage: 13});
      }
    },
    up: {
      name: "Dark Flight",
      cooldown: 34,
      execute({ g, f, a, b, fx }) {
        fx(g,a,b,'nova',f.r.col,88);f.y-=88;f.vy=-15;f.ifr=12;
      }
    },
    down: {
      name: "Hellfire",
      cooldown: 34,
      execute({ x, a, b, spawnProjectile }) {
        for(let j of [-1,1])spawnProjectile({kind: 'fire', x: a, y: b+16, vx: 6*j, vy: 0, damage: 12, size: 40, lifetime: 42});
      }
    }
  },
  ultimate: {
    name: "The Great Dragon",
    description: "Take dragon form and breathe a torrent of fire.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "fire",
    execute({ g, d, x, y, c, ultimateProjectile, fx, after }) {
      fx(g,x,y-50,'dragon',c,395,67,d);for(let i=0;i<9;i++)after(g,i*6+1,()=>ultimateProjectile({kind: 'fire', x: x+76*d, y: y-75, vx: d*16, vy: Math.sin(i*1.7)*4+1, size: 75, damage: 13, lifetime: 55, force: 1.37}));
    }
  }
});
