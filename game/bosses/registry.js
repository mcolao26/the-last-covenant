'use strict';
const bossDefinitions = [];
function defineBoss(def) {
  if (!Number.isInteger(def.id) || def.id < 0 || bossDefinitions[def.id]) {
    throw new Error('Invalid or duplicate boss ID: ' + def.id);
  }
  if (!(def.health.battle > 0 && def.health.survival > 0 && def.attack.phases > 0 && def.attack.baseInterval > 0) ||
      typeof def.attack.execute !== 'function') throw new Error('Invalid boss definition: ' + def.name);
  bossDefinitions[def.id] = def;
}
