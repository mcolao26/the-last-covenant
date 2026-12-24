'use strict';
// Noah — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 9, // Stable ID: used by art, saves and multiplayer.
  name: "Noah",
  full: "Noah",
  title: "Keeper of the Ark",
  role: "Summoner",
  ratings: { power: 6, speed: 4, weight: 7, range: 9, recovery: 6, difficulty: 7 },
  size: 119,
  col: "#74eff2",
  ref: "Genesis 6–9",
  bio: "Noah builds an ark to shelter his household and the animals through the flood.",
  passive:"Two by Two",
  perk:"Every second Stampede release sends a second animal. Only your most recent pair stays active.",
  visualStyle:'noah',
  traits:{
    onKO(g,f){
      f.charges=0;f.animalWave=null;
      replaceNativeShots(g,f,'noah-animal');
      for(const p of g.extra.filter(p=>p.structure==='noah-gate'&&p.owner===f.i))removeLinkedPlatform(g,p);
    }
  },
  ai:{ranged:true,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:8,burstRadius:100,burstDamage:8,burstForce:.91},
  specials:{
    neutral:{
      name:"Stampede",startup:7,cooldown:39,poseFrames:24,visual:true,
      execute({g,f,projectile,after,alive}){
        replaceNativeShots(g,f,'noah-animal');
        const wave=f.animalWave={};
        projectile({kind:7,speed:10,damage:12,size:42,lifetime:52,
          options:{native:'noah-animal',force:.96,visual:'noah-animal'}});
        f.charges=(f.charges+1)%2;
        if(f.charges===0)after(g,12,()=>{
          if(!alive(f)||f.animalWave!==wave)return;
          projectile({kind:7,speed:10,damage:8,size:36,lifetime:44,
            options:{native:'noah-animal',force:.80,visual:'noah-partner'}});
        });
      }
    },
    side:{
      name:"Water Burst",startup:6,cooldown:39,poseFrames:23,visual:true,
      execute({projectile}){
        projectile({kind:15,speed:11,damage:13,size:51,lifetime:42,
          options:{force:1.08,visual:'noah-water',impactEffect:'noah-splash'}});
      }
    },
    up:{name:"Rising Tide",cooldown:40},
    down:{
      name:"Floodgate",startup:12,cooldown:74,poseFrames:30,grounded:true,visual:true,
      execute({g,f,a,b,d,spawnProjectile,fx}){
        const {edge,endX}=stageBounds(g),w=128,lifetime=150,structure='noah-gate';
        if(a<edge||a>endX)return;
        const center=clamp(a+d*72,edge+w/2,endX-w/2),expiresAt=g.t+lifetime,durability=2;
        for(const p of g.extra.filter(p=>p.structure===structure&&p.owner===f.i))removeLinkedPlatform(g,p);
        const p={x:center-w/2,y:b-22,w,tile:0,ttl:lifetime,structure,owner:f.i,expiresAt,
          durability,maxDurability:durability,noOwnerRecovery:true,visual:structure,expireEffect:'noah-splash',col:f.r.col};
        g.extra.push(p);g.plats.push(p);
        spawnProjectile({kind:15,x:center,y:b,vx:0,vy:0,damage:0,size:53,lifetime,
          options:{wall:true,blockRadius:54,blockHostileOnly:true,noContact:true,structure,expiresAt,durability,
            visual:'noah-blocker',blockEffect:'noah-block'}});
        fx(g,center,b,'noah-splash',f.r.col,54,24);
      }
    }
  },
  ultimate:{
    name:"The Great Flood",description:"A sweeping wave makes way for the Ark.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'water',cancelOnKO:true,
    execute({g,x,d,c,ultimateProjectile,fx,after}){
      const {floorY}=stageBounds(g);
      fx(g,x-d*100,floorY-88,'noah-lane',c,115,16,d,{from:d===1?x-100:x-1010,to:d===1?x+1010:x+100});
      fx(g,x-d*210,floorY-135,'noah-lane',c,120,30,d,{from:d===1?x-210:x-1031,to:d===1?x+1031:x+210});
      after(g,16,()=>ultimateProjectile({kind:15,x:x-d*100,y:floorY-88,vx:d*15,vy:0,size:115,
        damage:18,lifetime:74,force:1.15,visual:'noah-water'}));
      after(g,30,()=>ultimateProjectile({kind:8,x:x-d*210,y:floorY-135,vx:d*17,vy:0,size:120,
        damage:28,lifetime:73,force:1.30,visual:'noah-ark'}));
    }
  }
});
