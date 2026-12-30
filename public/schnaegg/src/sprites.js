// Alle Figuren als Canvas-Zeichnungen mit Tintenkontur, im Stil des App-Icons.
// Jede Funktion bekommt den Kontext X, die Mitte (x, y) und die Feldgrösse s. Intern wird auf 60 px normiert.

import { BOSSES } from './config.js';
export const INK = '#2b1a12';
export function circ(X, x, y, r) { X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill(); }
export function ell(X, x, y, rx, ry) { X.beginPath(); X.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); X.fill(); }
export function rr(X, x, y, w, h, r) { X.beginPath(); if (X.roundRect) X.roundRect(x, y, w, h, r); else X.rect(x, y, w, h); X.fill(); }
export function bar(X, x, y, w, f, col) {
  X.fillStyle = INK; rr(X, x - 1.5, y - 1.5, w + 3, 8, 4);
  X.fillStyle = col; rr(X, x, y, Math.max(3, w * Math.max(0, Math.min(1, f))), 5, 2.5);
}

/* ---------- Werkzeuge ---------- */
const paths = new Map(); // SVG-Pfade werden nur einmal geparst
const path = d => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
// Fläche mit Kontur (lw 0 = ohne Kontur, fill null = nur Kontur)
export function ink(X, d, fill, lw = 2.6) {
  const p = path(d); X.lineJoin = X.lineCap = 'round';
  if (fill) { X.fillStyle = fill; X.fill(p); }
  if (lw) { X.strokeStyle = INK; X.lineWidth = lw; X.stroke(p); }
}
export function line(X, d, col, lw) { X.lineJoin = X.lineCap = 'round'; X.strokeStyle = col; X.lineWidth = lw; X.stroke(path(d)); }
export function dot(X, x, y, r, fill, lw = 2.4) {
  X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fillStyle = fill; X.fill();
  if (lw) { X.strokeStyle = INK; X.lineWidth = lw; X.stroke(); }
}
export const shadow = (X, x, y, rx, ry) => { X.fillStyle = 'rgba(20,24,10,.24)'; ell(X, x, y, rx, ry); };
export function star(X, x, y, k) {
  X.save(); X.translate(x, y); X.scale(k, k);
  ink(X, 'M0 -5L1.5 -1.7L5 -1.4L2.4 1L3.2 4.6L0 2.7L-3.2 4.6L-2.4 1L-5 -1.4L-1.5 -1.7Z', '#ffc233', 2.2);
  X.restore();
}

