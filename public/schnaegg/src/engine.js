// Spiellogik ohne DOM. Alles in Feld-Einheiten (1 = ein Beet).
import { ROWS, COLS, HOUSE, PLANTS, SPECIALS, RECIPES, PREPS, PREP_FIRST, FORKS, SNAILS, BOSSES, SHIFT, WEATHER, PICKUP, AMMO, GATE, ALARM, TEMPO } from './config.js';
import { mods } from './meta.js';
import { CARDS, CARD_EVERY, drawCards } from './cards.js';

export const defOf = k => PLANTS[k] || SPECIALS[k];
// Wert eines Helfers (dmg, rate, sting, area) je nach Stufe und gewählter Variante
const forkOf = p => FORKS[p.type]?.[p.variant];
const stat = (p, key) => forkOf(p)?.[key] ?? defOf(p.type)[key]?.[p.lvl];
export const nameOf = p => forkOf(p)?.name || defOf(p.type).name;

export function createGame({ freeShift = false, level = null, up = {}, rng = null, autoCollect = false, plants = null, alarm = null, short = false } = {}) {
  rand = rng || Math.random;
  const M = mods(up);
  const G = {
    M,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    snails: [], projs: [], parts: [], texts: [], fx: [], ev: [],
    drops: 120, lives: 3, maxLives: 3, wave: 0, queue: [], waveT: 0, between: 0,
    weather: level?.rain ? 'rain' : 'dry', wT: WEATHER.dry, incomeMul: level?.income || 1,
    pickups: [], pickT: 0, autoCollect, collected: 0,
    cds: Object.fromEntries(Object.keys(PLANTS).map(k => [k, 0])),
    sel: null, t: 0, over: false, shake: 0, kills: 0,
    anim: Array(COLS).fill(0),
    slime: Array.from({ length: ROWS }, () => Array(COLS).fill(0)), birds: [], rings: [], corpses: [], feasts: [], eaten: Array(ROWS).fill(false), shifts: 0, combos: 0, chain: 0, lastCombo: -9, bestChain: 0, killsBy: {}, bierKills: 0, birdKills: 0,
    placed: {}, placedN: 0, made: {}, lost: 0, bestLvl: 0, cards: {}, choice: null, forks: [], plants: plants || level?.plants || Object.keys(PLANTS), slides: [], lobs: [], omen: false,
    freeShift, charges: SHIFT.charges + M.extraCharges, maxCharges: SHIFT.charges + M.extraCharges, chargeT: 0,
    banner: null, level, won: false, stars: 0,
    night: !!level?.night, flies: [], alp: !!level?.alp,
    bunker: !!level?.bunker, together: !!level?.together, rails: level?.together ? [[...Array(COLS).keys()]] : level?.rails || [], gate: level?.gates ? { x: GATE.x, sets: level.gates, i: 0, t: GATE.every } : null, march: 0, alarm: alarm ?? (level?.alarm ? 1 : 0), alarms: 0,
    swipe: !!level && !level.plants.length, speed: level?.speed || 1, // swipe: nur wischen, ohne Wasser und Auswahl
    wind: !!level?.wind, windT: 10, windWarn: 0, windDir: 1, gust: 0,
    weatherOn: level ? level.weather : true, hpMul: level ? (level.hp || 1) * (1 + 0.06 * (level.step || 0)) : 1,
    totalWaves: level ? level.waves.length : Infinity,
  };
  G.drops += M.startDrops;
  if (level) {
    G.drops = level.drops + M.startDrops;
    for (const [r, c] of level.stones || []) G.grid[r][c] = stone();
    for (const [r, c, k] of level.preset || []) G.grid[r][c] = newPlant(G, k);
  }
  // Abkürzung nach mehreren Niederlagen (levels.js, shortcut): gleich die letzte Welle, mit Vorrat und Zeit zum Aufstellen
  if (short && level?.shortcut) { G.short = true; G.wave = G.totalWaves - 1; G.drops = level.shortcut.drops + M.startDrops; G.between = level.shortcut.wait; banner(G, 'Stell dich auf! Gleich kommt der General'); return G; }
  startWave(G, 1);
  return G;
}

const stone = () => ({ type: 'stein', lvl: 0, hp: 1, max: 1 });
const isPlant = p => p && p.type !== 'stein';
const plantHp = (G, k, lvl) => defOf(k).hp[lvl] * (k === 'nessel' || k === 'dornigel' ? G.M.nesselMul : 1);
const newPlant = (G, k) => ({ type: k, lvl: 0, hp: plantHp(G, k, 0), max: plantHp(G, k, 0), cd: k === 'murmeli' ? 2 : PREPS.includes(k) ? PREP_FIRST : 0.3, load: PREPS.includes(k) ? PREP_FIRST : 0, horn: 2, ride: 1, fed: 0, boost: 0, frost: 0, off: 0, sleep: 0, pop: 0.25, throwT: 0, uses: k === 'bier' ? G.M.bierUses : 0 });
// Zufall für Wellen; für die Inspektion mit festem Seed
let rand = Math.random;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- kleine Helfer für Effekte ---------- */
export function banner(G, msg) { G.banner = { msg, t: 2.4 }; }
// Festmahl einer Schnecke, die das Beet erreicht hat. cab: Mitte des Kohlkopfs, x: wo die Schnecke dafür steht (in Feldern).
// Ablauf in Sekunden.
export const FEAST = { cab: -HOUSE / 2, x: -0.2, bites: [0.35, 0.7, 1.05, 1.4], burp: 1.7, end: 2.3 };
export function float(G, text, x, r, col) { G.texts.push({ text, x, y: r + 0.35, t: 1.2, col }); }
export function splat(G, x, r, col, n) {
  for (let i = 0; i < n; i++) G.parts.push({ x, y: r + 0.5, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.5, t: 0.5 + Math.random() * 0.4, col, r: 2 + Math.random() * 3 });
}
const fx = (G, type) => G.fx.push(type);
const ev = (G, k, o) => G.ev.push({ k, ...o }); // Ereignisse mit Ort für die Treffereffekte (juice.js), x/y in Feldern

