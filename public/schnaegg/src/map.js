// Der Dienstplan lebt: Der Zwerg wartet, marschiert nach einem Sieg zum nächsten Level, und die Schnägge weichen Level um Level zurück.
// Landschaft und Weg stehen in land.js, main.js öffnet die Karte (open) und ruft tick auf, solange sie zu sehen ist.
import { GNOME } from './scene.js';
import { ico, starRow, freeCanvases } from './ui.js';
import { portrait } from './snails.js';
import { WORLDS } from './levels.js';
import { mapLayout, mapSvg, pathY, pathLine, standX, plot, nest, live, LIVE, FAHNE, banner, torVorne, torBlatt, gondel, panzertor, H } from './land.js';

const clamp = v => Math.max(0, Math.min(1, v)), sin = Math.sin, cos = Math.cos, abs = Math.abs;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const hold = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- Wer wo steht ---------- */
const BOSS = { 1: 'koenigin', 2: 'nachtkoenigin', 3: 'alpkoenigin', 4: 'general' };
// Schnecke, die ein Level besetzt: die neue, sonst die häufigste, die nicht schon nebenan sitzt. Königinnen und General mit Aussehen (skin)
export function guests(levels) {
  let last = '';
  return levels.map(L => {
    const n = {}; for (const w of L.waves) for (const [t, k] of w.s) n[t] = (n[t] || 0) + k;
    if (n.koenigin) return { type: 'koenigin', skin: BOSS[L.world] };
    const rare = Object.keys(n).filter(t => t !== 'nackt' && t !== last).sort((a, b) => n[b] - n[a]);
    return { type: last = L.newSnail || rare[0] || 'nackt' };
  });
}
/* ---------- Marsch ---------- */
const SPEED = 82, RIDE = 1.5, DARK = 0.45, FADE = 13; // Einheiten pro Sekunde, Dauer der Seilbahn, Zeit im Berg, Weg durch die Tunnelöffnung
// Marsch von x0 nach x1 in Etappen. Lange Wege geht er schneller. Zurück geht es sofort (Etappen nur vorwärts)
export function march(M, x0, x1) {
  const legs = [], v = SPEED * (x1 - x0 > 200 ? 1.7 : 1); let x = x0;
  const walk = to => { if (to > x) { legs.push({ k: 'geht', a: x, b: to, d: (to - x) / v }); x = to; } };
  for (const g of M.gates) if (g.kind !== 'tor' && x <= g.a && x1 >= g.b) { walk(g.a); legs.push({ k: g.kind, a: g.a, b: g.b, d: g.kind === 'bahn' ? RIDE : DARK }); x = g.b; }
  walk(x1);
  return { legs, dur: legs.reduce((s, l) => s + l.d, 0), x0, x1 };
}
// Ort nach t Sekunden: x, y (Füsse), k: geht, bahn, tunnel oder steht, show: Deckkraft
export function along(M, m, t) {
  let l = null; for (const q of m.legs) { l = q; if (t < q.d) break; t -= q.d; if (q === m.legs.at(-1)) { t = q.d; } }
  if (!l || (l === m.legs.at(-1) && t >= l.d)) return { x: m.x1, y: pathY(M, m.x1), k: 'steht', show: 1 };
  const u = t / l.d, x = l.a + (l.b - l.a) * (l.k === 'bahn' ? ease(u, 0, 1) : u), y = l.k === 'geht' ? pathY(M, x) : pathY(M, l.a) + (pathY(M, l.b) - pathY(M, l.a)) * (x - l.a) / (l.b - l.a) + (l.k === 'bahn' ? 7 * sin(u * Math.PI) : 0);
  let show = l.k === 'tunnel' ? 0 : 1;
  if (l.k === 'geht') for (const g of M.gates) if (g.kind === 'tunnel') { if (x <= g.a) show = Math.min(show, clamp((g.a - x) / FADE)); if (x >= g.b) show = Math.min(show, clamp((x - g.b) / FADE)); }
  return { x, y, k: l.k, show };
}
// Was nach einem Sieg der Reihe nach geschieht: [Sekunde, was, Angabe]
export function sequence({ stars, first, next }) {
  const l = []; let t = 0.75;
  for (let i = 1; i <= stars; i++) { l.push([t, 'stern', i]); t += 0.24; }
  l.push([t, 'beet']); t += 0.15;
  if (first) { l.push([t, 'flucht']); t += 0.55; if (next) { l.push([t, 'schloss']); t += 0.35; } }
  l.push([t, next ? 'marsch' : 'jubel']);
  return l;
}

