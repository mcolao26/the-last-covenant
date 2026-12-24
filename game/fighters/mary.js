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
  traits: { airAcceleration: 0.152, fallingGravity: 0.39, fallingSpeedCap: 18, restrictedReflection: true },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  visualStyle: "mary",
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 105, burstDamage: 8, burstForce: .85 },
  specials: {
    neutral: {
      name: "Radiant Stars",
      cooldown: 36,
      startup: 5,
      execute({ projectile }) {
        for(let i=-1;i<=1;i++)projectile({kind:'star',speed:10,damage:7,size:23,verticalSpeed:i*3,lifetime:48,options:{force:.85,visual:"mary-star",impactEffect:"mary-star-impact"}});
      }
    },
    side: {
      name: "Sacred Mantle",
      cooldown: 48,
      poseFrames: 22,
      execute({ f, d, burst }) {
        f.reflect=22;f.vx=9*d;burst({radius:110,damage:9,force:1});
      }
    },
    up: {
      name: "Heavenly Ascent",
      cooldown: 36,
      execute({ g, f, x, d, a, b, fx }) {
        f.vx=(x||d)*9;fx(g,a,b,"mary-ascent",f.r.col,105,35);
      }
    },
    down: {
      name: "Intercession",
      cooldown: 90,
      startup: 6,
      canCast(f) { return !f.barrier && !(f.intercessionCooldown>0); },
      execute({ f }) {
        if(f.barrier)return;
        f.barrier=1;f.barrierTime=180;f.intercessionCooldown=90;
      }
    }
  },
  ultimate: {
    name: "Magnificat",
    description: "Two rings of celestial stars shine out, then burst and heal you.",
    duration: 62,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 90,
    sound: "magic",
    execute({ g, f, x, y, c, ultimateProjectile, ultimateBurst, fx, after }) {
      const ring=offset=>{
        if(f.out||f.spawn||!f.ultTime)return;
        for(let i=0;i<6;i++){
          const u=i*Math.PI/3+offset;
          ultimateProjectile({kind:"star",x,y,vx:Math.cos(u)*11,vy:Math.sin(u)*11,size:36,damage:12,lifetime:60,force:1.18,visual:"mary-ultimate-star"});
        }
        fx(g,x,y,"mary-ring",c,145,20);
      };
      ring(0);
      after(g,10,()=>ring(Math.PI/6));
      after(g,36,()=>{
        if(f.out||f.spawn||!f.ultTime)return;
        ultimateBurst({x,y,radius:275,damage:28,force:1.33,lift:.83});
        f.dmg=Math.max(0,f.dmg-25);
        fx(g,f.x,f.y-f.size*.5,"mary-heal",c,100,36);
      });
    }
  }
});
