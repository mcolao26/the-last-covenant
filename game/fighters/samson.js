'use strict';
// Samson — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 8, // Stable ID: used by art, saves and multiplayer.
  name: "Samson",
  full: "Samson",
  title: "The Judge",
  role: "Grappler",
  ratings: { power: 10, speed: 6, weight: 9, range: 3, recovery: 5, difficulty: 4 },
  size: 139,
  col: "#ff7462",
  ref: "Judges 15–16",
  bio: "Samson’s strength is remembered in the account of the jawbone and the collapse of the temple.",
  passive:"Strength Unbound",
  perk:"Normal throws gain launch as your damage rises, up to 162%.",
  visualStyle:'samson',
  traits:{throwForce:{base:1.25,damageDivisor:360,max:1.70}},
  ai:{ranged:false,counterSpecial:false,grabProbability:.29},
  meleeSound:'swing',
  recovery:{baseLift:17.3,liftPerRating:.81,horizontalSpeed:8,burstRadius:82,burstDamage:10,burstForce:1.04},
  specials:{
    neutral:{
      name:"Jawbone",startup:6,cooldown:34,poseFrames:22,visual:true,
      execute({g,f,a,b,d,areaAttack,fx}){
        f.vx=d*7;
        areaAttack({x:a+d*68,y:b,radius:70,damage:15,force:1.08});
        fx(g,a+d*68,b,'samson-impact',f.r.col,70,16,d);
      }
    },
    side:{
      name:"Lion’s Grip",startup:11,cooldown:47,poseFrames:27,visual:true,
      execute({g,f,d,projectile}){
        replaceNativeShots(g,f,'samson-grip');
        projectile({kind:'grip',speed:8,damage:16,size:39,lifetime:10,
          options:{grab:1,force:1.10,native:'samson-grip',visual:'samson-grip'}});
        f.vx=d*7;
      }
    },
    up:{name:"Rising Fist",cooldown:39},
    down:{
      name:"Pillar Break",startup:12,cooldown:48,poseFrames:28,visual:true,grounded:true,
      execute({g,f,a,areaAttack,fx}){
        areaAttack({x:a,y:f.y-48,radius:110,damage:19,force:1.27});
        fx(g,a,f.y-48,'samson-impact',f.r.col,110,22);
      }
    }
  },
  ultimate:{
    name:"Final Strength",description:"Pull down the pillars and collapse the roof.",
    duration:74,cooldown:76,poseFrames:70,cinematicFrames:56,sound:'earth',cancelOnKO:true,
    execute({g,x,y,c,ultimateProjectile,ultimateBurst,after,fx}){
      const group=hitGroup();
      fx(g,x,y,'samson-warning',c,275,48);
      fx(g,x,y-58,'samson-lane',c,102,14,1,{from:x-300,to:x+300});
      fx(g,x,y,'samson-warning',c,120,32,1,{height:288});
      after(g,14,()=>{
        for(const d of [-1,1]){
          ultimateProjectile({kind:14,x:x+d*300,y:y-58,vx:-d*9,vy:0,size:102,damage:14,lifetime:31,
            force:1.22,group,visual:'samson-pillar'});
        }
      });
      after(g,32,()=>ultimateProjectile({kind:4,x,y:y-288,vx:0,vy:18,size:120,damage:19,lifetime:16,
        force:1.28,group,visual:'samson-roof'}));
      after(g,48,()=>ultimateBurst({x,y,radius:275,damage:32,force:1.37}));
    }
  }
});
