'use strict';
// Jesus Christ — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 0, // Stable ID: used by art, saves and multiplayer.
  name: "Jesus",
  full: "Jesus Christ",
  title: "The Son of God",
  role: "Balanced",
  ratings: { power: 8, speed: 7, weight: 6, range: 7, recovery: 9, difficulty: 4 },
  size: 119,
  col: "#ffcf59",
  ref: "Mark 4 • Matthew 14",
  bio: "His ministry took him across Galilee. His calm in the storm inspires a kit built around recovery and control.",
  passive: "Walking on Water",
  perk: "Once per flight, a water step saves you below the edge.",
  traits: { waterStep: { depth: 80, lift: -11, jumps: 1 } },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Divine Palm",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 'wave', speed: 10, damage: 13, size: 52, verticalSpeed: 0, lifetime: 34});
      }
    },
    side: {
      name: "Turning Tables",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 0, speed: 10, damage: 17, size: 54, verticalSpeed: -3.4, lifetime: 58, options: {gravity:.15}});
      }
    },
    up: {
      name: "Ascension",
      cooldown: 34
    },
    down: {
      name: "Peace, Be Still",
      cooldown: 34,
      execute({ g, f, x, a, burst }) {
        for(const o of g.shots)if(o.f!==f&&Math.abs(o.x-a)<430)o.life=0;burst({radius: 173, damage: 6, force: 1.67});
      }
    }
  },
  ultimate: {
    name: "The Second Coming",
    description: "Rise into the clouds and descend in a golden shockwave.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "magic",
    execute({ g, f, x, y, c, ultimateBurst, fx, after, clamp, edge, endX }) {
      f.vy=-Math.min(19,Math.sqrt(Math.max(0,f.y+20)*1.36*g.rules.gravity));f.ground=-1;fx(g,x,280,'beam',c,270,54);after(g,34,()=>{f.vy=25;f.y=g.plats[0].y-18;f.x=clamp(f.x,edge,endX);ultimateBurst({x: f.x, y: 463, radius: 437, damage: 39, force: 1.33, lift: 0.83})});
    }
  }
});
