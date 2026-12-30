// Marotten: kleine Gesten der Schnecken und aller Helfer, die keine Zwerge sind (Zwerge: idle.js). Nur Anzeige, ohne Einfluss auf die Regeln.
// Helfer: immer nur eine Geste im ganzen Garten, danach ist Ruhe. Schnecken: jede in ihrem eigenen Takt, abhängig von ihrer Kriechzeit (wob).
import { ROWS, COLS } from './config.js';

const clamp = v => Math.max(0, Math.min(1, v));
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const hold = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d)); // steigt von a bis b, fällt von c bis d
const arc = (t, a, b) => t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
const sin = Math.sin, pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- Schnecken ----------
   Einheiten wie in snails.js. lid: Augen zu. wide: grosse Augen. lx, ly: Blick (Anteil des Augenradius). cross: schielt. wink: zwinkert.
   eyeL, eyeR, eyeX: Augen auf ihren Stielen verschoben. mouth: Mund offen. tongue, tx: Zunge. hx, hy, hr: Kopf. hop, shake: ganzer Körper.
   puff: bläht sich auf. tilt: Skateboard. p: eigenes Teil der Art (Brille, Luke, Monokel, Deckel, Rüssel). fx: [Zeichen, Sekunden] */
const LOOK = { lx: -0.27, ly: 0.17 };
const gaze = (x, y, k) => ({ lx: LOOK.lx + (x - LOOK.lx) * k, ly: LOOK.ly + (y - LOOK.ly) * k });
export const SNAIL_QUIRKS = {
  nackt: [
    { dur: 2.2, f: t => { const k = hold(t, 0.1, 0.35, 1.7, 2); return { tongue: k, tx: sin(t * 6) * k, ...gaze(-0.3, 0.35, k) }; } }, // leckt sich die Lippen
    { dur: 2.4, f: t => { const k = hold(t, 0.1, 0.7, 1.5, 1.7); return { cross: k, eyeX: t > 1.7 ? sin(t * 40) * 9 * (1 - ease(t, 1.7, 2.3)) : 0 }; } }, // schielt und schüttelt sich
  ],
  weinberg: [
    { dur: 3, f: t => { const p = ease(t, 0.2, 1.1) * (1 - ease(t, 1.9, 2.1)); return { p, wide: hold(t, 1, 1.2, 1.6, 1.9), hy: 9 * hold(t, 0.4, 1, 1.8, 2) - 10 * arc(t, 1.9, 2.4), ...gaze(-0.1, 0.45, hold(t, 0.5, 0.9, 1.7, 2)) }; } }, // Brille rutscht
    { dur: 2.4, f: t => ({ fx: t > 0.1 ? ['rauch', t - 0.1] : null, ...gaze(0.4, -0.3, hold(t, 0.3, 0.6, 1.8, 2.2)) }) }, // schaut dem Rauch aus dem Kamin nach
    { dur: 2.6, f: t => { const k = hold(t, 0.2, 0.9, 1.6, 2.2); return { mouth: k, lid: 0.95 * k, hr: 0.09 * k, hy: -10 * k }; } },
  ],
  turbo: [
    { dur: 1.7, f: t => { const k = hold(t, 0.1, 0.45, 1, 1.35); return { tilt: 0.3 * k, wide: k, hx: -10 * k }; } }, // Kunststück auf den Hinterrädern
    { dur: 1.8, f: t => ({ ...gaze(0.45, 0, hold(t, 0.1, 0.3, 1.2, 1.5)), hop: 3 * arc(t, 1.3, 1.6) }) }, // Kommt jemand nach?
  ],
  schleim: [
    { dur: 2.4, f: t => { const s = ease(t, 0.1, 1.2) * (1 - ease(t, 1.25, 1.35)), b = t > 1.3 ? sin((t - 1.3) * 24) * (1 - ease(t, 1.3, 2.3)) : 0; return { eyeL: 70 * s - 22 * b, ...gaze(-0.35, 0.4, s) }; } }, // ein Auge sackt ab und schnellt zurück
    { dur: 2, f: t => { const k = hold(t, 0.1, 0.8, 0.9, 1.1); return { puff: 1.6 * k + 0.6 * sin(t * 18) * hold(t, 1, 1.1, 1.2, 1.9), mouth: hold(t, 0.85, 0.95, 1.2, 1.5), wide: k }; } },
  ],
  panzer: [
    { dur: 2.6, f: t => ({ p: hold(t, 0.2, 0.5, 1.9, 2.2), fx: t > 0.4 ? ['dampf', t - 0.4] : null, lid: 0.7 * hold(t, 0.5, 0.8, 1.7, 2) }) }, // lüftet die Luke
    { dur: 1.4, f: t => { const k = hold(t, 0.1, 0.2, 0.9, 1.2); return { rattle: k * t, shake: sin(t * 55) * 0.6 * k, mouth: 0.35 * k }; } }, // lässt den Motor aufheulen
  ],
  berg: [
    { dur: 2.6, f: t => { const k = hold(t, 0.1, 0.4, 2, 2.4); return { mouth: k * (0.55 + 0.35 * sin(t * 13)), hr: 0.13 * k, lid: 0.9 * k, fx: t > 0.4 ? ['note', t - 0.4] : null }; } }, // Jodel
    { dur: 2.2, f: t => { const k = hold(t, 0.1, 0.4, 1.7, 2.1); return { hy: 16 * k, lid: 0.5 * k, mouth: 0.35 * k * (1 + sin(t * 9)) / 2, puff: sin(t * 9) * k, fx: ['tropf', t] }; } }, // schnauft unter dem Rucksack
  ],
  schild: [
    { dur: 3, f: t => { const d = hold(t, 0.1, 0.35, 1.2, 1.7), u = hold(t, 1.4, 1.8, 2.4, 2.8); return { eyeL: 72 * d - 24 * u, eyeR: 72 * d - 24 * u, p: 1.2 * d, wide: u, ...gaze(-0.45, 0, u) }; } }, // duckt sich, späht über den Deckel
    { dur: 1.6, f: t => { const k = hold(t, 0.1, 0.3, 1.1, 1.5); return { shake: sin(t * 48) * 0.7 * k, wide: 0.7 * k }; } }, // schlottert
  ],
  wuehl: [
    { dur: 2, f: t => ({ p: t > 0.1 && t < 1.7 ? t / 2 : 0, hy: -8 * hold(t, 0.1, 0.4, 1.4, 1.8), lid: 0.6 * hold(t, 0.1, 0.4, 1.4, 1.8) }) }, // schnuppert
    { dur: 2, f: t => ({ lamp: t < 0.15 ? 0 : t < 1.2 ? (sin(t * 31) > 0 ? 0.8 : -1) : 0.9 * (1 - ease(t, 1.3, 1.9)), ...gaze(0, -0.45, hold(t, 0.2, 0.4, 1.3, 1.7)) }) }, // Wackelkontakt
  ],
  blase: [
    { dur: 2.4, f: t => { const k = hold(t, 0.1, 1.2, 1.3, 1.5); return { puff: k, mouth: 0.1 * k, fx: ['blase', t], cross: 0.8 * k, wide: hold(t, 1.3, 1.4, 1.9, 2.2) }; } }, // bläst eine Schleimblase
    { dur: 1.8, f: t => { const h = arc(t, 0.2, 0.5) + arc(t, 1, 1.3); return { hop: 4 * h, puff: 0.9 * h, wide: h, mouth: 0.5 * h }; } }, // Schluckauf
  ],
  koenigin: [
    { dur: 2.2, f: t => { const k = hold(t, 0.1, 0.5, 1.6, 2); return { hr: 0.1 * k, hy: -10 * k, wink: t > 0.8 && t < 1.2, ...gaze(0.05, 0.1, k) }; } }, // huldvolles Zwinkern
    { dur: 2.4, f: t => { const k = hold(t, 0.1, 0.5, 1.8, 2.2); return { lid: 0.95 * k, hr: 0.13 * k, hy: -12 * k }; } }, // Nase in die Luft
  ],
  general: [
    { dur: 3, f: t => { const p = ease(t, 0.3, 0.6) * (1 - ease(t, 1.9, 2.3)); return { p, wide: hold(t, 0.4, 0.6, 1.7, 2), ...gaze(0.1, 0.45, hold(t, 0.6, 0.8, 1.7, 2.1)) }; } }, // Monokel fällt
    { dur: 2, f: t => ({ p: 0.12 * hold(t, 0.1, 0.3, 1.5, 1.9), lid: 0.6 * hold(t, 0.1, 0.3, 1.5, 1.9), hr: 0.07 * hold(t, 0.1, 0.4, 1.4, 1.9) }) }, // zwirbelt den Schnauz
  ],
};
const seeds = new WeakMap(), seedOf = o => { let s = seeds.get(o); if (s === undefined) seeds.set(o, s = Math.random()); return s; };
export const REACH = 1.6; // So nah am Hochbeet läuft ihnen das Wasser im Mund zusammen
export function snailPose(s, calm) {
  if (calm || s.stun > 0 || s.shellT > 0 || s.dead) return null;
  const seed = seedOf(s), t = s.wob + seed * 20, blink = t % (3 + seed * 2) < 0.13 ? 1 : 0;
  const sway = { eyeL: sin(t * 2.3) * 5, eyeR: sin(t * 2.3 + 1.9) * 5 }; // die Stiele sind nie ganz ruhig
  if (s.eat) return { ...sway, lx: -0.1, ly: 0.42, lid: blink };
  const base = s.x < REACH && s.type !== 'koenigin' ? { ...sway, wide: 1, drool: 1, lx: -0.42, ly: 0.2 } : sway;
  const every = 7 + seed * 5, u = t % every, L = SNAIL_QUIRKS[s.skin === 'general' ? 'general' : s.type], g = L[Math.floor(t / every + seed * 7) % L.length];
  if (s.dug || s.hop > 0 || s.dizzy > 0 || u >= g.dur || (s.type === 'turbo' && !s.board)) return { ...base, lid: blink };
  const q = g.f(u); return { ...base, ...q, eyeL: sway.eyeL + (q.eyeL || 0), eyeR: sway.eyeR + (q.eyeR || 0), lid: Math.max(blink, q.lid || 0) };
}