/* ---------- Helfer ---------- */
// Stufe 1 bis 3, danach die Zwerge aus Rezepten: Gift, Feuer, Bier, Alphorn
const COAT = ['#3472d6', '#7a43cc', '#c93560', '#4f9d36', '#3a3440', '#8a5a2b', '#c9302a', '#1f9d9a', '#5a2a3a'], COAT_D = ['#2458ad', '#5a2ca3', '#9c2147', '#377326', '#25212b', '#68421d', '#97201b', '#147573', '#3f1b28'];
const HAT = ['#e8402a', '#31a35e', '#ffc233', '#8a4fc4', '#ff8a1f', '#fffdf6', '#2f2a26', '#ffc233', '#ffc233'], HAT_L = ['#ff8a75', '#7fdb9c', '#fff0b8', '#c79af0', '#ffd56e', '#ffffff', '#6a5f56', '#fff0b8', '#fff0b8'], BRIM = ['#ffc233', '#ffc233', '#e8402a', '#a6e05c', '#e8402a', '#f5a81c', '#ffc233', '#1f9d9a', '#e8402a'];
const LOOK = { giftzwerg: 3, feuerzwerg: 4, braumeister: 5, alphorn: 6, flink: 7, wucht: 8 };
// Ball aus dem Boden formen: [Fortschritt, Bücken, Hand x, Hand y]. Werfen, bücken, Dreck nehmen, aufstehen, kneten, bereit halten
const DIG = [[0, 0.14, 22, -15], [0.06, 0.2, 26, -6], [0.14, 0, 21, 8], [0.32, 1, 24, 19], [0.38, 1, 21, 21], [0.46, 1, 26, 20], [0.6, 0, 21, 9], [0.86, 0, 21, 9], [1, -0.12, 21, -7]];
// Eigene Abläufe nach Aussehen (LOOK). 3: Nessel pflücken, ins Fläschchen, schütteln. 4: Stecken holen, an der Mütze anzünden. 5: Flasche holen, aus dem Krug füllen
const THROW = DIG.slice(0, 3), PREP = {
  3: [...THROW, [0.3, 1, 24, 18], [0.38, 1, 24, 18], [0.54, 0, 21, -4], [0.62, 0, 21, -4], [0.68, 0, 21, 11], [0.88, 0, 21, 11], [1, -0.12, 21, -7]],
  4: [...THROW, [0.3, 1, 24, 18], [0.38, 1, 24, 18], [0.54, 0, 23, 0], [0.66, -0.1, 25, -20], [0.8, -0.1, 25, -20], [1, -0.12, 22, -6]],
  5: [...THROW, [0.3, 1, 24, 16], [0.38, 1, 24, 16], [0.52, 0, 19, 13], [0.84, 0, 19, 13], [1, -0.12, 21, -7]],
};
const mix = (a, b, k) => a + (b - a) * k, span = (q, a, b) => Math.max(0, Math.min(1, (q - a) / (b - a)));
function prepPose(q, T = DIG) {
  let i = 1; while (i < T.length - 1 && q > T[i][0]) i++;
  const A = T[i - 1], B = T[i], u = span(q, A[0], B[0]), k = u * u * (3 - 2 * u);
  return { q, bend: mix(A[1], B[1], k), x: mix(A[2], B[2], k), y: mix(A[3], B[3], k), knead: Math.min(span(q, 0.56, 0.64), 1 - span(q, 0.84, 0.9)), ball: q < 0.36 ? 0 : 0.35 + 0.3 * span(q, 0.36, 0.46) + 0.35 * span(q, 0.6, 0.84) };
}
function limb(X, x0, y0, x1, y1, col) { // ohne Path2D, denn die Punkte ändern sich in jedem Bild
  X.lineCap = 'round'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1);
  X.strokeStyle = INK; X.lineWidth = 10.5; X.stroke(); X.strokeStyle = col; X.lineWidth = 5.6; X.stroke();
}
// Krümel und Mulde am Boden
function crumbs(X, q, [a, b]) {
  const m = Math.min(span(q, 0.28, 0.36), 1 - span(q, 0.6, 0.75));
  if (m > 0) { X.fillStyle = INK; ell(X, 24, 24.5, 9.5 * m, 3.4 * m); X.fillStyle = a; ell(X, 24, 24.3, 7.8 * m, 2.1 * m); }
  const k = span(q, 0.36, 0.6);
  if (k > 0 && k < 1) for (let i = 0; i < 6; i++) { X.fillStyle = i % 2 ? a : b; circ(X, 24 + (i - 2.5) * 5 * k, 22 - (34 + i % 3 * 12) * k * (1 - k), 1.9 - (i % 3) * 0.3); }
  if (q > 0.62 && q < 0.92) for (let i = 0; i < 3; i++) { const f = ((q - 0.62) * 9 + i / 3) % 1; X.fillStyle = i % 2 ? b : a; circ(X, 15 + i * 3.5, 13 + 11 * f * f, 1.4); }
}
// Fläschchen, Bierflasche und Fackel, in der Hand und im Flug. Der Griff liegt bei (0, 0). f: Füllung oder Flamme von 0 bis 1
function flask(X, f) {
  ink(X, 'M-2.4 -9V-4Q-6.500 -1 -6.500 3Q-6.500 8 0 8Q6.500 8 6.500 3Q6.500 -1 2.4 -4V-9Z', '#e4f7d0', 2.2);
  if (f > 0) { X.save(); X.globalAlpha *= f; ink(X, 'M-5.300 1.500H5.300Q6 6.800 0 6.800Q-6 6.800 -5.300 1.500Z', '#7bc043', 0); X.fillStyle = '#d8ffa0'; circ(X, -1.8, 4, 1.2); circ(X, 2, 3, 0.9); X.restore(); }
  ink(X, 'M-3 -12H3V-8.500H-3Z', '#b87f4a', 1.8);
}
function bottle(X, f) {
  ink(X, 'M-2 -14V-8Q-5 -6 -5 -2V7Q-5 9 -3 9H3Q5 9 5 7V-2Q5 -6 2 -8V-14Z', '#d9c7a0', 2.2);
  if (f > 0) { const y = mix(8, -8, f); X.save(); X.beginPath(); X.rect(-6, y, 12, 9 - y); X.clip(); ink(X, 'M-2 -14V-8Q-5 -6 -5 -2V7Q-5 9 -3 9H3Q5 9 5 7V-2Q5 -6 2 -8V-14Z', '#a8652a', 2.2); X.restore(); }
  ink(X, 'M-4.500 -1H4.500V5H-4.500Z', '#f2c14e', 1.4);
  if (f >= 1) ink(X, 'M-3 -13Q-4 -17 0 -17Q4 -17 3 -13Z', '#fffdf6', 1.8);
}
function torch(X, f) {
  ink(X, 'M-1.800 9L-2.400 -8H2.400L1.800 9Z', '#8a5a2b', 2.2); ink(X, 'M-3.600 -6V-12H3.600V-6Z', '#d8bd8e', 2);
  if (f > 0) { X.save(); X.translate(0, -10); X.scale(f, f); ink(X, 'M-5 0Q-7 -6 -2 -13Q-1 -9 1 -10Q2 -14 5 -16Q4 -11 6 -7Q7 -2 4 1Q0 3 -5 0Z', '#ff8a1f', 2.2); ink(X, 'M-2 0Q-4 -4 0 -8Q3 -4 2 0Q0 1.500 -2 0Z', '#ffe27a', 0); X.restore(); }
}
const ITEM = { gift: flask, flasche: bottle, feuer: torch };
const nettle = X => { X.save(); X.scale(0.42, 0.42); leaf(X, 0); X.restore(); };
const krug = X => { line(X, 'M5 -4H9V5H5', INK, 4.5); ink(X, 'M-6 -7H6V8Q0 10 -6 8Z', '#f5a81c', 2.2); ink(X, 'M-8 -6Q-9 -12 -3 -11Q1 -15 4 -11Q10 -10 7 -5Q0 -3 -8 -6Z', '#fffdf6', 2); };
const at = (X, x, y, a, k, f) => { if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(a); X.scale(k, k); f(X); X.restore(); };
// Was am Boden bereitliegt: Nesselstaude, Stecken oder Flaschenkiste
function supply(X, look, q) {
  const k = Math.min(span(q, 0.14, 0.26), 1 - span(q, 0.5, 0.62));
  at(X, 25, 24, 0, k, look === 3 ? X => { for (const a of [-0.7, 0.7, 0]) at(X, 0, 0, a, 1, nettle); }
    : look === 4 ? X => { line(X, 'M-9 0L9 -4M-8 -4L9 0', INK, 6); line(X, 'M-9 0L9 -4M-8 -4L9 0', '#8a5a2b', 2.6); }
      : X => { ink(X, 'M-6 -7V-13H-3V-7ZM3 -7V-13H6V-7Z', '#a8652a', 1.8); ink(X, 'M-10 -8H10V1H-10Z', '#d49c62', 2.2); line(X, 'M-9 -3.500H9', INK, 1.4); });
}
// Hand mit Fläschchen, Flasche oder Fackel, samt dem Handgriff davor
function handsAndItem(X, D, gx, gy, look) {
  const q = D.q, tilt = -D.bend * 0.5, hand = (x, y) => dot(X, x, y, 4, '#f6c79a');
  if (look === 3) {
    const shake = Math.min(span(q, 0.68, 0.72), 1 - span(q, 0.86, 0.9)), w = Math.sin(q * 110) * shake, up = q > 0.68, k = span(q, 0.42, 0.52);
    const x = up ? gx : 21, y = up ? gy + w * 3 : 11;
    at(X, x, y - 1, up ? w * 0.5 : 0, k, X => flask(X, span(q, 0.62, 0.72)));
    if (q > 0.36 && q < 0.66) at(X, up ? x : gx, gy + 2 + 11 * span(q, 0.6, 0.66), tilt, 1 - 0.6 * span(q, 0.6, 0.66), nettle);
    if (k > 0 && !up) hand(x - 5, y + 4);
    if (shake > 0) for (let i = 0; i < 4; i++) { const f = (q * 9 + i / 4) % 1; X.save(); X.globalAlpha *= 1 - f; X.fillStyle = i % 2 ? '#d8ffa0' : '#7bc043'; circ(X, x + (i - 1.5) * 4, y - 12 - f * 12, 1.8); X.restore(); }
    hand(up ? x + 3 : gx, up ? y + 4 : gy);
  } else if (look === 4) {
    const lean = Math.min(span(q, 0.56, 0.66), 1 - span(q, 0.8, 0.92)), fire = span(q, 0.7, 0.8);
    if (q > 0.36) at(X, gx, gy, tilt - 0.55 * lean + 0.15, 1, X => torch(X, fire * (1 + 0.12 * Math.sin(q * 80) * (q < 1 ? 1 : 0))));
    if (fire > 0 && q < 0.9) for (let i = 0; i < 4; i++) { const f = span(q, 0.7, 0.9); X.fillStyle = i % 2 ? '#ffe27a' : '#ff8a1f'; circ(X, 15 + (i - 1.5) * 9 * f, -42 - 12 * f + 16 * f * f, 1.8 * (1 - f)); }
    hand(gx, gy);
  } else {
    const pour = Math.min(span(q, 0.5, 0.58), 1 - span(q, 0.8, 0.86)), fill = span(q, 0.6, 0.78);
    at(X, -20, 12, 0, 1 - pour, krug); // sonst hängt der Krug am Gürtel
    if (q > 0.36) at(X, gx, gy - 2, tilt, 1, X => bottle(X, fill));
    if (fill > 0 && fill < 1) stream(X, gx, -7, gx, gy - 14);
    at(X, 29, -8, -1.25 * pour, pour, krug); if (pour > 0.5) hand(33, -5);
    hand(gx + 2, gy + 2);
  }
}
const stream = (X, x0, y0, x1, y1) => { X.lineCap = 'round'; X.strokeStyle = '#f5a81c'; X.lineWidth = 2.6; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); };
// Zeichen einer Geste neben dem Kopf: Schlaf, Pfeifen, Niesen. t in Sekunden, beim Niesen von 0 bis 1
function gestureFx(X, [k, t]) {
  if (k === 'tropf') { X.save(); X.globalAlpha *= 1 - t; X.fillStyle = '#d9f1ff'; for (let i = 0; i < 6; i++) circ(X, 10 + (12 + i % 3 * 6) * t, 2 + (i - 2.5) * 7 * t + 8 * t * t, 2.3 - i * 0.15); X.restore(); return; }
  for (let i = 0; i < 2; i++) {
    const f = (t - i * 0.7) / 1.4 % 1; if (t < i * 0.7) continue;
    X.save(); X.globalAlpha *= Math.min(1, f * 5, (1 - f) * 3); X.translate(17 + f * 7 + Math.sin(f * 7) * 2, -12 - f * 24); X.scale(0.7 + f * 0.5, 0.7 + f * 0.5);
    const d = k === 'zzz' ? 'M-4 -4H4L-4 4H4' : 'M-1 5V-6L6 -8V2'; line(X, d, INK, 5); line(X, d, '#fffdf6', 2);
    if (k === 'note') { dot(X, -3, 5, 2.6, '#fffdf6', 1.8); dot(X, 4, 2.5, 2.6, '#fffdf6', 1.8); }
    X.restore();
  }
}
// dig: { q: Fortschritt 0 bis 1, lvl, ammo }, fehlt bei allen, die nichts vorbereiten. I: Haltung beim Warten (idle.js) oder null
export function zwerg(X, x, y, s, lvl, th, dig, I) {
  const head = () => { if (I) { X.translate(1 + (I.hx || 0), 4 + (I.hy || 0)); X.rotate(I.hr || 0); if (I.zoom) X.scale(1 + 0.14 * I.zoom, 1 + 0.14 * I.zoom); X.translate(-1, -4); } };
  const helmet = () => { if (I) { X.translate(I.kx || 0, -14 + (I.ky || 0)); X.rotate(I.kr || 0); X.translate(0, 14); } };
  const D = dig && prepPose(dig.q, PREP[lvl]), look = D && (AMMO_COL[dig.ammo] || AMMO_COL.erde);
  const k = s / 60; X.save(); X.translate(x, y + 4 * k); X.scale(k, k);
  shadow(X, 0, 23, 20, 4.5);
  if (I) { X.translate(0, 22 - (I.hop || 0)); X.rotate(I.lean || 0); X.translate(0, -22); }
  if (D) { if (PREP[lvl]) supply(X, lvl, D.q); else crumbs(X, D.q, look); } else if (th) X.rotate(0.07);
  ink(X, 'M-13 17H-1V24H-16Q-17 18 -13 17ZM2 17H13Q17 18 17 24H2Z', '#6b3f22');
  let gx = 0, gy = 0;
  if (D) { // Oberkörper kippt nach vorn, die Hand bleibt an ihrem Ort über dem Boden
    const a = D.bend * 0.5, dx = D.x, dy = D.y - 2 * D.bend - 18; X.translate(0, 18 + 2 * D.bend); X.rotate(a); X.translate(0, -18);
    gx = dx * Math.cos(a) + dy * Math.sin(a); gy = dy * Math.cos(a) - dx * Math.sin(a) + 18;
  }
  const left = I?.hk > 0.03; // linke Hand unterwegs: Der Arm liegt dann vor dem Gesicht und kommt am Schluss
  if (!left) ink(X, 'M-10 2Q-23 5 -23 13Q-22 18 -17 17L-9 11Z', COAT_D[lvl]);
  ink(X, 'M-11 0Q-20 10 -18 20Q0 25 18 20Q20 10 11 0Z', COAT[lvl]);
  ink(X, 'M-18 14.5Q0 18.5 18 14.5L18 18Q0 22 -18 18Z', '#4a2a18', 1.6);
  ink(X, 'M-3 14.5H4V21H-3Z', '#ffc233', 2);
  if (D) limb(X, 10, 5, gx, gy, COAT[lvl]);
  else {
    const hy = th ? -15 : 8, hx = th ? 22 : 21, arm = `M10 5L${hx} ${hy}`;
    line(X, arm, INK, 10.5); line(X, arm, COAT[lvl], 5.6);
    if (th) dot(X, hx + 1, hy - 6, 4, '#8a5530');
    dot(X, hx, hy, 4.2, '#f6c79a');
  }
  X.save(); head();
  ink(X, 'M-12 -10Q-13 5 1 5Q14 5 13 -10Z', '#f6c79a');
  ink(X, 'M-13 -6Q-15 2 -9 6Q-6 12 1 14Q8 12 11 6Q16 2 14 -6Q10 -1 6 -1.5Q1 -3 -4 -1.5Q-10 -1 -13 -6Z', '#fffdf6', 2.4);
  line(X, 'M-4 5Q-3 9 0 11M7 4Q6 8 4 10', '#d8cebc', 1.6);
  X.save(); if (I?.front) X.translate(-2.4 * I.front, 0); // Augen und Nase in die Mitte: schaut zum Spieler
  if (I?.blush > 0.05) { X.save(); X.globalAlpha *= 0.6 * I.blush; X.fillStyle = '#f0735a'; ell(X, -6.5, -1.6, 2.8, 1.8); ell(X, 10.5, -1.6, 2.8, 1.8); X.restore(); }
  if (I?.smile > 0.3) { X.save(); X.globalAlpha *= Math.min(1, (I.smile - 0.3) * 2); line(X, 'M-2.500 4.500Q2.500 9.500 7.500 4.500', INK, 2.2); X.restore(); }
  if (I?.mouth > 0.06) { const m = I.mouth; X.fillStyle = INK; ell(X, 2.5, 4.6 + 2 * m, 2 + 2.4 * m, 0.8 + 4 * m); if (m > 0.35) { X.fillStyle = '#e0644e'; ell(X, 2.5, 5.8 + 3.2 * m, 2.4 * m, 1.6 * m); } }
  if (I?.joy) line(X, 'M-6 -5Q-3.500 -9 -1 -5M5 -5Q7.500 -9 10 -5', INK, 2.2);
  else if (I?.lid > 0.6) line(X, 'M-6 -6.500Q-3.500 -4 -1 -6.500M5 -6.500Q7.500 -4 10 -6.500', INK, 2.2);
  else {
    const ex = I?.ex || 0, ey = I?.ey || 0, q = 1 - (I?.lid || 0), g = 1 + 0.25 * (I?.wide || 0), eye = x => {
      X.fillStyle = INK; ell(X, x + ex, -6.5 + ey, 1.9 * g, 2.7 * q * g);
      if (q > 0.7) { X.fillStyle = '#fff'; circ(X, x + 0.6 + ex, -7.6 + ey, 0.8 * g); }
    };
    eye(-3.5); if (I?.wink) line(X, 'M5 -5Q7.500 -9 10 -5', INK, 2.2); else eye(7.5);
  }
  ink(X, 'M-1.7 -2A4.2 3.5 0 1 1 6.7 -2A4.2 3.5 0 1 1 -1.7 -2Z', '#f09a76', 2);
  X.restore(); helmet();
  // Stahlhelm mit Loch: Spitze und Rand der Mütze zeigen weiterhin Stufe und Art
  ink(X, 'M-8 -23Q-5 -36 6 -42Q12 -43 11 -37Q9 -31 11 -23Z', HAT[lvl]); line(X, 'M-2 -30Q0 -34 4 -37', HAT_L[lvl], 2.2);
  if (lvl === 2) { ink(X, 'M-12 -21Q-22 -22 -24 -32Q-13 -31 -10 -23Z', '#63b046', 2); ink(X, 'M13 -21Q22 -22 24 -31Q14 -31 11 -23Z', '#63b046', 2); }
  ink(X, 'M-15 -10Q-17 -28 0.5 -28.5Q18 -28 16 -10Q0 -16 -15 -10Z', '#6f7f42'); line(X, 'M-10 -18Q-8 -23 -3 -24.5', '#a7b56f', 2.4);
  line(X, 'M-14.5 -10Q0 -16 15.5 -10', INK, 7.6); line(X, 'M-14.5 -10Q0 -16 15.5 -10', BRIM[lvl], 3.4);
  if (lvl === 1 || lvl === 2) star(X, 4, -20, 0.95);
  X.restore(); X.save(); if (lvl === 4 || lvl > 6) { head(); helmet(); } // Schmuck, der an der Mütze sitzt
  if (lvl === 3) { // Kolben mit Nesselsud
    ink(X, 'M-21 8V2H-15V8L-10 18Q-9 23 -14 23H-22Q-27 23 -26 18Z', '#e4f7d0', 2.2); ink(X, 'M-22.500 14H-13.500L-11.500 19Q-11 21.500 -14 21.500H-22Q-25 21.500 -24.500 19Z', '#7bc043', 0);
    X.fillStyle = '#d8ffa0'; circ(X, -19, 18, 1.5); circ(X, -15.500, 16, 1.1);
  } else if (lvl === 4) { // Flamme auf der Mütze
    ink(X, 'M8 -31Q0 -37 5 -46Q7 -42 9 -43Q10 -50 15 -53Q14 -46 18 -42Q21 -35 15 -31Q11 -29 8 -31Z', '#ff8a1f', 2.4); ink(X, 'M10 -33Q7 -37 11 -42Q15 -38 14 -34Q12 -31.500 10 -33Z', '#ffe27a', 0);
  } else if (lvl === 5) { // Bierkrug in der Hand
    if (!th && !D) { line(X, 'M25 4H29V13H25', INK, 4.5); ink(X, 'M14 1H26V16Q20 18 14 16Z', '#f5a81c', 2.2); ink(X, 'M12 2Q11 -4 17 -3Q21 -7 24 -3Q30 -2 27 3Q20 5 12 2Z', '#fffdf6', 2); }
  } else if (lvl === 7) { // Blitz auf der Mütze, Fahrtwind
    ink(X, 'M5 -30L-3 -20H2L-1 -12L9 -23H4L8 -30Z', '#fffdf6', 2); line(X, 'M-24 -4H-31M-23 4H-33M-23 12H-30', '#fffdf6', 2.6);
  } else if (lvl === 8) { // grosser Brocken auf der Schulter
    if (!th && !D) { ink(X, 'M12 -2Q10 -14 21 -15Q32 -14 32 -3Q32 8 21 8Q12 7 12 -2Z', '#9aa4ad', 2.4); line(X, 'M17 -7Q19 -11 23 -11', '#dfe6ea', 2.4); }
    ink(X, 'M-2 -19L1 -26L4 -19L10 -19L5.500 -14.500L7 -8L1 -11.500L-5 -8L-3.500 -14.500L-8 -19Z', '#e8402a', 2);
  } else if (lvl === 6) { // Alphorn
    const h = 'M6 -1Q14 8 22 17Q27 23 33 17', u = D ? -13 * Math.max(0, D.bend) : th ? -7 : 0; X.save(); X.translate(0, u);
    line(X, h, INK, 9); line(X, h, '#c98a4a', 4.6); line(X, 'M14 8L17 5M20 15L23 12', '#e8402a', 2.4); ink(X, 'M27 14L38 5Q42 13 37 21Z', '#e0a864', 2.4); X.restore();
  }
  X.restore();
  if (D && PREP[lvl]) handsAndItem(X, D, gx, gy, lvl); else if (D) handsAndBall(X, D, gx, gy, dig, lvl, look, I?.toss || 0);
  if (left) { const hx = mix(-20, I.x, I.hk), hy = mix(14, I.y, I.hk); limb(X, -12, 6, hx, hy, COAT_D[lvl]); dot(X, hx, hy, 4, '#f6c79a'); }
  if (I?.fx) gestureFx(X, I.fx);
  X.restore();
}
// Hände und Ball liegen über Bart und Alphorn. Beim Kneten kreisen beide Hände um den Ball
function handsAndBall(X, D, gx, gy, dig, lvl, [a, b], toss) {
  const w = Math.sin(D.q * 60) * D.knead, r = (6.4 + dig.lvl * 0.9) * (lvl === 8 ? 1.4 : 1) * D.ball;
  const bx = gx + D.knead * -1, by = gy - r * 0.8 * (1 - D.knead) - (D.ball ? 2 : 0);
  if (D.ball) {
    X.save(); X.translate(bx, by - toss); X.rotate(w * 0.8 + toss * 0.12); X.scale(1 + w * 0.16, 1 - w * 0.16);
    dot(X, 0, 0, r, a, 2.2); X.fillStyle = b; circ(X, -r * 0.3, -r * 0.3, r * 0.34); X.restore();
  }
  const o = w * 0.9, hr = (r + 3) * D.knead;
  dot(X, mix(gx, bx, D.knead) + Math.cos(o) * hr, mix(gy, by, D.knead) + Math.sin(o) * hr, 4.2 - D.knead * 0.7, '#f6c79a');
  if (D.knead > 0.3) dot(X, bx - Math.cos(o) * hr, by - Math.sin(o) * hr, 3.5, '#f6c79a');
}

