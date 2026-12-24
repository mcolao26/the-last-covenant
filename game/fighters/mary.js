'use strict';
// Mary — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 2, // Stable ID: used by art, saves and multiplayer.
  name: "Mary",
  full: "Mary",
  title: "The Blessed Mother",
  role: "Aerial defense",
  ratings: { power: 5, speed: 8, weight: 3, range: 8, recovery: 10, difficulty: 7 },
  size: 111,
  col: "#99c7ff",
  ref: "Luke 1",
  bio: "Mary visits Elizabeth and sings of the humble being lifted up. Her mantle protects her in the air.",
  passive: "Grace",
  perk: "Fall slowly and steer more freely in the air.",
  traits: { airAcceleration: 0.152, fallingGravity: 0.39 },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Radiant Stars",
      cooldown: 34,
      execute({ projectile }) {
        for(let i=-1;i<=1;i++)projectile({kind: 'star', speed: 9, damage: 7, size: 21, verticalSpeed: i*3, lifetime: 68});
      }
    },
    side: {
      name: "Sacred Mantle",
      cooldown: 34,
      execute({ f, d, burst }) {
        f.reflect=28;f.vx=9*d;burst({radius: 95, damage: 10, force: 1});
      }
    },
    up: {
      name: "Heavenly Ascent",
      cooldown: 34,
      execute({ f, x, d }) {
        f.vx=(x||d)*9;
      }
    },
    down: {
      name: "Intercession",
      cooldown: 60,
      execute({ f }) {
        f.barrier=1;
      }
    }
  },
  ultimate: {
    name: "Magnificat",
    description: "Twelve stars spiral out, then burst and heal you.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "magic",
    execute({ g, f, x, y, ultimateProjectile, ultimateBurst, after }) {
      for(let i=0;i<12;i++){let u=i*Math.PI/6;ultimateProjectile({kind: 'star', x: x, y: y, vx: Math.cos(u)*10, vy: Math.sin(u)*10, size: 42, damage: 14, lifetime: 80, force: 1.37})}
      after(g,28,()=>{ultimateBurst({x: x, y: y, radius: 253, damage: 26, force: 1.33, lift: 0.83});f.dmg=Math.max(0,f.dmg-35)});
    }
  }
});