/* ---------- Wellen ---------- */
function startWave(G, n) {
  G.wave = n; G.queue = []; G.waveT = 0;
  const L = G.level;
  let t = n === 1 ? L?.lead ?? TEMPO.lead : 1;
  if (L) {
    const w = L.waves[n - 1], rows = w.rows || [0, 1, 2, 3, 4];
    const list = shuffle(w.s.flatMap(([type, k]) => Array(k).fill(type)));
    // Die Königin kommt zuerst und immer in der Mitte.
    list.sort((a, b) => (b === 'koenigin') - (a === 'koenigin'));
    for (const type of list) {
      G.queue.push({ type, row: type === 'koenigin' ? 2 : rows[Math.floor(rand() * rows.length)], t });
      t += L.pace * (0.7 + rand() * 0.6);
    }
    banner(G, n === L.waves.length ? 'Letzte Welle!' : 'Welle ' + n + ' von ' + L.waves.length);
    return;
  }
  const count = 3 + n * 2, iv = Math.max(1.1, 4.2 - n * 0.25);
  for (let i = 0; i < count; i++) {
    let type = 'nackt'; const r = Math.random();
    if (n >= 2 && r < 0.3) type = 'weinberg';
    if (n >= 3 && r > 0.8) type = 'turbo';
    if (n >= 4 && r > 0.3 && r < 0.42) type = 'schleim';
    if (n >= 6 && r > 0.42 && r < 0.52) type = 'berg';
    G.queue.push({ type, row: Math.floor(Math.random() * ROWS), t });
    t += iv * (0.6 + Math.random() * 0.8);
  }
  // Spätere Wellen: Schnecken, gegen die nur Umstellen hilft
  for (let i = 0; i < Math.floor((n - 4) / 3); i++) G.queue.push({ type: ['schild', 'wuehl', 'blase'][i % 3], row: Math.floor(Math.random() * ROWS), t: 4 + Math.random() * Math.max(1, t - 4) });
  G.queue.sort((a, b) => a.t - b.t);
  if (n % 5 === 0) G.queue.push({ type: 'koenigin', row: 2, t: t + 1 });
  banner(G, 'Welle ' + n + (n % 5 === 0 ? ' · die Königin kommt!' : ''));
}

export function spawn(G, type, row, x) {
  const d = SNAILS[type];
  const hp = G.level ? d.hp * G.hpMul
    : d.hp * (type === 'koenigin' ? 1.3 : 1) * Math.pow(1.11, Math.max(0, G.wave - 3));
  G.snails.push({
    type, r: row, ry: row, x: x ?? COLS + 0.1, lured: false, hp, max: hp, sp: d.sp * G.speed, bite: d.bite, rew: d.rew,
    shell: type === 'weinberg' ? 0 : -1, shellT: 0, board: type === 'turbo', egg: 6, dig: 3, dug: null, cast: 7,
    hit: 0, wob: Math.random() * 6, eat: false,
  });
  if (type === 'koenigin') {
    // Im Endlos-Modus wechseln sich Garten- und Alpkönigin ab
    const s = G.snails[G.snails.length - 1]; s.boss = G.bunker ? 'bunker' : G.alp ? 'alp' : G.night ? 'nacht' : !G.level && G.wave % 10 === 0 ? 'alp' : 'garten';
    s.skin = BOSSES[s.boss].skin;
    if (s.boss === 'bunker' && G.gate) { G.gate = null; fx(G, 'gate'); } // Der General lässt alle Tore sprengen
    ev(G, 'queen', { name: BOSSES[s.boss].title, skin: s.skin }); fx(G, 'queen');
  }
}

// proj: Wurf, gegen den Panzer schützt. quiet: Gift, wirkt auch durchs Haus und ohne Aufblitzen
function hurt(G, s, d, proj, quiet) {
  if (s.dead) return;
  if (proj && SNAILS[s.type].armor) { d = Math.min(d, SNAILS[s.type].armor); }
  if (s.shellT > 0 && !quiet) d *= 0.25;
  if (s.dizzy > 0) d *= BOSSES.bunker.lob.weak;
  s.hp -= d; if (!quiet) s.hit = 0.1;
  if (s.shell === 0 && s.hp > 0 && s.hp <= s.max / 2) { s.shell = 1; s.shellT = 3; float(G, 'Ins Haus!', s.x + 0.4, s.r, '#f0d2a0'); }
  if (s.hp <= 0) {
    G.corpses.push({ ...s, t: 0.45, bare: s.how !== 'bier' });
    ev(G, 'kill', { type: s.type, skin: s.skin, x: s.x + 0.45, y: s.r + 0.5, how: s.how, board: s.board });
    // Blasenschnecke: zerplatzt und verklebt bis zu drei Felder ihrer Reihe, ausser sie wurde verschluckt
    if (SNAILS[s.type].burst && !['bier', 'igel', 'amsel'].includes(s.how)) {
      const m = Math.floor(s.x + 0.45);
      for (let c = Math.max(0, m - 1); c <= Math.min(COLS - 1, m + 1); c++) G.slime[s.r][c] = Math.max(G.slime[s.r][c], SNAILS[s.type].burst);
      float(G, 'Platsch!', s.x + 0.4, s.r - 0.3, '#c5fff0'); splat(G, s.x + 0.45, s.r, '#8ff0d8', 14); fx(G, 'splash');
    }
    // Wasser gibt es nicht von selbst: Die Schnecke lässt einen Tropfen fallen
    if (!G.swipe) G.pickups.push({ x: Math.max(0.3, Math.min(COLS - 0.3, s.x + 0.45)), y: s.r + 0.25, ty: s.r + 0.55, t: PICKUP.life, kind: 'tropfen', val: Math.max(1, Math.round(s.rew * G.M.rewMul * G.incomeMul)) });
    s.dead = true; G.kills++; G.killsBy[s.type] = (G.killsBy[s.type] || 0) + 1;
    fx(G, s.type === 'koenigin' ? 'queenDown' : 'kill');
  }
}

/* ---------- Wurfgeschoss je nach Untergrund ---------- */
export function ammoType(G) {
  if (G.level?.ammo) return G.level.ammo;
  if (G.alp) return 'schnee';
  if (G.weather === 'rain') return 'schlamm';
  if (G.night) return 'stein';
  return 'erde';
}

/* ---------- Tropfen einsammeln ---------- */
function collectPickup(G, k) {
  if (k.got) return;
  k.got = true; G.drops += k.val; G.collected++;
  float(G, '+' + k.val, k.x, k.y - 0.4, '#bfe8ff'); fx(G, 'pickup'); ev(G, 'pickup', { x: k.x, y: k.y });
}
// x, y in Feld-Einheiten (Mitte eines Feldes = c + 0.5). Ein Tipp nimmt alle Tropfen, die dort liegen
export function collect(G, x, y) {
  const near = G.pickups.filter(k => !k.got && Math.hypot(k.x - x, k.y - y) < PICKUP.radius);
  for (const k of near) collectPickup(G, k);
  return near.length > 0;
}