/* ---------- Helfer ----------
   Einheiten wie in sprites.js (Feld = 60). lid, lx, ly, mouth, hx, hy, hr wie oben, dazu:
   ball: rollt sich ein. roll: dreht sich dabei. nose: schnuppert. bug: [Käfer, Fortschritt 0 bis 1]. Alles Weitere steht bei der Geste */
export const HELPER_QUIRKS = {
  igel: {
    kugel: { dur: 4.2, f: t => { const b = ease(t, 0.2, 0.7) * (1 - ease(t, 3, 3.4)); return { ball: b, dx: 7 * sin((t - 0.8) * 2.8) * hold(t, 0.8, 1.2, 2.3, 2.9), roll: 0.42 * sin((t - 0.8) * 2.8) * hold(t, 0.8, 1.2, 2.3, 2.9), hop: 5 * arc(t, 3.05, 3.4), lid: t > 3.6 && t < 3.75 ? 1 : 0 }; } }, // rollt sich ein und kugelt hin und her
    schnupper: { dur: 2.8, f: t => { const k = hold(t, 0.1, 0.5, 2.1, 2.6); return { hr: -0.24 * k, nose: k * sin(t * 26), lid: 0.8 * hold(t, 0.6, 0.9, 1.8, 2.1) }; } },
    falter: { dur: 5, f: t => { const s = hold(t, 1.5, 1.8, 3.2, 3.4), n = arc(t, 3.2, 3.7); return { bug: ['falter', t < 1.5 ? t / 1.5 * 0.5 : t < 3.4 ? 0.5 : 0.5 + (t - 3.4) / 3.2], lx: 1.3 * s, ly: 1 * s, hr: 0.25 * n - 0.14 * hold(t, 2.6, 3.1, 3.15, 3.25), nose: 0.6 * s * sin(t * 30), lid: hold(t, 2.8, 3.1, 3.4, 3.7), hop: 4 * n }; } }, // Falter auf der Nase: hatschi!
    streck: { dur: 2.6, f: t => { const k = hold(t, 0.2, 0.7, 1.5, 2); return { bristle: k, mouth: k, lid: k, hr: -0.16 * k, hop: k ? sin(t * 40) * 0.5 * hold(t, 1.4, 1.6, 1.9, 2.2) : 0 }; } }, // gähnt und schüttelt die Stacheln
  },
  nessel: {
    muskel: { dur: 2.8, f: t => { const k = hold(t, 0.2, 0.5, 2.1, 2.5); return { flex: k * (1 + 0.25 * sin(t * 14)), smirk: k, lx: 0.7 * sin(t * 2.4) * k }; } }, // zeigt die Muskeln
    fliege: { dur: 4, f: t => { const s = arc(t, 2.5, 2.8), e = t < 2.65 ? hold(t, 0.1, 0.4, 2.4, 2.65) : 0; return { bug: t < 2.65 ? ['fliege', t / 2.65] : null, lx: 1.5 * sin(t * 3.4) * e, ly: -1.3 * e, mouth: s + 0.35 * Math.abs(sin(t * 12)) * hold(t, 2.9, 3, 3.4, 3.6), hop: 5 * s, smirk: hold(t, 3.4, 3.6, 3.8, 3.95) }; } }, // schnappt nach einer Fliege
    gaehn: { dur: 2.4, f: t => { const k = hold(t, 0.2, 0.8, 1.6, 2.1); return { mouth: k, lid: k, flex: -0.5 * k }; } },
  },
  bier: {
    schwips: { dur: 2.2, f: t => { const h = arc(t, 0.2, 0.5) + arc(t, 1.1, 1.4); return { hop: 5 * h, foam: h, lean: 0.07 * sin(t * 9) * hold(t, 0.3, 0.5, 1.6, 2) }; } }, // Hicks!
    schwimmer: { dur: 5.4, f: t => ({ bug: ['bad', t / 5.4], foam: 0.5 * arc(t, 1.35, 1.7) }) }, // eine Fliege nimmt ein Schaumbad
  },
  laterne: {
    motte: { dur: 5, f: t => { const k = hold(t, 0.2, 0.8, 4.2, 4.8); return { bug: ['motte', t / 5], lx: 1.4 * Math.cos(t * 3.4) * k, ly: 0.8 * sin(t * 3.4) * k }; } }, // die Flamme schaut der Motte nach
    nies: { dur: 2.2, f: t => ({ flame: 0.35 * hold(t, 0.1, 0.8, 0.9, 1) - 0.65 * hold(t, 1, 1.08, 1.2, 1.7), lid: hold(t, 0.4, 0.8, 1.3, 1.6), puff: t > 1 && t < 1.9 ? (t - 1) / 0.9 : 0, hop: 3 * arc(t, 1, 1.25) }) }, // die Flamme niest sich fast aus
  },
  murmeli: {
    wache: { dur: 3.4, f: t => { const l = hold(t, 0.4, 0.6, 1.3, 1.5), r = hold(t, 1.5, 1.7, 2.5, 2.7), up = hold(t, 0.1, 0.4, 2.8, 3.2); return { tall: up, hx: 3 * (r - l), lx: 1.5 * (r - l), hr: 0.05 * (r - l) }; } }, // Männchen: links, rechts, alles ruhig
    knabber: { dur: 4, f: t => { const k = hold(t, 0.2, 0.5, 3.3, 3.7), n = hold(t, 0.7, 0.9, 2.9, 3.1); return { flower: k * (1 - 0.75 * ease(t, 0.8, 2.9)), eat: k, hy: 1.2 * Math.abs(sin(t * 16)) * n, lid: 0.9 * hold(t, 1.2, 1.4, 2, 2.2) }; } }, // knabbert ein Gänseblümchen
    putz: { dur: 2.8, f: t => { const k = hold(t, 0.1, 0.4, 2.2, 2.6); return { rub: k, rubY: sin(t * 15) * 3 * k, lid: k, hr: 0.07 * sin(t * 7.5) * k }; } },
    gaehn: { dur: 2.4, f: t => { const k = hold(t, 0.2, 0.8, 1.6, 2.1); return { mouth: k, lid: k, tall: 0.6 * k, hr: -0.1 * k }; } },
  },
  kanone: {
    deckel: { dur: 2.8, f: t => { const k = hold(t, 0.2, 0.5, 2.1, 2.5); return { cover: k * (0.6 + 0.4 * Math.abs(sin(t * 17))), tip: k * 0.12 * sin(t * 17), steam: k }; } }, // es kocht über
    kelle: { dur: 4, f: t => { const k = hold(t, 0.2, 0.6, 3.2, 3.7); return { cover: 1.5 * k, tip: -0.3 * k, ladle: hold(t, 0.5, 0.9, 2.9, 3.3), stir: sin(t * 6) * hold(t, 0.9, 1.1, 2.7, 2.9), steam: 0.6 * k }; } }, // rührt sich selber um
  },
  velo: {
    klingel: { dur: 2.4, f: t => ({ bell: t > 0.2 && t < 2 ? (t - 0.2) / 1.8 : 0, hop: 1.5 * (arc(t, 0.2, 0.4) + arc(t, 0.6, 0.8)), lx: 1.2 * hold(t, 0.1, 0.3, 1.7, 2) }) }, // drring!
    wackel: { dur: 2.8, f: t => { const k = hold(t, 0.1, 0.4, 1.8, 2.4); return { lean: 0.13 * sin(t * 6) * k, mouth: 0.7 * k, wide: k }; } }, // hält knapp das Gleichgewicht
    stolz: { dur: 2.6, f: t => { const k = hold(t, 0.1, 0.4, 2, 2.4); return { ring: k, hr: -0.09 * k, lid: 0.95 * hold(t, 0.4, 0.6, 1.7, 1.9) }; } },
  },
  stein: { kaefer: { dur: 6.5, f: t => ({ bug: ['kaefer', t / 6.5] }) } }, // ein Marienkäfer auf Bergtour
};
HELPER_QUIRKS.dornigel = HELPER_QUIRKS.igel;

