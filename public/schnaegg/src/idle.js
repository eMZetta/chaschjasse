// Kleine Gesten der Zwerge, die mit fertigem Geschoss dastehen und warten. Nur Anzeige, ohne Einfluss auf die Regeln.
// Im ganzen Garten läuft immer nur eine Geste (oder ein Paar), danach ist Ruhe: So nimmt man jede einzeln wahr.
import { ROWS, COLS } from './config.js';

const REST = [3, 6], BORED = 0.6, OUT = 0.14; // Sekunden: Ruhe zwischen zwei Gesten, Wartezeit bis zur ersten, Abbruch wenn es Arbeit gibt
const clamp = v => Math.max(0, Math.min(1, v));
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const hold = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d)); // steigt von a bis b, fällt von c bis d
const sin = Math.sin;

/* ---------- Haltung ----------
   Einheiten wie in sprites.js (Zwerg = 60). Was fehlt, ist 0.
   hx, hy, hr: Kopf. kx, ky, kr: Helm samt Mütze. ex, ey: Blick. lid: Augen zu. joy: Lachaugen. mouth: Mund offen.
   front: Gesicht dreht sich zum Spieler. wide: grosse Augen. smile, blush: Lächeln, rote Backen. wink: ein Auge zu. zoom: Kopf kommt näher.
   lean: Körper kippt. hop: Hüpfer. hk: linke Hand unterwegs zu (x, y). toss: Ball in der Luft. fx: [Zeichen, Fortschritt] */
const giggle = (t, a, b) => { const k = hold(t, a, a + 0.15, b - 0.2, b); return { joy: k > 0.4, mouth: 0.45 * k, hy: sin(t * 26) * 0.9 * k, hop: Math.abs(sin(t * 13)) * 1.1 * k }; };
const look = (d, k) => ({ ex: d.x * 1.9 * k, ey: d.y * 1.9 * k, hx: d.x * 1.3 * k, hy: d.y * 0.8 * k, hr: d.x * 0.07 * k });
const yawn = t => {
  const k = hold(t, 0.2, 0.8, 1.6, 2.1);
  return { mouth: k, lid: ease(t, 0.3, 0.6) * (1 - ease(t, 1.8, 2.1)), hy: -1.5 * k, hr: -0.12 * k, hk: hold(t, 0.5, 0.9, 1.7, 2.2), x: -5, y: 11, lean: -0.04 * k };
};
const helm = (t, a = 0) => { // rutscht über die Augen, kurz ist es dunkel, dann schiebt ihn die Hand zurück
  t -= a; const down = ease(t, 0.1, 0.28) * (1 - ease(t, 1.5, 1.8)), wob = t > 0.28 && t < 0.9 ? sin((t - 0.28) * 22) * (0.9 - t) * 0.14 : 0;
  const nudge = t > 1.8 && t < 2.2 ? sin((t - 1.8) * 16) * 0.05 : 0;
  return { ky: 7.5 * down, kx: -1 * down, kr: -0.17 * down + wob + nudge, hr: 0.06 * down, hk: hold(t, 0.85, 1.3, 2.05, 2.5), x: -13, y: -11 + 7.5 * down };
};