/* ---------- Tierchen zu Besuch, für die Gesten aus quirks.js ---------- */
const NO = {};
function falter(X, x, y, t, col = '#8fb6ff') { // Schmetterling oder Motte, t in Schlägen
  X.save(); X.translate(x, y); const w = 0.35 + 0.65 * Math.abs(Math.cos(t)); for (const d of [-1, 1]) { X.save(); X.scale(d * w, 1); ink(X, 'M0 0Q3 -9 9 -7Q12 -2 6 1Q10 5 5 7Q1 6 0 0Z', col, 1.8); X.restore(); }
  line(X, 'M0 -4V5', INK, 2.6); X.restore();
}
function fliege(X, x, y, t) {
  X.save(); X.translate(x, y); X.fillStyle = 'rgba(255,255,255,.85)'; const w = 2.6 + Math.sin(t) * 1.6; ell(X, -2.6, -3, 2.4, w); ell(X, 2.6, -3, 2.4, w);
  X.fillStyle = INK; ell(X, 0, 0, 3.6, 2.7); X.fillStyle = '#e8402a'; circ(X, 3, -0.8, 1.2); X.restore();
}
function kaefer(X, x, y, a, dir, t) {
  X.save(); X.translate(x, y); X.rotate(a); X.scale(dir, 1); X.strokeStyle = INK; X.lineWidth = 1.5; X.lineCap = 'round'; X.beginPath(); for (let i = 0; i < 3; i++) { const g = Math.sin(t * 22 + i * 2) * 1.4; X.moveTo(-3 + i * 3, -1); X.lineTo(-3 + i * 3 + g, 1.5); } X.stroke();
  dot(X, 5, -3, 2.4, INK, 0); ink(X, 'M-6 -1Q-6 -8 0 -8Q6 -8 5.500 -1Z', '#e8402a', 1.8); X.fillStyle = INK; circ(X, -2.6, -4, 1.1); circ(X, 1.8, -5, 1.1); X.restore();
}
// Zwei Augen mit Blick und Blinzeln. e: [x, y] je Auge, r: Halbachsen der Pupille
function look(X, e, rx, ry, q) {
  if (q.lid > 0.6) { X.lineCap = 'round'; X.strokeStyle = INK; X.lineWidth = 2; X.beginPath(); for (const [x, y] of e) { X.moveTo(x - 2.6, y); X.quadraticCurveTo(x, y + 2.4, x + 2.6, y); } X.stroke(); return; }
  const g = 1 + 0.25 * (q.wide || 0), dx = q.lx || 0, dy = q.ly || 0;
  for (const [x, y] of e) { X.fillStyle = INK; ell(X, x + dx, y + dy, rx * g, ry * g * (1 - (q.lid || 0))); X.fillStyle = '#fff'; circ(X, x + dx + 0.6, y + dy - ry * 0.4, 0.9); }
}
// Offener Mund mit Zunge, m von 0 bis 1
function maul(X, x, y, m, w = 3) { if (!(m > 0.06)) return; X.fillStyle = INK; ell(X, x, y, w * (0.7 + 0.5 * m), 1 + 4 * m); if (m > 0.35) { X.fillStyle = '#e0644e'; ell(X, x, y + 1.8 * m, w * 0.7 * m, 1.7 * m); } }

