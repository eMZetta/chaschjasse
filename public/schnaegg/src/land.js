// Landschaft der Weltkarte (Dienstplan) als SVG: Weg, Welten, Übergänge und Feldlager. Ohne DOM, läuft auch in Node.
// Alles hier steht still. Was sich bewegt, liegt als kleines Einzelteil darüber (LIVE, map.js): Eine Bewegung im grossen Bild
// müsste die ganze Karte neu zeichnen, und riesige Ebenen liessen die App unter iOS abstürzen.
import { tree, fir, hut, cloud, sunflower, cabbage, carrotTop, pumpkin, peaks, fence, bed, grass, bunker, flag } from './scene.js';
import { zelt, sandbags, wachhaus, plakat, zwerg } from './scenes.js';

const INK = '#2b1a12', num = v => +v.toFixed(1);
const ink = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const each = (x0, x1, step, f) => { let s = ''; for (let x = x0, i = 0; x < x1; x += step, i++) s += f(x + (i * 37 % 23) - 11, i); return s; };

/* ---------- Plan ---------- */
// Höhe 400 Einheiten, Breite je nach Anzahl Levels. LEAD: Platz am Anfang einer Welt (Übergang, Ortstafel), TAIL: am Ende (Endgegner)
export const H = 400, STAND = 56; // so weit links vom Schild steht der Zwerg
const STEP = 116, LEAD = 280, TAIL = 200, FINE = 16;
export function mapLayout(levels) {
  const nodes = [], worlds = []; let x = 0;
  for (const w of [1, 2, 3, 4]) {
    const list = levels.map((L, i) => [L, i]).filter(([L]) => L.world === w), x0 = x;
    list.forEach(([, i], k) => { nodes[i] = { x: x0 + LEAD + k * STEP, y: 247 + Math.sin(k * 1.05 + w) * 42 + (k % 2 ? 6 : -6) }; });
    x += LEAD + (list.length - 1) * STEP + TAIL;
    worlds.push({ w, x0, x1: x, idx: list.map(([, i]) => i) });
  }
  const M = { W: x, H, nodes, worlds };
  M.track = track([{ x: -40, y: 290 }, ...nodes]);
  // Übergänge: Gartentor zur Nacht, Seilbahn zur Alp, Tunnel ins Réduit
  M.gates = worlds.slice(1).map(({ x0 }, i) => ({ kind: ['tor', 'bahn', 'tunnel'][i], x: x0, a: x0 - [0, 62, 62][i], b: x0 + [0, 62, 62][i] }));
  return M;
}
// Der Weg als Punkte einer weichen Kurve. Er läuft immer nach rechts, also gehört zu jedem x genau eine Höhe
function track(p) {
  const pts = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    const q = [b, { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 }, { x: c.x - (e.x - b.x) / 6, y: c.y - (e.y - b.y) / 6 }, c];
    for (let k = 0; k < FINE; k++) { const t = k / FINE, u = 1 - t, f = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; pts.push({ x: f.reduce((s, v, j) => s + v * q[j].x, 0), y: f.reduce((s, v, j) => s + v * q[j].y, 0) }); }
  }
  pts.push(p[p.length - 1]); return pts;
}
export function pathY(M, x) {
  const P = M.track; let lo = 0, hi = P.length - 1;
  if (x <= P[0].x) return P[0].y; if (x >= P[hi].x) return P[hi].y;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].x <= x) lo = m; else hi = m; }
  return P[lo].y + (P[hi].y - P[lo].y) * (x - P[lo].x) / (P[hi].x - P[lo].x);
}
export const standX = (M, i) => M.nodes[i].x - STAND;
// Wegstück als Linie von x0 bis x1. Über der Schlucht und im Berg gibt es keinen Weg
export function pathLine(M, x0, x1) {
  let parts = [[x0, x1]];
  for (const g of M.gates) if (g.kind !== 'tor') { const d = g.kind === 'bahn' ? 14 : -4, a = g.a + d, b = g.b - d; parts = parts.flatMap(([p, q]) => (q <= a || p >= b ? [[p, q]] : [[p, a], [b, q]].filter(([s, e]) => e > s))); }
  return parts.map(([a, b]) => 'M' + [a, ...M.track.map(p => p.x).filter(x => x > a && x < b), b].map(x => num(x) + ' ' + num(pathY(M, x))).join('L')).join('');
}