export const GESTURES = {
  helm:  { dur: 3.9, a: t => { const k = hold(t, 2.4, 2.6, 3.5, 3.8); return { ...helm(t), front: k, smile: k, blush: k }; } }, // Hat das jemand gesehen?
  nase:  { dur: 2.2, a: t => { const k = hold(t, 0.1, 0.45, 1.6, 2.1), w = k * sin(t * 24); return { hk: k, x: -2.5 + w * 1.5, y: 2 + w * 0.5, lid: hold(t, 0.4, 0.55, 1.4, 1.6), hr: 0.05 * k + w * 0.015, ey: k }; } },
  gaehn: { dur: 2.3, a: yawn },
  schau: { dur: 2.8, a: t => { const l = hold(t, 0.1, 0.35, 1.1, 1.35), r = hold(t, 1.3, 1.55, 2.4, 2.7); return look({ x: r - l, y: 0 }, 1); } },
  nies:  { dur: 2.1, a: t => {
    const up = hold(t, 0.1, 0.9, 1, 1.08), hit = hold(t, 1, 1.08, 1.2, 1.5), air = t > 1.04 && t < 1.5 ? sin((t - 1.04) / 0.46 * Math.PI) : 0;
    return { hr: -0.16 * up + 0.2 * hit, hy: -2 * up + 3 * hit, lid: Math.max(up, hit), mouth: 0.6 * up + 0.5 * hit, ky: -6 * air, kr: 0.12 * air, lean: -0.05 * up + 0.1 * hit, fx: t > 1.04 && t < 1.6 ? ['tropf', (t - 1.04) / 0.56] : null };
  } },
  nick:  { dur: 4, a: t => { // schläft im Stehen ein und erschrickt
    const k = ease(t, 0.2, 1.4) * (1 - ease(t, 2.95, 3.05)), wach = hold(t, 2.95, 3.05, 3.5, 3.9);
    return { lid: k, hy: 3.5 * k + sin(t * 3) * 0.6 * k - 1.5 * wach, hr: 0.16 * k, lean: 0.05 * k, hop: t > 2.95 && t < 3.25 ? 5 * sin((t - 2.95) / 0.3 * Math.PI) : 0, ky: 2 * k - 2 * wach, ex: 1.5 * wach * sin(t * 14), fx: t > 1.2 && t < 2.95 ? ['zzz', t - 1.2] : null };
  } },
  pfeif: { dur: 3, a: t => { const k = hold(t, 0.1, 0.4, 2.6, 2.9); return { lean: sin(t * 5) * 0.06 * k, hr: sin(t * 5) * 0.07 * k, mouth: 0.28 * k, ey: -1.6 * k, fx: t > 0.4 && t < 2.6 ? ['note', t - 0.4] : null }; } },
  ball:  { dur: 2.1, ball: true, a: t => { const f = t > 0.2 && t < 1.7 ? (t - 0.2) / 0.75 % 1 : 0, h = 4 * f * (1 - f); return { toss: 17 * h, ex: 1.6 * hold(t, 0.1, 0.25, 1.7, 2), ey: -1.8 * h, hr: 0.04 * h }; } },

  // Zum Spieler: Der Zwerg merkt, dass ihm jemand zuschaut
  salut: { dur: 3, player: true, a: t => { const k = hold(t, 0.1, 0.3, 2.6, 2.9), h = hold(t, 0.45, 0.62, 1.9, 2.15); return { front: k, wide: hold(t, 0.15, 0.3, 0.5, 0.7), smile: ease(t, 1.9, 2.1) * k, hk: h, x: -14, y: -10, hy: -1.2 * h, hop: t > 0.4 && t < 0.65 ? 2.5 * sin((t - 0.4) / 0.25 * Math.PI) : 0 }; } },
  zwinker: { dur: 2.4, player: true, a: t => { const k = hold(t, 0.1, 0.35, 2, 2.3); return { front: k, smile: hold(t, 0.5, 0.7, 2, 2.3), wink: t > 0.85 && t < 1.3, hr: -0.1 * hold(t, 0.7, 0.9, 1.3, 1.6) }; } },
  winkt: { dur: 3, player: true, a: t => { const k = hold(t, 0.1, 0.35, 2.6, 2.9), h = hold(t, 0.4, 0.7, 2.1, 2.45); return { front: k, smile: k, joy: t > 1 && t < 1.9, hk: h, x: -23 + sin(t * 14) * 4 * h, y: -15, hr: sin(t * 7) * 0.04 * h }; } },
  guck:  { dur: 3.6, player: true, a: t => { const k = hold(t, 0.2, 0.8, 2.7, 3.2); return { front: k, zoom: k, wide: 0.6 * k, hy: 1.5 * k, hr: 0.13 * (hold(t, 0.9, 1.2, 1.5, 1.8) - hold(t, 1.6, 1.9, 2.3, 2.6)), lid: t > 2.4 && t < 2.52 ? 1 : 0 }; } }, // Ist da jemand hinter dem Glas?
  ertappt: { dur: 4.2, player: true, a: t => { // kratzt sich, merkt es, und pfeift
    const n = hold(t, 0.1, 0.4, 1.95, 2.1), w = t < 1.2 ? n * sin(t * 24) : 0, weg = hold(t, 2.3, 2.5, 3.7, 4);
    return { hk: n, x: -2.5 + w * 1.5, y: 2 + w * 0.5, lid: hold(t, 0.35, 0.5, 1.05, 1.15), front: hold(t, 1.15, 1.25, 2.1, 2.3), wide: hold(t, 1.2, 1.3, 2.1, 2.3), blush: hold(t, 1.4, 1.8, 3.6, 4), ex: 1.6 * weg, ey: -1.4 * weg, hr: 0.06 * weg, mouth: 0.28 * weg, fx: t > 2.6 && t < 3.8 ? ['note', t - 2.6] : null };
  } },

  // Zu zweit: a beginnt, b antwortet. d zeigt zum anderen
  gruss: { dur: 2.9, pair: true,
    a: (t, d) => { const k = hold(t, 0.1, 0.35, 2.4, 2.8), h = hold(t, 0.25, 0.55, 1.4, 1.75); return { ...look(d, k), hk: h, x: -24 + sin(t * 15) * 3 * h, y: -13, joy: t > 1.6 && t < 2.4 }; },
    b: (t, d) => { const k = hold(t, 0.7, 0.95, 2.4, 2.8), h = hold(t, 1, 1.3, 2.1, 2.45); return { ...look(d, k), hk: h, x: -24 + sin(t * 15) * 3 * h, y: -13 }; } },
  tuschel: { dur: 3.8, pair: true,
    a: (t, d) => { const k = hold(t, 0.1, 0.4, 2, 2.3), w = t < 2 ? k * sin(t * 19) : 0, g = giggle(t, 2.3, 3.6); return { ...look(d, k), ...(t > 2.2 ? g : { mouth: 0.18 * k + 0.12 * w }), lean: d.x * 0.09 * k, hk: k, x: d.x > 0 ? 9 : -9, y: 7 }; },
    b: (t, d) => { const k = hold(t, 0.3, 0.6, 2, 2.3); return { ...look(d, k), lean: d.x * 0.05 * k, ...(t > 2.1 ? giggle(t, 2.15, 3.7) : {}) }; } },
  stups: { dur: 4, pair: true, side: true, // stupst den Nachbarn und tut dann, als wäre nichts gewesen
    a: (t, d) => { const p = hold(t, 0.35, 0.5, 0.55, 0.8), weg = hold(t, 0.9, 1.1, 3.2, 3.6); return { ...look(d, hold(t, 0, 0.2, 0.7, 0.95) - weg), lean: d.x * 0.24 * p, mouth: 0.28 * weg, fx: t > 1.2 && t < 3.2 ? ['note', t - 1.2] : null }; },
    b: (t, d) => { const p = hold(t, 0.45, 0.55, 0.6, 0.95); return { ...look(d, hold(t, 3, 3.2, 3.7, 3.95)), ...helm(t, 0.45), lean: -d.x * 0.16 * p, hop: 2.5 * p }; } },
  steck: { dur: 3.6, pair: true, a: yawn, b: (t, d) => { const y = yawn(t - 1.3), k = hold(t, 0.4, 0.6, 1.2, 1.5); return { ...y, ex: d.x * 1.9 * k, ey: d.y * 1.9 * k }; } }, // Gähnen steckt an
  lacher: { dur: 3.2, pair: true, a: t => helm(t), b: (t, d) => ({ ...giggle(t, 0.75, 2.6), ...look(d, hold(t, 0.4, 0.6, 2.7, 3)), joy: t > 0.85 && t < 2.5 }) },
};