const LEAF = 'M0 1Q-5 0 -8 -5L-11 -6L-9.5 -10L-12 -13L-9 -16L-10 -20L-6.5 -22L-5 -27L0 -33L5 -27L6.5 -22L10 -20L9 -16L12 -13L9.5 -10L11 -6L8 -5Q5 0 0 1Z';
const LEAF_R = 'M0 1Q5 0 8 -5L11 -6L9.5 -10L12 -13L9 -16L10 -20L6.5 -22L5 -27L0 -33Z';
const GREEN = [['#5fb548', '#459a3a'], ['#35a06a', '#237f57'], ['#1f8f8a', '#15706f']];
function leaf(X, lvl) {
  ink(X, LEAF, GREEN[lvl][0], 0); ink(X, LEAF_R, GREEN[lvl][1], 0); ink(X, LEAF, null, 2.4);
  line(X, 'M0 -4V-25M0 -11L-5 -15M0 -17L-4 -21', 'rgba(235,255,210,.6)', 1.5);
}
// Q: Haltung aus quirks.js oder null, t: Zeit für das Wiegen der Blätter
export function nessel(X, x, y, s, lvl, variant, t = 0, Q) {
  const q = Q || NO, flex = q.flex || 0;
  const k = s / 60 * (1 + lvl * 0.09); X.save(); X.translate(x, y + 18 * s / 60); X.scale(k, k);
  shadow(X, 0, 4, 22, 5); X.translate((q.shake || 0) * 1.3, -(q.hop || 0));
  for (const [a, f] of [[-0.42, 1.1], [0.42, 1.1], [-1.12, 0.95], [1.12, 0.95], [0, 1.12]]) { X.save(); X.rotate(a * (1 - (Math.abs(a) > 1 ? 0.38 : -0.3) * flex) + Math.sin(t * 1.7 + a * 3 + x) * 0.045 + (q.shake || 0) * 0.05); X.scale(f, f); leaf(X, lvl); X.restore(); }
  if (lvl === 2) for (const [a, b] of [[-15, -27], [15, -27], [0, -38]]) { dot(X, a, b, 3.6, '#ff8fb8', 2); X.fillStyle = '#ffe27a'; circ(X, a, b, 1.4); }
  if (variant === 'dorn') for (const a of [-1.25, -0.75, -0.22, 0.22, 0.75, 1.25]) { X.save(); X.rotate(a); ink(X, 'M-3.500 -24L0 -42L3.500 -24Z', '#e8402a', 2.2); X.restore(); }
  // grimmiges Gesicht
  ink(X, 'M-13 3Q-15 -13 0 -14Q15 -13 13 3Q0 8 -13 3Z', variant === 'dorn' ? '#c93560' : GREEN[lvl][0]);
  if (q.lid > 0.6) line(X, 'M-8 -4.500Q-5 -2 -2 -4.500M2 -4.500Q5 -2 8 -4.500', INK, 2.2);
  else { X.fillStyle = '#fff'; ell(X, -5, -4.5, 3.6, 4); ell(X, 5, -4.5, 3.6, 4); X.fillStyle = INK; circ(X, -4 + (q.lx || 0), -4 + (q.ly || 0), 2); circ(X, 6 + Math.min(0.9, q.lx || 0), -4 + (q.ly || 0), 2); }
  line(X, q.angry ? 'M-10 -11L-1.500 -6M10 -11L1.500 -6' : 'M-9.5 -10L-2 -7.5M9.5 -10L2 -7.5', INK, 2.2);
  if (q.angry) { ink(X, 'M-6 -0.500H6L4.500 4H-4.500Z', '#fffdf6', 1.8); line(X, 'M-2 0V3.500M2 0V3.500', INK, 1.3); } // beisst die Zähne zusammen
  else if (q.mouth > 0.06) maul(X, 0, 1.6, q.mouth * 0.8);
  else line(X, q.smirk > 0.4 ? 'M-3 0.500Q1 4 4.500 -0.500' : 'M-3 2.5Q0 0 3 2.5', INK, 1.8);
  if (variant === 'mauer') { for (const a of [-19, -6.5, 6.5, 19]) ink(X, `M${a - 5.5} 8V-3L${a} -8L${a + 5.5} -3V8Z`, '#b87f4a', 2.2); line(X, 'M-25 3H25', INK, 5); line(X, 'M-25 3H25', '#d49c62', 2); }
  if (q.bug) { const f = q.bug[1]; fliege(X, Math.sin(f * 9) * 26 * (1 - f * f), -8 - 38 * Math.sin(Math.min(1, f * 1.02) * Math.PI) + 4 * Math.sin(f * 40) * (1 - f), f * 160); }
  X.restore();
}

const SPINES = (() => {
  let d = 'M16 15';
  for (let i = 0; i <= 18; i++) { const a = -0.25 - i / 18 * (Math.PI + 0.1), r = i % 2 ? 27 : 20; d += `L${(Math.cos(a) * r - 3).toFixed(1)} ${(Math.sin(a) * r * 0.98 + 10).toFixed(1)}`; }
  return d + 'L-20 16Z';
})();
// Eingerollt: eine Stachelkugel, aus der nur Nase und Backe schauen
const BALL = (() => { let d = ''; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, r = i % 2 ? 24 : 18.5; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } return d + 'Z'; })();
// sl: schläft, eingerollt und satt. Q: Haltung aus quirks.js oder null
export function igel(X, x, y, s, sl, dorn, t = 0, Q) {
  const q = Q || NO, ball = q.chew ? 0 : q.ball ?? (sl ? 1 : 0), breath = sl && !q.chew ? Math.sin(t * 2.4) : 0;
  const k = s / 60; X.save(); X.translate(x, y + 5 * k); X.scale(k, k);
  shadow(X, 2 + (q.dx || 0), 20, 25 - 4 * ball, 5); X.translate(q.dx || 0, -(q.hop || 0));
  if (ball > 0.5) {
    X.save(); X.translate(2, 20); const g = 0.82 + 0.18 * ball; X.scale(g * (1 + breath * 0.025), g * (1 - breath * 0.035)); X.translate(0, -20); X.rotate(q.roll || 0);
    ink(X, BALL, dorn ? '#2f7a44' : '#6d4527'); line(X, 'M-14 -6L-17 -10M-6 -12L-8 -17M4 -12L5 -17M-15 5L-20 5M-10 -2L-13 -6M-2 -5L-3 -10M-8 8L-13 9M7 -6L10 -11', dorn ? '#8fd35a' : '#a87648', 2.2);
    if (dorn) for (const [a, b] of [[-11, -8], [2, -14], [-13, 9]]) { dot(X, a, b, 3.4, '#ff8fb8', 1.8); X.fillStyle = '#ffe27a'; circ(X, a, b, 1.3); }
    ink(X, 'M0 6Q2 -5 13 -2Q21 2 21 9Q18 17 8 17Q0 15 0 6Z', '#f0c897', 2.4); ink(X, 'M3 17Q3 12 8 12Q13 13 12 18Z', '#b98655', 2);
    line(X, 'M6 5Q9 8 12 5', INK, 2.2); dot(X, 20, 7, 2.8, INK, 0); X.fillStyle = 'rgba(240,130,100,.6)'; ell(X, 8, 9.5, 2.8, 1.8); line(X, 'M13 11.500Q15 13 17 11.500', INK, 1.5);
    X.restore();
    if (sl) { // zzz und eine Nasenblase
      X.lineWidth = 3.5; X.strokeStyle = INK; X.fillStyle = '#fff'; X.textAlign = 'left';
      for (let i = 0; i < 2; i++) { const f = (t * 0.45 + i / 2 + 0.3) % 1; X.save(); X.globalAlpha *= Math.min(1, f * 5, (1 - f) * 3); X.font = Math.round(9 + f * 6) + 'px "Bagel Fat One",Fredoka,sans-serif'; X.strokeText('z', 13 + f * 12, -8 - f * 20); X.fillText('z', 13 + f * 12, -8 - f * 20); X.restore(); }
      dot(X, 25, 6, 2.6 + 1.7 * breath, 'rgba(215,240,255,.85)', 1.5);
    }
    X.restore(); return;
  }
  const in2 = ball * 2, b2 = 1 + 0.09 * (q.bristle || 0); // Kopf und Beine verschwinden, bevor die Kugel fertig ist
  X.translate(2, 20); X.scale(1 - 0.12 * in2, 1 + 0.03 * in2); X.translate(-2, -20);
  ink(X, 'M-13 14H-4V20H-14ZM6 14H14V20H5Z', '#b98655', 2.2);
  X.save(); X.translate(-3, 14); X.scale(b2, b2); X.translate(3, -14);
  if (dorn) for (const [a, b, r] of [[-20, 0, -1.1], [-12, -11, -0.5], [0, -14, 0.1], [11, -8, 0.7]]) { X.save(); X.translate(a, b + 6); X.rotate(r); X.scale(0.62, 0.62); leaf(X, 1); X.restore(); }
  ink(X, SPINES, dorn ? '#2f7a44' : '#6d4527');
  line(X, 'M-16 5L-20 0M-10 -2L-13 -8M-2 -5L-3 -11M6 -3L8 -9M-9 7L-12 2M0 4L-1 -1', dorn ? '#8fd35a' : '#a87648', 2.2);
  if (dorn) for (const [a, b] of [[-17, 3], [-5, -6]]) { dot(X, a, b, 3.4, '#ff8fb8', 1.8); X.fillStyle = '#ffe27a'; circ(X, a, b, 1.3); }
  X.restore();
  X.save(); X.translate(6 - 9 * in2, 12); X.rotate((q.hr || 0) + 0.3 * in2); X.scale(1 - 0.3 * in2, 1 - 0.2 * in2); X.translate(-6, -12);
  ink(X, 'M3 3Q10 -3 17 1Q25 6 29 10Q28 15 20 17Q8 19 2 13Q0 7 3 3Z', '#f0c897');
  ink(X, 'M3 1Q2 -6 8 -5Q12 -3 10 2Z', '#d99c68', 2);
  dot(X, 28, 9 + (q.nose || 0) * 1.3, 3, INK, 0); X.fillStyle = 'rgba(240,130,100,.55)'; ell(X, 13, 11, 3, 2);
  if (q.chew) { dot(X, 16, 13, 5 + 1.4 * (q.mouth || 0), '#f0c897', 1.8); line(X, 'M13 5Q16 1.500 19 5', INK, 2.2); line(X, 'M21 14.500Q24 13 26 14', INK, 1.6); } // volle Backen, zufrieden
  else { look(X, [[16, 5.5]], 2.1, 2.8, q); if (q.mouth > 0.06) maul(X, 22, 13.5, q.mouth * 0.8); else line(X, 'M20 13.5Q23 15 25.5 12.5', INK, 1.6); }
  X.restore();
  if (q.bug) { const f = q.bug[1], a = Math.abs(f - 0.5) * 2, d = f < 0.5 ? 1 : -1; falter(X, 28 + d * a * 26, 3 - a * 34 + Math.sin(f * 30) * 5 * a, a < 0.02 ? t * 2.2 : f * 90); }
  X.restore();
}