/* ---------- Beete ---------- */
const sprout = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 2V-16" stroke="#4f9d36" stroke-width="6" stroke-linecap="round"/><path d="M0 -14Q-20 -16 -20 -30Q-2 -30 0 -14Q2 -32 20 -32Q20 -16 0 -14Z" fill="#8ccb5e"/></g>`;
const stub = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-7 -12L-1 -7L4 -13L9 0Z" fill="#8f9a5c"/></g>`; // abgefressen
export const VEGS = [cabbage, carrotTop, pumpkin];
// Beet unter einem Schild, 80 × 44: je mehr Sterne, desto üppiger. 0: noch in der Hand der Schnägge
export function plot(stars, i) {
  const v = VEGS[i % 3], big = [.34, .56, .4][i % 3];
  return `<svg viewBox="-40 -30 80 44" aria-hidden="true">${bed(-29, 0, 58, [stub, sprout, (x, y) => v(x, y, big * .68), (x, y) => v(x, y, big)][stars], [4, 3, 3, 4][stars], stars === 1 ? .52 : .46)}</svg>`;
}

/* ---------- Übergänge ---------- */
// Hecke quer durchs Bild mit einer Lücke für den Weg. Der hintere Pfosten steht im Bild, der vordere liegt als Einzelteil über dem Zwerg
function hedge(b, y) {
  const blob = (y0, y1, dx) => { let s = ''; for (let q = y0, i = 0; q < y1; q += 13, i++) { const x = b + dx * ((y - q) / 100) + (i % 2 ? 9 : -9), r = 21 + (q - 150) * .03; s += `<circle cx="${num(x)}" cy="${num(q)}" r="${num(r + 4)}" fill="#1c4527"/>`; } for (let q = y0, i = 0; q < y1; q += 13, i++) { const x = b + dx * ((y - q) / 100) + (i % 2 ? 9 : -9); s += `<circle cx="${num(x - 4)}" cy="${num(q - 5)}" r="${num(16 + (q - 150) * .03)}" fill="${i % 3 ? '#2f7038' : '#3b8443'}"/>`; if (i % 3 === 1) s += `<circle cx="${num(x + 6)}" cy="${num(q)}" r="4" fill="#ff8fb8"/>`; } return s; };
  return `<ellipse cx="${b}" cy="${y + 8}" rx="40" ry="8" opacity=".14"/>` + blob(122, y - 34, 16) + `<path d="M${b + 13} ${y - 12}V${y - 112}" ${ink(15)}/><path d="M${b + 13} ${y - 12}V${y - 112}" stroke="#b9793f" stroke-width="7"/>` + blob(y + 48, 404, 16);
}
// Vorderer Pfosten und Rosenbogen, 80 × 160, Wegmitte bei (40, 136)
export const torVorne = `<svg viewBox="0 0 80 160" aria-hidden="true"><path d="M27 156V38" ${ink(17)}/><path d="M27 156V38" stroke="#c98b4b" stroke-width="8"/><g fill="#1c4527">${[[24, 34], [34, 26], [45, 22], [55, 24], [16, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join('')}</g><g fill="#3b8443">${[[22, 32], [33, 23], [44, 19], [54, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g><g fill="#ff8fb8">${[[18, 38], [31, 18], [42, 28], [56, 17], [27, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500"/>`).join('')}</g></svg>`;
// Gartentor von der Seite: zu versperrt es den Weg, offen liegt es daneben. k: 0 zu, 1 offen. Angel beim hinteren Pfosten (53, 124)
export function torBlatt(k) {
  const a = k * Math.PI / 2, ex = 53 - 26 * Math.cos(a) + 46 * Math.sin(a), ey = 124 + 30 * Math.cos(a) - 2 * Math.sin(a);
  return [0, 1, 2, 3, 4].map(i => { const t = (i + .5) / 5, x = 53 + (ex - 53) * t, y = 124 + (ey - 124) * t, w = 3.4; return `M${num(x - w)} ${num(y)}V${num(y - 46)}L${num(x)} ${num(y - 52)}L${num(x + w)} ${num(y - 46)}V${num(y)}Z`; }).join('') + `M53 90L${num(ex)} ${num(ey - 34)}M53 108L${num(ex)} ${num(ey - 14)}`;
}
// Schlucht mit Seilbahn
function gorge(b, ya, yb) {
  const top = 176, seil = (ya + yb) / 2 - 124;
  const mast = (x, y) => `<path d="M${x - 9} ${y + 4}L${x} ${seil - 6}L${x + 9} ${y + 4}M${x - 6} ${y - 34}H${x + 6}M${x - 4} ${y - 72}H${x + 4}" ${ink(9)} fill="none"/><path d="M${x - 9} ${y + 4}L${x} ${seil - 6}L${x + 9} ${y + 4}M${x - 6} ${y - 34}H${x + 6}M${x - 4} ${y - 72}H${x + 4}" stroke="#e8402a" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M${x - 17} ${seil - 8}H${x + 17}" ${ink(11)}/><circle cx="${x - 11}" cy="${seil - 3}" r="5" fill="#b9c4cc" ${ink(3)}/><circle cx="${x + 11}" cy="${seil - 3}" r="5" fill="#b9c4cc" ${ink(3)}/>`;
  const deck = (x, y, f) => `<path d="M${x - 24} ${y - 6}H${x + 24}V${y + 8}H${x - 24}Z" fill="#c98b4b" ${ink(4)}/><path d="M${x + 16 * f} ${y + 8}V${y + 34}M${x - 8 * f} ${y + 8}V${y + 26}" ${ink(5)}/>`;
  return `<path d="M${b - 40} ${top}L${b - 50} 236L${b - 42} 300L${b - 56} 404H${b + 58}L${b + 44} 320L${b + 52} 250L${b + 38} ${top}Z" fill="#5a6470" ${ink(5)}/><path d="M${b - 22} ${top}L${b - 30} 250L${b - 20} 320L${b - 30} 404H${b + 32}L${b + 20} 310L${b + 30} 240L${b + 20} ${top}Z" fill="#2c3946"/><path d="M${b - 6} 214Q${b - 12} 280 ${b - 4} 330T${b - 10} 404H${b + 14}Q${b + 4} 350 ${b + 10} 300T${b + 4} 214Z" fill="#6fc3ea"/><path d="M${b} 236V290M${b + 3} 318V372" stroke="#dff4ff" stroke-width="3" stroke-linecap="round"/><path d="M${b - 44} 228l12 12M${b - 40} 316l10 -14M${b + 44} 270l-12 12M${b + 40} 352l-10 -14" stroke="#39434e" stroke-width="4" stroke-linecap="round"/>`
    + deck(b - 60, ya, 1) + deck(b + 60, yb, -1) + mast(b - 84, ya) + mast(b + 84, yb) + `<path d="M${b - 84} ${seil - 8}Q${b} ${seil + 2} ${b + 84} ${seil - 8}" stroke="${INK}" stroke-width="3" fill="none"/>`;
}
// Gondel 84 × 130, Boden bei y = 122. Durchs Fenster sieht man den Zwerg
export const gondel = `<svg viewBox="0 0 84 130" aria-hidden="true"><path d="M42 2V22" ${ink(8)}/><path d="M42 2V22" stroke="#b9c4cc" stroke-width="3"/><path d="M9 24H75V122H9Z" fill="#cfeefb" opacity=".28"/><path d="M12 26V120M72 26V120M42 26V34" ${ink(9)}/><path d="M12 26V120M72 26V120" stroke="#e8402a" stroke-width="4"/><path d="M8 96H76V116Q76 124 68 124H16Q8 124 8 116Z" fill="#e8402a" ${ink(5)}/><path d="M37 101h10v5h5v9h-5v5h-10v-5h-5v-9h5Z" fill="#fff"/><path d="M4 28Q42 12 80 28Z" fill="#fffdf6" ${ink(5)}/></svg>`;
// Berg mit Tunnel: links hinein, rechts hinaus
const PORTAL = 'M-28 0V-62Q-28 -96 0 -96Q28 -96 28 -62V0Z';
function berg(b, ya, yb) {
  const p = (x, y) => `<g transform="translate(${x} ${num(y + 9)})"><path d="M-38 2V-64Q-38 -108 0 -108Q38 -108 38 -64V2Z" fill="#a9aea4" ${ink(5)}/><path d="${PORTAL}" fill="#14191a" ${ink(4)}/></g>`;
  return `<path d="M${b - 128} 404L${b - 108} 300L${b - 112} 214L${b - 76} 128L${b - 48} 100L${b - 18} 34L${b + 14} 64L${b + 34} 46L${b + 70} 122L${b + 104} 178L${b + 110} 290L${b + 126} 404Z" fill="#77837f" ${ink(6)}/><path d="M${b - 18} 34L${b + 14} 64L${b + 34} 46L${b + 70} 122L${b + 104} 178L${b + 110} 290L${b + 126} 404H${b + 20}L${b + 34} 280L${b + 4} 190L${b + 16} 110Z" fill="#667270"/><path d="M${b - 18} 34L${b + 14} 64L${b + 34} 46L${b + 50} 80L${b + 32} 92L${b + 20} 80L${b + 2} 104L${b - 16} 84L${b - 36} 98L${b - 48} 100Z" fill="#eef3f2"/><path d="M${b - 88} 180l16 10M${b - 14} 250l-14 18M${b + 6} 330l18 -8M${b - 80} 346l20 10M${b + 82} 340l14 14" stroke="#4d5855" stroke-width="5" stroke-linecap="round"/>`
    + p(b - 62, ya) + p(b + 62, yb) + `<g transform="translate(${b} 178)"><path d="M-10 -30H10V-10H30V10H10V30H-10V10H-30V-10H-10Z" transform="scale(.55)" fill="#fff" stroke="#e8402a" stroke-width="16" paint-order="stroke"/></g>`;
}
// Panzertor in einem Portal, 64 × 104. k: 0 zu, 1 offen (nach oben gefahren)
export const panzertor = id => `<svg viewBox="-32 -100 64 104" aria-hidden="true"><defs><clipPath id="${id}"><path d="${PORTAL}"/></clipPath></defs><g clip-path="url(#${id})"><g data-tor><path d="M-30 -98H30V0H-30Z" fill="#5d6b3a"/><path d="M0 -98V0M-30 -66H30M-30 -34H30" stroke="${INK}" stroke-width="3.500"/><path d="M-30 -14H30V0H-30Z" fill="#ffc233"/><path d="M-30 0l14 -14M-10 0l14 -14M10 0l14 -14" stroke="${INK}" stroke-width="6"/><circle cx="-10" cy="-50" r="5" fill="#ffc233" ${ink(3)}/><circle cx="10" cy="-50" r="5" fill="#ffc233" ${ink(3)}/></g></g></svg>`;