/* ---------- Nachschub ---------- */
// Vor einer Welle rücken vorgegebene Helfer ein (levels.js, add). Ist das Feld besetzt, nehmen sie das nächste freie der Spalte, sonst irgendeines
function supply(G, list) {
  let n = 0;
  for (const [r, c, k] of list) {
    const free = [...Array(ROWS * COLS).keys()].map(i => [Math.floor(i / COLS), i % COLS]).filter(([a, b]) => !G.grid[a][b] && !G.grid.some(row => row[b]?.type === 'stein' && b !== c))
      .sort((a, b) => (Math.abs(a[1] - c) * 9 + Math.abs(a[0] - r)) - (Math.abs(b[1] - c) * 9 + Math.abs(b[0] - r)))[0];
    if (!free) continue;
    G.grid[free[0]][free[1]] = Object.assign(newPlant(G, k), { fall: 0.7 + n * 0.18 }); n++;
  }
  if (n) { fx(G, 'supply'); checkMerge(G); }
  return n;
}

/* ---------- Platzieren ---------- */
export function place(G, k, r, c) {
  const d = PLANTS[k];
  if (G.cds[k] > 0) return 'Lädt noch …';
  if (G.drops < d.cost) return 'Zu wenig Wasser.';
  if (d.instant) {
    G.drops -= d.cost; G.cds[k] = k === 'amsel' ? G.M.amselCd : d.cd; count(G, k);
    if (k === 'salz') salt(G, r, c);
    else { G.birds.push({ r, x: COLS + 0.6, hit: new Set() }); float(G, 'Amsel!', COLS - 0.6, r, '#fff'); fx(G, 'bird'); }
  } else {
    if (G.grid[r][c]) return G.grid[r][c].type === 'stein' ? 'Da liegt ein Stein.' : 'Das Feld ist besetzt.';
    G.drops -= d.cost; G.cds[k] = d.cd;
    G.grid[r][c] = newPlant(G, k);
    count(G, k); splat(G, c + 0.5, r, '#8b5a35', 6); fx(G, 'place');
    checkMerge(G);
  }
  return null;
}

const count = (G, k) => { G.placed[k] = (G.placed[k] || 0) + 1; G.placedN++; };
// Ein Helfer geht verloren
function losePlant(G, r, c) { G.grid[r][c] = null; G.lost++; splat(G, c + 0.5, r, '#6fbf4a', 10); fx(G, 'lost'); }

function salt(G, r, c) {
  for (const s of G.snails) if (Math.abs(s.r - r) <= 1 && s.x > c - 1.3 && s.x < c + 1.7) hurt(G, s, G.M.saltDmg);
  for (let dr = -1; dr <= 1; dr++) if (r + dr >= 0 && r + dr < ROWS) splat(G, c + 0.5, r + dr, '#ffffff', 16);
  float(G, 'Salz!', c + 0.5, r, '#fff'); G.shake = 0.2; fx(G, 'salt');
}

/* ---------- Schieben ---------- */
// Spalten auf gemeinsamen Schienen fahren immer miteinander, mit together der ganze Garten
export const linked = (G, c) => G.rails.find(a => a.includes(c)) || [c];
export function shiftBlock(G, c) {
  const L = linked(G, c), two = L.length > 1;
  if (G.grid.some(row => L.some(k => row[k]?.type === 'stein'))) return two ? 'Ein Stein blockiert das Gleis.' : 'Ein Stein blockiert diese Spalte.';
  if (G.slime.some(row => L.some(k => row[k] > 0))) return two ? 'Schleim verklebt das Gleis.' : 'Schleim verklebt diese Spalte.';
  if (!G.freeShift && G.charges < 1) return 'Keine Schiebe-Ladung übrig.';
  return null;
}

export function rotated(G, c, dir) {
  const grid = G.grid, g = grid.map(row => row.slice());
  for (const k of linked(G, c)) for (let r = 0; r < ROWS; r++) g[r][k] = grid[(r - dir + ROWS * 2) % ROWS][k];
  return g;
}

export function shift(G, c, dir) {
  const why = shiftBlock(G, c);
  if (why) { fx(G, 'denied'); return why; }
  const empty = !G.grid.some(row => linked(G, c).some(k => row[k]));
  if (!empty && !G.freeShift) G.charges--;
  G.grid = rotated(G, c, dir);
  if (!empty) G.shifts++;
  if (G.M.boost) for (const row of G.grid) if (row[c]) row[c].boost = G.M.boost;
  fx(G, 'shift');
  checkMerge(G);
  return null;
}

// Was würde beim Loslassen passieren? Für die Vorschau beim Wischen.
export function previewShift(G, c, dir) {
  const why = shiftBlock(G, c);
  const merges = why ? [] : findMerges(rotated(G, c, dir));
  return { why, merges, cells: merges.flatMap(m => m.cells) };
}

// Freie Felder, auf denen der Helfer k sofort eine Kombo oder ein Rezept auslöst: { at, cells, type, lvl, recipe }
export function comboSpots(G, k) {
  const out = []; if (!PLANTS[k] || PLANTS[k].instant) return out;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!G.grid[r][c]) {
    const g = G.grid.slice(); g[r] = g[r].slice(); g[r][c] = { type: k, lvl: 0 };
    const m = findMerges(g).find(m => m.cells.some(([a, b]) => a === r && b === c));
    if (m) out.push({ at: [r, c], ...m });
  }
  return out;
}

/* ---------- Kombos und Rezepte ---------- */
// Liefert { cells, type, lvl, recipe }: welche drei Felder zu welchem Helfer werden
function findMerges(grid) {
  const out = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 3; c++) {
      const a = grid[r][c], b = grid[r][c + 1], d = grid[r][c + 2];
      if (!isPlant(a) || !isPlant(b) || !isPlant(d)) continue;
      const cells = [[r, c], [r, c + 1], [r, c + 2]];
      if (PLANTS[a.type]?.merge && a.type === b.type && b.type === d.type && a.lvl === b.lvl && b.lvl === d.lvl && a.lvl < 2) {
        out.push({ cells, type: a.type, lvl: a.lvl + 1 }); c += 2; continue;
      }
      const R = !a.lvl && !b.lvl && !d.lvl && RECIPES.find(x => x.of[0] === a.type && x.of[1] === b.type && x.of[2] === d.type);
      if (R) { out.push({ cells, type: R.makes, lvl: 0, recipe: true }); c += 2; }
    }
  }
  return out;
}