export function salz(X, x, y, s, t = 0, q = NO) {
  const k = s / 60, body = 'M-11 -8H11L14 18Q14 24 8 24H-8Q-14 24 -14 18Z'; X.save(); X.translate(x, y); X.scale(k, k);
  shadow(X, 0, 24, 17, 4);
  if (q.grains > 0) for (let i = 0; i < 12; i++) { const f = (q.grains - i * 0.11) / 0.7; if (f <= 0 || f >= 1) continue; X.fillStyle = INK; circ(X, 26 + i % 4 * 3 + f * 9, -6 + 30 * f * f, 2.3); X.fillStyle = '#fff'; circ(X, 26 + i % 4 * 3 + f * 9, -6 + 30 * f * f, 1.4); }
  X.translate(0, (q.shake || 0) * 2.5 - (q.hop || 0) - 5 * (q.tip || 0)); X.rotate(0.08 + 1.1 * (q.tip || 0));
  ink(X, body, '#fffdf6', 0); ink(X, 'M-12.5 4H12.5L13.5 14H-13.5Z', '#2f6bd0', 0); ink(X, body, null);
  ink(X, 'M-12 -8Q-14 -24 0 -24Q14 -24 12 -8Z', '#aab6bf');
  line(X, 'M-7 -13Q-7 -19 -2 -20', '#e8eff3', 2.2);
  X.fillStyle = INK; circ(X, -1, -13, 1.6); circ(X, 5, -13, 1.6); circ(X, 3, -18, 1.6);
  X.fillStyle = '#fff'; circ(X, -5, 9, 1.5); circ(X, 0, 8, 1.5); circ(X, 5, 9.5, 1.5);
  X.restore();
}

const GRAT = [[-25, 12], [-23, 0], [-15, -10], [-7, -16], [3, -17], [13, -14], [20, -3], [24, 5], [24, 14]];
export function stein(X, x, y, s, t = 0, Q) {
  const k = s / 60; X.save(); X.translate(x, y + 7 * k); X.scale(k, k);
  shadow(X, 0, 16, 27, 5);
  const form = 'M-24 13Q-27 -2 -15 -10Q-9 -20 3 -17Q16 -16 20 -3Q27 6 23 13Q0 19 -24 13Z';
  ink(X, form, '#97a0a8', 0); ink(X, 'M-23 12Q0 17 22 12Q24 8 20 2Q12 9 0 8Q-14 8 -23 12Z', '#7b858e', 0); ink(X, form, null);
  line(X, 'M-14 -5Q-9 -13 1 -12', '#ccd4da', 3.4); line(X, 'M8 -7L11 -1L8 3', '#69737b', 2);
  ink(X, 'M-24 13Q-20 6 -14 9Q-8 5 -4 10Q-6 16 -14 15Q-20 15 -24 13Z', '#63a844', 2);
  if (Q?.bug) { // Der Käfer krabbelt über den Grat, schaut sich oben kurz um und steigt auf der anderen Seite ab
    const f = Q.bug[1], u = f < 0.45 ? f / 0.45 * 0.5 : f < 0.6 ? 0.5 : 0.5 + (f - 0.6) / 0.4 * 0.5, i = Math.min(GRAT.length - 2, Math.floor(u * (GRAT.length - 1))), v = u * (GRAT.length - 1) - i, [ax, ay] = GRAT[i], [bx, by] = GRAT[i + 1];
    X.save(); X.globalAlpha *= Math.min(1, f * 12, (1 - f) * 12); kaefer(X, mix(ax, bx, v), mix(ay, by, v), Math.atan2(by - ay, bx - ax), f > 0.48 && f < 0.56 ? -1 : 1, f < 0.45 || f > 0.6 ? t : 0); X.restore();
  }
  X.restore();
}

export function schloss(X, x, y, s) {
  const k = s / 60, b = 'M-5 -3V-6A5 5 0 0 1 5 -6V-3'; X.save(); X.translate(x, y); X.scale(k, k);
  line(X, b, INK, 6.5); line(X, b, '#c3ccd2', 2.4);
  ink(X, 'M-8 -3H8V7Q8 9 6 9H-6Q-8 9 -8 7Z', '#ffc233', 2.2); X.fillStyle = INK; circ(X, 0, 3, 2);
  X.restore();
}

// Eine Fliege kreist, plumpst in den Schaum, planscht auf dem Rücken und fliegt beschwipst davon
function bad(X, f, t) {
  if (f < 0.27) { const a = f / 0.27; fliege(X, 40 * (1 - a) * Math.cos(a * 9), -20 - 24 * (1 - a) + 6 * Math.sin(a * 14) * (1 - a), t * 60); }
  else if (f < 0.75) { X.save(); X.translate(Math.sin(t * 1.6) * 5, -23); X.fillStyle = INK; ell(X, 0, 0, 4, 2.4); X.strokeStyle = INK; X.lineWidth = 1.4; X.lineCap = 'round'; X.beginPath(); for (let i = 0; i < 4; i++) { X.moveTo(-3 + i * 2, -1); X.lineTo(-4 + i * 2.6 + Math.sin(t * 11 + i) * 1.6, -5); } X.stroke(); X.fillStyle = '#e8402a'; circ(X, 3.6, -0.6, 1.2); ink(X, 'M-8 3Q-5 -1 -1 2Q3 -1 8 3Q3 6 -8 3Z', '#fffdf6', 0); X.restore(); }
  else { const a = (f - 0.75) / 0.25; fliege(X, a * 34 + Math.sin(a * 16) * 7, -24 - 26 * a + Math.sin(a * 23) * 4, t * 60); }
}
// Bierkrug: Der Füllstand zeigt, wie viele Schnecken noch hineinpassen
export function bier(X, x, y, s, uses, t = 0, Q) {
  const q = Q || NO;
  const k = s / 60, glas = 'M-16 -10H15L13 18Q12 21 8 21H-9Q-13 21 -14 18Z', henkel = 'M13 -5H19Q24 -4 24 4Q24 12 14 13';
  X.save(); X.translate(x, y + 2 * k); X.scale(k, k);
  shadow(X, 1, 21, 20, 4.5); X.translate(0, 21 - (q.hop || 0)); X.rotate(q.lean || 0); X.translate(0, -21);
  line(X, henkel, INK, 8.6); line(X, henkel, '#d7e6ec', 3.6);
  ink(X, glas, '#e4f0f4', 0);
  if (uses > 0) {
    X.save(); X.clip(path(glas)); const top = 17 - 27 * Math.min(1, uses / 3);
    X.fillStyle = '#f5a81c'; X.fillRect(-20, top, 40, 40); X.fillStyle = '#ffd36b'; X.fillRect(-20, top, 40, 3);
    X.fillStyle = 'rgba(255,246,200,.9)'; for (let i = 0; i < 5; i++) { const f = (t * (0.28 + i % 3 * 0.09) + i * 0.37) % 1; circ(X, -10 + i * 5 + Math.sin(t * 3 + i) * 0.8, 17 - f * (17 - top), 0.9 + i % 2 * 0.6); } X.restore(); // Bläschen steigen auf
  }
  line(X, 'M-8 -3L-7 15M8 -3L7 15', 'rgba(255,255,255,.5)', 2.6); ink(X, glas, null);
  if (uses > 0) { X.save(); X.translate(0, -8); X.scale(1 + 0.05 * (q.foam || 0), 1 + 0.03 * Math.sin(t * 1.9 + x) + 0.32 * (q.foam || 0)); X.translate(0, 8); ink(X, 'M-18 -8Q-23 -14 -16 -18Q-14 -26 -5 -23Q2 -29 9 -22Q18 -23 18 -15Q21 -9 14 -8Q12 -2 8 -7Q3 -5 0 -8Q-6 -3 -9 -7Q-14 -5 -18 -8Z', '#fffdf6'); X.restore(); }
  if (q.bug && uses > 0) bad(X, q.bug[1], t);
  for (let i = 0; i < uses; i++) dot(X, (i - (uses - 1) / 2) * 7, 26, 2.4, '#ffc233', 1.8);
  X.restore();
}

export function amsel(X, x, y, s, t, q = NO) {
  const k = s / 60; X.save(); X.translate(x, y); X.scale(k, k);
  shadow(X, 0, 27, 18, 4);
  ink(X, 'M17 -4L34 -10L32 -2L35 4L18 5Z', '#34323c');
  ink(X, 'M-20 -3Q-18 -15 -7 -13Q4 -11 14 -8Q24 -4 21 3Q15 11 0 10Q-17 9 -20 -3Z', '#45434f');
  ink(X, 'M-16 4Q-6 10 8 9Q0 4 -10 3Z', '#6a6778', 0);
  if (q.beak > 0.1) { ink(X, 'M-18 -7L-30 -9L-20 -2Z', '#ff9f1c', 2.2); ink(X, 'M-20 -3L-28 3L-17 2Z', '#ff9f1c', 2.2); } else ink(X, 'M-19 -6L-31 -2L-19 1Z', '#ff9f1c', 2.2);
  if (q.note > 0) for (let i = 0; i < 3; i++) { const f = q.note * 1.8 - i * 0.4; if (f <= 0 || f >= 1) continue; X.save(); X.globalAlpha *= Math.min(1, (1 - f) * 2.5); X.translate(-32 - f * 14, -8 - f * 16 + i * 3); line(X, 'M-1 5V-6L6 -8V2', INK, 5); line(X, 'M-1 5V-6L6 -8V2', '#fffdf6', 2); dot(X, -3, 5, 2.6, '#fffdf6', 1.8); dot(X, 4, 2.5, 2.6, '#fffdf6', 1.8); X.restore(); }
  dot(X, -12, -6, 3.6, '#ffd56e', 1.8); X.fillStyle = INK; circ(X, -12.8, -6, 1.7);
  X.translate(0, -4); X.scale(1, 0.35 + 0.65 * Math.cos(t * 30)); // Flügelschlag
  ink(X, 'M-4 0Q2 -24 18 -27Q16 -20 21 -18Q16 -14 20 -9Q16 -6 15 1Z', '#5a5766');
  X.restore();
}