/* ---------- Orte der Endgegner ---------- */
// Nest einer Königin, 160 × 60, Boden bei (80, 40). Liegt als Einzelteil über dem Weg
export function nest(w) {
  const c = [['#8a5a35', '#c98b4b', '#8ccb5e'], ['#3a2f66', '#6f5fae', '#4a8f7a'], ['#5f93b4', '#dff1fb', '#a8dcf0']][w - 1];
  return `<svg viewBox="-80 -40 160 60" aria-hidden="true"><ellipse cy="8" rx="62" ry="10" opacity=".2"/><path d="M-60 -2Q-46 -20 -30 -12Q-20 -26 0 -18Q22 -28 32 -12Q50 -20 60 -2Q50 18 0 18T-60 -2Z" fill="${c[0]}" ${ink(4.5)}/><path d="M-46 0Q-20 -10 0 -4T46 0M-34 9Q0 0 34 9" stroke="${c[1]}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-60 -2Q-74 -24 -52 -30Q-50 -12 -40 -8ZM60 -2Q74 -24 52 -30Q50 -12 40 -8Z" fill="${c[2]}" ${ink(4)}/></svg>`;
}
const hauptquartier = (x, y) => bunker(x + 14, y + 4, 1.35);

/* ---------- Lagerplätze am unteren Rand ---------- */
// Je Platz stehende Teile (s) und bewegte (live): [Art, x, y, Angabe]. Ein Platz ist höchstens 104 breit und liegt zwischen zwei Beeten
const wache = (x, y, o = {}) => ['wache', x, y, o];
const laterne = (x, y = 372) => `<g transform="translate(${x} ${y})"><circle cy="-46" r="46" fill="#ffd56e" opacity=".16"/><circle cy="-46" r="27" fill="#ffd56e" opacity=".22"/><path d="M0 0V-32" stroke="#10202c" stroke-width="6"/><rect x="-12" y="-62" width="24" height="31" rx="4" fill="#ffd56e" stroke="#10202c" stroke-width="5"/><path d="M-15 -64H15" stroke="#10202c" stroke-width="7" stroke-linecap="round"/></g>`;
const fels = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-30 0Q-32 -24 -10 -28Q16 -34 28 0Z" fill="#8d979f"/><path d="M-20 -14Q-12 -25 2 -24" stroke="#c5ced4" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
const sperre = (x, y) => `<g transform="translate(${x} ${y})" ${ink(4)}>${[-26, 0, 26].map(a => `<path d="M${a - 11} 0L${a} -30L${a + 11} 0Z" fill="#b7bcb2"/>`).join('')}</g>`;
const kessel = (x, y) => `<g transform="translate(${x} ${y})" ${ink(4)}><path d="M-24 -20H24V-44H-24Z" fill="#5d6b3a"/><path d="M-28 -46H28" stroke-width="9"/><path d="M14 -48V-66H24V-48" fill="#8a97a3"/><circle cx="-13" cy="-9" r="10" fill="#8a5a35"/><circle cx="13" cy="-9" r="10" fill="#8a5a35"/><path d="M-24 -30L-44 -14" stroke-width="5"/></g>`;
const turm = (x, y) => `<g transform="translate(${x} ${y})" ${ink(4)}><path d="M-16 0L-9 -52M16 0L9 -52M-14 -14L11 -36M14 -14L-11 -36" fill="none"/><path d="M-17 -60H17V-50H-17Z" fill="#8a5a35"/></g>`;
const kisten = (x, y) => `<g transform="translate(${x} ${y})" ${ink(4)}><rect x="-26" y="-24" width="30" height="24" rx="3" fill="#8f9f5c"/><rect x="6" y="-22" width="26" height="22" rx="3" fill="#c98b4b"/><rect x="-14" y="-46" width="28" height="22" rx="3" fill="#c98b4b"/><path d="M-26 -12H4M6 -11H32M-14 -35H14" stroke-width="2.500"/></g>`;
const kohl = `<g transform="translate(0 6)">${cabbage(0, 0, 1.55)}</g>`;
const PLACES = {
  1: [
    x => ({ s: zelt(x - 14, 386, .33), live: [wache(x + 38, 387)] }),
    x => ({ s: sunflower(x - 26, 388, .56) + sunflower(x + 4, 388, .44) + pumpkin(x + 34, 384, .62) }),
    x => ({ s: wachhaus(x - 18, 387, .36), live: [wache(x + 20, 388, { tool: '' })] }),
    x => ({ s: sandbags(x, 387, .3, 4, 2), live: [wache(x + 2, 371, { tool: 'spaten' })] }),
    x => ({ s: plakat(x - 18, 336, .27, kohl, 'DEIN SALAT', 'BRAUCHT DICH'), live: [wache(x + 24, 388, { tool: 'kelle' })] }),
    x => ({ s: carrotTop(x - 34, 384, .8) + sunflower(x + 24, 388, .56) + cabbage(x - 8, 382, .6) }),
  ],
  2: [
    x => ({ s: laterne(x - 22), live: [wache(x + 18, 388), ['funken', x + 30, 330]] }),
    x => ({ s: tree(x + 6, 392, .5, ['#1d4a4a', '#2a6058', '#143a3f']), live: [['eule', x + 8, 352]] }),
    x => ({ s: zelt(x - 6, 386, .33, '#54406b') + laterne(x + 42, 388), live: [['funken', x - 6, 326]] }),
    x => ({ s: laterne(x + 24) + kisten(x - 20, 388), live: [['funken', x - 20, 316]] }),
  ],
  3: [
    x => ({ s: fels(x + 34, 387), live: [['kuh', x - 6, 388]] }),
    x => ({ s: fir(x - 26, 388, .62) + fir(x + 6, 388, .48), live: [wache(x + 36, 388, { tool: 'spaten' })] }),
    x => ({ s: zelt(x - 12, 386, .33), live: [wache(x + 40, 387)] }),
    x => ({ s: fels(x - 24, 386) + fir(x + 24, 388, .6) }),
  ],
  4: [
    x => ({ s: kessel(x - 14, 387), live: [['rauch', x + 5, 322], wache(x + 32, 388, { tool: 'kelle' })] }),
    x => ({ s: turm(x + 4, 387) + sandbags(x + 4, 390, .22, 4, 2), live: [['licht', x + 4, 328]] }),
    x => ({ s: wachhaus(x - 18, 387, .36), live: [wache(x + 20, 388, { tool: '' })] }),
    x => ({ s: bunker(x - 4, 387, .72), live: [['blinker', x - 4, 338]] }),
    x => ({ s: sperre(x, 384) }),
  ],
};
function places(M) {
  const out = [];
  for (const { w, x0, idx } of M.worlds) {
    const xs = [x0 + 214, ...idx.slice(0, -1).map(i => M.nodes[i].x + STEP / 2)];
    if (w === 1) xs.unshift(x0 + 100);
    xs.forEach((x, i) => out.push({ live: [], ...PLACES[w][i % PLACES[w].length](x) }));
  }
  return out;
}