function checkMerge(G) {
  let m;
  while ((m = findMerges(G.grid)).length) {
    for (const { cells: [[r, c]], type, lvl, recipe } of m) {
      const row = G.grid[r], b = row[c + 1], old = b.lvl, from = row[c].type;
      row[c] = null; row[c + 2] = null;
      if (recipe) { Object.assign(b, newPlant(G, type)); G.made[type] = (G.made[type] || 0) + 1; }
      b.lvl = lvl; b.max = plantHp(G, type, lvl); b.hp = b.max; b.pop = 0.4; G.bestLvl = Math.max(G.bestLvl, lvl);
      if (lvl === 2 && FORKS[type]) G.forks.push(b); // wartet auf die Wahl der Variante
      G.chain = G.t - G.lastCombo < 2.5 ? G.chain + 1 : 1; G.lastCombo = G.t; G.bestChain = Math.max(G.bestChain, G.chain);
      // Ohne Bauen ist nicht das Wasser knapp, sondern das Schieben: Dann gibt die Kombo eine Ladung zurück
      const bonus = G.swipe ? 0 : 15 * G.chain * G.M.comboMul, back = G.M.comboCharge + (G.swipe ? 1 : 0);
      if (back) G.charges = Math.min(G.maxCharges, G.charges + back);
      G.combos++; G.drops += bonus; if (bonus) float(G, '+' + bonus, c + 1.5, r + 0.35, '#bfe8ff'); else if (!G.freeShift) float(G, '+1 Schub', c + 1.5, r + 0.35, '#ffe9a8'); G.rings.push({ x: c + 1.5, r, t: 0.6 });
      ev(G, 'combo', { type: from, lvl: old, r, c, chain: G.chain, makes: recipe ? type : null });
      fx(G, G.chain > 1 ? 'chain' : 'combo');
    }
  }
}

/* ---------- Karten (Endlos-Modus) ---------- */
export function pickCard(G, k) {
  if (!G.choice?.includes(k)) return;
  G.cards[k] = (G.cards[k] || 0) + 1; G.choice = null; CARDS[k].apply(G); fx(G, 'card');
}

export function pickFork(G, key) {
  const p = G.forks[0], f = p && FORKS[p.type][key]; if (!f) return;
  G.forks.shift(); p.variant = key; p.pop = 0.4;
  if (f.hp) p.hp = p.max = f.hp * G.M.nesselMul;
  fx(G, 'card');
}

/* ---------- Réduit: Tore, Alarm, Velo ---------- */
export const shut = (G, r) => !!G.gate && G.gate.sets[G.gate.i].includes(r);
// Steht zwischen Spalte c und der Schnecke ein geschlossenes Tor?
const behind = (G, s, c) => shut(G, s.r) && c + 0.5 < G.gate.x && s.x >= G.gate.x - 0.05;
function gates(G, dt) {
  const g = G.gate; if (!g || (g.t -= dt) > 0) return;
  g.i = (g.i + 1) % g.sets.length; g.t = GATE.every; fx(G, 'gate');
}
export function alarm(G) {
  if (G.over || G.alarm < 1) return false;
  G.alarm--; G.alarms++; G.shake = 0.3; fx(G, 'alarm'); ev(G, 'alarm'); banner(G, 'Alarm! Alles zurück!');
  for (const s of G.snails) {
    const q = s.type === 'koenigin'; s.x = Math.min(COLS + 0.1, s.x + (q ? 0.5 : ALARM.push));
    if (!q) s.stun = Math.max(s.stun || 0, ALARM.stun);
  }
  return true;
}
// Das Militärvelo fährt innerhalb seiner Spalte zur nächsten bedrohten Reihe, solange das Feld nebenan frei ist
function ride(G, p, r, c, dt) {
  if (p.mv && (p.mv.t -= dt) <= 0) p.mv = null;
  if ((p.ride -= dt) > 0) return;
  p.ride = 0.3;
  const busy = q => G.snails.some(s => !s.dead && s.r === q && s.x > c - 0.2 && s.x < COLS && !behind(G, s, c));
  if (busy(r)) return;
  for (let d = 1; d < ROWS; d++) for (const dir of [-1, 1]) {
    const to = r + d * dir; if (to < 0 || to >= ROWS || !busy(to) || G.grid[r + dir][c]) continue;
    G.grid[r][c] = null; G.grid[r + dir][c] = p; p.ride = PLANTS.velo.every; p.mv = { d: dir, t: 0.3 }; fx(G, 'bell'); return;
  }
}

/* ---------- Werfen ---------- */
// Laternen können von der Nachtkönigin gelöscht werden, der Feuerzwerg leuchtet immer
export const shines = p => !!p && ((p.type === 'laterne' && !(p.off > 0)) || p.type === 'feuerzwerg');
const shielded = s => SNAILS[s.type].shield && !(s.stun > 0);
// Wurfziel in Reihe r: die eigene Reihe, dazu Schildschnecken nebenan, denn nur von der Seite sind sie verwundbar
const inLine = (s, r) => s.r === r || (SNAILS[s.type].shield && Math.abs(s.r - r) === 1);

function throwFrom(G, p, r, c, dt) {
  const d = defOf(p.type);
  p.cd -= dt * G.M.rateMul * (p.boost > 0 ? 2 : 1) * (p.fed > 0 ? PLANTS.kanone.haste : 1);
  if (p.cd > 0) return;
  const seen = G.snails.filter(s => !s.dead && s.lit && s.x > c - 0.2 && s.x < COLS && inLine(s, r) && !behind(G, s, c));
  if (!seen.length) return;
  p.cd = stat(p, 'rate'); p.throwT = 0.18;
  if (PREPS.includes(p.type)) p.load = p.cd; // danach das nächste Geschoss vorbereiten: Fortschritt = 1 - cd / load
  const am = d.ammo || ammoType(G);
  const b = { r, x: c + 0.8, dmg: stat(p, 'dmg') * G.M.dmgMul * AMMO[am].dmg * (PLANTS[p.type] ? 1 : G.M.specialMul), lvl: p.lvl, ammo: am, area: stat(p, 'area') };
  // Nichts Verwundbares in der eigenen Reihe: im Bogen auf die Schildschnecke nebenan
  if (!seen.some(s => s.r === r && !shielded(s))) {
    const t = seen.filter(s => s.r !== r).sort((a, z) => a.x - z.x)[0];
    if (t) { b.lean = t.r - r; b.x0 = b.x; b.x1 = Math.max(b.x + 0.1, t.x); }
  }
  G.projs.push(b); fx(G, 'throw');
}