export function laterne(X, x, y, s, t, off, Q) {
  const q = Q || NO, k = s / 60; X.save(); X.translate(x, y); X.scale(k, k);
  shadow(X, 0, 24, 13, 3.5); X.translate(0, -(q.hop || 0));
  if (!off) { X.fillStyle = 'rgba(255,214,110,' + 0.26 * (0.85 + 0.15 * Math.sin(t * 5 + x)) + ')'; circ(X, 0, -10, 25); }
  ink(X, 'M-2.5 2H2.5V18H8Q10 23 8 24H-8Q-10 23 -8 18H-2.5Z', '#4d5862');
  ink(X, 'M-11 -22H11L8 3H-8Z', off ? '#5b6672' : '#ffd56e');
  if (off) line(X, 'M0 -4Q-4 -8 0 -11Q4 -14 0 -18', 'rgba(230,235,240,.7)', 2);
  else { // Die Flamme lebt: Sie züngelt, schaut und blinzelt
    const f = 1 + 0.05 * Math.sin(t * 8 + x) + (q.flame || 0); X.save(); X.translate(0, 2); X.transform(f * 0.5 + 0.5, 0, Math.sin(t * 3.1 + x) * 0.07, f, 0, 0);
    ink(X, 'M-5.500 -1Q-9 -8 0 -20Q9 -8 5.500 -1Q0 2 -5.500 -1Z', '#ff9f1c', 1.4); ink(X, 'M-4 -1.500Q-6 -7 0 -14Q6 -7 4 -1.500Q0 0.500 -4 -1.500Z', '#fff0a8', 0);
    const dx = (q.lx || 0) * 0.7, dy = (q.ly || 0) * 0.7; X.fillStyle = INK; for (const a of [-2, 2]) { if (q.lid > 0.6) rr(X, a - 1.2 + dx, -6.3 + dy, 2.4, 0.9, 0.4); else ell(X, a + dx, -6 + dy, 0.95, 1.4); }
    line(X, 'M-1.300 -3Q0 -1.800 1.300 -3', INK, 1); X.restore();
  }
  line(X, 'M-6.5 -21L-5 2M6.5 -21L5 2', INK, 1.6);
  ink(X, 'M-14 -21Q-9 -31 0 -31Q9 -31 14 -21Z', '#4d5862'); ink(X, 'M-10 2H10V6H-10Z', '#4d5862', 2.2);
  line(X, 'M-3 -32A3 3 0 0 1 3 -32', INK, 2.4); line(X, 'M-7 -25Q-4 -28 0 -28', '#8a97a3', 2);
  if (q.puff > 0) { X.fillStyle = `rgba(255,255,255,${0.8 * (1 - q.puff)})`; for (let i = 0; i < 3; i++) circ(X, 12 + q.puff * 12 + i * 4, -14 - q.puff * 14 - i * 3, 3 + q.puff * 3 - i * 0.6); }
  if (q.bug) { const f = q.bug[1], a = f * 17, e = Math.min(1, f * 6, (1 - f) * 6), d = 24 + 30 * (1 - e); falter(X, Math.cos(a) * d, -10 + Math.sin(a) * d * 0.55, t * 24, '#e6d8b8'); }
  X.restore();
}

