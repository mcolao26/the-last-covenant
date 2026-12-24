'use strict';
// The Great Dragon — distances in game units, time in 60 Hz simulation ticks.
defineBoss({
  id: 2, // Permanent artwork and encounter ID.
  name: "The Great Dragon",
  arenaId: 5,
  fighterId: 15, // Reuses this fighter's standard moves and AI.
  tip: "Weave through volleys of fire.",
  health: { battle: 340, survival: 190 },
  lives: 1,
  size: 200,
  meleeReachBonus: 64,
  cpuAttackDistance: 198,
  edgePadding: 40,
  stagger: { damageThreshold: 19, duration: 8 },
  visual: { atlasX: 0, atlasY: 556, atlasWidth: 626, atlasHeight: 691, cardRow: 1, cardX: 0, cardY: 99 },
  attack: {
    baseInterval: 118,
    intervalReductionPerPhase: 12,
    phases: 4,
    sound: "earth",
    count: 5,
    offsetY: 147,
    speed: 9,
    verticalStep: 3,
    verticalStart: -4,
    damage: 12,
    size: 39,
    lifetime: 110,
    execute({ f, x, dir, attack, projectile }) {
      for(let j=0;j<attack.count;j++)projectile({kind:'fire',x:f.x,y:f.y-attack.offsetY,vx:dir*attack.speed,vy:attack.verticalStep*j+attack.verticalStart,damage:attack.damage,size:attack.size,lifetime:attack.lifetime});
    }
  }
});