function strike(G, b, t) {
  const A = AMMO[b.ammo] || AMMO.erde;
  if (t.r === b.r && shielded(t) && !A.pierce) { // Schild von vorne
    b.gone = true; t.hit = 0; fx(G, 'clonk'); ev(G, 'block', { x: b.x, y: t.r + 0.5 });
    if (!(t.clonkT > G.t)) { t.clonkT = G.t + 1.6; float(G, 'Klong!', t.x + 0.4, t.r, '#dfe8ee'); }
    return;
  }
  const area = A.area || b.area;
  const all = area ? G.snails.filter(s => !s.dead && Math.abs(s.r - t.r) <= area && Math.abs(s.x - t.x) < 1 && (s === t || s.r !== b.r || !shielded(s))) : [t];
  for (const s of all) {
    hurt(G, s, b.dmg * (s === t ? 1 : 0.7), !A.pierce);
    if (A.slow) { s.slowT = A.slowT; s.slowF = A.slow; }
    if (A.poison) { s.poisT = A.poisonT; s.poisD = A.poison * G.M.dmgMul * G.M.specialMul; }
  }
  if (A.pierce) (b.hits ||= new Set()).add(t); else b.gone = true;
  splat(G, b.x, t.r, A.splash, b.ammo === 'schnee' ? 8 : area ? 12 : 5); fx(G, 'hit'); ev(G, 'hit', { x: b.x, y: t.r + 0.5, lvl: area ? 3 : b.lvl });
}

/* ---------- Wühlschnecke ---------- */
// Nächste Spalte vor der Schnecke, die sich verschieben lässt
function digColumn(G, s) {
  for (let c = Math.min(COLS - 1, Math.floor(s.x)); c >= 0; c--)
    if (G.grid.some(row => isPlant(row[c])) && linked(G, c).every(k => !G.grid.some(row => row[k]?.type === 'stein') && !G.slime.some(row => row[k] > 0))) return c;
  return -1;
}
// Liefert true, solange sie gräbt und deshalb nicht kriecht
function digging(G, s, dt) {
  if (s.dug) {
    s.dug.t -= dt; if (s.dug.t > 0) return true;
    const { c, dir } = s.dug; s.dug = null;
    G.grid = rotated(G, c, dir); for (const k of linked(G, c)) ev(G, 'shove', { c: k, dir }); fx(G, 'shift'); G.shake = Math.max(G.shake, 0.15);
    checkMerge(G); return false;
  }
  if (s.x > COLS - 0.4 || (s.dig -= dt) > 0) return false;
  const c = digColumn(G, s); if (c < 0) { s.dig = 1.5; return false; }
  s.dig = SNAILS.wuehl.dig; s.dug = { c, dir: rand() < 0.5 ? -1 : 1, t: 1.5 };
  float(G, 'Buddel!', s.x + 0.4, s.r, '#ffd166'); fx(G, 'dig');
  return true;
}