/* ---------- Haltung des Zwergs ----------
   In den Einheiten von GNOME (330 × 450). hr, hx, hy: Kopf, ex: Blick, lid: Augen zu, mouth: Mund offen, a1: Arm links, salut: Hand an der Mütze, a2: Arm mit Schaufel, ty: Schaufel hoch,
   f1, f2: Füsse [x, y], bx, by: Körper, lean: Neigung in Grad, sq: gestaucht, dust: Staub, z: schläft, breath: Atemwölkchen, dirt: Erde fliegt */
export const GESTEN = {
  umschauen: { dur: 3, f: t => { const s = -hold(t, 0.1, 0.5, 1.2, 1.5) + hold(t, 1.4, 1.8, 2.5, 2.9); return { ex: 9 * s, hr: 5 * s, hx: 5 * s }; } },
  winken: { dur: 2.4, f: t => { const w = hold(t, 0, 0.35, 2, 2.35); return { a1: w * (90 + 17 * sin(t * 13)), hr: -4 * w, by: -3 * w * abs(sin(t * 6.5)) }; } },
  gaehnen: { dur: 2.8, f: t => { const w = hold(t, 0.1, 0.8, 1.9, 2.5); return { mouth: w, lid: ease(w, 0.3, 0.8), hr: -7 * w, a1: 78 * w, sq: -0.03 * w }; } },
  einnicken: { dur: 5.2, f: t => { const w = ease(t, 0.2, 1.8) * (1 - ease(t, 4.1, 4.3)), up = hold(t, 4.1, 4.25, 4.5, 5); return { lid: ease(t, 0.2, 1) * (1 - ease(t, 4.1, 4.2)), hr: 9 * w - 6 * up, hx: 8 * w, hy: 12 * w + 2 * w * sin(t * 2.4), lean: 3 * w, by: -14 * up, z: t > 1.7 && t < 4.1 ? 1 : 0 }; } },
  graben: { dur: 3.2, f: t => { const w = hold(t, 0, 0.3, 2.8, 3.1), p = (t * 1.25) % 1; return { ty: w * (-52 * sin(Math.min(1, p / 0.6) * Math.PI) + 10), a2: w * -6 * sin(p * Math.PI * 2), lean: w * 4, hr: 4 * w, hy: 4 * w, dirt: w > 0.9 && p > 0.6 ? (p - 0.6) / 0.4 : 0 }; } },
  tippen: { dur: 2.6, f: t => { const w = hold(t, 0, 0.2, 2.2, 2.5); return { f2: [0, -12 * w * Math.max(0, sin(t * 15))], ex: 9 * w, hr: 3 * w }; } },
  strecken: { dur: 2.4, f: t => { const w = hold(t, 0, 0.6, 1.5, 2.1); return { a1: 98 * w, ty: -34 * w, sq: -0.06 * w, hr: -5 * w, lid: ease(w, 0.5, 0.9) }; } },
  laterne: { dur: 3.4, nur: 'nacht', f: t => { const w = hold(t, 0, 0.6, 2.7, 3.3); return { a1: w * (86 + 5 * sin(t * 3)), hr: -4 * w, ex: -8 * w, hx: -4 * w, lean: -2 * w }; } },
  schlottern: { dur: 2.8, nur: 'alp', f: t => { const w = hold(t, 0, 0.2, 2.4, 2.7); return { bx: 3.2 * w * sin(t * 52), hr: 2 * w * sin(t * 47), hy: 7 * w, sq: 0.03 * w, breath: w > 0.5 ? (t * 0.9) % 1 : 0 }; } },
};
export const GRUSS = { dur: 1.7, f: t => { const w = hold(t, 0, 0.16, 1.35, 1.65); return { salut: w, sq: -0.02 * w, by: -10 * hold(t, 0, 0.1, 0.12, 0.25) }; } };
export const JUBEL = { dur: 3.6, f: t => { const w = hold(t, 0, 0.2, 3.1, 3.5), h = abs(sin(t * 7)); return { by: -46 * w * h, a1: w * (92 + 16 * sin(t * 14)), ty: -30 * w, sq: 0.05 * w * (1 - h) - 0.02 * w, mouth: 0.8 * w, dust: 0 }; } };
// Marschschritt: s ist der zurückgelegte Weg, w das Gewicht (0 steht, 1 geht)
export function stride(s, w = 1) {
  const p = s * 0.21, a = sin(p), b = cos(p);
  return { f1: [26 * a * w, -17 * Math.max(0, b) * w], f2: [-26 * a * w, -17 * Math.max(0, -b) * w], by: -9 * abs(b) * w, lean: 4 * w + 1.5 * a * w, a1: (-24 * a - 6) * w, a2: 7 * a * w, ty: (-16 - 6 * abs(b)) * w, hr: -2 * a * w, dust: w > 0.6 ? (p / Math.PI) % 1 : 0 };
}
const rad = Math.PI / 180;
function pose(P, q, clock) {
  const v = k => q[k] || 0, f1 = q.f1 || [0, 0], f2 = q.f2 || [0, 0], br = sin(clock * 1.95) * 0.5 + 0.5, set = (k, t) => P[k]?.setAttribute('transform', t);
  const sy = 1 - v('sq') - 0.022 * br, sx = 1 + v('sq') * 0.7 + 0.013 * br;
  // Füsse bleiben am Boden, solange der Körper nicht springt
  const hop = v('by') < -12 ? v('by') + 12 : 0;
  set('body', `translate(${158 + v('bx')} ${430 + v('by')}) rotate(${v('lean')}) scale(${sx} ${sy}) translate(-158 -430)`);
  set('f1', `translate(${f1[0]} ${f1[1] - v('by') + hop})`); set('f2', `translate(${f2[0]} ${f2[1] - v('by') + hop})`);
  set('a1', `rotate(${v('a1')} 98 276)`); set('a2', `translate(0 ${v('ty')}) rotate(${v('a2')} 226 262)`); set('tool', `translate(0 ${v('ty')}) rotate(${v('a2')} 226 262)`);
  set('head', `translate(${v('hx')} ${v('hy')}) rotate(${v('hr')} 160 250)`);
  set('eyes', `translate(${v('ex')} ${186 - 186 * (1 - 0.88 * v('lid'))}) scale(1 ${1 - 0.88 * v('lid')})`);
  if (P.mouth) { P.mouth.setAttribute('opacity', v('mouth') > 0.05 ? 1 : 0); P.mouth.setAttribute('ry', 4 + 14 * v('mouth')); }
  // Beim Salutieren liegt der Arm vor dem Kopf, darum ist er ein eigenes Teil
  const sal = v('salut') > 0.15; P.a1.setAttribute('visibility', sal ? 'hidden' : 'visible'); P.lamp.setAttribute('visibility', sal ? 'hidden' : 'inherit'); P.salut.setAttribute('visibility', sal ? 'visible' : 'hidden'); set('salut', `rotate(${-70 * (1 - v('salut'))} 98 280)`);
  { const a = v('a1') * rad, dx = -46, dy = 76; set('lamp', `translate(${98 + dx * cos(a) - dy * sin(a)} ${276 + dx * sin(a) + dy * cos(a)}) rotate(${4 * sin(clock * 2.6)})`); }
  const fx = (k, t, o) => { const e = P[k]; if (!e) return; e.setAttribute('opacity', o); if (o) e.setAttribute('transform', t); };
  const d = v('dust'); fx('dust', `translate(${60 - 60 * d} ${424 - 26 * d}) scale(${0.6 + 0.9 * d})`, d ? 0.75 * (1 - d) : 0);
  const e = v('dirt'); fx('dirt', `translate(${300 + 50 * e} ${420 - 120 * sin(e * 2.6)})`, e ? 1 : 0);
  const b = v('breath'); fx('breath', `translate(${236 + 60 * b} ${236 - 20 * b}) scale(${0.5 + b})`, b ? 0.8 * (1 - b) : 0);
  const z = v('z') ? (clock * 0.55) % 1 : 0; fx('zz', `translate(${250 + 26 * z} ${70 - 90 * z}) scale(${0.7 + 0.6 * z})`, z ? 1 - z * z : 0);
}
const FX = `<g data-g="dust" opacity="0"><circle r="20" fill="#efe3c4"/><circle cx="-26" cy="8" r="13" fill="#efe3c4"/></g><g data-g="dirt" opacity="0" fill="#7a4a28" stroke="#2b1a12" stroke-width="5"><circle r="11"/><circle cx="24" cy="-14" r="8"/><circle cx="-14" cy="-20" r="7"/></g><g data-g="breath" opacity="0" fill="#fff"><circle r="17"/><circle cx="18" cy="-8" r="12"/></g><g data-g="zz" opacity="0"><path d="M-16 -16H16L-16 16H16" fill="none" stroke="#2b1a12" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><path d="M-16 -16H16L-16 16H16" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></g>`;
const SALUT = '<g data-g="salut" visibility="hidden"><path d="M100 284Q30 296 22 266Q26 236 58 204" fill="none" stroke-width="48"/><path d="M100 284Q30 296 22 266Q26 236 58 204" fill="none" stroke="#2c66c4" stroke-width="29"/><path d="M62 200L92 172" stroke-width="32"/><path d="M62 200L92 172" stroke="#f6c79a" stroke-width="14"/></g>';
const LAMP = '<g data-g="lamp"><circle cy="46" r="70" fill="#ffd56e" opacity=".28"/><g stroke="#2b1a12" stroke-width="8" stroke-linejoin="round"><path d="M0 0V16" /><rect x="-22" y="18" width="44" height="52" rx="8" fill="#ffd56e"/><path d="M-27 18H27M-27 70H27" stroke-width="12" stroke-linecap="round"/><path d="M0 34q-12 14 0 26q12-12 0-26Z" fill="#ff8a2a" stroke-width="4"/></g></g>';

