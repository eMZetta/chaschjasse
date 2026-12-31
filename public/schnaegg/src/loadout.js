// Helferauswahl: Stehen mehr als SLOTS Helfer bereit, wählt man vor der Runde aus.
import { PLANTS } from './config.js';
export const SLOTS = 5;

// Helfer, die immer dabei sind. must: im Level neu eingeführte Helfer (levels.js)
export const fixedFor = level => [...(level && !level.plants.includes('zwerg') ? [] : ['zwerg']), ...(level?.night && level.plants.includes('laterne') ? ['laterne'] : []), ...(level?.must || [])].filter((k, i, a) => a.indexOf(k) === i);

// Macht aus einem Wunsch (letzte Auswahl oder leer) eine gültige Auswahl in der üblichen Reihenfolge
export function loadout(pool, fixed, wish) {
  const out = new Set(fixed.filter(k => pool.includes(k)));
  for (const k of wish || pool) if (pool.includes(k) && out.size < SLOTS) out.add(k);
  return Object.keys(PLANTS).filter(k => out.has(k));
}