/* ---------- Königinnen ---------- */
function queenTurn(G, s, dt) {
  if (s.boss === 'bunker') { generalTurn(G, s, dt); return; }
  const B = BOSSES[s.boss || 'garten'], i = s.rage ? 1 : 0;
  if (!s.rage && s.hp <= s.max / 2) {
    s.rage = true; s.cast = Math.min(s.cast, 2); fx(G, 'queen'); ev(G, 'rage', { x: s.x, y: s.r }); banner(G, 'Die Königin ist wütend!');
    if (s.boss === 'garten') for (const r of [1, 3]) spawn(G, 'nackt', r, COLS + 0.1); // ruft ihr Gefolge
  }
  if ((s.egg -= dt) <= 0) { s.egg = B.egg[i]; spawn(G, 'nackt', s.r, s.x + 0.7); float(G, 'Ei!', s.x + 0.8, s.r, '#fff'); }
  if (!B.cast || s.x > COLS - 0.3) return;
  s.cast -= dt;
  if (s.boss === 'nacht') {
    if (s.cast < 1.5) G.omen = true; // Laternen flackern als Warnung
    if (s.cast > 0) return;
    s.cast = B.cast[i]; let n = 0;
    for (const row of G.grid) for (const p of row) if (p?.type === 'laterne') { p.off = B.dark[i]; n++; }
    if (n) { banner(G, 'Die Königin löscht das Licht!'); fx(G, 'dark'); }
  } else if (s.cast <= 0) {
    s.cast = B.cast[i];
    const rows = [0, 1, 2, 3, 4].filter(r => G.grid[r].some(isPlant)); if (!rows.length) return;
    const r = rows[Math.floor(rand() * rows.length)];
    G.slides.push({ r, t: B.slide, of: B.slide, dmg: B.dmg[i], frost: B.frost });
    banner(G, 'Lawine! Schieb deine Helfer aus der Reihe'); fx(G, 'rumble');
  }
}
/* ---------- General Schlarpi: drei Phasen ---------- */
function generalTurn(G, s, dt) {
  const B = BOSSES.bunker; s.phase ??= 0;
  if (s.phase < B.phases.length && s.hp <= s.max * B.phases[s.phase]) {
    s.phase++; s.rage = s.phase === 2; s.goto = null; s.move = 3; s.lob = 2.5; s.cast = Math.max(s.cast, 5); s.x = Math.min(COLS, s.x + B.push);
    fx(G, 'queen'); ev(G, 'rage', { x: s.x, y: s.r, phase: s.phase, text: s.phase === 1 ? 'Taktik!' : 'Kompost!' });
    banner(G, s.phase === 1 ? 'Der General wechselt die Reihe. Schieb mit!' : 'Er wirft Kompost! Schieb die Ziele weg');
    if (s.phase === 1) for (const r of [1, 3]) spawn(G, 'panzer', r, COLS + 0.1); // seine Leibgarde
  }
  const i = s.phase;
  if ((s.egg -= dt) <= 0) { s.egg = B.egg[i]; spawn(G, 'nackt', Math.floor(rand() * ROWS), COLS + 0.1); float(G, 'Vorwärts!', s.x + 0.6, s.r - 0.4, '#fff'); }
  if (s.x > COLS - 0.3) return;
  // Immer nur eine Ansage aufs Mal, sonst lässt sich nicht darauf antworten
  const busy = () => s.goto || G.lobs.length || G.march > 0;
  if ((s.cast -= dt) <= 0 && !busy()) { s.cast = B.cast[i]; G.march = B.march[i]; banner(G, 'Marschbefehl! Die Schnägge rennen'); fx(G, 'march'); }
  if (s.goto) { if ((s.goto.t -= dt) <= 0) { s.r = s.goto.r; s.goto = null; s.move = B.move.every; } }
  else if (i >= 1 && s.x > B.move.minX && (s.move -= dt) <= 0 && !busy()) {
    s.goto = { r: weakRow(G, s), t: B.move.warn }; float(G, 'Da ist eine Lücke!', COLS / 2, s.goto.r, '#ffd166'); fx(G, 'dig');
  }
  if (i >= 2 && (s.lob -= dt) <= 0 && !busy()) {
    const t = lobTarget(G); s.lob = t ? B.lob.every : 1.5;
    if (t) { G.lobs.push({ ...t, by: s, x: s.x, y: s.r, t: B.lob.warn, of: B.lob.warn }); fx(G, 'whistle'); }
  }
}
// Reihe mit den schwächsten Werfern, nie die eigene
function weakRow(G, s) {
  const force = r => G.grid[r].reduce((a, p) => a + (isPlant(p) ? (defOf(p.type).rate ? 2 : 1) + (p.lvl || 0) : 0), 0) + rand() * 0.9;
  return [...Array(ROWS).keys()].filter(r => r !== s.r).map(r => [force(r), r]).sort((a, b) => a[0] - b[0])[0][1];
}
// Ziele in einer Spalte, denen man mit einmal Schieben sicher ausweichen kann: Auf ihr Feld rückt niemand nach
export function lobTarget(G) {
  const all = [];
  for (let c = 0; c < COLS; c++) {
    if (linked(G, c).some(k => G.grid.some(row => row[k]?.type === 'stein') || G.slime.some(row => row[k] > 0))) continue;
    const has = r => isPlant(G.grid[(r + ROWS) % ROWS][c]);
    for (const dir of [-1, 1]) { const rows = [...Array(ROWS).keys()].filter(r => has(r) && !has(r - dir)); if (rows.length) all.push({ c, rows }); }
  }
  if (!all.length) return null;
  const { c, rows } = all[Math.floor(rand() * all.length)];
  return { c, rows: rows.sort(() => rand() - 0.5).slice(0, BOSSES.bunker.lob.cells) };
}
function lobs(G, dt) {
  const L = BOSSES.bunker.lob;
  for (const a of G.lobs) {
    if (a.by.dead) { a.done = true; continue; }
    if ((a.t -= dt) > 0) continue;
    a.done = true; let hits = 0; G.shake = Math.max(G.shake, 0.25); fx(G, 'splash');
    for (const r of a.rows) {
      splat(G, a.c + 0.5, r, '#7a5230', 12); const p = G.grid[r][a.c]; if (!isPlant(p)) continue;
      hits++; p.hp -= L.dmg; if (p.hp <= 0) losePlant(G, r, a.c);
    }
    ev(G, 'lob', { c: a.c, rows: a.rows, hits, x: a.by.x, y: a.by.r });
    if (!hits) { a.by.dizzy = a.by.stun = L.dizzy; a.by.goto = null; a.by.move = Math.max(a.by.move, 3); banner(G, 'Ausgewichen! Der General ist ausser Atem'); }
  }
  G.lobs = G.lobs.filter(a => !a.done);
}
function slides(G, dt) {
  for (const a of G.slides) {
    a.t -= dt; if (a.t > 0 || a.done) continue;
    a.done = true; G.shake = 0.35; fx(G, 'slide'); ev(G, 'slide', { r: a.r });
    for (let c = 0; c < COLS; c++) {
      const p = G.grid[a.r][c]; if (!isPlant(p)) continue;
      p.hp -= a.dmg; p.frost = a.frost; splat(G, c + 0.5, a.r, '#ffffff', 8);
      if (p.hp <= 0) losePlant(G, a.r, c);
    }
  }
  G.slides = G.slides.filter(a => a.t > -0.7);
}

