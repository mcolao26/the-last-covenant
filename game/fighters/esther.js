'use strict';
// Esther — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 13, // Stable ID: used by art, saves and multiplayer.
  name: "Esther",
  full: "Esther",
  title: "Queen of Persia",
  role: "Duelist",
  ratings: { power: 6, speed: 9, weight: 4, range: 6, recovery: 7, difficulty: 7 },
  size: 112,
  col: "#ff94d8",
  ref: "Esther 4–8",
  bio: "Esther risks approaching the king on behalf of her people. Her timing and quick footwork reward precision.",
  passive:"Royal Favor",
  perk:"Dodge recovers in 22 ticks. A successful Gambit powers one Scepter strike for up to three seconds.",
  visualStyle:'esther',
  traits:{dodgeCooldown:22,restrictedReflection:true,
    stance:{range:135,ifr:4,stun:12,rewardFrames:180,bonusDamage:3,rewardForce:1.08,visual:'esther-favor'}},
  ai:{ranged:false,counterSpecial:true,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:8,burstRadius:82,burstDamage:8,burstForce:.93},
  specials:{
    neutral:{
      name:"Scepter",startup:5,cooldown:32,poseFrames:23,visual:true,
      execute({g,f,a,b,d,areaAttack,fx}){
        f.vx=d*7;
        areaAttack({x:a+d*72,y:b,radius:71,damage:14,force:1.02,reward:true});
        fx(g,a+d*72,b,'esther-scepter',f.r.col,71,17,d);
      }
    },
    side:{
      name:"Royal Escort",startup:8,cooldown:42,poseFrames:24,visual:true,
      execute({g,f,projectile}){
        replaceNativeShots(g,f,'esther-escort');
        projectile({kind:12,speed:11,damage:13,size:49,lifetime:46,
          options:{force:.97,native:'esther-escort',visual:'esther-guard',impactEffect:'esther-scepter'}});
      }
    },
    up:{name:"Regal Ascent",cooldown:39},
    down:{
      name:"Queen’s Gambit",startup:3,cooldown:53,poseFrames:19,visual:true,
      execute({f}){f.stance=12}
    }
  },
  ultimate:{
    name:"Royal Decree",description:"A royal decree calls guards to one marked site.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'strike',cancelOnKO:true,
    execute({g,f,x,y,d,c,targets,edge,endX,ultimateProjectile,ultimateBurst,fx,after}){
      const distance=b=>Math.hypot(b.x-x,(b.y-b.size*.5-y)*.8);
      const target=targets.filter(b=>b.team!==f.team&&distance(b)<=440).sort((a,b)=>distance(a)-distance(b)||a.i-b.i)[0];
      const mark=target?{x:target.x,y:target.y-40}:{x:clamp(x+d*185,edge,endX),y};
      const group=hitGroup();
      fx(g,mark.x,mark.y,'esther-warning',c,151,36);
      fx(g,mark.x,mark.y,'esther-lane',c,59,14,1,{from:mark.x-230,to:mark.x+230});
      after(g,14,()=>{
        for(const dir of [-1,1]){
          ultimateProjectile({kind:12,x:mark.x-dir*230,y:mark.y,vx:dir*12,vy:0,size:59,
            damage:15,lifetime:20,force:1.14,group,visual:'esther-guard'});
        }
      });
      after(g,36,()=>ultimateBurst({...mark,radius:151,damage:28,force:1.33}));
    }
  }
});
