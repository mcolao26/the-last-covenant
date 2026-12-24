'use strict';
// Leviathan — distances in game units, time in 60 Hz simulation ticks.
defineBoss({
  id: 0, // Permanent artwork and encounter ID.
  name: "Leviathan",
  arenaId: 0,
  fighterId: 9, // Reuses this fighter's standard moves and AI.
  tip: "Watch for a surge from below.",
  health: { battle: 340, survival: 190 },
  lives: 1,
  size: 200,
  meleeReachBonus: 64,
  cpuAttackDistance: 198,
  edgePadding: 40,
  stagger: { damageThreshold: 19, duration: 8 },
  visual: { atlasX: 0, atlasY: 0, atlasWidth: 626, atlasHeight: 553, cardRow: 0, cardX: 0, cardY: 0 },
  attack: {
    baseInterval: 118,
    intervalReductionPerPhase: 12,
    phases: 4,
    sound: "earth",
    warning: {y: 496, color: "#73fbff", size: 135, duration: 40, delay: 37},
    projectile: {kind: 15, y: 685, vy: -14, damage: 18, size: 94, lifetime: 60},
    execute({ g, x, attack, projectile, fx, after }) {
      const {warning, projectile: p}=attack;
      fx(g,x,warning.y,'target',warning.color,warning.size,warning.duration);
      after(g,warning.delay,()=>projectile({kind:p.kind,x,y:p.y,vx:0,vy:p.vy,damage:p.damage,size:p.size,lifetime:p.lifetime,options:{pierce:true}}));
    }
  }
});