/* ---------- Spielschleife ---------- */
export function update(G, dt) {
  if (G.choice || G.forks.length) return; // wartet auf die Wahl einer Karte oder Variante
  G.t += dt;
  if (G.weatherOn) G.wT -= dt;
  if (G.wT <= 0) {
    if (G.weather === 'dry') {
      G.weather = 'rain'; G.wT = WEATHER.rain; G.pickT = 0.6; fx(G, 'rain');
      banner(G, G.alp ? 'Schnee! Wasser vom Himmel, rutschige Schnecken' : 'Regen! Wasser vom Himmel, schnelle Schnecken');
    }
    else { G.weather = 'dry'; G.wT = WEATHER.dry; banner(G, 'Trocken. Wasser nur noch von Schnecken'); }
  }
  const rain = G.weather === 'rain';
  // Nur bei Regen und Schnee fällt Wasser vom Himmel
  if (rain && !G.swipe && (G.pickT -= dt) <= 0) {
    G.pickT = PICKUP.every * (0.75 + rand() * 0.5);
    const kind = G.alp ? 'flocke' : 'tropfen';
    const ty = 0.3 + rand() * (ROWS - 0.6);
    G.pickups.push({ x: 0.5 + rand() * (COLS - 1), y: -0.4, ty, t: PICKUP.life, kind, val: Math.round(PICKUP.value * G.incomeMul * G.M.pickMul) });
  }
  for (const k of G.pickups) {
    if (k.y < k.ty) k.y = Math.min(k.ty, k.y + PICKUP.fall * dt);
    else { k.t -= dt; if (G.autoCollect) collectPickup(G, k); }
  }
  G.pickups = G.pickups.filter(k => k.t > 0 && !k.got);
  for (const k in G.cds) G.cds[k] = Math.max(0, G.cds[k] - dt);
  for (const row of G.slime) for (let c = 0; c < COLS; c++) if (row[c] > 0) row[c] = Math.max(0, row[c] - dt);

  // Amsel fliegt von rechts nach links durch ihre Reihe
  for (const b of G.birds) {
    b.x -= 7 * dt;
    for (const s of G.snails) {
      if (s.dead || s.r !== b.r || b.hit.has(s) || s.x < b.x - 0.3 || s.x > b.x + 0.5) continue;
      b.hit.add(s);
      if (s.type === 'koenigin') hurt(G, s, PLANTS.amsel.dmgQueen);
      else if (s.shellT > 0 || s.type === 'panzer') float(G, 'Zu hart!', s.x + 0.4, s.r, '#f0d2a0');
      else { s.hp = 0; s.how = 'amsel'; hurt(G, s, 0); G.birdKills++; fx(G, 'munch'); }
    }
  }
  G.birds = G.birds.filter(b => b.x > -1.5);
  if (G.charges < G.maxCharges) {
    G.chargeT += dt;
    if (G.chargeT >= SHIFT.recharge * G.M.rechargeMul) { G.chargeT = 0; G.charges++; }
  }

  if (G.between > 0) { G.between -= dt; if (G.between <= 0) startWave(G, G.wave + 1); }
  else {
    G.waveT += dt;
    while (G.queue.length && G.queue[0].t <= G.waveT) { const q = G.queue.shift(); spawn(G, q.type, q.row); }
    if (!G.queue.length && !G.snails.length) {
      if (G.wave >= G.totalWaves) {
        G.won = true; G.over = true; G.stars = G.short ? 1 : G.lives >= G.maxLives ? 3 : G.lives === G.maxLives - 1 ? 2 : 1;
        fx(G, 'win'); ev(G, 'win'); return;
      }
      G.between = Math.max(0.1, (G.level?.rest ?? TEMPO.rest) - 1); fx(G, 'wave');
      const b = G.swipe ? 0 : 20 + G.wave * 5, n = supply(G, G.level?.waves[G.wave]?.add || []); G.drops += b;
      banner(G, n ? 'Nachschub rückt ein!' : 'Welle ' + G.wave + ' geschafft!' + (b ? ' +' + b : ''));
      if (!G.level && G.wave % CARD_EVERY === 0) G.choice = drawCards(G, rand);
    }
  }

  gates(G, dt); if (G.march > 0) G.march -= dt;

  // Föhn: Windböen schieben Schnecken eine Reihe weiter
  if (G.wind) {
    if (G.gust > 0) G.gust -= dt;
    if (G.windWarn > 0) {
      G.windWarn -= dt;
      if (G.windWarn <= 0) {
        G.gust = 0.8; fx(G, 'wind');
        for (const s of G.snails) {
          if (s.type === 'koenigin' || s.shellT > 0) continue;
          const nr = s.r + G.windDir; if (nr >= 0 && nr < ROWS) { s.r = nr; s.lured = false; }
        }
      }
    } else if ((G.windT -= dt) <= 0) {
      G.windT = 9 + rand() * 5; G.windWarn = 1.5; G.windDir = rand() < 0.5 ? -1 : 1;
      banner(G, G.windDir < 0 ? 'Windböe nach oben!' : 'Windböe nach unten!');
    }
  }

  // Nacht: nur beleuchtete Schnecken werden gesehen
  const lamps = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (shines(G.grid[r][c])) lamps.push([r, c]);
  for (const s of G.snails) {
    const x = s.x + 0.4, inLamp = lamps.some(([r, c]) => Math.hypot(x - c - 0.5, s.r - r) <= G.M.lightR);
    s.slow = inLamp; s.lit = !G.night || inLamp || x < 2;
  }

  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const p = G.grid[r][c]; if (!isPlant(p)) continue;
    if (p.pop > 0) p.pop -= dt;
    if (p.fall > 0 && (p.fall -= dt) <= 0) { p.fall = 0; p.pop = 0.3; splat(G, c + 0.5, r, '#8b5a35', 8); fx(G, 'place'); }
    if (p.throwT > 0) p.throwT -= dt;
    if (p.boost > 0) p.boost -= dt;
    if (p.fed > 0) { p.fed -= dt; p.hp = Math.min(p.max, p.hp + PLANTS.kanone.heal * dt); }
    if (p.off > 0) p.off -= dt;
    if (p.frost > 0) { p.frost -= dt; continue; } // eingeschneit
    if (p.sleep > 0) p.sleep -= dt;
    if (p.type === 'kanone') for (let a = r - 1; a <= r + 1; a++) for (let b = c - 1; b <= c + 1; b++) { const q = G.grid[a]?.[b]; if (q && q !== p && isPlant(q) && q.type !== 'kanone') q.fed = 0.3; }
    if (p.type === 'velo') ride(G, p, r, c, dt);
    if (p.type === 'alphorn' && (p.horn -= dt) <= 0) {
      const near = G.snails.filter(s => !s.dead && Math.abs(s.r - r) <= 1 && s.x > c - 0.2 && s.x < c + SPECIALS.alphorn.reach);
      if (near.length) {
        p.horn = SPECIALS.alphorn.every; p.throwT = 0.8;
        for (const s of near) { const q = s.type === 'koenigin'; s.x = Math.min(COLS, s.x + (q ? 0.3 : 1.1)); if (!q) s.stun = Math.max(s.stun || 0, 0.8); }
        float(G, 'Tuuut!', c + 0.6, r, '#fff'); G.rings.push({ x: c + 0.6, r, t: 0.6, col: '#fff0b8' }); fx(G, 'horn');
      }
    }
    if (p.type === 'murmeli') {
      p.cd -= dt;
      const inReach = s => !s.dead && s.r === r && s.x > c - 0.2 && s.x < c + PLANTS.murmeli.reach;
      if (p.cd <= 0 && G.snails.some(inReach)) {
        p.cd = PLANTS.murmeli.every; p.throwT = 0.6;
        for (const s of G.snails) if (inReach(s) && s.type !== 'koenigin') s.stun = G.M.stun;
        float(G, 'Pfiff!', c + 0.6, r, '#fff'); G.rings.push({ x: c + 0.6, r, t: 0.6, col: '#bfe8ff' }); fx(G, 'whistle');
      }
    }
    if (p.type === 'bier') {
      // lockt Schnecken aus den Nachbarreihen an
      for (const s of G.snails) {
        if (s.dead || s.lured || s.type === 'koenigin' || s.shellT > 0 || Math.abs(s.r - r) !== 1) continue;
        if (s.x > c + 0.3 && s.x < c + 2.6) { s.r = r; s.lured = true; float(G, 'Bier!', s.x + 0.4, r, '#ffd166'); }
      }
    }
    if (defOf(p.type).rate) throwFrom(G, p, r, c, dt);
  }

  for (const b of G.projs) {
    const x0 = b.x; b.x += 7 * dt;
    if (G.gate && x0 < G.gate.x && b.x >= G.gate.x && shut(G, b.r + (b.lean || 0))) { b.gone = true; splat(G, G.gate.x, b.r + (b.lean || 0), '#c9ced4', 4); continue; }
    const t = G.snails.find(s => !s.dead && !b.hits?.has(s) && b.x >= s.x && b.x <= s.x + 0.9 && (b.lean ? s.r === b.r + b.lean : s.r === b.r));
    if (t) strike(G, b, t);
    if (b.x > COLS + 0.5) b.gone = true;
  }
  G.projs = G.projs.filter(b => !b.gone);

  G.omen = false;
  for (const s of G.snails) {
    if (s.dead) continue;
    if (s.poisT > 0) { s.poisT -= dt; hurt(G, s, s.poisD * dt, false, true); if (s.dead) continue; }
    s.hit = Math.max(0, s.hit - dt); s.wob += dt; s.eat = false;
    s.ry += (s.r - s.ry) * Math.min(1, dt * 6);
    if (s.type === 'schleim') { const sc = Math.floor(s.x + 0.5); if (sc >= 0 && sc < COLS) G.slime[s.r][sc] = SNAILS.schleim.slime; }
    if (s.hop > 0) s.hop -= dt;
    if (s.slowT > 0) s.slowT -= dt;
    if (s.dizzy > 0) s.dizzy -= dt;
    if (s.stun > 0) { s.stun -= dt; s.dug = null; continue; }
    if (s.shellT > 0) { s.shellT -= dt; if (s.shellT <= 0) s.shell = 2; continue; }
    if (s.type === 'koenigin') queenTurn(G, s, dt);
    if (s.type === 'wuehl' && digging(G, s, dt)) continue;
    const c = Math.floor(s.x + 0.25);
    const p = c >= 0 && c < COLS ? G.grid[s.r][c] : null;
    if (isPlant(p)) {
      if (s.board) { s.board = false; ev(G, 'board', { x: s.x + 0.5, y: s.r + 0.6 }); s.sp = SNAILS.nackt.sp * G.speed; float(G, 'Brett weg!', s.x + 0.4, s.r, '#ffd166'); }
      if (p.type === 'bier') {
        if (s.type === 'koenigin') { hurt(G, s, 10); p.uses = 0; }
        else { s.hp = 0; s.how = 'bier'; hurt(G, s, 0); G.bierKills++; p.uses--; float(G, 'Blubb!', c + 0.5, s.r, '#ffd166'); }
        fx(G, 'splash'); splat(G, c + 0.5, s.r, '#f2c14e', 10);
        if (p.uses <= 0) G.grid[s.r][c] = null;
        continue;
      }
      if (SNAILS[s.type].climb && !s.climbed && p.type !== 'igel' && p.type !== 'dornigel') {
        s.climbed = true; s.hop = 0.45; s.x = c - 0.3; float(G, 'Hopp!', c + 0.5, s.r, '#fff'); continue;
      }
      if ((p.type === 'igel' || p.type === 'dornigel') && !(p.sleep > 0) && !(p.frost > 0)) {
        if (s.type === 'koenigin') hurt(G, s, 15); else { s.hp = 0; s.how = 'igel'; hurt(G, s, 0); }
        p.sleep = G.M.igelSleep + (p.type === 'dornigel' ? 2 : 0); float(G, 'Mampf!', c + 0.5, s.r, '#ffd166'); fx(G, 'munch'); continue;
      }
      s.eat = true; p.hp -= s.bite * dt;
      const sting = stat(p, 'sting'); if (sting) hurt(G, s, sting * G.M.nesselMul * dt);
      if (p.hp <= 0) losePlant(G, s.r, c);
    } else {
      const wet = rain ? WEATHER.speed : 1;
      const x0 = s.x;
      s.x -= s.sp * wet * (G.march > 0 && s.type !== 'koenigin' ? 1.7 : 1) * (s.slow ? PLANTS.laterne.slow : 1) * (s.slowT > 0 ? s.slowF : 1) * dt;
      if (x0 >= G.gate?.x && s.x < G.gate.x && shut(G, s.r)) s.x = G.gate.x; // wartet vor dem Tor
      if (s.x < -0.35) {
        s.dead = true; G.lives--; G.shake = 0.45; float(G, 'Autsch!', 0.2, s.r, '#ff8a7a'); fx(G, 'life'); ev(G, 'life');
        // Nur noch zum Anschauen: Die Schnecke frisst den Kohlkopf ihrer Reihe (FEAST, effects)
        G.feasts.push({ ...s, x: FEAST.x, t: 0, bites: 0, leftover: G.eaten[s.r], eat: true, hit: 0, stun: 0 }); G.eaten[s.r] = true;
        if (G.lives <= 0) { G.over = true; fx(G, 'over'); return; }
      }
    }
  }
  G.snails = G.snails.filter(s => !s.dead);
  slides(G, dt); lobs(G, dt);
  effects(G, dt);
}

