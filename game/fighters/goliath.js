'use strict';
// Goliath — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 7, // Stable ID: used by art, saves and multiplayer.
  name: "Goliath",
  full: "Goliath",
  title: "Champion of Gath",
  role: "Heavyweight",
  ratings: { power: 10, speed: 2, weight: 10, range: 8, recovery: 3, difficulty: 3 },
  size: 159,
  col: "#ff984f",
  ref: "1 Samuel 17",
  bio: "The armored Philistine challenges Israel from the valley. His reach is enormous, but he struggles offstage.",
  passive:"Bronze Armor",
  perk:"Hits below 12 base damage cannot interrupt heavy charge or the first 10 ticks of Armored Charge. Throws and ultimates break through.",
  visualStyle:'goliath',
  traits:{armorDamageThreshold:12},
  ai:{ranged:false,counterSpecial:false,grabProbability:.12},
  meleeSound:'swing',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:7,burstRadius:100,burstDamage:11,burstForce:1.05},
  specials:{
    neutral:{
      name:"Great Spear",startup:11,cooldown:45,poseFrames:27,visual:true,
      execute({projectile}){
        projectile({kind:'spear',speed:15,damage:19,size:37,lifetime:25,
          options:{force:1.16,visual:'goliath-spear',impactEffect:'goliath-impact'}});
      }
    },
    side:{
      name:"Armored Charge",startup:10,cooldown:50,poseFrames:26,visual:true,
      execute({dash}){
        dash({speed:13,duration:13,armor:10,pulse:8,offsetX:58,offsetY:-60,radius:73,damage:17,force:1.23});
      }
    },
    up:{name:"Titan Leap",cooldown:40},
    down:{
      name:"Earth Stomp",startup:13,cooldown:50,poseFrames:29,visual:true,grounded:true,
      execute({g,f,a,areaAttack,fx}){
        areaAttack({x:a,y:f.y-30,radius:140,damage:18,force:1.22,lift:.58});
        fx(g,a,f.y-30,'goliath-impact',f.r.col,140,21);
      }
    }
  },
  ultimate:{
    name:"Champion of Gath",description:"Break the ground in seven spreading rifts.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'earth',cancelOnKO:true,
    execute({g,x,c,ultimateBurst,fx,after}){
      const y=stageBounds(g).floorY-68,group=hitGroup();
      for(let lane=-3;lane<=3;lane++){
        const center=x+115*lane,delay=16+6*Math.abs(lane);
        fx(g,center,y,'goliath-warning',c,89,delay);
        after(g,delay,()=>{
          ultimateBurst({x:center,y,radius:89,damage:32,force:1.32,lift:1.05,group});
          fx(g,center,y,'goliath-impact',c,89,23);
        });
      }
    }
  }
});
