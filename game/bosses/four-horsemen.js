'use strict';
// The Four Horsemen — distances in game units, time in 60 Hz simulation ticks.
defineBoss({
  id: 3, // Permanent artwork and encounter ID.
  name: "The Four Horsemen",
  arenaId: 4,
  fighterId: 13, // Reuses this fighter's standard moves and AI.
  tip: "Face four riders in succession.",
  health: { battle: 340, survival: 190 },
  lives: 1,
  size: 200,
  meleeReachBonus: 64,
  cpuAttackDistance: 198,
  edgePadding: 40,
  stagger: { damageThreshold: 19, duration: 8 },
  visual: { atlasX: 627, atlasY: 556, atlasWidth: 626, atlasHeight: 691, cardRow: 1, cardX: 100, cardY: 99, phaseNames: ["Conquest", "War", "Famine", "Death"], phaseHueStep: 83 },
  attack: {
    baseInterval: 118,
    intervalReductionPerPhase: 12,
    phases: 4,
    sound: "earth",
    projectileKinds: [13, 6, "fire", "spear"],
    sideCount: 2,
    spacing: 130,
    startY: -140,
    heightStep: 80,
    speed: 12,
    damage: 16,
    size: 44,
    lifetime: 100,
    execute({ x, phase, attack, projectile }) {
      const kind=attack.projectileKinds[phase%attack.projectileKinds.length];
      for(let j=-attack.sideCount;j<=attack.sideCount;j++)projectile({kind,x:x+j*attack.spacing,y:attack.startY-attack.heightStep*Math.abs(j),vx:0,vy:attack.speed,damage:attack.damage,size:attack.size,lifetime:attack.lifetime});
    }
  }
});
