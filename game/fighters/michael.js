'use strict';
// Michael — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 14, // Stable ID: used by art, saves and multiplayer.
  name: "Michael",
  full: "Michael",
  title: "The Archangel",
  role: "Aerial swordsman",
  ratings: { power: 8, speed: 8, weight: 5, range: 6, recovery: 10, difficulty: 6 },
  size: 129,
  col: "#ffe599",
  ref: "Revelation 12",
  bio: "Michael and his angels confront the dragon. He dominates the air with swift, sweeping attacks.",
  passive:"Wings of Heaven",
  perk:"Jump three times. One Wing Dash per airborne sequence.",
  visualStyle:'michael',
  traits:{maxJumps:3,onArenaRecovery(f){f.wingDashSpent=false}},
  ai:{ranged:false,counterSpecial:false,grabProbability:.12},
  meleeSound:'slash',
  recovery:{baseLift:16.4,liftPerRating:.81,horizontalSpeed:9,burstRadius:88,burstDamage:9},
  specials:{
    neutral:{
      name:"Flaming Sword",startup:6,cooldown:34,poseFrames:22,visual:true,
      execute({g,f,a,b,d,areaAttack,fx}){
        f.vx=d*8;
        areaAttack({x:a+d*80,y:b,radius:76,damage:15,force:1.09});
        fx(g,a+d*80,b,'michael-sweep',f.r.col,76,14,d);
      }
    },
    side:{
      name:"Wing Dash",startup:7,cooldown:43,poseFrames:23,visual:true,
      canCast(f){return f.ground>=0||!f.wingDashSpent},
      execute({f,dash}){
        if(f.ground<0){
          if(f.wingDashSpent)return;
          f.wingDashSpent=true;f.vy=-2;
        }
        dash({speed:16,duration:11,pulse:5,offsetX:49,offsetY:-62,radius:67,damage:12,force:1.06});
      }
    },
    up:{
      name:"Heavenward",cooldown:42,
      execute({f,x,d}){f.vx=(x||d)*9}
    },
    down:{
      name:"Diving Blade",startup:9,cooldown:47,poseFrames:28,visual:true,
      execute({g,f,burst}){
        if(f.ground>=0)burst({radius:99,damage:13,force:1.08});
        else{
          f.vy=20;
          f.landingMove={until:g.t+18,offsetY:-50,radius:105,damage:16,force:1.16,visual:'michael-sweep'};
        }
      }
    }
  },
  ultimate:{
    name:"War in Heaven",description:"Two alternating waves of radiant blades descend in formation.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'magic',cancelOnKO:true,
    execute({g,edge,endX,c,ultimateProjectile,fx,after}){
      const floor=stageBounds(g).floorY;
      for(const wave of [0,1]){
        const delay=16+16*wave,group=hitGroup(),lanes=[];
        for(let lane=wave;lane<8;lane+=2){
          const x=edge+(endX-edge)*(lane+.5)/8;
          lanes.push(x);
          fx(g,x,floor,'michael-warning',wave?'#ebc995':c,48,delay+Math.ceil((floor+50)/17),1,
            {height:floor+50,dimUntil:wave*16});
        }
        after(g,delay,()=>{
          for(const x of lanes){
            ultimateProjectile({kind:13,x,y:-50,vx:0,vy:17,size:48,damage:26,lifetime:52,force:1.28,
              group,visual:'michael-blade'});
          }
        });
      }
    }
  }
});
