'use strict';
const arenaDefinitions = [];
function defineArena(def) {
  if (!Number.isInteger(def.id) || def.id < 0 || arenaDefinitions[def.id]) {
    throw new Error('Invalid or duplicate arena ID: ' + def.id);
  }
  if (![def.floor, ...def.platforms].every(p =>
    [p.x, p.y, p.width].every(Number.isFinite) && p.width > 0)) {
    throw new Error('Invalid platform geometry for ' + def.name);
  }
  arenaDefinitions[def.id] = def;
}
