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
  passive:"Dream Echo",
  perk:"Directional dodge leaves one short-lived echo. It rearms after 50 ticks.",
  visualStyle:'dreamer',
  traits:{
    onDodge(g,f){
      if((f.echoUntil??0)>g.t)return;
      f.echoUntil=g.t+50;
      replaceNativeShots(g,f,'dreamer-echo');
      shoot(g,f,'clone',f.x,f.y-53,0,0,7,37,27,{force:.83,native:'dreamer-echo',visual:'dreamer-echo'});
    },
    onKO(g,f){
      f.echoUntil=0;
      replaceNativeShots(g,f,'dreamer-echo');
      replaceNativeShots(g,f,'dreamer-clone');
    }
  },
  ai:{ranged:true,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:17,liftPerRating:0,horizontalSpeed:8,burstRadius:76,burstDamage:7,burstForce:.88},
  specials:{
    neutral:{
      name:"Phantom Grain",startup:5,cooldown:34,poseFrames:21,visual:true,
      execute({projectile}){
        projectile({kind:11,speed:9,damage:11,size:31,lifetime:46,
          options:{force:.96,visual:'dreamer-grain',impactEffect:'dreamer-dissolve'}});
      }
    },
    side:{
      name:"Mirage Step",startup:10,cooldown:46,poseFrames:26,visual:true,
      execute({g,f,origin,a,b,d,areaAttack,fx}){
        fx(g,a,b,'dreamer-decoy',f.r.col,f.size,24,d,f.id);
        f.x=clamp(origin.x+d*144,-32,1472);
        areaAttack({x:f.x,y:b,radius:77,damage:13,force:1.04});
        fx(g,f.x,b,'dreamer-dissolve',f.r.col,77,20,d);
      }
    },
    up:{
      name:"Dream Flight",cooldown:43,
      execute({g,f,a,b,fx}){
        f.y-=62;
        fx(g,a,b,'dreamer-dissolve',f.r.col,76,22);
      }
    },
    down:{
      name:"Double Vision",startup:9,cooldown:47,poseFrames:25,visual:true,
      execute({g,f,a,b,spawnProjectile}){
        replaceNativeShots(g,f,'dreamer-clone');
        const group=hitGroup();
        for(const d of [-1,1]){
          spawnProjectile({kind:'clone',x:a,y:b,vx:d*6.5,vy:0,damage:10,size:43,lifetime:44,
            options:{group,force:.91,native:'dreamer-clone',visual:'dreamer-clone',impactEffect:'dreamer-dissolve'}});
        }
      }
    }
  },
  ultimate:{
    name:"Seven Years of Famine",description:"Grain rises where enemies stood before a final harvest.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'magic',cancelOnKO:true,
    execute({g,f,x,y,c,targets,ultimateProjectile,ultimateBurst,fx,after}){
      const distance=b=>Math.hypot(b.x-x,(b.y-b.size*.5-y)*.8);
      const marks=targets.filter(b=>b.team!==f.team).sort((a,b)=>distance(a)-distance(b)||a.i-b.i).slice(0,2)
        .map(b=>({x:b.x,y:b.y-40}));
      const grain=hitGroup(),harvest=hitGroup();
      for(const mark of marks){
        fx(g,mark.x,mark.y,'dreamer-warning',c,134,36);
        after(g,12,()=>ultimateProjectile({kind:11,x:mark.x,y:mark.y+84,vx:0,vy:-5,size:62,damage:8,lifetime:24,
          force:.95,group:grain,visual:'dreamer-grain'}));
        after(g,36,()=>ultimateBurst({...mark,radius:134,damage:28,force:1.28,group:harvest}));
      }
    }
  }
});