const REST = [1.8, 3.8], OUT = 0.18, CHEW = 1.1; // Sekunden: Ruhe zwischen zwei Gesten, Abbruch, Kauen nach dem Fressen
let cur = null, wait = 0, clock = 0, last = null, recent = [], still = false, fed = new WeakMap();
export function reset() { cur = null; wait = 1.5; clock = 0; last = null; recent = []; still = false; fed = new WeakMap(); }
reset();
export const current = () => cur;
const eaten = (G, r, c) => G.snails.some(s => s.eat && s.r === r && Math.floor(s.x + 0.25) === c);
const free = p => !!p && !!HELPER_QUIRKS[p.type] && !(p.sleep > 0) && !(p.frost > 0) && !(p.off > 0) && !(p.throwT > 0) && !p.mv && !(p.type === 'velo' && p.cd > 0);
// dt in echten Sekunden, auch bei Tempo 2×
export function update(G, dt, calm) {
  still = !!calm; if (calm) { cur = null; return; }
  clock += dt; let here = false; const all = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const p = G.grid[r][c]; if (!p || !HELPER_QUIRKS[p.type]) continue;
    if (p.sleep !== undefined) { const m = fed.get(p); if (!(p.sleep > 0)) { if (m?.on) m.on = false; } else if (!m) fed.set(p, { on: true, t: 0 }); else if (!m.on) { m.on = true; m.t = 0; } else m.t += dt; }
    if (p.type === 'nessel') { const m = fed.get(p) || {}; m.bitten = eaten(G, r, c); fed.set(p, m); }
    const ok = free(p) && !eaten(G, r, c); if (ok) all.push(p); if (cur && cur.who === p) here = ok;
  }
  if (!cur) {
    if ((wait -= dt) > 0 || G.over) return;
    if (!all.length) { wait = 0.5; return; }
    const fresh = all.filter(p => p !== last), who = pick(fresh.length ? fresh : all), names = Object.keys(HELPER_QUIRKS[who.type]), neu = names.filter(n => !recent.includes(who.type + n)), name = pick(neu.length ? neu : names);
    cur = { who, name, g: HELPER_QUIRKS[who.type][name], t: 0, w: 1 }; last = who; recent = [who.type + name, ...recent].slice(0, 6); return;
  }
  cur.t += dt; if (!here || cur.w < 1) cur.w -= dt / OUT;
  if (cur.w <= 0 || cur.t >= cur.g.dur) { cur = null; wait = REST[0] + Math.random() * (REST[1] - REST[0]); }
}
// Haltung eines Helfers für sprites.js, null wenn er ganz ruhig dasteht
export function pose(p) {
  if (still || !HELPER_QUIRKS[p.type]) return null;
  const m = fed.get(p), seed = seedOf(p);
  if (p.sleep > 0 && !m?.on) return clock > 0 ? { chew: 1 } : null; // eben erst zugebissen
  if (p.sleep > 0) return m.t < CHEW ? { chew: 1, mouth: 0.5 * Math.abs(sin(m.t * 15)) } : { ball: ease(m.t, CHEW, CHEW + 0.4) * ease(p.sleep, 0, 0.4) };
  if (m?.bitten) return { angry: 1, shake: sin(clock * 46), mouth: 0.55 + 0.25 * sin(clock * 20), lx: 0.9 };
  if (cur && cur.who === p) { const q = { ...cur.g.f(cur.t) }; for (const k in q) if (typeof q[k] === 'number') q[k] *= cur.w; if (cur.w < 1) q.bug = null; return q; }
  return clock > 0 && (clock + seed * 6) % (3.4 + seed * 3) < 0.13 ? { lid: 1 } : null;
}