export function murmeli(X, x, y, s, pfiff, t = 0, Q) {
  const q = Q || NO, k = s / 60; X.save(); X.translate(x, y + 5 * k); X.scale(k, k);
  shadow(X, 0, 20, 20, 4.5);
  X.save(); X.translate(-11, 12); X.rotate(Math.sin(t * 2.6 + x) * 0.09); X.translate(11, -12); ink(X, 'M-10 14Q-24 18 -24 8Q-18 4 -11 8Z', '#7d5230'); X.restore(); // Schwanz
  const up = 1 + 0.12 * (q.tall || 0) + 0.012 * Math.sin(t * 2.1 + x); X.translate(0, 20); X.scale(1 - 0.05 * (q.tall || 0), up); X.translate(0, -20); // Männchen machen, atmen
  ink(X, 'M-13 19Q-19 2 -8 -6H8Q19 2 14 19Q0 23 -13 19Z', '#b27c48');
  ink(X, 'M-6 18Q-9 3 2 1Q12 3 10 18Q2 21 -6 18Z', '#ecc99a', 0);
  ink(X, 'M-12 19Q-11 15 -5 16L-3 20H-12ZM4 20Q5 15 10 16Q15 17 14 20Z', '#7d5230', 2);
  X.save(); X.translate(2 + (q.hx || 0), -2 + (q.hy || 0)); X.rotate(q.hr || 0); X.translate(-2, 2);
  ink(X, 'M-11 -23Q-13 -30 -7 -30Q-3 -29 -4 -24ZM7 -24Q8 -31 13 -29Q17 -26 13 -21Z', '#8d5f37', 2.2);
  ink(X, 'M-13 -12Q-13 -27 1 -27Q16 -27 17 -12Q17 -1 2 -1Q-13 -1 -13 -12Z', '#b27c48');
  ink(X, 'M-4 -9Q0 -13 6 -12Q15 -12 15 -8Q14 -3 5 -3Q-3 -3 -4 -9Z', '#f3d9b3', 0);
  X.fillStyle = 'rgba(240,130,100,.4)'; ell(X, -7, -10, 2.8, 2); ell(X, 14, -10, 1.8, 2);
  look(X, [[-3, -16], [9, -16]], 2, 2.8, q); X.fillStyle = INK; ell(X, 5.5, -11, 2.6, 1.9);
  if (pfiff) dot(X, 6, -5, 2.6, '#7a1f1a', 1.8); else if (q.mouth > 0.06) maul(X, 6, -5.5, q.mouth * 0.75); else ink(X, 'M4 -7.5H8V-3.5H4Z', '#fff', 1.6);
  X.restore();
  if (q.eat > 0) { // Gänseblümchen in den Pfoten, der Stiel wird kürzer
    const n = 14 * (q.flower || 0) + 1; X.save(); X.translate(6, 3 + 5 * (1 - q.eat)); X.globalAlpha *= Math.min(1, q.eat * 2); X.lineCap = 'round'; for (const [c, w] of [[INK, 4], ['#63b046', 1.8]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(0, -6); X.lineTo(2, -4 + n); X.stroke(); }
    if (q.flower > 0.3 * q.eat) { for (let i = 0; i < 6; i++) dot(X, 2 + Math.cos(i * 1.05) * 4, -3 + n + Math.sin(i * 1.05) * 4, 2.3, '#fff', 1.2); dot(X, 2, -3 + n, 2.4, '#ffc233', 1.2); } X.restore();
  }
  if (q.rub > 0.02 || q.eat > 0.02) { // Pfoten zum Gesicht, ohne Path2D
    const g = Math.max(q.rub || 0, q.eat || 0), rub = q.rub > 0, a = mix(-6, rub ? -8 : 3, g), b = mix(10, rub ? -7 + (q.rubY || 0) : 1, g), c = mix(9, rub ? 13 : 10, g), d = mix(10, rub ? -7 - (q.rubY || 0) : 1, g);
    X.lineCap = 'round'; for (const [col, w] of [[INK, 7], ['#b27c48', 3]]) { X.strokeStyle = col; X.lineWidth = w; X.beginPath(); X.moveTo(-13, 3); X.quadraticCurveTo(-15, 8, a, b); X.moveTo(15, 3); X.quadraticCurveTo(18, 8, c, d); X.stroke(); }
  } else { const arms = pfiff ? 'M-12 2L-4 -3M15 3L10 -2' : 'M-13 3Q-13 10 -6 10M15 3Q16 10 9 10'; line(X, arms, INK, 7); line(X, arms, '#b27c48', 3); }
  if (pfiff) for (let i = 1; i <= 3; i++) line(X, `M${15 + i * 5} ${-12 - i * 3}Q${18 + i * 6} -7 ${15 + i * 5} ${-2 + i * 3}`, 'rgba(255,255,255,.92)', 2.6);
  X.restore();
}

// Feldküche auf Rädern mit dampfendem Kessel
export function kanone(X, x, y, s, t, Q) {
  const q = Q || NO, st = 1 + 0.6 * (q.steam || 0), k = s / 60; X.save(); X.translate(x, y + 3 * k); X.scale(k, k);
  shadow(X, 0, 23, 24, 4.5);
  for (let i = 0; i < 3; i++) { const f = (t * 0.5 + i / 3) % 1; X.fillStyle = `rgba(255,255,255,${0.75 * (1 - f)})`; circ(X, -6 + i * 7 + Math.sin(t * 2 + i * 2) * 2, -16 - f * 15 * st, (2.6 + f * 3) * st); }
  line(X, 'M16 8L30 14', INK, 7); line(X, 'M16 8L30 14', '#5d6b3a', 2.6);
  ink(X, 'M11 -10V-27H18V-10Z', '#6b7680', 2.4); ink(X, 'M9 -30H20V-25H9Z', '#8a97a3', 2.2);
  if (q.cover > 0.05) { X.fillStyle = INK; ell(X, -6, -8, 15, 3.4); X.fillStyle = '#b5642a'; ell(X, -6, -7.6, 12.5, 2.3); }
  if (q.ladle > 0.02) { // Die Kelle rührt und zeigt, was es gibt
    X.save(); X.translate(-7 + (q.stir || 0) * 5, -6 - 13 * q.ladle); X.rotate((q.stir || 0) * 0.22); line(X, 'M0 12V-7Q0 -12 5 -11', INK, 5); line(X, 'M0 12V-7Q0 -12 5 -11', '#c3ccd2', 2); X.restore(); }
  X.save(); X.translate(-22, -8); X.rotate((q.tip || 0) * 1.6); X.translate(22, 8 - 4 * (q.cover || 0)); ink(X, 'M-22 -8Q-21 -16 -5 -16Q9 -16 10 -8Z', '#c9d3da'); line(X, 'M-16 -10Q-14 -13 -8 -13.500', '#fff', 2); dot(X, -6, -17, 2.6, '#e8402a', 2); X.restore();
  ink(X, 'M-21 -8H19L16 11Q15 14 11 14H-13Q-17 14 -18 11Z', '#6c7c44'); ink(X, 'M8 -7H18L15 12H6Z', '#54622f', 0);
  ink(X, 'M-21 -8H19L16 11Q15 14 11 14H-13Q-17 14 -18 11Z', null);
  ink(X, 'M-10 -3H6V8H-10Z', '#e8402a', 2.2); line(X, 'M-2 -1V6M-5.500 2.500H1.500', '#fff', 2.8);
  for (const a of [-11, 11]) { dot(X, a, 17, 7.5, '#4a3a2c', 2.6); dot(X, a, 17, 2.6, '#ffc233', 1.6); line(X, `M${a - 5} 17H${a + 5}M${a} 12V22`, 'rgba(255,255,255,.3)', 1.2); }
  X.restore();
}
// Zwerg auf dem Militärvelo, mit Helm
export function velo(X, x, y, s, t, th, moving, Q) {
  const q = Q || NO, k = s / 60; X.save(); X.translate(x, y + 2 * k); X.scale(k, k);
  shadow(X, 0, 25, 25, 4); X.translate(0, 25 - (q.hop || 0)); X.rotate(q.lean || 0); X.translate(0, -25);
  for (const a of [-15, 15]) {
    X.beginPath(); X.arc(a, 15, 9.5, 0, Math.PI * 2); X.fillStyle = 'rgba(255,255,255,.28)'; X.fill(); X.strokeStyle = INK; X.lineWidth = 5; X.stroke(); X.strokeStyle = '#8a97a3'; X.lineWidth = 1.2;
    const w = moving ? t * 14 : 0.4; for (let i = 0; i < 3; i++) { const q = w + i * 1.05; X.beginPath(); X.moveTo(a - Math.cos(q) * 7, 15 - Math.sin(q) * 7); X.lineTo(a + Math.cos(q) * 7, 15 + Math.sin(q) * 7); X.stroke(); }
  }
  const rahmen = 'M-15 15L-7 3H10L0 15ZM10 3L15 15M10 3L12 -4H17M-7 3L-8 -1'; line(X, rahmen, INK, 6.5); line(X, rahmen, '#5d6b3a', 2.8);
  ink(X, 'M-22 -1H-10V8H-22Z', '#8a7a4c', 2.2); line(X, 'M-22 3H-10', INK, 1.4);
  dot(X, 17, -7, 2.8, '#ffc233', 1.8); // Klingel
  if (q.bell > 0) for (let i = 0; i < 2; i++) { const f = q.bell * 1.5 - i * 0.5; if (f <= 0 || f >= 1) continue; X.save(); X.globalAlpha *= Math.min(1, (1 - f) * 2.5); X.translate(24 + f * 6 + i * 3, -14 - f * 16); X.scale(0.85, 0.85); line(X, 'M-1 5V-6L6 -8V2', INK, 5); line(X, 'M-1 5V-6L6 -8V2', '#fffdf6', 2); dot(X, -3, 5, 2.6, '#fffdf6', 1.8); dot(X, 4, 2.5, 2.6, '#fffdf6', 1.8); X.restore(); }
  X.translate(0, -8); X.scale(0.82, 0.82);
  ink(X, 'M-10 -1Q-15 8 -12 13Q0 16 11 13Q14 8 10 -1Z', '#6c7c44'); line(X, 'M-2 12L4 22', INK, 8); line(X, 'M-2 12L4 22', '#54622f', 3.6);
  const arm = th ? 'M8 4L20 -13' : 'M8 4L18 6'; line(X, arm, INK, 9.5); line(X, arm, '#6c7c44', 4.8); if (th) dot(X, 21, -18, 4, '#9aa0a8'); dot(X, th ? 20 : 18, th ? -13 : 6, 3.8, '#f6c79a');
  X.save(); X.translate(1, 4); X.rotate(q.hr || 0); X.translate(-1, -4);
  ink(X, 'M-12 -12Q-13 3 1 3Q14 3 13 -12Z', '#f6c79a');
  ink(X, 'M-13 -8Q-15 0 -9 4Q-6 10 1 12Q8 10 11 4Q16 0 14 -8Q10 -3 6 -3.500Q1 -5 -4 -3.500Q-10 -3 -13 -8Z', '#fffdf6', 2.4);
  look(X, [[-3.5, -8.5], [7.5, -8.5]], 1.9, 2.7, q); maul(X, 2.5, 4, q.mouth || 0, 2.4); if (q.ring > 0.3) line(X, 'M-2.500 2.500Q2.500 7.500 7.500 2.500', INK, 2.2);
  ink(X, 'M-1.7 -4A4.2 3.500 0 1 1 6.7 -4A4.2 3.500 0 1 1 -1.7 -4Z', '#f09a76', 2);
  ink(X, 'M-15 -11Q-15 -29 1 -29Q17 -29 17 -11Q1 -15 -15 -11Z', '#5d6b3a'); line(X, 'M-9 -18Q-7 -24 -1 -25', '#8f9f5c', 2.6); line(X, 'M-17 -11Q1 -16 19 -11', INK, 5); X.restore();
  X.restore();
}

// Zeichnet jeden Helfer nach Schlüssel. p: Zustand (lvl, throwT, sleep, uses, off)
export function helper(X, k, x, y, s, t = 0, p = {}, ammo, pose = null) {
  const th = p.throwT > 0;
  const dig = p.load > 0 && !(p.throwT > 0.2) ? { q: 1 - span(p.cd, 0, p.load), lvl: p.lvl || 0, ammo } : null; // throwT über 0.2: bläst gerade ins Alphorn
  if (k === 'zwerg') zwerg(X, x, y, s, LOOK[p.variant] ?? (p.lvl || 0), th, dig, pose);
  else if (LOOK[k]) zwerg(X, x, y, s, LOOK[k], th, dig, pose);
  else if (k === 'nessel') nessel(X, x, y, s, p.lvl || 0, p.variant, t, pose);
  else if (k === 'igel' || k === 'dornigel') igel(X, x, y, s, p.sleep > 0, k === 'dornigel', t, pose);
  else if (k === 'bier') bier(X, x, y, s, p.uses ?? 3, t, pose);
  else if (k === 'laterne') laterne(X, x, y, s, t, p.off > 0, pose);
  else if (k === 'murmeli') murmeli(X, x, y, s, th, t, pose);
  else if (k === 'kanone') kanone(X, x, y, s, t, pose);
  else if (k === 'velo') velo(X, x, y, s, t, th, !!p.mv, pose);
  else if (k === 'stein') stein(X, x, y, s, t, pose);
}
// Schneehaube über eingeschneiten Helfern
export function frost(X, x, y, s, a) {
  X.save(); X.globalAlpha = Math.min(1, a * 2); X.translate(x, y); X.scale(s / 60, s / 60);
  ink(X, 'M-25 22Q-27 8 -16 8Q-13 -2 -2 3Q8 -4 14 6Q26 6 25 22Q0 28 -25 22Z', 'rgba(244,249,255,.94)', 2.4); line(X, 'M-15 14Q-10 9 -4 10', '#bcd6ee', 2.4);
  X.restore();
}

export function stunStars(X, x, y, s, t) {
  for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; star(X, x + Math.cos(a) * s * 0.24, y + Math.sin(a) * s * 0.07, s / 60 * 0.95); }
}

// Der General: breiter Balken mit Kerben für die drei Phasen. render.js zeichnet ihn über alle Schnecken
export function bossBar(X, sn, x, y, S) {
  const w = S * 1.3, h = S * 0.16, bx = x - w / 2, by = Math.max(S * 0.05, y - S * 1.2), e = S * 0.04;
  X.fillStyle = INK; X.fillRect(bx - e, by - e, w + e * 2, h + e * 2); X.fillStyle = '#6b5a4c'; X.fillRect(bx, by, w, h);
  X.fillStyle = sn.dizzy > 0 ? '#ffc233' : '#ee4530'; X.fillRect(bx, by, w * Math.max(0, sn.hp / sn.max), h);
  X.fillStyle = INK; for (const f of BOSSES.bunker.phases) X.fillRect(bx + w * f - e / 2, by, e, h);
}

// Icon für Shop und Menüs
// Platz im Quadrat: [x, y, Grösse], je Anteil der Kantenlänge
const SPOT = {
  zwerg: [0, 0.07, 0.82], nessel: [0, 0.04, 0.92], igel: [-0.02, -0.02, 0.88], salz: [0, 0, 0.86], bier: [-0.03, -0.02, 0.84], murmeli: [0.02, 0.02, 0.88], laterne: [0, 0.05, 0.85], amsel: [-0.03, 0.08, 0.82],
  dornigel: [0.02, 0.02, 0.76], kanone: [0, 0.07, 0.84], velo: [0, 0.05, 0.86], alphorn: [-0.08, 0.07, 0.8], feuerzwerg: [0, 0.14, 0.74],
};
// live: { t, p, ammo, pose } für die bewegte Figur im Dienstbüchlein, sonst ein Standbild
export function icon(X, k, size, live) {
  const [a, b, f] = SPOT[k] || [0, 0.07, 0.8], x = size * (0.5 + a), y = size * (0.5 + b), s = size * f, q = live?.pose || NO;
  if (k === 'salz') salz(X, x, y, s, live?.t, q);
  else if (k === 'amsel') amsel(X, x, y + (live ? Math.sin(live.t * 2.4) * size * 0.03 : 0), s, live ? live.t * 0.4 : 0, q);
  else helper(X, k, x, y, s, live ? live.t : k === 'kanone' ? 0.4 : 0, live?.p, live?.ammo, live?.pose);
}