/* ---------- Karte ---------- */
const SAYS = {
  zwerg: ['Bereit für den Dienst!', 'Tippe auf das rote Schild!', 'Riecht ihr den Salat?', 'Die Schaufel ist geölt.', 'Links, rechts, links ... und?', 'Meine Socken sind nass.', 'Hinter mir wächst der Kohl.'],
  marsch: ['Vorwärts, marsch!', 'Weiter im Text!', 'Die Front ruft!', 'Und links, zwo, drei!'],
  bahn: ['Nicht nach unten schauen!', 'Billette, bitte!'], tunnel: ['Hallo? Hallo ... hallo ...'], jubel: ['Der Salat ist frei!'],
  wache: ['Zu Befehl!', 'Losung? Rüebli!', 'Alles ruhig, Chef!', 'Keine Schnägg in Sicht.', 'Wann gibt es Znüni?'],
  schnagg: ['Hier wird gegessen!', 'Mein Salat!', 'Mmmh, knackig!', 'Komm doch, Zipfelmütze!'],
  boss: ['Dieses Beet gehört mir!', 'Knie nieder, Gemüse!'],
  kuh: ['Muuuh!'], eule: ['Uhu!'],
};
const VOICE = { wache: 'zwerg', zwerg: 'zwerg', marsch: 'zwerg', bahn: 'zwerg', tunnel: 'zwerg', jubel: 'zwerg', schnagg: 'schnagg', boss: 'gen', kuh: 'gen' };
const at = (x, y) => `left:${+(x / 4).toFixed(2)}cqh;top:${+(y / 4).toFixed(2)}cqh`, size = (w, h) => `width:${+(w / 4).toFixed(2)}cqh;height:${+(h / 4).toFixed(2)}cqh`;
const own = (svg, pre) => svg.replace(/(id="|url\(#)/g, '$1' + pre);
export const plan = levels => mapLayout(levels);
let S = null, uhr = null, sayT = 0;
export const state = () => S;

// o: { levels, stars, tasks, next (Index oder -1), from, had (Sterne vor dem Sieg, null ohne Sieg), rank: uniform(), day(i): Name, calm, play(Töne), babble(wer, Text) }
export function open(el, M, o) {
  close();
  const { levels, stars, tasks, next } = o, won = o.from != null, i = won ? o.from : next < 0 ? levels.length - 1 : next, before = k => (won && k === i ? o.had : stars[k] || 0);
  const who = guests(levels), first = won && !o.had, free = k => k === 0 || before(k - 1) > 0, hasNext = i + 1 < levels.length, cur = first ? i : next;
  const reach = Math.max(...levels.map((_, k) => (free(k) ? M.nodes[k].x : 0))), front = levels.findIndex((_, k) => !before(k));
  const boards = M.worlds.map(({ w, x0, idx }) => [w, x0 + [112, 130, 141, 141][w - 1], idx]).map(([w, x, idx]) => `<div class="sign w${w}" style="${at(x, pathY(M, x) - 76)}"><b>${WORLDS[w]}</b><span>${ico('star')}<i data-sum="${w}">${sum(idx, before)}</i>/${idx.length * 3}</span></div>`).join('');
  const nodes = levels.map((L, k) => { const n = M.nodes[k], ok = free(k), boss = who[k].skin;
    return `<button class="node w${L.world}${k === cur ? ' cur' : ''}${boss ? ' boss' : ''}" data-lv="${k}" style="${at(n.x, n.y - 2)}" ${ok ? '' : 'disabled'} aria-label="${label(o, k, before(k), ok)}"><span class="plate w${L.world}">${ok ? k + 1 : ico('lock')}</span>${before(k) ? starRow(before(k)) : ''}${tasks[k] ? ico('flower', 'fl') : ''}</button>`; }).join('');
  const beds = levels.map((_, k) => `<div class="plot" data-plot="${k}" style="${at(M.nodes[k].x, M.nodes[k].y + 22)};${size(88, 48.4)}">${plot(before(k), k)}</div>`).join('');
  const lairs = M.worlds.slice(0, 3).map(({ w, idx }) => { const n = M.nodes[idx.at(-1)]; return `<div class="ding" style="${at(n.x + 58, n.y + 28)};${size(160, 60)}">${nest(w)}</div>`; }).join('');
  const flags = levels.map((_, k) => `<div class="lv fahne${who[k].skin ? '' : ' links'}${before(k) ? '' : ' weg'}" data-flag="${k}" style="${at(M.nodes[k].x + (who[k].skin ? 62 : -39), M.nodes[k].y + 3)};${size(36, 44)}">${before(k) ? FAHNE : ''}</div>`).join('');
  const foes = levels.map((L, k) => { if (before(k)) return ''; const g = who[k], s = g.skin ? 96 : 54, flag = !g.skin ? '' : `<div class="lv fahne" data-banner="${k}" style="${at(M.nodes[k].x + (L.world < 4 ? 98 : 120), M.nodes[k].y - (L.world < 4 ? 0 : 66))};${size(50, 70)}">${banner(L.world)}</div>`; return flag + `<canvas class="lv foe" data-foe="${k}" style="${at(M.nodes[k].x + (g.skin ? 58 : 36), M.nodes[k].y + (g.skin ? 12 : 8) + s * 0.21)};${size(s, s)}"></canvas>`; }).join('');
  const things = live(M).map(q => { const [w, h, html] = LIVE[q.k](q.o); return `<div class="lv ding ${q.k}${q.o.i ? ' v' + q.o.i % 3 : ''}" data-ding="${q.k}" style="${at(q.x, q.y)};${size(w, h)}">${html}</div>`; }).join('');
  const [g0, g1, g2] = M.gates, y0 = pathY(M, g0.x);
  const doors = `<svg class="tor" viewBox="0 0 110 160" style="${at(g0.x + 15, y0 + 24)};${size(110, 160)}"><path data-blatt fill="#f3e6cb" stroke="#2b1a12" stroke-width="3.500" stroke-linejoin="round"/></svg><div class="tor vorne" style="${at(g0.x, y0 + 24)};${size(80, 160)}">${torVorne}</div>`
    + [g2.a, g2.b].map((x, k) => `<div class="tor" data-panzer style="${at(x, pathY(M, x) + 13)};${size(64, 104)}">${panzertor('tor' + k)}</div>`).join('') + `<div class="gondel" style="${size(84, 130)}">${gondel}</div>`;
  const pin = `<div class="pin" aria-hidden="true">${own(GNOME, 'pin-')}</div>`;
  freeCanvases(el);
  el.innerHTML = `<div class="mapin" style="aspect-ratio:${M.W}/${H}">${mapSvg(M, reach)}<svg class="hell" style="display:none" aria-hidden="true"><path fill="none" stroke="#f7dfae" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>${lairs}${beds}${things}${boards}${nodes}${flags}${foes}${doors}${pin}<q class="sagt" hidden></q></div>`;
  const $ = s => el.querySelector(s), fig = $('.pin svg'), P = {};
  // Figur einkleiden: Umhang, Orden und Hut nach Dienstgrad, dazu Staub, Atem und nachts die Laterne
  const body = fig.querySelector('.breathe'), ns = (html, cls) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if (cls) g.setAttribute('class', cls); g.innerHTML = html; return g; };
  for (const e of fig.querySelectorAll('[data-g]')) P[e.dataset.g] = e;
  P.body = body; body.append(ns(LAMP, 'lampe'), ns(SALUT, 'salut')); fig.append(ns(FX, 'fx'));
  for (const e of fig.querySelectorAll('.lampe [data-g], .salut [data-g], .fx [data-g]')) P[e.dataset.g] = e;
  const x = standX(M, i);
  S = { el, M, o, i, P, x, fig, pin: $('.pin'), hell: $('.hell path'), hellBox: $('.hell'), sagt: $('.sagt'), gondel: $('.gondel'), blatt: $('[data-blatt]'), panzer: [...el.querySelectorAll('[data-panzer] [data-tor]')], clock: 0, frame: 0,
    foes: [...el.querySelectorAll('.foe')].map(cv => ({ cv, k: +cv.dataset.foe, g: who[+cv.dataset.foe], flee: -1, on: false, still: false })), gate: [free(M.worlds[1].idx[0]) ? 1 : 0, 0, free(M.worlds[3].idx[0]) ? 1 : 0], ride: free(M.worlds[2].idx[0]) ? M.gates[1].b : M.gates[1].a,
    m: null, mt: 0, q: won ? sequence({ stars: stars[i], first, next: hasNext }) : [], first, act: null, at: 0, rest: 1.2, last: '', w: 0, dist: 0, follow: true, cam: null, front };
  // Nur was zu sehen ist, bewegt sich
  uhr = new IntersectionObserver(l => { for (const e of l) { e.target.classList.toggle('on', e.isIntersecting); const f = S?.foes.find(q => q.cv === e.target); if (f) { f.on = e.isIntersecting; f.still = false; if (!f.on) f.cv.width = f.cv.height = 0; } } }, { root: el, rootMargin: '0px 60px' });
  for (const e of el.querySelectorAll('.lv')) uhr.observe(e);
  if (o.calm && S.q.length) skip();
}
const sum = (idx, f) => idx.reduce((a, k) => a + f(k), 0);
const label = (o, k, n, ok) => `${o.day(k)}: ${o.levels[k].name}${ok ? `, ${n} von 3 Sternen` + (o.tasks[k] ? ', Aufgabe erfüllt' : '') : ', gesperrt'}`;
export function close() { uhr?.disconnect(); uhr = null; S = null; }
// Karte in die Mitte des Zwergs rücken, erst wenn sie zu sehen ist
export function center() { if (S) { const u = S.el.clientHeight / H; S.cam = S.x * u + 30 * u - S.el.clientWidth / 2; S.el.scrollLeft = S.cam; place(); } }
export const busy = () => !!S && (S.q.length > 0 || !!S.m);
export function hands() { if (S) S.follow = false; } // die Karte wird von Hand bewegt

/* ---------- Ereignisse nach dem Sieg ---------- */
const again = (e, cls) => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
function happen([, k, n], quiet) {
  const { el, o, i, M } = S, node = k2 => el.querySelector(`[data-lv="${k2}"]`), play = f => { if (!quiet) o.play([f]); }, N = node(i), won = o.stars[i];
  if (k === 'stern') {
    const show = Math.max(n, o.had || 0); N.querySelector('.st')?.remove(); N.querySelector('.plate').insertAdjacentHTML('afterend', starRow(show));
    if (!quiet && n > (o.had || 0)) N.querySelectorAll('.st .i')[n - 1].classList.add('faellt');
    if (n <= o.stars[i]) play('pickup');
  } else if (k === 'beet') {
    const p = el.querySelector(`[data-plot="${i}"]`); p.innerHTML = plot(won, i); if (!quiet && won > (o.had || 0)) again(p, 'waechst');
    const w = M.worlds.find(q => q.idx.includes(i)); el.querySelector(`[data-sum="${w.w}"]`).textContent = sum(w.idx, q => o.stars[q] || 0);
    N.setAttribute('aria-label', label(o, i, won, true));
  } else if (k === 'flucht') {
    const f = S.foes.find(q => q.k === i); if (f) { if (quiet) { f.cv.width = f.cv.height = 0; f.cv.remove(); S.foes = S.foes.filter(q => q !== f); } else f.flee = 0; } play('slide');
    const e = el.querySelector(`[data-flag="${i}"]`); e.innerHTML = FAHNE; e.classList.remove('weg'); if (!quiet) again(e, 'gehisst');
    N.classList.remove('cur'); const b = el.querySelector(`[data-banner="${i}"]`); if (b) quiet ? b.remove() : b.classList.add('faellt');
  } else if (k === 'schloss') {
    const b = node(i + 1), p = b.querySelector('.plate'); b.disabled = false; b.setAttribute('aria-label', label(o, i + 1, 0, true)); p.textContent = i + 2; play('clonk');
    if (!quiet) { again(b, 'frei'); b.insertAdjacentHTML('beforeend', `<span class="lock">${ico('lock')}</span>`); setTimeout(() => b.querySelector('.lock')?.remove(), 900); }
  } else if (k === 'marsch') { S.m = march(M, S.x, standX(M, i + 1)); S.mt = 0; S.act = null; if (S.m.legs.some(l => l.k === 'bahn')) S.ride = M.gates[1].a; play('march'); if (!quiet) say('zwerg', pick(SAYS.marsch)); }
  else if (k === 'jubel') { S.act = JUBEL; S.at = 0; play('win'); if (!quiet) say('jubel'); }
}
function arrive(quiet) {
  const { el, o, M, i } = S; S.x = S.m.x1; if (S.first) light(M.nodes[i + 1].x);
  S.m = null; S.i = i + 1; S.act = quiet ? null : GRUSS; S.at = 0; S.rest = 3; S.ride = M.worlds[2].idx[0] <= S.i ? M.gates[1].b : M.gates[1].a;
  if (o.next === S.i) { const b = el.querySelector(`[data-lv="${S.i}"]`); b.classList.add('cur'); if (!quiet) { again(b, 'frei'); o.play(['ui']); } }
}
// Ein Tipp während des Marschs: sofort am Ziel
export function skip() {
  if (!busy()) return false;
  while (S.q.length) happen(S.q.shift(), true);
  if (S.m) arrive(true);
  for (const w of [1, 3]) if (S.i >= S.M.worlds[w].idx[0]) S.gate[w - 1] = 1;
  S.w = 0; hush(); if (S.cam != null) center(); else place();
  return true;
}
// Der Weg wird unter seinen Füssen hell
function light(x) {
  const a = S.M.nodes[S.i].x - 4, b = Math.max(a, x), M = S.M; if (!S.lit) { S.lit = true; S.hellBox.style.display = ''; S.hellBox.setAttribute('viewBox', `${a - 20} 100 ${S.M.nodes[S.i + 1].x - a + 60} 260`); S.hellBox.setAttribute('style', `left:${(a - 20) / 4}cqh;top:25cqh;width:${(S.M.nodes[S.i + 1].x - a + 60) / 4}cqh;height:65cqh`); }
  S.hell.setAttribute('d', pathLine(M, a, b));
}

/* ---------- Sprechblase ---------- */
function bubble(x, y, text, who) { const b = S.sagt; b.textContent = text; b.hidden = false; b.setAttribute('style', at(x, y)); again(b, 'auf'); sayT = 2.3; if (VOICE[who]) S.o.babble(VOICE[who], text); }
function hush() { if (S?.sagt) S.sagt.hidden = true; sayT = 0; }
function say(who, text = pick(SAYS[who])) { S.talk = true; bubble(S.x, S.y - 92, text, who); }
// Antippen: Zwerg, Wachen, Schnägge, Kuh und Eule antworten. true, wenn jemand reagiert hat
export function tap(e) {
  if (!S) return false;
  const u = S.el.clientHeight / H, box = S.el.firstElementChild.getBoundingClientRect(), x = (e.clientX - box.left) / u, y = (e.clientY - box.top) / u;
  if (e.target.closest?.('[data-lv]')) return false;
  if (abs(x - S.x) < 30 && y < S.y + 6 && y > S.y - 88) { if (!S.o.calm) { S.act = GRUSS; S.at = 0; } say('zwerg'); return true; }
  const f = S.foes.find(q => { const n = S.M.nodes[q.k], big = !!q.g.skin; return q.flee < 0 && abs(x - n.x - (big ? 58 : 36)) < (big ? 40 : 22) && y > n.y - (big ? 74 : 40) && y < n.y + 14; });
  if (f) { S.talk = false; f.poke = 0.8; bubble(S.M.nodes[f.k].x + 36, S.M.nodes[f.k].y - (f.g.skin ? 74 : 42), pick(SAYS[f.g.skin ? 'boss' : 'schnagg']), f.g.skin ? 'boss' : 'schnagg'); return true; }
  const d = [...S.el.querySelectorAll('.ding.on')].find(q => { if (!SAYS[q.dataset.ding]) return false; const r = q.getBoundingClientRect(); return e.clientX > r.left - 4 && e.clientX < r.right + 4 && e.clientY > r.top - 4 && e.clientY < r.bottom + 4; });
  if (!d) return false;
  const r = d.getBoundingClientRect(), k = d.dataset.ding; again(d, 'gruss'); setTimeout(() => d.classList.remove('gruss'), 1500);
  S.talk = false; bubble((r.left + r.width / 2 - box.left) / u, (r.top - box.top) / u, pick(SAYS[k]), k); return true;
}

/* ---------- Bild für Bild ---------- */
function place() {
  const { M, clock } = S, u = S.el.clientHeight / H, p = S.m ? along(M, S.m, S.mt) : { x: S.x, y: pathY(M, S.x), k: 'steht', show: 1 };
  S.x = p.x; S.y = p.y + 6; S.k = p.k;
  S.pin.style.transform = `translate(${(S.x - 31) * u}px,${(S.y - 81) * u}px)`; S.pin.style.opacity = p.show;
  // Tore gehen auf, wenn er kommt, und bleiben offen
  const near = (x, a, b) => S.x > x - a && S.x < x + b;
  const [t, b, n] = M.gates; S.blatt.setAttribute('d', torBlatt(ease(S.gate[0], 0, 1)));
  S.panzer.forEach(e => e.setAttribute('transform', `translate(0 ${-96 * ease(S.gate[2], 0, 1)})`));
  S.near = [near(t.x, 95, 9e9) ? 1 : 0, 0, near(n.a, 95, 9e9) ? 1 : 0];
  if (p.k === 'bahn') S.ride = p.x;
  const on = p.k === 'bahn', gy = pathY(M, b.a) + (pathY(M, b.b) - pathY(M, b.a)) * clamp((S.ride - b.a) / (b.b - b.a)) + (on ? p.y - (pathY(M, b.a) + (pathY(M, b.b) - pathY(M, b.a)) * (p.x - b.a) / (b.b - b.a)) : 0);
  S.gondel.style.transform = `translate(${(S.ride - 42) * u}px,${(gy - 112) * u}px) rotate(${(on ? 3 : 1.3) * sin(clock * (on ? 4 : 1.6))}deg)`;
  if (S.talk && !S.sagt.hidden) S.sagt.setAttribute('style', at(S.x, S.y - 92));
}
function idle(dt) {
  if (S.act) { S.at += dt; if (S.at < S.act.dur) return S.act.f(S.at); S.act = null; S.rest = 2.5 + Math.random() * 3; }
  if (!S.m && !S.q.length && (S.rest -= dt) <= 0) {
    const L = S.o.levels[Math.min(S.i, S.o.levels.length - 1)], ok = Object.keys(GESTEN).filter(k => k !== S.last && (!GESTEN[k].nur || (GESTEN[k].nur === 'nacht' ? L.night : L.alp)));
    const own = ok.filter(k => GESTEN[k].nur); S.last = own.length && Math.random() < 0.35 ? pick(own) : pick(ok); S.act = GESTEN[S.last]; S.at = 0;
  }
  return {};
}
export function tick(dt, calm) {
  if (!S || !S.el.clientHeight) return;
  if (S.cam == null) center();
  if (sayT > 0 && (sayT -= dt) <= 0) hush();
  const L = S.o.levels[Math.min(S.i, S.o.levels.length - 1)]; S.fig.classList.toggle('nachts', !!L.night);
  if (calm) { if (busy()) skip(); S.gate = S.near ? S.gate.map((g, i) => Math.max(g, S.near[i])) : S.gate; place(); pose(S.P, {}, 0); foes(0, true); return; }
  S.clock += dt; if (S.q.length || S.m) S.at2 = (S.at2 || 0) + dt;
  while (S.q.length && S.at2 >= S.q[0][0]) happen(S.q.shift());
  if (S.m) {
    const x = S.x, k = S.k; S.mt += dt;
    if (S.mt >= S.m.dur) arrive(); else { place(); S.dist += S.k === 'geht' ? S.x - x : 0; if (S.first) light(S.x); if (S.k !== k && SAYS[S.k]) { say(S.k); S.o.play([S.k === 'bahn' ? 'bell' : 'gate']); } }
  }
  S.w += ((S.m && S.k === 'geht' ? 1 : 0) - S.w) * Math.min(1, dt * 12);
  S.gate = S.gate.map((g, i) => Math.min(1, Math.max(0, g + (S.near?.[i] ? dt * 2.2 : 0))));
  const q = S.w > 0.02 ? stride(S.dist, S.w) : idle(dt), blink = S.clock % 3.9 > 3.78; if (blink && !q.lid) q.lid = 1;
  place(); pose(S.P, q, S.clock); foes(dt, false);
  // Die Karte fährt mit, bis jemand selber zieht
  if (S.follow && busy()) { const u = S.el.clientHeight / H, to = (S.x + 30) * u - S.el.clientWidth / 2; S.cam += (to - S.cam) * Math.min(1, dt * 5); S.el.scrollLeft = S.cam; }
}
// Schnägge knabbern an ihren Posten, 30 Bilder pro Sekunde genügen
function foes(dt, calm) {
  if (++S.frame % 2 && !calm) { S.owe = dt; return; } dt += S.owe || 0; S.owe = 0;
  const u = S.el.clientHeight / H, dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const f of S.foes) {
    f.t = (f.t ?? f.k * 1.7) + dt; if (f.poke > 0) f.poke -= dt;
    if (f.flee >= 0) { f.flee += dt; const w = f.g.skin ? 0.9 : 1, d = Math.max(0, f.flee - 0.25); f.cv.style.transform = `translate(-50%,-100%) translate(${d * d * 150 * u}px,${-9 * abs(sin(f.flee * 13)) * u}px) scaleX(${f.flee > 0.2 ? -1 : 1})`; f.cv.style.opacity = 1 - ease(f.flee, 0.7, 1.15) * w; if (f.flee > 1.2) { f.cv.width = f.cv.height = 0; f.cv.remove(); f.gone = true; } }
    if (!f.on || f.gone || (calm && f.still)) continue;
    const box = f.g.skin ? 96 : 54, px = Math.round(box * u * dpr); if (f.cv.width !== px) f.cv.width = f.cv.height = px;
    const X = f.cv.getContext('2d'), k = px / 100; X.setTransform(k, 0, 0, k, 0, 0); X.clearRect(0, 0, 100, 100);
    const c = f.t % 7, eat = f.flee < 0 && c < 4.2; portrait(X, f.g.type, 100, { wob: f.t * (f.flee >= 0 ? 4 : 1), eat, skin: f.g.skin }, f.poke > 0 ? { hop: 8 * abs(sin(f.poke * 12)) } : eat ? { ly: 0.42, lx: -0.1 } : c > 6.6 && c < 6.75 ? { lid: 1 } : {});
    f.still = calm;
  }
  if (S.foes.some(f => f.gone)) S.foes = S.foes.filter(f => !f.gone);
}
