// Auftritte im Dienstbüchlein: Die gewählte Figur zeigt der Reihe nach alles, was sie im Garten tut. Nur Anzeige.
// Ein Auftritt: dur in Sekunden, f(t) liefert die Haltung Q (idle.js, quirks.js), p den Zustand der Figur dazu.
import { GESTURES } from './idle.js';
import { HELPER_QUIRKS, SNAIL_QUIRKS } from './quirks.js';
import { PREPS, SPECIALS } from './config.js';
import { icon, projectile } from './sprites.js';
import { portrait } from './snails.js';

const clamp = v => Math.max(0, Math.min(1, v)), sin = Math.sin;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const hold = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
export const W = 260, H = 144, BOX = 130; // Bühne in Einheiten, die Figur steht in einem Quadrat in der Mitte
const THROW = 0.18, PREP = 1.9;

const EXTRA = {
  salz: [
    { dur: 2.4, f: t => { const k = hold(t, 0.1, 0.4, 1.7, 2.2); return { tip: k, shake: k * sin(t * 24), grains: t > 0.4 && t < 2.2 ? t - 0.4 : 0 }; } }, // streut
    { dur: 1.6, f: t => ({ hop: 5 * Math.abs(sin(t * 7.85)) * hold(t, 0, 0.1, 1.2, 1.5) }) },
  ],
  amsel: [{ dur: 2.8, f: t => ({ note: t > 0.1 && t < 2.7 ? (t - 0.1) / 2.6 : 0, beak: Math.max(0, sin(t * 13)) * hold(t, 0.1, 0.3, 2.3, 2.6) }) }], // singt
  nessel: [{ dur: 2.4, f: t => (t > 0.15 && t < 2.2 ? { angry: 1, shake: sin(t * 46), mouth: 0.55, lx: 0.9 } : {}) }], // wird angefressen
  igel: [{ dur: 6, p: t => ({ sleep: t < 5.9 ? 1 : 0 }), f: t => (t < 1.1 ? { chew: 1, mouth: 0.5 * Math.abs(sin(t * 15)) } : { ball: ease(t, 1.1, 1.5) * (1 - ease(t, 5.5, 5.9)) }) }], // frisst und schläft
  murmeli: [{ dur: 1.4, p: t => ({ throwT: t > 0.2 && t < 1.2 ? 0.5 : 0 }), f: () => ({}) }], // pfeift
  weinberg: [{ dur: 3, p: t => ({ shellT: t > 0.1 && t < 2.8 ? 1 : 0 }), f: () => ({}) }], // ab ins Haus
  wuehl: [{ dur: 2, p: t => ({ dug: t > 0.1 && t < 1.8 ? {} : null }), f: () => ({}) }], // gräbt
};
EXTRA.dornigel = EXTRA.igel;
const FEED = { dur: 2.2, p: t => ({ eat: t > 0.1 && t < 2.1 }), f: () => ({ ly: 0.42, lx: -0.1 }) }; // frisst

export function acts(tab, k) {
  if (tab === 'snails') return [...SNAIL_QUIRKS[k], ...(EXTRA[k] || []), FEED];
  if (!PREPS.includes(k)) return [...Object.values(HELPER_QUIRKS[k] || {}), ...(EXTRA[k] || [])];
  const solo = Object.values(GESTURES).filter(g => !g.pair && (!g.ball || k === 'zwerg')).map(g => ({ dur: g.dur, f: t => g.a(t, { x: 0, y: 0 }) }));
  const wurf = { dur: THROW + PREP, fly: true, p: t => (t < THROW ? { throwT: THROW - t, cd: 1 } : { cd: 1 - clamp((t - THROW) / PREP) }), f: () => null };
  return solo.flatMap((a, i) => (i % 3 ? [a] : [wurf, a])); // zwischendurch werfen und das nächste Geschoss vorbereiten
}

let cur = null;
// Neue Figur auf die Bühne. Ohne Bewegung (calm) bleibt sie stehen
export function enter(cv, tab, k) { cur = cv && { cv, tab, k, list: acts(tab, k), i: 0, t: -0.4, clock: 0, still: false }; if (cur && cv.parentNode) cv.parentNode.onclick = next; }
export function next() { if (cur) { if (cur.t >= 0) cur.i++; cur.t = 0; } }
export const current = () => cur;

export function frame(X, s) {
  const a = s.t >= 0 ? s.list[s.i % s.list.length] : null, blink = s.clock % 3.7 > 3.57;
  const Q = (a ? a.f(s.t) : null) || (blink ? { lid: 1 } : null), p = a?.p?.(s.t) || {};
  X.save(); X.translate((W - BOX) / 2, (H - BOX) / 2);
  if (s.tab === 'snails') portrait(X, s.k, BOX, { wob: s.clock, ...p }, Q);
  else {
    const ammo = SPECIALS[s.k]?.ammo || 'erde', load = PREPS.includes(s.k) ? 1 : 0;
    icon(X, s.k, BOX, { t: s.clock, p: { load, cd: 0, ...p }, ammo, pose: Q });
    if (a?.fly && s.t < 0.7) projectile(X, ammo, BOX * 0.8 + s.t * 260, BOX * 0.4 + 90 * s.t * s.t, BOX * 0.8, 0, s.clock);
  }
  X.restore();
}
export function tick(dt, calm) {
  const s = cur; if (!s || !s.cv.isConnected) { cur = null; return; }
  if (calm) { s.t = -1; if (s.still) return; } else { s.clock += dt; s.t += dt; }
  if (s.t >= 0 && s.t >= s.list[s.i % s.list.length].dur) { s.i++; s.t = -0.7; }
  const h = s.cv.clientHeight; if (!h) return;
  const px = Math.round(h * Math.min(3, window.devicePixelRatio || 1)); // so scharf wie nötig, eine einzige Zeichenfläche
  if (s.cv.height !== px) { s.cv.height = px; s.cv.width = Math.round(px * W / H); }
  const X = s.cv.getContext('2d'), k = px / H; X.setTransform(k, 0, 0, k, 0, 0); X.clearRect(0, 0, W, H); frame(X, s); s.still = !!calm;
}