/* ---------- Ablauf ---------- */
let cur = null, wait = 0, clock = 0, recent = [], last = null, blinks = new WeakMap();
export function reset() { cur = null; wait = 2.5; clock = 0; recent = []; last = null; blinks = new WeakMap(); }
reset();
export const current = () => cur;

const pick = a => a[Math.floor(Math.random() * a.length)];
const where = (G, p) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.grid[r][c] === p) return { r, c }; return null; };
// Geschoss bereit (cd läuft unter 0 weiter, solange kein Ziel da ist)
const free = p => !!p && p.load > 0 && p.cd <= -BORED && !(p.throwT > 0) && !(p.frost > 0);
const toward = (a, b) => ({ x: b.c - a.c, y: b.r - a.r });
const near = d => Math.abs(d.x) + Math.abs(d.y) === 1;

function start(G) {
  const all = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (free(G.grid[r][c])) all.push({ p: G.grid[r][c], r, c });
  if (!all.length) return null;
  const fresh = all.filter(a => a.p !== last), a = pick(fresh.length ? fresh : all), mates = all.filter(b => near(toward(a, b)));
  const side = mates.filter(b => b.r === a.r), pair = mates.length > 0 && Math.random() < 0.4, player = !pair && Math.random() < 0.4;
  const names = Object.keys(GESTURES).filter(n => { const g = GESTURES[n]; return !recent.includes(n) && !!g.pair === pair && !!g.player === player && (!g.side || side.length) && (!g.ball || a.p.type === 'zwerg'); });
  const name = pick(names), g = GESTURES[name], b = g.pair ? pick(g.side ? side : mates) : null;
  recent = [name, ...recent].slice(0, 3); last = a.p;
  return { name, g, who: a.p, mate: b && b.p, d: b ? toward(a, b) : { x: 0, y: 0 }, t: 0, w: 1 };
}
// dt in echten Sekunden, auch bei Tempo 2×: Gesten sollen lesbar bleiben
export function update(G, dt, calm) {
  if (calm) { cur = null; return; }
  clock += dt;
  if (!cur) { if ((wait -= dt) <= 0 && !G.over) { cur = start(G); if (!cur) wait = 1; } return; }
  cur.t += dt;
  const a = where(G, cur.who), b = cur.mate && where(G, cur.mate);
  const ok = a && free(cur.who) && (!cur.mate || (b && free(cur.mate) && near(toward(a, b))));
  if (!ok || cur.w < 1) cur.w -= dt / OUT; // Arbeit geht vor: Geste rasch ausklingen lassen
  if (cur.w <= 0 || cur.t >= cur.g.dur) { cur = null; wait = REST[0] + Math.random() * (REST[1] - REST[0]); }
}
// Blinzeln: jeder Zwerg in seinem eigenen Takt
function blink(p) {
  let b = blinks.get(p); if (!b) blinks.set(p, b = { off: Math.random() * 6, every: 3.5 + Math.random() * 3 });
  return (clock + b.off) % b.every < 0.13;
}
const SCALED = ['hx', 'hy', 'hr', 'kx', 'ky', 'kr', 'ex', 'ey', 'lid', 'mouth', 'lean', 'hop', 'hk', 'toss', 'front', 'wide', 'smile', 'blush', 'zoom'];
// Haltung eines Zwergs für sprites.js, null wenn er ganz normal dasteht
export function pose(p) {
  if (!(p.load > 0)) return null;
  const a = cur && cur.who === p, b = cur && cur.mate === p, q = a ? { ...cur.g.a(cur.t, cur.d) } : b ? { ...cur.g.b(cur.t, { x: -cur.d.x, y: -cur.d.y }) } : null;
  if (!q) return clock > 0 && blink(p) ? { lid: 1 } : null;
  for (const k of SCALED) q[k] = (q[k] || 0) * cur.w;
  if (cur.w < 1) q.fx = null;
  return q;
}
