// Tagesaufgabe: Für jedes Datum dasselbe Level mit einer Sonderregel.
export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function todayKey(d = new Date()) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

const DAY = ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel'];
const MODS = [
  { name: 'Dauerregen',    desc: 'Es regnet die ganze Zeit: viel Wasser, schnelle Schnecken.', apply: L => { L.rain = true; L.weather = false; } },
  { name: 'Steinfeld',     desc: 'Vier Steine sperren Spalten.',                                apply: (L, r) => { L.stones = randomCells(r, 4); } },
  { name: 'Nur Zwerge und Salz', desc: 'Keine anderen Helfer erlaubt.',                         apply: L => { L.plants = ['zwerg', 'salz']; } },
  { name: 'Knappes Wasser', desc: 'Du bekommst nur halb so viel Wasser.',                       apply: L => { L.income = 0.5; L.drops += 60; } },
  { name: 'Turbo-Tag',     desc: 'Viele Turbo-Schnecken.',                                      apply: L => { L.extra = 'turbo'; } },
  { name: 'Schleimflut',   desc: 'Viele Schleimer verkleben deine Spalten.',                    apply: L => { L.extra = 'schleim'; } },
  { name: 'Wühltag',       desc: 'Wühlschnecken verschieben dir die Spalten.',                  apply: L => { L.extra = 'wuehl'; } },
  { name: 'Schildwall',    desc: 'Schildschnecken sind nur von der Seite verwundbar.',          apply: L => { L.extra = 'schild'; } },
  { name: 'Blasentag',     desc: 'Blasenschnecken zerplatzen und verkleben Spalten.',           apply: L => { L.extra = 'blase'; } },
  { name: 'Nachtschicht',  desc: 'Es ist dunkel. Laternen sind dabei.',                         apply: L => { L.night = true; L.plants = [...L.plants, 'laterne']; } },
];

function randomCells(r, n) {
  const out = [];
  while (out.length < n) {
    const cell = [Math.floor(r() * 5), 1 + Math.floor(r() * 6)];
    if (!out.some(([a, b]) => a === cell[0] || b === cell[1])) out.push(cell);
  }
  return out;
}

// Inspektion: jede Woche dasselbe strenge Level für alle, mit zwei Sonderregeln und einer Welle mehr
export function weekKey(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7); // Montag dieser Woche
  return todayKey(m);
}
export function weeklyLevel(key = weekKey()) {
  const r = mulberry32(key * 7 + 3), extra = m => { const L = { plants: [] }; m.apply(L, mulberry32(1)); return !!L.extra; };
  const a = Math.floor(r() * MODS.length); let b = a;
  while (b === a || (extra(MODS[a]) && extra(MODS[b]))) b = Math.floor(r() * MODS.length);
  return build(r, [a, b].sort((x, y) => x - y).map(i => MODS[i]), { name: 'Inspektion', drops: 210, pace: 2.8, hp: 0.95 }, 5, key);
}
export function dailyLevel(key = todayKey()) {
  const r = mulberry32(key);
  return build(r, [MODS[Math.floor(r() * MODS.length)]], { name: 'Tagesaufgabe', drops: 200, pace: 2.7, hp: 1 }, 4, key);
}
function build(r, mods, base, waves, key) {
  const L = { plants: [...DAY], weather: true, step: 4, world: 0, ...base };
  for (const m of mods) m.apply(L, r);
  const types = ['nackt', 'nackt', 'weinberg', 'turbo', 'schleim', L.night ? 'panzer' : 'nackt'];
  L.waves = Array.from({ length: waves }, (_, w) => {
    const s = [['nackt', 5 + w * 2]];
    for (let i = 0; i < 2 + w; i++) {
      const t = types[Math.floor(r() * types.length)];
      const e = s.find(x => x[0] === t); if (e) e[1]++; else s.push([t, 1]);
    }
    if (L.extra) s.push([L.extra, 2 + w]);
    return { s };
  });
  L.intro = mods.length > 1 ? mods.map(m => m.desc).join(' ') : 'Sonderregel: ' + mods[0].name + '. ' + mods[0].desc;
  L.mod = mods.map(m => m.name).join(' und ');
  return { level: L, seed: key };
}
