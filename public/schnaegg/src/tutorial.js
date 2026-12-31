// Zeigt in den ersten Levels, was als Nächstes zu tun ist.
import { ROWS, COLS, PLANTS } from './config.js';
import { previewShift, shiftBlock } from './engine.js';

const isZwerg = p => p && p.type === 'zwerg';

function comboSwipe(G) {
  for (let c = 0; c < COLS; c++) {
    if (shiftBlock(G, c)) continue;
    for (const dir of [-1, 1]) {
      const { cells } = previewShift(G, c, dir);
      const target = cells.find(([, cc]) => cc === c);
      if (target) return { swipe: { c, r: (target[0] - dir + ROWS) % ROWS, dir } };
    }
  }
  return null;
}

// Zwerg in einer eigenen Spalte in die Reihe der vordersten Schnecke bringen, um die sich noch niemand kümmert
function guard(G) {
  const near = G.snails.filter(s => !s.dead && s.x < COLS - 0.3).sort((a, b) => a.x - b.x), busy = r => near.some(s => s.r === r), held = r => G.grid[r].some(isZwerg);
  const s = near.find(s => !held(s.r)); if (!s) return null;
  let best = null;
  for (let c = 0; c < COLS; c++) {
    const from = G.grid.findIndex(row => isZwerg(row[c])); if (from < 0 || shiftBlock(G, c)) continue;
    if (busy(from) && !G.together) continue; // der wirft schon
    const down = (s.r - from + ROWS) % ROWS, way = Math.min(down, ROWS - down);
    if (!best || way < best.way) best = { way, c, r: from, dir: down <= ROWS / 2 ? 1 : -1 };
  }
  return best && { swipe: { c: best.c, r: best.r, dir: best.dir } };
}

// L.lesson (levels.js) sagt, was das Level lehrt
export function tutorialHint(G) {
  const L = G.level?.lesson; if (!L || G.over) return null;
  if (L === 'wischen') { // der einzige Zwerg: in die Reihe der vordersten Schnecke schieben
    const near = G.snails.filter(s => !s.dead && s.x < COLS - 0.3).sort((a, b) => a.x - b.x);
    if (!near.length || near.some(s => G.grid[s.r].some(isZwerg))) return null; // zuerst fertig werfen lassen
    if (G.shifts >= 3 && near[0].x > 4.5) return null; // selber probieren lassen, helfen erst wenn es eng wird
    return guard(G);
  }
  if (L === 'spalten') return G.shifts < 2 ? guard(G) : null;
  if (L === 'kombo') return G.combos ? null : comboSwipe(G);
  if (L === 'bauen') {
    const drop = G.collected < 2 && G.pickups.find(k => k.y >= k.ty);
    if (drop) return { tap: [drop.y - 0.55, drop.x - 0.55] };
    if (G.placedN || G.drops < PLANTS.zwerg.cost) return null;
    if (G.sel !== 'zwerg') return { shop: 'zwerg' };
    const s = G.snails.find(s => !G.grid[s.r].some(isZwerg)) || G.queue[0], r = s ? s.r ?? s.row : 2, c = G.grid[r].findIndex(p => !p);
    return c < 0 ? null : { tap: [r, c] };
  }
  return null;
}
