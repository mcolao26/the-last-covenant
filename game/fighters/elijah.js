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
  passive:"Burning Coals",
  perk:"Spell hits on opponents refresh a 60-tick burn, up to 3% per application.",
  visualStyle:'elijah',
  traits:{burn:{frames:60,damage:.05},moveDuringUltimate:true},
  ai:{ranged:true,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:16.52,liftPerRating:.81,horizontalSpeed:8,burstRadius:79,burstDamage:7,burstForce:.85},
  specials:{
    neutral:{
      name:"Fireball",startup:6,cooldown:36,poseFrames:23,visual:true,
      execute({projectile}){
        projectile({kind:'fire',speed:11,damage:12,size:33,lifetime:50,
          options:{force:.96,visual:'elijah-flame',impactEffect:'elijah-spark'}});
      }
    },
    side:{
      name:"Lightning",startup:15,cooldown:49,poseFrames:31,visual:true,
      execute({g,f,origin,d,areaAttack,fx}){
        const x=origin.x+d*220,y=origin.y;
        areaAttack({x,y,radius:95,damage:17,force:1.12});
        fx(g,x,y,'elijah-bolt',f.r.col,95,22);
      }
    },
    up:{
      name:"Flame Pillar",cooldown:42,groupRecovery:true,
      execute({a,b,spawnProjectile,group}){
        spawnProjectile({kind:'fire',x:a,y:b,vx:0,vy:-4,damage:10,size:43,lifetime:20,
          options:{force:.92,group,visual:'elijah-pillar'}});
      }
    },
    down:{
      name:"Embers",startup:8,cooldown:42,poseFrames:24,visual:true,
      execute({a,b,spawnProjectile}){
        const group=hitGroup();
        for(const d of [-1,1]){
          spawnProjectile({kind:'fire',x:a,y:b+16,vx:d*7,vy:0,damage:9,size:34,lifetime:32,
            options:{force:.88,group,visual:'elijah-ember'}});
        }
      }
    }
  },
  ultimate:{
    name:"Chariot of Fire",description:"Steer three marked chariot passes.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'fire',cancelOnKO:true,
    execute({g,f,d,c,ultimateProjectile,fx,after}){
      const group=hitGroup(2);
      for(const [index,time] of [14,36,58].entries()){
        const dir=index===1?-d:d;
        after(g,time-10,()=>{
          const x=720-822*dir,y=clamp(f.y-77,130,535);
          fx(g,x,y,'elijah-lane',c,88,10,dir,{from:-102,to:1542});
          after(g,10,()=>ultimateProjectile({kind:9,x,y,vx:dir*28,vy:0,size:88,damage:19,lifetime:58,
            force:1.24,group,visual:'elijah-chariot'}));
        });
      }
    }
  }
});
