'use strict';
// Satan — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 15, // Stable ID: used by art, saves and multiplayer.
  name: "Satan",
  full: "Satan",
  title: "The Adversary",
  role: "Trickster",
  ratings: { power: 8, speed: 9, weight: 5, range: 7, recovery: 8, difficulty: 8 },
  size: 124,
  col: "#ff506a",
  ref: "Revelation 12",
  bio: "The dragon battles Michael in heaven. Teleports and bursts of flame keep opponents guessing.",
  passive:"Dark Pursuit",
  perk:"Close hits with normals or Serpent Fang against stunned opponents grant five extra meter. Rearms after one second.",
  visualStyle:'satan',
  traits:{normalHit:satanPursuit,onKO(g,f){f.pursuitUntil=0}},
  ai:{ranged:false,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:18,liftPerRating:0,horizontalSpeed:10,burstRadius:76,burstDamage:8,burstForce:.95},
  specials:{
    neutral:{
      name:"Serpent Fang",startup:5,cooldown:32,poseFrames:22,visual:true,
      execute({f,d,projectile}){
        projectile({kind:1,speed:13,damage:13,size:45,lifetime:15,
          options:{force:1.04,visual:'satan-fang',onHit:satanPursuit}});
        f.vx=d*13;
      }
    },
    side:{
      name:"Shadow Step",startup:9,cooldown:46,poseFrames:25,visual:true,
      execute({g,f,a,b,d,areaAttack,fx}){
        fx(g,a,b,'satan-shadow',f.r.col,f.size,20,d);
        f.x=clamp(a+d*116,-32,1472);
        areaAttack({x:f.x,y:b,radius:71,damage:14,force:1.13});
        fx(g,f.x,b,'satan-slash',f.r.col,71,18,d);
      }
    },
    up:{
      name:"Dark Flight",cooldown:44,
      execute({g,f,a,b,x,d,fx}){
        f.y-=48;f.vx=10*(x||d);
        fx(g,a,b,'satan-shadow',f.r.col,76,20,d);
      }
    },
    down:{
      name:"Hellfire",startup:10,cooldown:42,poseFrames:26,visual:true,
      execute({g,f,a,d,spawnProjectile}){
        replaceNativeShots(g,f,'satan-hellfire');
        spawnProjectile({kind:'fire',x:a+d*34,y:f.y-22,vx:9*d,vy:0,damage:13,size:37,lifetime:36,
          options:{force:1.07,native:'satan-hellfire',visual:'satan-hellfire'}});
      }
    }
  },
  ultimate:{
    name:"The Great Dragon",description:"Take dragon form and breathe down a marked forward lane.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'fire',cancelOnKO:true,
    execute({g,d,x,y,c,ultimateProjectile,fx,after}){
      const group=hitGroup(3),sx=x+d*70,sy=y-52;
      fx(g,x,y-50,'satan-dragon',c,395,67,d);
      fx(g,sx,sy,'satan-warning',c,147,14,d,{length:731});
      for(const [index,vy] of [-2,0,2,0,-2].entries()){
        after(g,14+index*8,()=>ultimateProjectile({kind:'fire',x:sx,y:sy,vx:d*17,vy,size:61,damage:15,
          lifetime:43,force:1.18,group,visual:'satan-breath'}));
      }
    }
  }
});

function satanPursuit(g,f,b,{wasStunned,projectile}){
  if(!wasStunned||b.boss>=0||projectile?.reflected||(f.pursuitUntil??0)>g.t)return;
  if(Math.hypot(f.x-b.x,(f.y-f.size*.5-b.y+b.size*.5)*.8)>190)return;
  f.pursuitUntil=g.t+60;
  charge(g,f,5);
  fx(g,b.x,b.y-b.size*.5,'satan-pursuit',f.r.col,47,20,f.face);
}
