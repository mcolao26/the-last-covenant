'use strict';
// Peter — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 11, // Stable ID: used by art, saves and multiplayer.
  name: "Peter",
  full: "Peter",
  title: "The Fisherman",
  role: "Brawler",
  ratings: { power: 7, speed: 7, weight: 6, range: 6, recovery: 7, difficulty: 4 },
  size: 117,
  col: "#58d2fc",
  ref: "Mark 1 • John 18",
  bio: "A fisherman leaves his nets to follow Jesus. Hooks and nets let him close the distance.",
  passive:"Hook Line",
  perk:"Normal grabs reach 120 units. A target can be pulled once every 45 ticks.",
  visualStyle:'peter',
  traits:{grabReach:120},
  ai:{ranged:true,counterSpecial:false,grabProbability:.12},
  meleeSound:'slash',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:8,burstRadius:89,burstDamage:9,burstForce:.96},
  specials:{
    neutral:{
      name:"Cast Net",startup:8,cooldown:41,poseFrames:24,visual:true,
      execute({projectile}){
        projectile({kind:10,speed:8,damage:8,size:43,lifetime:43,
          options:{force:.86,visual:'peter-net',onHit:peterPull(.032,8,16)}});
      }
    },
    side:{
      name:"Grappling Hook",startup:9,cooldown:42,poseFrames:25,visual:true,
      execute({projectile}){
        projectile({kind:'hook',speed:15,damage:9,size:20,lifetime:29,
          options:{force:.92,visual:'peter-hook',onHit:peterPull(.042,11,18)}});
      }
    },
    up:{name:"Breaker",cooldown:39},
    down:{
      name:"Cutlass",startup:7,cooldown:37,poseFrames:23,visual:true,
      execute({g,f,a,b,burst,fx}){
        burst({radius:100,damage:14,force:1.10});
        fx(g,a,b,'peter-cut',f.r.col,100,14,f.face);
      }
    }
  },
  ultimate:{
    name:"Fisher of Men",description:"Draw fighters into a marked net, then cast them skyward.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'water',cancelOnKO:true,
    execute({g,x,y,c,ultimateBurst,fx,after}){
      fx(g,x,y,'peter-warning',c,315,14);
      fx(g,x,y,'peter-warning','#cdeeff',245,38);
      after(g,14,()=>{
        ultimateBurst({x,y,radius:315,damage:6,force:.82,onHit:peterPull(.040,11,13)});
        fx(g,x,y,'peter-net-ring',c,315,24);
      });
      after(g,38,()=>ultimateBurst({x,y,radius:245,damage:32,force:1.32}));
    }
  }
});

function peterPull(scale,maxSpeed,stun){
  return (g,f,b,{armored,projectile})=>{
    if(b.boss>=0||armored||projectile?.reflected)return;
    if((b.pullUntil??0)>g.t){
      fx(g,b.x,b.y-b.size*.5,'peter-resist',f.r.col,32,13);
      return;
    }
    b.pullUntil=g.t+45;
    b.vx=clamp((f.x-b.x)*scale,-maxSpeed,maxSpeed);b.vy=-4;b.stun=stun;
    fx(g,b.x,b.y-b.size*.5,'peter-net-ring',f.r.col,32,16);
  };
}
