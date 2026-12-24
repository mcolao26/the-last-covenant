'use strict';
// Abraham — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 3, // Stable ID: used by art, saves and multiplayer.
  name: "Abraham",
  full: "Abraham",
  title: "Father of Nations",
  role: "Summoner",
  ratings: { power: 6, speed: 4, weight: 7, range: 8, recovery: 5, difficulty: 8 },
  size: 118,
  col: "#efabff",
  ref: "Genesis 15 • 22",
  bio: "The promise of descendants as numerous as the stars inspires his celestial traps.",
  passive: "Covenant",
  perk: "Land three damaging hits against enemies to earn a four-second protective star.",
  traits: { earnedBarrier: { hits: 3, duration: 240, visual: "abraham" } },
  visualStyle: "abraham",
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 105, burstDamage: 9, burstForce: .90 },
  specials: {
    neutral: {
      name: "Ram’s Charge",
      cooldown: 42,
      startup: 7,
      execute({ projectile }) {
        projectile({kind:3,speed:12,damage:15,size:46,lifetime:40,options:{force:1.12,visual:"abraham-ram",impactEffect:"abraham-ram-impact"}});
      }
    },
    side: {
      name: "Stars of Promise",
      cooldown: 48,
      startup: 6,
      execute({ g, f, projectile, fx }) {
        const maxTraps=2;
        const traps=g.shots.filter(o=>o.life>0&&o.trapArmFrames&&o.f===f);
        while(traps.length>=maxTraps){
          const old=traps.shift();
          old.life=0;
          fx(g,old.x,old.y,"abraham-trap-fade",f.r.col,old.size,16);
        }
        g.shots=g.shots.filter(o=>o.life>0);
        projectile({kind:"star",speed:4.5,damage:12,size:36,lifetime:180,options:{
          trapArmFrames:40,triggerRadius:55,explosionRadius:90,force:.85,
          visual:"abraham-trap",detonationEffect:"abraham-trap-burst"
        }});
      }
    },
    up: {
      name: "Desert Wind",
      cooldown: 38,
      execute({g,f,a,b,fx}) {
        fx(g,a,b,"abraham-wind",f.r.col,105,35);
      }
    },
    down: {
      name: "Altar of Stone",
      cooldown: 84,
      startup: 9,
      execute({g,f,d,a,b,spawnProjectile}) {
        const width=136,lifetime=180,center=a+d*72,structure="abraham-altar",expiresAt=g.t+lifetime;
        for(const p of g.extra.filter(p=>p.structure===structure&&p.owner===f.i))removeLinkedPlatform(g,p);
        const p={x:center-width/2,y:b-22,w:width,tile:2,ttl:lifetime,structure,owner:f.i,expiresAt,visual:structure,expireEffect:"abraham-altar-crumble",col:f.r.col};
        g.extra.push(p);g.plats.push(p);
        spawnProjectile({kind:"stone",x:center,y:b,vx:0,vy:0,damage:8,size:53,lifetime,options:{
          wall:true,blockRadius:60,blockHostileOnly:true,force:.75,structure,expiresAt,platformTop:p.y,visual:"abraham-altar-wall"
        }});
      }
    }
  },
  ultimate: {
    name: "As Numerous as the Stars",
    description: "Two waves of celestial stars descend over marked lanes.",
    duration: 62,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 90,
    sound: "magic",
    execute({g,f,c,edge,endX,ultimateProjectile,fx,after}) {
      const {floorY}=stageBounds(g),speed=18,delay=[20,36];
      // Twelve evenly spaced lanes, with the second wave between the first.
      for(let wave=0;wave<2;wave++){
        const xs=Array.from({length:6},(_,i)=>edge+(endX-edge)*(i*2+wave+.5)/12);
        for(const x of xs)fx(g,x,floorY,wave?"abraham-warning-second":"abraham-warning",c,50,delay[wave]+Math.ceil((floorY+50)/speed),1,{delay:delay[wave]});
        after(g,delay[wave],()=>{
          if(f.out||f.spawn||!f.ultTime)return;
          for(const x of xs)ultimateProjectile({kind:"star",x,y:-50,vx:0,vy:speed,damage:20,size:50,lifetime:48,force:1.24,visual:"abraham-rain-star"});
        });
      }
    }
  }
});