/* ---------- Boden, Wasser, Geschosse ---------- */
export function slime(X, x, y, s, a) {
  X.save(); X.globalAlpha = a; X.translate(x, y + s * 0.2); X.scale(s / 60, s / 60);
  ink(X, 'M-26 1Q-25 -9 -11 -8Q-3 -14 7 -9Q22 -11 26 0Q27 8 14 9Q4 14 -8 10Q-25 12 -26 1Z', 'rgba(60,165,139,.75)', 0);
  ink(X, 'M-24 -1Q-23 -8 -11 -8Q-3 -13 7 -9Q21 -10 24 -2Q22 5 12 5Q3 9 -8 6Q-22 7 -24 -1Z', 'rgba(150,240,215,.85)', 0);
  line(X, 'M-16 -3Q-12 -5 -7 -4', 'rgba(255,255,255,.9)', 2.4); X.fillStyle = 'rgba(255,255,255,.75)'; circ(X, 10, -3, 2); circ(X, 16, 0, 1.2);
  X.restore();
}

// Bunker aus einem umgedrehten Blumentopf mit Sehschlitz
export function potBunker(X, x, y, s) {
  const k = s / 60; X.save(); X.translate(x, y); X.scale(k, k);
  shadow(X, 0, 15, 22, 4);
  ink(X, 'M-13 -14H13L18 8H-18Z', '#c8683a', 3); ink(X, 'M6 -12.500H11.500L16 6.500H9Z', '#a44f28', 0);
  ink(X, 'M-21 6H21V15H-21Z', '#d97c4b', 3); ink(X, 'M-10 -6H10V0H-10Z', '#2b1a12', 0);
  X.fillStyle = '#fff'; circ(X, -3.500, -3, 2); circ(X, 3.500, -3, 2); X.fillStyle = INK; circ(X, -3, -3, 1); circ(X, 4, -3, 1);
  line(X, 'M-9 -14Q-12 -21 -5 -20M2 -14Q2 -22 9 -20', INK, 5); line(X, 'M-9 -14Q-12 -21 -5 -20M2 -14Q2 -22 9 -20', '#7b8a4a', 2.4);
  X.restore();
}

// Kohlkopf im Hochbeet. left: wie viel noch da ist (1 = ganz). Gefressen wird von rechts, wo die Schnecke sitzt.
export function cabbage(X, x, y, s, left = 1) {
  const k = s / 60; X.save(); X.translate(x, y); X.scale(k, k);
  shadow(X, 0, 12, 16 * Math.max(0.5, left), 4);
  if (left < 1) { const e = 46 * left - 20; X.beginPath(); X.rect(-30, -30, e + 30, 60); for (let i = 0; i < 3; i++) { X.moveTo(e + 7.5, -8 + i * 8); X.arc(e + 2, -8 + i * 8, 5.5, 0, Math.PI * 2, true); } X.clip(); }
  ink(X, 'M-16 6Q-20 -5 -10 -8Q-7 -18 1 -15Q10 -18 11 -8Q20 -4 16 6Q8 14 0 12Q-9 14 -16 6Z', '#4c9a43', 2.2);
  ink(X, 'M-9 5Q-12 -10 0 -11Q12 -10 9 5Q0 11 -9 5Z', '#9bd66a', 1.8); line(X, 'M0 8V-6M0 2L-5 -2M0 2L5 -2', '#e0f7bd', 1.6);
  X.restore();
}
// Was von einem gefressenen Kohlkopf übrig bleibt
export function stump(X, x, y, s) {
  const k = s / 60; X.save(); X.translate(x, y); X.scale(k, k);
  X.fillStyle = 'rgba(0,0,0,.18)'; ell(X, 0, 10, 11, 3);
  ink(X, 'M-4 10L-3 1Q0 -2 3 1L4 10Z', '#cfe3a4', 1.8); ink(X, 'M-5 1Q0 -4 5 1Q0 3 -5 1Z', '#eef7d6', 1.4);
  ink(X, 'M-12 10Q-11 4 -6 6Q-6 10 -12 10Z', '#4c9a43', 1.4); ink(X, 'M7 9Q10 4 13 8Q11 11 7 9Z', '#6fb64f', 1.4);
  X.restore();
}

// Zeigefinger für das Tutorial
export function hand(X, x, y, s, press) {
  const k = s / 60; X.save(); X.translate(x, y); X.scale(k, k); X.rotate(-0.35);
  ink(X, 'M-5 18V2A5 5 0 0 1 5 2V15Q15 14 18 20Q19 30 13 39H-6Q-15 30 -16 22Q-12 17 -5 24Z', '#fffdf6', 3);
  line(X, 'M5 16V22M11 17V22', INK, 1.8);
  if (press) { X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineWidth = 3; X.beginPath(); X.arc(0, -1, 11 + press * 12, 0, Math.PI * 2); X.stroke(); }
  X.restore();
}

// Einsammelbares Wasser: Tropfen, Schneeflocke oder Tau
const FLOCKE = 'M0 -14V14M-12.1 -7L12.1 7M-12.1 7L12.1 -7M-4 -12L0 -8L4 -12M-4 12L0 8L4 12M-12.4 -2.5L-7 -4L-8.4 -9.5M12.4 2.5L7 4L8.4 9.5M-12.4 2.5L-7 4L-8.4 9.5M12.4 -2.5L7 -4L8.4 -9.5';
export function droplet(X, x, y, s) {
  X.save(); X.translate(x, y); X.scale(s / 60, s / 60);
  ink(X, 'M0 -17Q-13 0 -12 6A12 12 0 0 0 12 6Q13 0 0 -17Z', '#4db4f5', 4); line(X, 'M-6 6Q-6 11 -1.5 12.5', '#fff', 2.8);
  X.restore();
}
export function pickup(X, kind, x, y, s, t, blink) {
  if (blink) X.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 10));
  const k = s / 60 * (1 + 0.06 * Math.sin(t * 5)); X.save(); X.translate(x, y); X.scale(k, k);
  X.fillStyle = 'rgba(255,255,255,.34)'; circ(X, 0, 1, 21);
  if (kind === 'flocke') { X.rotate(t * 0.6); line(X, FLOCKE, '#1f4fa8', 7); line(X, FLOCKE, '#fff', 3.2); }
  else {
    ink(X, 'M0 -17Q-13 0 -12 6A12 12 0 0 0 12 6Q13 0 0 -17Z', kind === 'tau' ? '#8fe9d6' : '#4db4f5');
    line(X, 'M-6 6Q-6 11 -1.5 12.5', '#fff', 2.8); X.fillStyle = 'rgba(255,255,255,.7)'; ell(X, -3.5, -2, 1.8, 3);
  }
  X.restore(); X.globalAlpha = 1;
}

// Wurfgeschoss je nach Munition, ab Stufe 2 mit Goldrand
const AMMO_COL = { schnee: ['#f4f9ff', '#c9dff2'], stein: ['#9aa4ad', '#cfd7dd'], schlamm: ['#5d4630', '#86694a'], erde: ['#8a5530', '#b98252'], gift: ['#7bc043', '#d8ffa0'], flasche: ['#8a5a2b', '#f2c14e'], feuer: ['#ff8a1f', '#ffe27a'] };
export function projectile(X, ammo, x, y, s, lvl, t) {
  const own = ammo === 'gift' || ammo === 'flasche' || ammo === 'feuer', r = s * (0.085 + lvl * 0.016) * (own ? 1.25 : 1), [a, b] = AMMO_COL[ammo] || AMMO_COL.erde;
  X.fillStyle = ammo === 'feuer' ? 'rgba(255,150,40,.55)' : ammo === 'gift' ? 'rgba(150,220,80,.5)' : 'rgba(255,255,255,.22)'; ell(X, x - r * 1.5, y, r * 1.8, r * 0.55); // Schweif
  X.save(); X.translate(x, y); X.rotate(t * 7);
  if (own) { const k = s / 60; X.scale(k, k); ITEM[ammo](X, 1); X.restore(); return; }
  if (lvl) { X.fillStyle = INK; circ(X, 0, 0, r * 1.5); X.fillStyle = '#ffc233'; circ(X, 0, 0, r * 1.28); }
  dot(X, 0, 0, r, a, s * 0.036); X.fillStyle = b; circ(X, -r * 0.3, -r * 0.3, r * 0.34);
  X.restore();
}

/* ---------- Kulisse der Alp ---------- */
export function mountains(X, W, T, S) {
  const g = X.createLinearGradient(0, -T, 0, 0); g.addColorStop(0, '#58b4e8'); g.addColorStop(1, '#c9ebf6');
  X.fillStyle = g; X.fillRect(-10, -T - 10, W + 20, T + 12);
  const poly = (c, ...p) => { X.fillStyle = c; X.beginPath(); p.forEach(([a, b]) => X.lineTo(a, b)); X.closePath(); X.fill(); };
  for (const [px, f, wd] of [[0.06, 0.62, 1.5], [0.24, 0.86, 1.9], [0.42, 0.66, 1.6], [0.6, 0.9, 2], [0.8, 0.7, 1.7], [0.97, 0.88, 1.8]]) {
    const x = px * W, y = -T * f, w = Math.max(S * wd, -y * 1.1);
    poly('#7f9fba', [x - w, 0], [x, y], [x + w, 0]); poly('#6c8dab', [x, y], [x + w, 0], [x + w * 0.16, 0], [x - w * 0.05, y * 0.5]);
    poly('#fff', [x, y], [x + w * 0.32, y * 0.68], [x + w * 0.13, y * 0.76], [x, y * 0.64], [x - w * 0.12, y * 0.77], [x - w * 0.32, y * 0.68]);
  }
  for (let i = 0, x = 0; x < W + S; x += S * 0.62, i++) { // Tannen am Horizont
    const h = Math.min(T * 0.6, S * (0.5 + i * 7 % 5 * 0.06));
    poly(i % 2 ? '#2c6650' : '#35775c', [x - h * 0.34, 1], [x, -h], [x + h * 0.34, 1]);
  }
}
