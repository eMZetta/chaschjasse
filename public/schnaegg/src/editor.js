// Level-Editor: eigenes Level bauen, testen und als Code teilen.
import { ROWS, COLS, PLANTS, SNAILS } from './config.js';

export const LOOKS = { garten: 'Garten', nacht: 'Nacht', alp: 'Alp' };
const SNAIL_KEYS = ['nackt', 'weinberg', 'turbo', 'schleim', 'panzer', 'berg', 'koenigin', 'schild', 'wuehl', 'blase']; // Reihenfolge steckt im Teilen-Code: Neues nur hinten anfügen
const PLANT_KEYS = Object.keys(PLANTS);

export function defaultDraft() {
  return {
    name: 'Mein Level', look: 'garten', weather: true, wind: false, drops: 200,
    plants: ['zwerg', 'nessel', 'igel', 'salz'], stones: [],
    waves: [{ nackt: 5 }, { nackt: 6, weinberg: 2 }, { nackt: 7, weinberg: 3, turbo: 2 }],
  };
}

// Entwurf -> Level-Objekt für die Engine
export function toLevel(d) {
  const plants = d.plants.filter(k => PLANTS[k]);
  if (d.look === 'nacht' && !plants.includes('laterne')) plants.push('laterne');
  return {
    name: d.name || 'Eigenes Level', plants: plants.length ? plants : ['zwerg'], drops: d.drops, weather: d.weather,
    night: d.look === 'nacht', alp: d.look === 'alp', wind: d.wind, pace: 3, step: 2, world: 0,
    stones: d.stones,
    waves: d.waves.map(w => ({ s: Object.entries(w).filter(([k, n]) => SNAILS[k] && n > 0).map(([k, n]) => [k, n]) }))
      .filter(w => w.s.length),
    intro: 'Eigenes Level' + (d.wind ? ' mit Wind' : '') + '.',
  };
}

// Teilen: kompakter Text-Code
export function encode(d) {
  const j = JSON.stringify({ n: d.name, l: d.look, we: d.weather ? 1 : 0, wi: d.wind ? 1 : 0, d: d.drops,
    p: d.plants.map(k => PLANT_KEYS.indexOf(k)), s: d.stones, w: d.waves.map(w => SNAIL_KEYS.map(k => w[k] || 0)) });
  return 'SG1-' + btoa(unescape(encodeURIComponent(j))).replace(/=+$/, '');
}
export function decode(code) {
  const raw = String(code).trim().replace(/^SG1-/, '');
  const j = JSON.parse(decodeURIComponent(escape(atob(raw))));
  const clampInt = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  return {
    name: String(j.n || 'Geteiltes Level').slice(0, 40), look: LOOKS[j.l] ? j.l : 'garten',
    weather: !!j.we, wind: !!j.wi, drops: clampInt(j.d, 50, 999),
    plants: (j.p || []).map(i => PLANT_KEYS[i]).filter(Boolean),
    stones: (j.s || []).filter(c => Array.isArray(c)).map(([r, c]) => [clampInt(r, 0, ROWS - 1), clampInt(c, 0, COLS - 1)]).slice(0, 10),
    waves: (j.w || []).slice(0, 8).map(row => Object.fromEntries(SNAIL_KEYS.map((k, i) => [k, clampInt(row[i], 0, 30)]))),
  };
}

export { SNAIL_KEYS, PLANT_KEYS };
