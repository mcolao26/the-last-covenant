'use strict';
// Pontius Pilate — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 5, // Stable ID: used by art, saves and multiplayer.
  name: "Pilate",
  full: "Pontius Pilate",
  title: "Governor of Judea",
  role: "Formation commander",
  ratings: { power: 7, speed: 6, weight: 7, range: 5, recovery: 5, difficulty: 5 },
  size: 120,
  col: "#ff8764",
  ref: "Matthew 27",
  bio: "The Roman governor washes his hands before the crowd. His counter turns an attacker’s force against them.",
  passive: "Roman Authority",
  perk: "Counter a hostile attack to empower one thrust or bash within 2.5 seconds.",
  visualStyle: 'pilate',
  traits: { restrictedReflection:true, stance:{range:135,damage:14,force:1.10,lift:.62,rewardFrames:150,rewardMultiplier:1.18,visual:'pilate-counter'} },
  ai: { ranged: false, counterSpecial: true, grabProbability: 0.12 },
  meleeSound: "slash",
  recovery: { baseLift:17.3,liftPerRating:.81,horizontalSpeed:8,burstRadius:84,burstDamage:9 },
  specials: {
    neutral: {
      name: "Legionary Thrust",
      cooldown:36,startup:7,poseFrames:24,visual:true,
      execute({g,f,d,a,b,areaAttack,fx}) {
        f.vx=d*8;
        areaAttack({x:a+d*84,y:b,radius:71,damage:16,force:1.06,reward:true});
        fx(g,a+d*84,b,'pilate-impact',f.r.col,71,17,d);
      }
    },
    side: {
      name: "Shield Bash",
      cooldown:44,startup:8,poseFrames:24,visual:true,
      execute({dash}) {
        dash({speed:15,duration:12,pulse:6,offsetX:48,offsetY:-54,radius:68,damage:13,force:1.12,reward:true});
      }
    },
    up: {
      name: "Imperial Leap",
      cooldown:38
    },
    down: {
      name: "Wash My Hands",
      cooldown:54,startup:4,poseFrames:21,visual:true,
      execute({ f }) {
        f.stance=14;
      }
    }
  },
  ultimate: {
    name: "By Order of Rome",
    description: "Two shield formations advance with spears raised.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "strike",
    cancelOnKO:true,
    execute({g,c,edge,endX,ultimateProjectile,ultimateBurst,after,fx}) {
      const {floorY}=stageBounds(g),center=(edge+endX)/2,group=hitGroup();
      fx(g,center,floorY-90,'pilate-lane',c,90,18,1,{from:edge-120,to:endX+120});
      fx(g,center,floorY-75,'pilate-warning',c,165,62);
      after(g,18,()=>{
        for(const d of [-1,1]){
          ultimateProjectile({kind:5,x:d===1?edge-120:endX+120,y:floorY-90,vx:d*14,vy:0,
            size:90,damage:26,lifetime:62,force:1.25,group,visual:'pilate-formation'});
        }
      });
      after(g,62,()=>ultimateBurst({x:center,y:floorY-75,radius:165,damage:17,force:1.28}));
    }
  }
});
