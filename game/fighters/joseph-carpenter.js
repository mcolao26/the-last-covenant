'use strict';
// Joseph — distances in game units, speed per tick, time in 60 Hz simulation ticks.
// Craftsmanship level affects the next successfully completed structure.
function carpenterBuild(g,f,structure,x,y,width,linked) {
  const cfg=f.r.traits.craftsmanship,level=f.builds,lifetime=cfg.baseLifetime+level*cfg.bonusPerLevel;
  for(const p of g.extra.filter(p=>p.owner===f.i&&p.structure===structure))removeLinkedPlatform(g,p);
  const p={x:x-width/2,y,w:width,tile:3,ttl:lifetime,expiresAt:g.t+lifetime,
    structure,owner:f.i,requiresWall:linked,visual:structure,level,builtAt:g.t,
    expireEffect:'joseph-crumble',col:f.r.col};
  g.extra.push(p);g.plats.push(p);
  f.builds=Math.min(cfg.maxLevel,level+1);
  fx(g,x,y,'joseph-build',f.r.col,width/2,24,1,{level});
  return p;
}
defineFighter({
  id: 4, // Stable ID: used by art, saves and multiplayer.
  name: "Joseph",
  full: "Joseph",
  title: "The Carpenter",
  role: "Builder",
  ratings: { power: 9, speed: 4, weight: 8, range: 5, recovery: 6, difficulty: 6 },
  size: 122,
  col: "#ffc580",
  ref: "Matthew 1 • 13",
  bio: "The carpenter takes his family to safety in Egypt. His tools become shelter and a means of escape.",
  passive: "Craftsmanship",
  perk: "Each completed build adds 24 frames to the next structure, up to five levels. Resets on stock loss.",
  traits: { craftsmanship: { baseLifetime:180, bonusPerLevel:24, maxLevel:5 }, arenaRecoveryOnly:true },
  visualStyle: "joseph",
  ai: { ranged: false, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "swing",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 95, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Hammerfall",
      cooldown: 54,
      startup:15,
      poseFrames:29,
      begin({f,d}){f.vx=6*d},
      execute({g,f,d,areaAttack,fx}) {
        const x=f.x+d*80,y=f.y-20;
        areaAttack({x,y,radius:100,damage:23,force:1.35});
        fx(g,x,y,'joseph-hammer-impact',f.r.col,100,26,d);
      }
    },
    side: {
      name: "Timber!",
      cooldown: 46,
      startup:8,
      poseFrames:22,
      execute({projectile}) {
        projectile({kind:4,speed:10,damage:18,size:50,verticalSpeed:-3,lifetime:48,
          options:{spin:1,gravity:.14,force:1.18,visual:'joseph-timber',impactEffect:'joseph-splinters'}});
      }
    },
    up: {
      name: "Scaffolding",
      cooldown: 42,
      execute({g,f,a,b,fx}) {
        const {edge,endX}=stageBounds(g),maxEdgeDistance=220;
        if(f.x>=edge-maxEdgeDistance&&f.x<=endX+maxEdgeDistance)
          carpenterBuild(g,f,'joseph-scaffold',f.x,f.y+2,180,false);
        fx(g,a,b,'joseph-rise',f.r.col,95,30);
      }
    },
    down: {
      name: "Reinforcement",
      cooldown: 80,
      startup:12,
      poseFrames:26,
      execute({g,f,d,a,b,spawnProjectile}) {
        const center=a+d*72,structure='joseph-barricade',durability=3;
        const p=carpenterBuild(g,f,structure,center,b-22,150,true);
        p.durability=p.maxDurability=durability;
        spawnProjectile({kind:4,x:center,y:b,vx:0,vy:0,damage:10,size:53,lifetime:p.ttl,
          options:{wall:true,blockRadius:70,blockHostileOnly:true,contactHostileOnly:true,
            force:.80,structure,expiresAt:p.expiresAt,platformTop:p.y,durability,
            blockEffect:'joseph-block',visual:'joseph-barricade-wall'}});
      }
    }
  },
  ultimate: {
    name: "The Master Builder",
    description: "Timber walls converge, a roof falls, and the marked enclosure collapses.",
    duration:74,
    cooldown:76,
    poseFrames:70,
    cinematicFrames:90,
    sound:"earth",
    execute({g,f,x,y,c,ultimateProjectile,ultimateBurst,fx,after}) {
      const radius=330,wallDelay=12,roofDelay=30,collapseDelay=48;
      const active=()=>alive(f)&&f.ultTime>0;
      fx(g,x,y,'joseph-enclosure-warning',c,radius,collapseDelay,1,{floorY:stageBounds(g).floorY});
      after(g,wallDelay,()=>{
        if(!active())return;
        const hit=new Set();
        for(const j of [-1,1]){
          const o=ultimateProjectile({kind:4,x:x+j*330,y:y-72,vx:-j*10,vy:0,size:137,
            damage:14,lifetime:33,force:1.37,visual:'joseph-wall-beam'});
          o.hit=hit;
        }
      });
      after(g,roofDelay,()=>{
        if(!active())return;
        ultimateProjectile({kind:4,x,y:y-320,vx:0,vy:20,size:178,damage:21,lifetime:16,
          force:1.37,visual:'joseph-roof'});
      });
      after(g,collapseDelay,()=>{
        if(!active())return;
        ultimateBurst({x,y,radius,damage:38,force:1.45,lift:.83});
        fx(g,x,y,'joseph-collapse',c,radius,36);
      });
    }
  }
});
