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

export function tutorialHint(G, idx) {
  if (!G.level || G.over) return null;
  if (idx === 0) { // der einzige Zwerg: in die Reihe der vordersten Schnecke schieben
    const col = G.grid[0].findIndex((_, c) => G.grid.some(row => isZwerg(row[c])));
    if (col < 0 || shiftBlock(G, col)) return null;
    const from = G.grid.findIndex(row => isZwerg(row[col])), near = G.snails.filter(s => !s.dead && s.x < COLS - 0.3).sort((x, y) => x.x - y.x);
    if (!near.length || near.some(s => s.r === from)) return null; // zuerst fertig werfen lassen
    if (G.shifts >= 3 && near[0].x > 4.5) return null; // selber probieren lassen, helfen erst wenn es eng wird
    const down = (near[0].r - from + ROWS) % ROWS;
    return { swipe: { c: col, r: from, dir: down <= ROWS / 2 ? 1 : -1 } };
  }
  if (idx === 1) {
    const drop = G.collected === 0 && G.pickups.find(k => k.y >= k.ty);
    if (drop) return { tap: [drop.y - 0.55, drop.x - 0.55] };
    if (G.grid.some(row => row.some(isZwerg))) return null;
    if (G.drops < PLANTS.zwerg.cost) return null; // zuerst fehlt noch ein Tropfen
    if (G.sel !== 'zwerg') return { shop: 'zwerg' };
    const s = G.snails[0] || G.queue[0];
    return { tap: [s ? (s.r ?? s.row) : 2, 1] };
  }
  if (idx === 2) {
    if (G.combos >= 1) return null;
    return comboSwipe(G);
  }
  return null;
}
