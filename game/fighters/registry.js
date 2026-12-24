'use strict';
// Fighter definitions are loaded before data.js, in any order. IDs are permanent.
const fighterDefinitions = [];
const statKeys = ['power', 'speed', 'weight', 'range', 'recovery', 'difficulty'];
const specialKeys = ['neutral', 'side', 'up', 'down'];
function defineFighter(def) {
  if (!Number.isInteger(def.id) || def.id < 0 || fighterDefinitions[def.id]) {
    throw new Error('Invalid or duplicate fighter ID: ' + def.id);
  }
  if (statKeys.some(key => !Number.isFinite(def.ratings[key]))) {
    throw new Error('Invalid rating for fighter ' + def.name);
  }
  if (specialKeys.some(key => !def.specials[key]?.name) || typeof def.ultimate.execute !== 'function') {
    throw new Error('Incomplete moves for fighter ' + def.name);
  }
  fighterDefinitions[def.id] = {
    ...def,
    stats: statKeys.map(key => def.ratings[key]),
    moves: specialKeys.map(key => def.specials[key].name),
    ult: def.ultimate.name,
    desc: def.ultimate.description
  };
}