// Lässt nur Effekte ausklingen. Läuft nach dem Ende einer Runde allein weiter.
export function effects(G, dt) {
  for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 6 * dt; p.t -= dt; }
  G.parts = G.parts.filter(p => p.t > 0);
  if (G.night) {
    while (G.flies.length < 9) G.flies.push({ x: Math.random() * COLS, y: Math.random() * ROWS, a: Math.random() * 6 });
    for (const f of G.flies) { f.a += dt; f.x += Math.cos(f.a * 0.7) * 0.15 * dt; f.y += Math.sin(f.a * 0.9) * 0.12 * dt; }
  }
  for (const k of G.corpses) k.t -= dt;
  G.corpses = G.corpses.filter(k => k.t > 0);
  for (const f of G.feasts) {
    f.t += dt; f.wob += dt;
    if (f.bites < FEAST.bites.length && f.t >= FEAST.bites[f.bites]) { f.bites++; fx(G, 'munch'); ev(G, 'bite', { x: FEAST.cab, y: f.r + 0.55, leftover: f.leftover }); }
    if (!f.burp && f.t >= FEAST.burp) { f.burp = true; float(G, 'Rülps!', 0, f.r, '#d9f7b0'); }
  }
  G.feasts = G.feasts.filter(f => f.t < FEAST.end);
  for (const g of G.rings) g.t -= dt;
  G.rings = G.rings.filter(g => g.t > 0);
  for (const t of G.texts) { t.y -= 0.6 * dt; t.t -= dt; }
  G.texts = G.texts.filter(t => t.t > 0);
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  if (G.shake > 0) G.shake -= dt;
}