/* ---------- Bewegtes ---------- */
// Häuschen im Hintergrund, bei jedem raucht der Kamin
const huts = M => M.worlds.slice(0, 3).flatMap(({ w, x0, x1 }) => { const l = []; for (let x = x0 + 150, i = 0; x < x1 - 150; x += 276, i++) l.push({ w, i, x }); return l; });
// Alles, was auf der Karte lebt: { k: Art, x, y, o: Angaben }
export function live(M) {
  const [A, B, C, E] = M.worlds, l = [], add = (k, x, y, o = {}) => l.push({ k, x, y, o });
  for (let x = A.x0 + 130, i = 0; x < A.x1 - 160; x += 330, i++) add('wolke', x, 58 + i % 2 * 26, { i });
  for (let x = C.x0 + 190, i = 0; x < C.x1 - 160; x += 260, i++) add('wolke', x, 50 + i % 2 * 22, { i });
  for (let x = E.x0 + 240, i = 1; x < E.x1 - 60; x += 360, i++) add('wolke', x, 60 + i % 2 * 20, { i });
  add('schnuppe', B.x0 + 330, 40); add('schnuppe', B.x0 + 760, 56, { i: 1 });
  for (const h of huts(M)) if (h.i % 2 === 0) add('rauch', h.x + 13, 116);
  add('lore', E.x0 + 420, 176);
  for (const p of places(M)) for (const [k, x, y, o] of p.live) add(k, x, y, o);
  return l;
}
export const LIVE = {
  // [Breite, Höhe, Bild], der Ankerpunkt liegt unten in der Mitte
  wolke: () => [110, 56, `<svg viewBox="-55 -40 110 56"><g class="zieh">${cloud(0, 0, .55, .88)}</g></svg>`],
  rauch: () => [30, 46, `<svg viewBox="-15 -46 30 46">${[0, 1, 2].map(i => `<circle class="puff p${i}" cy="-5" r="5.500" fill="#fff" opacity="0"/>`).join('')}</svg>`],
  wache: o => [54, 72, `<svg viewBox="-27 -66 54 72" class="ruht">${zwerg(0, 0, .42, { tool: o.tool ?? 'rechen' })}</svg><svg viewBox="-27 -66 54 72" class="gruesst">${zwerg(0, 0, .42, { tool: o.tool ?? 'rechen', gruss: true })}</svg>`],
  kuh: () => [76, 56, `<svg viewBox="-38 -52 76 56"><g ${ink(3.4)}><path class="schwanz" d="M27 -34Q38 -28 33 -12" fill="none"/><path d="M-14 -14V0M-6 -14V0M14 -14V0M22 -14V0" stroke-width="7"/><path d="M-20 -36Q4 -44 28 -36Q32 -20 26 -12H-16Q-22 -22 -20 -36Z" fill="#fffdf6"/><path d="M2 -39Q14 -42 20 -34Q16 -24 6 -26Q-2 -32 2 -39ZM-12 -20Q-4 -24 -2 -13H-14Z" fill="#6b4426" stroke="none"/><path d="M8 -12Q12 -5 17 -12Z" fill="#ffb3a8"/><g class="kopf"><path d="M-30 -46Q-34 -52 -28 -52M-18 -46Q-14 -52 -19 -52" fill="none"/><path d="M-33 -44H-15L-17 -24Q-24 -18 -31 -24Z" fill="#fffdf6"/><path d="M-32 -30Q-24 -34 -16 -30L-17 -24Q-24 -18 -31 -24Z" fill="#ffb3a8"/><circle cx="-28" cy="-38" r="1.600" fill="${INK}" stroke="none"/><circle cx="-20" cy="-38" r="1.600" fill="${INK}" stroke="none"/><path d="M-29 -16H-19L-17 -7H-31Z" fill="#ffc233"/></g></g></svg>`],
  eule: () => [30, 34, `<svg viewBox="-15 -32 30 34"><g ${ink(3)}><path d="M-11 -4Q-14 -28 -9 -28L-5 -24H5L9 -28Q14 -28 11 -4Q0 4 -11 -4Z" fill="#8a6a4a"/><g class="zu"><circle cx="-5" cy="-17" r="5" fill="#ffd56e"/><circle cx="5" cy="-17" r="5" fill="#ffd56e"/><circle cx="-5" cy="-17" r="1.800" fill="${INK}" stroke="none"/><circle cx="5" cy="-17" r="1.800" fill="${INK}" stroke="none"/></g><path d="M-1.500 -12H1.500L0 -9Z" fill="#ffc233" stroke-width="1.500"/></g></svg>`],
  funken: () => [80, 60, [0, 1, 2].map(i => `<i class="funke f${i}"></i>`).join('')],
  schnuppe: () => [120, 40, '<i class="schnuppe"></i>'],
  licht: () => [150, 130, `<svg viewBox="-75 -112 150 130"><g class="kegel"><path d="M0 0L-24 -108H24Z" fill="#fff3b8" opacity=".34"/><path d="M0 0L-12 -108H12Z" fill="#fff3b8" opacity=".3"/></g><g ${ink(3.6)}><path d="M-8 12V2H8V12Z" fill="#5d6b3a"/><circle r="9" fill="#ffe27a"/></g></svg>`],
  blinker: () => [24, 24, `<svg viewBox="-12 -18 24 24"><circle class="rot" cy="-8" r="10" fill="#ff5a3c"/><path d="M-5 -2Q-5 -13 0 -13T5 -2Z" fill="#e8402a" ${ink(3)}/></svg>`],
  lore: () => [64, 40, `<svg viewBox="-32 -36 64 40"><g class="rollt" ${ink(3.6)}><path d="M-24 -26H24L18 -7H-18Z" fill="#8a97a3"/><path d="M-20 -27Q-10 -38 0 -29Q10 -38 20 -27Z" fill="#8ccb5e"/><circle cx="-11" cy="-3" r="5" fill="#5d6b3a"/><circle cx="11" cy="-3" r="5" fill="#5d6b3a"/></g></svg>`],
};
// Banner der Gegenseite, 50 × 70. Es fällt, sobald das Level geschafft ist
export const banner = w => `<svg viewBox="-6 -66 50 70" aria-hidden="true"><path d="M0 2V-62" ${ink(6)}/><g class="weht"><path d="M2 -62H38L31 -50L38 -38H2Z" fill="${['#7a43b8', '#2c2f6e', '#4a9ac4', '#5d6b3a'][w - 1]}" ${ink(3.4)}/><path d="M22 -50a5 5 0 1 0 -5 5q-9 0 -9 -7a10 10 0 0 1 20 0" fill="none" stroke="#ffe2ad" stroke-width="2.600" stroke-linecap="round"/></g></svg>`;
export const FAHNE = `<svg viewBox="-6 -40 36 44" aria-hidden="true"><path d="M0 2V-36" ${ink(6)}/><path d="M0 2V-36" stroke="#e9dcc2" stroke-width="2.500"/><g class="weht"><path d="M2 -36Q9 -40 15 -36T27 -36V-18Q21 -14 15 -18T2 -18Z" fill="#e8402a" ${ink(2.6)}/><path d="M12.500 -33h4v4h4v4h-4v4h-4v-4h-4v-4h4Z" fill="#fff"/></g></svg>`;

