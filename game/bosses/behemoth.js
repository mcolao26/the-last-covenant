'use strict';
// Behemoth — distances in game units, time in 60 Hz simulation ticks.
defineBoss({
  id: 1, // Permanent artwork and encounter ID.
  name: "Behemoth",
  arenaId: 1,
  fighterId: 7, // Reuses this fighter's standard moves and AI.
  tip: "Jump over his armored charges.",
  health: { battle: 340, survival: 190 },
  lives: 1,
  size: 200,
  meleeReachBonus: 64,
  cpuAttackDistance: 198,
  edgePadding: 40,
  stagger: { damageThreshold: 19, duration: 8 },
  visual: { atlasX: 627, atlasY: 0, atlasWidth: 626, atlasHeight: 553, cardRow: 0, cardX: 100, cardY: 0 },
  attack: {
    baseInterval: 118,
    intervalReductionPerPhase: 12,
    phases: 4,
    sound: "earth",
    dashDuration: 30,
    dashSpeed: 22,
    impactDelay: 30,
    impactY: 522,
    impactRadius: 175,
    impactDamage: 18,
    execute({ g, f, x, dir, attack, areaAttack, after }) {
      f.dash=attack.dashDuration;f.vx=dir*attack.dashSpeed;
      after(g,attack.impactDelay,()=>areaAttack({x:f.x,y:attack.impactY,radius:attack.impactRadius,damage:attack.impactDamage}));
    }
  }
});
