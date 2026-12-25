'use strict';
const arenaDefinitions = [];
function arenaEase(value) {
  const progress = Math.max(0, Math.min(1, value));
  return progress * progress * (3 - 2 * progress);
}
function defineArena(def) {
  if (!Number.isInteger(def.id) || def.id < 0 || arenaDefinitions[def.id]) {
    throw new Error('Invalid or duplicate arena ID: ' + def.id);
  }
  if (![def.floor, ...def.platforms, ...(def.shift?.add??[])].every(p =>
    [p.x, p.y, p.width, p.rise??0].every(Number.isFinite) && p.width > 0)) {
    throw new Error('Invalid platform geometry for ' + def.name);
  }
  if (def.shift && (def.shift.warning<=0 || def.shift.at<=def.shift.warning ||
    (def.shift.signals && def.shift.at%def.shift.signals!==0))) {
    throw new Error('Invalid shift timing for ' + def.name);
  }
  if (def.collision) def.collision = {
    stepUp: 10, stepDown: 12, contact: 3, seam: 2, landing: 2, epsilon: .01,
    maxSlope: Math.tan(35*Math.PI/180), connections: [], ...def.collision
  };
  arenaDefinitions[def.id] = def;
}