/* ---------- Die ganze Landschaft ---------- */
// reached: x, bis wohin der Weg hell ist
export function mapSvg(M, reached) {
  const [A, B, C, E] = M.worlds, W = M.W, pc = x => num(x / W * 100) + '%', y = x => num(pathY(M, x));
  const stops = l => l.map(([x, c]) => `<stop offset="${pc(x)}" stop-color="${c}"/>`).join('');
  // Himmel: Abendsonne vor der Nacht, Morgensonne vor der Alp
  const sky = stops([[B.x0 - 230, '#6cc4ea'], [B.x0 - 30, '#7f8fd0'], [B.x0 + 190, '#1c2560'], [C.x0 - 230, '#1c2560'], [C.x0 - 10, '#7f93d8'], [C.x0 + 190, '#58b4e8'], [E.x0 - 70, '#58b4e8'], [E.x0 + 70, '#9fb2ba']]);
  const sonne = (x, y, r, c, id) => `<circle cx="${x}" cy="${y}" r="${r * 5.6}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  // Boden: scharfer Wechsel, verdeckt von Hecke, Schlucht und Berg
  const land = (a, b, c, e, soft = 4) => stops([[B.x0 - 4, a], [B.x0 + 4, b], [C.x0 - soft, b], [C.x0 + soft, c], [E.x0 - 4, c], [E.x0 + 4, e]]);
  const hills = (h, amp, step, col) => { let d = `M0 ${H}V${h}`; for (let x = 0, i = 0; x < W; x += step, i++) d += `Q${x + step / 2} ${h - (i % 2 ? amp : amp * .35)} ${Math.min(W, x + step)} ${h}`; return `<path d="${d}V${H}Z" fill="${col}"/>`; };
  const gate = M.gates, nightTree = ['#1d4a4a', '#2a6058', '#143a3f'], full = pathLine(M, -40, M.nodes.at(-1).x + 40), done = pathLine(M, -40, reached);
  const kamin = h => `<path d="M${h.x + 8} 136V118H${h.x + 18}V136Z" fill="#8a4a2c"/><path d="M${h.x + 5} 118H${h.x + 21}" stroke="#5b2f1d" stroke-width="5" stroke-linecap="round"/>`;
  const last = M.nodes.at(-1);
  return `<svg class="land" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
<linearGradient id="mS">${sky}</linearGradient><linearGradient id="mG">${land('#7fc04b', '#24524c', '#86c652', '#8f9a7c')}</linearGradient><linearGradient id="mB">${land('#61a744', '#183f42', '#69b046', '#6b7a5c', 90)}</linearGradient><linearGradient id="mF">${land('#438a36', '#0f2c33', '#4a9140', '#4c5843')}</linearGradient>
${[['mA', '#ff9a4a'], ['mM', '#ffb48a']].map(([id, c]) => `<radialGradient id="${id}"><stop offset=".18" stop-color="${c}" stop-opacity=".85"/><stop offset=".5" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
<linearGradient id="mL" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#mS)"/><rect width="${W}" height="150" fill="url(#mL)"/>
${sonne(B.x0 - 110, 128, 34, '#ffe08a', 'mA')}${sonne(C.x0 + 40, 130, 30, '#fff0b8', 'mM')}
${each(B.x0 + 90, B.x1 - 130, 31, (x, i) => `<circle cx="${x}" cy="${14 + i * 47 % 92}" r="${1.2 + i % 3 * .6}" fill="#fff6cf"/>`)}
<path transform="translate(${B.x0 + 560} 62)" d="M8 -29A30 30 0 1 0 29 8A24 24 0 0 1 8 -29Z" fill="#fff3c4"/>
${peaks([[A.x0 + 260, 60, 110], [A.x0 + 420, 76, 130], [A.x0 + 800, 56, 110], [A.x0 + 1080, 70, 120], [A.x0 + 1250, 58, 110]], 160, '#9cc9dd', '#f4fbff', '#8cbcd3')}
${peaks([[C.x0 + 200, 96, 110], [C.x0 + 340, 132, 130], [C.x0 + 500, 108, 120], [C.x0 + 660, 138, 135], [C.x0 + 830, 112, 120], [C.x0 + 960, 92, 110]], 172, '#7f9fba', '#fff', '#6c8dab')}
${peaks([[E.x0 + 160, 120, 120], [E.x0 + 330, 150, 150], [E.x0 + 520, 128, 130], [E.x0 + 710, 156, 150], [E.x0 + 900, 132, 130], [E.x0 + 1040, 104, 110]], 176, '#77837f', '#eef3f2', '#667270')}
${hills(152, 26, 210, 'url(#mB)')}
${each(48, A.x1 - 60, 92, (x, i) => i % 3 === 1 ? '' : tree(x, 168 + i % 2 * 5, .48 + i % 2 * .1))}
${each(B.x0 + 60, B.x1 - 60, 96, (x, i) => i % 3 === 1 ? '' : tree(x, 169, .52, nightTree))}
${each(C.x0 + 60, C.x1 - 130, 78, (x, i) => i % 4 === 2 ? '' : fir(x, 170 + i % 2 * 5, .5 + i % 3 * .08))}
${huts(M).map(h => kamin(h) + hut(h.x, 172, .42, h.w === 1 ? ['#c4532f', '#3f78a8', '#d8a13c'][h.i % 3] : h.w === 2 ? '#54406b' : '#8a5a35', h.w === 2)).join('')}
${each(E.x0 + 160, E.x1 - 30, 118, (x, i) => i % 2 ? fir(x, 172, .5, ['#3d5646', '#4d6a57']) : i % 4 ? flag(x, 172, .62) : bunker(x, 178, .62))}
${fence(0, A.x1 - 20, 180, 19)}${fence(B.x0 + 24, B.x1 - 46, 180, 19, '#6a7f9a', '#4b5f7c')}
<path d="M0 178H${W}V${H}H0Z" fill="url(#mG)"/>
<path d="M${E.x0 + 116} 184H${W}M${E.x0 + 116} 178H${W}" stroke="#4d5855" stroke-width="2.500"/><path d="M${E.x0 + 120} 181H${W}" stroke="#6b4426" stroke-width="10" stroke-dasharray="4 10"/>
${gorge(C.x0, y(gate[1].a), y(gate[1].b))}${berg(E.x0, y(gate[2].a), y(gate[2].b))}
<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${full}" stroke="#000" opacity=".16" stroke-width="34" transform="translate(0 5)"/><path d="${full}" stroke="#a98a5f" stroke-width="30"/><path d="${full}" stroke="#c9ab7c" stroke-width="22"/><path d="${done}" stroke="#f7dfae" stroke-width="22"/></g>
${hedge(B.x0, y(gate[0].x))}
${hauptquartier(last.x + 84, last.y - 12)}${places(M).map(p => p.s).join('')}
<path d="M0 386Q${W / 4} 376 ${W / 2} 386T${W} 385V${H}H0Z" fill="url(#mF)"/>
${grass(0, W, 388, 'url(#mF)', 40, 13)}</svg>`;
}
