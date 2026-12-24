'use strict';
// David — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 6, // Stable ID: used by art, saves and multiplayer.
  name: "David",
  full: "David",
  title: "The Shepherd",
  role: "Sharpshooter",
  ratings: { power: 5, speed: 10, weight: 3, range: 9, recovery: 7, difficulty: 6 },
  size: 98,
  col: "#acf47b",
  ref: "1 Samuel 17",
  bio: "A shepherd faces a champion with a sling and stones. Keep moving and exploit a clear line of sight.",
  passive: "Sure Aim",
  perk: "Every fifth released Sling Stone gains damage and launch.",
  visualStyle:'david',
  traits:{onKO(g,f){f.shots=0}},
  ai:{ranged:true,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:9,burstRadius:75,burstDamage:7,burstForce:.88},
  specials:{
    neutral:{
      name:"Sling Stone",startup:4,cooldown:24,poseFrames:20,visual:true,
      execute({f,projectile}){
        f.shots=(f.shots+1)%5;
        const aimed=f.shots===0;
        projectile({kind:6,speed:18,damage:aimed?15:8,size:16,lifetime:44,
          options:{force:aimed?1.12:.90,visual:aimed?'david-aimed':'david-stone',impactEffect:'david-impact'}});
      }
    },
    side:{
      name:"Ricochet",startup:8,cooldown:40,poseFrames:24,visual:true,
      execute({projectile}){
        projectile({kind:6,speed:13,damage:11,size:22,verticalSpeed:3,lifetime:62,
          options:{bounce:1,gravity:.23,visual:'david-bank',impactEffect:'david-impact'}});
      }
    },
    up:{name:"Shepherd’s Vault",cooldown:38},
    down:{
      name:"Low Sling",startup:7,cooldown:34,poseFrames:22,visual:true,
      execute({f,a,d,spawnProjectile}){
        spawnProjectile({kind:6,x:a+d*40,y:f.y-23,vx:d*16,vy:0,damage:10,size:17,lifetime:31,
          options:{force:.94,visual:'david-low',impactEffect:'david-impact'}});
      }
    }
  },
  ultimate:{
    name:"Giant Slayer",description:"Line up one devastating shot across the battlefield.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'shot',cancelOnKO:true,
    execute({g,d,x,y,c,ultimateProjectile,fx,after}){
      fx(g,x,y,'david-lane',c,53,30,d,{from:d===1?x:x-1520,to:d===1?x+1520:x});
      after(g,30,()=>ultimateProjectile({kind:6,x,y,vx:d*40,vy:0,size:53,damage:46,lifetime:38,
        force:1.40,visual:'david-giant'}));
    }
  }
});
