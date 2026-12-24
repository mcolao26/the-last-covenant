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
  perk: "Once per flight, a water step saves you within 180 units of the stage edge.",
  traits: { waterStep: { depth: 80, lift: -11, jumps: 1, maxEdgeDistance: 180, effect: "jesus-water" } },
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  visualStyle: "jesus",
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 8 },
  specials: {
    neutral: {
      name: "Divine Palm",
      cooldown: 30,
      startup: 4,
      execute({ projectile }) {
        projectile({kind: 'wave', speed: 10, damage: 13, size: 46, lifetime: 26, options: {visual: "jesus-palm"}});
      }
    },
    side: {
      name: "Turning Tables",
      cooldown: 44,
      startup: 8,
      execute({ projectile }) {
        projectile({kind: 0, speed: 10, damage: 16, size: 52, verticalSpeed: -4.4, lifetime: 40, options: {gravity: .22, spin: 1, visual: "jesus-table", impactEffect: "jesus-table-impact"}});
      }
    },
    up: {
      name: "Ascension",
      cooldown: 40,
      execute({ g, a, b, f, fx }) {
        fx(g,a,b,"jesus-ascension",f.r.col,89,35);
      }
    },
    down: {
      name: "Peace, Be Still",
      cooldown: 60,
      execute({ g, f, a, b, burst, fx }) {
        const counterRadius=280;
        for(const o of g.shots){
          // Friendly fire does not make allied projectiles eligible for this counter.
          if(o.life<=0||!o.f||o.f===f||o.f.team===f.team||o.ult||o.wall||o.structure)continue;
          if(Math.hypot(o.x-a,o.y-b)<=counterRadius){
            o.life=0;
            fx(g,o.x,o.y,"jesus-extinguish",f.r.col,o.size,18);
          }
        }
        fx(g,a,b,"jesus-peace",f.r.col,counterRadius,28);
        burst({radius: 165, damage: 6, force: 1.55});
      }
    }
  },
  ultimate: {
    name: "The Second Coming",
    description: "Rise into the clouds and descend in a golden shockwave.",
    duration: 60,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 90,
    sound: "magic",
    execute({ g, f, x, y, c, ultimateBurst, fx, after, clamp, edge, endX }) {
      const landingX=clamp(x,edge,endX), radius=380, delay=40;
      const landingY=g.plats[0].y-125;
      f.vy=-Math.min(19,Math.sqrt(Math.max(0,f.y+20)*1.36*g.rules.gravity));
      f.ground=-1;
      fx(g,landingX,landingY,"jesus-landing",c,radius,delay);
      after(g,delay,()=>{
        f.vy=25;f.y=g.plats[0].y-18;f.x=landingX;
        ultimateBurst({x:landingX,y:landingY,radius,damage:42,force:1.33,lift:.83});
        fx(g,landingX,g.plats[0].y,"jesus-descent",c,radius,32);
      });
    }
  }
});
