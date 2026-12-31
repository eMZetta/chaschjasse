// Zeichnet den Spielzustand auf das Canvas.
import { ROWS, COLS, HOUSE, GATE } from './config.js';
import * as SP from './sprites.js';
import { snail, eyeSpots } from './snails.js';
import * as J from './juice.js';
import * as CH from './chatter.js';
import { pose } from './idle.js';
import * as QU from './quirks.js';
import { ammoType, shines, defOf, shut, linked, comboSpots, FEAST } from './engine.js';

let dark = null; // Offscreen-Canvas für die Nacht
function nightLayer(X, G, V) {
  const { S, SX, W, H, OX, OY, DPR } = V;
  if (!dark) dark = document.createElement('canvas');
  const w = Math.round(W * DPR), h = Math.round(H * DPR);
  if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
  const D = dark.getContext('2d');
  D.setTransform(DPR, 0, 0, DPR, OX * DPR, OY * DPR);
  D.globalCompositeOperation = 'source-over'; D.clearRect(-OX, -OY, W, H);
  D.fillStyle = 'rgba(10,16,48,.74)'; D.fillRect(-OX, -OY, W, H);
  D.globalCompositeOperation = 'destination-out';
  // Bei breiten Feldern wird das Licht oval, damit es genau die beleuchteten Felder zeigt
  const hole = (x, y, r) => { const g = D.createRadialGradient(0, 0, r * 0.2, 0, 0, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); D.save(); D.translate(x, y); D.scale(SX / S, 1); D.fillStyle = g; D.fillRect(-r, -r, r * 2, r * 2); D.restore(); };
  for (let r = 0; r < ROWS; r++) {
    hole(HOUSE * SX * 0.6, (r + 0.5) * S, S * 1.9);
    for (let c = 0; c < COLS; c++) if (shines(G.grid[r][c])) hole((c + HOUSE + 0.5) * SX, (r + 0.5) * S, S * (G.M.lightR + 0.25) * (G.omen && G.grid[r][c].type === 'laterne' ? 0.75 + 0.25 * Math.sin(G.t * 26 + c) : 1));
  }
  X.save(); X.setTransform(DPR, 0, 0, DPR, 0, 0); X.drawImage(dark, 0, 0, W, H); X.restore();
}

// Feste Ebenen (Kulisse hinten, Gebüsch rechts vorne) werden nur bei neuer Grösse oder Welt gezeichnet.
const layers = {};
function layer(X, name, V, alp, paint, extra = '') {
  const { S, SX, W, H, OX, OY, DPR } = V, key = [S, SX, W, H, OX, OY, DPR, alp, extra].join();
  const L = layers[name] ||= { cv: document.createElement('canvas'), key: '' };
  if (L.key !== key) {
    L.key = key; L.cv.width = Math.round(W * DPR); L.cv.height = Math.round(H * DPR);
    const B = L.cv.getContext('2d'); B.setTransform(DPR, 0, 0, DPR, OX * DPR, OY * DPR);
    paint(B, V, alp, extra);
  }
  X.drawImage(L.cv, -OX, -OY, W, H);
}

const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Blattwerk aus drei Lagen: dunkel, mittel, Lichtpunkte. Quillt über die Ränder des Rechtecks.
function foliage(X, x0, y0, x1, y1, S, cols, seed) {
  X.fillStyle = cols[0]; X.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let l = 0; l < 3; l++) {
    const st = S * [0.34, 0.36, 0.42][l], R = S * [0.27, 0.2, 0.085][l];
    for (let y = y0, j = 0; y <= y1 + st * 0.4; y += st * 0.8, j++) for (let x = x0 + (j % 2) * st * 0.5, i = 0; x <= x1 + st; x += st, i++) {
      const n = seed + l * 997 + j * 53 + i * 7, px = x + (rnd(n) - 0.5) * st * 0.6, py = Math.min(y1, y + (rnd(n + 1) - 0.5) * st * 0.5 - l * S * 0.05);
      X.fillStyle = cols[l]; SP.circ(X, px, py, R * (0.8 + rnd(n + 2) * 0.45));
      if (l === 2) SP.circ(X, px + R * 1.3, py + R * 0.5, R * 0.7);
    }
  }
}
function tuft(X, x, y, h, col) {
  X.fillStyle = col; X.beginPath(); X.moveTo(x - h * 0.35, y);
  X.quadraticCurveTo(x - h * 0.3, y - h * 0.6, x - h * 0.6, y - h * 0.8); X.quadraticCurveTo(x - h * 0.05, y - h * 0.7, x, y - h * 0.15);
  X.quadraticCurveTo(x, y - h * 0.8, x + h * 0.15, y - h * 1.1); X.quadraticCurveTo(x + h * 0.25, y - h * 0.6, x + h * 0.2, y - h * 0.1);
  X.quadraticCurveTo(x + h * 0.4, y - h * 0.6, x + h * 0.7, y - h * 0.7); X.quadraticCurveTo(x + h * 0.4, y - h * 0.4, x + h * 0.4, y); X.fill();
}
function flower(X, x, y, r, c) {
  X.fillStyle = c; for (let i = 0; i < 5; i++) SP.circ(X, x + Math.cos(i * 1.257) * r, y + Math.sin(i * 1.257) * r, r * 0.62);
  X.fillStyle = '#ffc233'; SP.circ(X, x, y, r * 0.6);
}
// Pflanzstelle: lockere Erde, Licht von oben
function soil(X, x, y, S, n) {
  const cx = x + S / 2, cy = y + S * 0.74;
  X.fillStyle = 'rgba(40,60,15,.28)'; SP.ell(X, cx, cy + S * 0.035, S * 0.43, S * 0.19);
  X.fillStyle = '#6a3f22'; SP.ell(X, cx, cy, S * 0.41, S * 0.175);
  X.fillStyle = '#8a5633'; SP.ell(X, cx, cy - S * 0.02, S * 0.385, S * 0.145);
  X.fillStyle = '#9f693f'; SP.ell(X, cx - S * 0.04, cy - S * 0.05, S * 0.28, S * 0.075);
  for (let i = 0; i < 6; i++) { X.fillStyle = i % 2 ? '#6a3f22' : '#b98252'; SP.ell(X, cx + (rnd(n + i) - 0.5) * S * 0.6, cy + (rnd(n + i + 40) - 0.6) * S * 0.16, S * 0.024, S * 0.016); }
}

// Réduit: Bunkerhalle im Fels mit Betonboden
function hall(X, V, eaten) {
  const { S, SX, W, H, OX, OY } = V, BH = ROWS * S, R = W - OX, B = H - OY;
  X.fillStyle = '#59605a'; X.fillRect(-OX, -OY, W, H);
  // Felsdecke mit Leitungen und Lampen
  for (let i = 0; i < W / S * 3; i++) { const x = -OX + i * S * 0.36, y = -S * 0.25 - rnd(i) * OY * 0.9, q = S * (0.2 + rnd(i + 30) * 0.22); X.fillStyle = ['#4b524d', '#666d67', '#545b56'][i % 3]; X.beginPath(); X.moveTo(x - q, y + q * 0.6); X.lineTo(x - q * 0.5, y - q * 0.7); X.lineTo(x + q * 0.7, y - q * 0.5); X.lineTo(x + q, y + q * 0.5); X.fill(); }
  X.fillStyle = '#8b918b'; X.fillRect(-OX, -S * 0.36, W, S * 0.36); X.fillStyle = '#a4aaa3'; X.fillRect(-OX, -S * 0.36, W, S * 0.07);
  for (const [y, c, h] of [[-0.62, '#7a4a3a', 0.09], [-0.5, '#5d6b3a', 0.06]]) { X.fillStyle = 'rgba(0,0,0,.3)'; X.fillRect(-OX, (y + 0.05) * S, W, h * S); X.fillStyle = c; X.fillRect(-OX, y * S, W, h * S); }
  for (let x = HOUSE * SX + S, i = 0; x < R; x += S * 2, i++) { X.fillStyle = 'rgba(255,240,180,.16)'; X.beginPath(); X.moveTo(x - S * 0.2, -S * 0.2); X.lineTo(x + S * 0.2, -S * 0.2); X.lineTo(x + S * 0.95, S * 1.5); X.lineTo(x - S * 0.95, S * 1.5); X.fill(); X.fillStyle = '#2f352f'; SP.rr(X, x - S * 0.22, -S * 0.31, S * 0.44, S * 0.13, S * 0.04); X.fillStyle = '#fff3b8'; SP.rr(X, x - S * 0.17, -S * 0.2, S * 0.34, S * 0.07, S * 0.03); }
  // Betonplatten
  for (let r = 0; r < ROWS; r++) for (let c = 0; (c + HOUSE) * SX < R; c++) {
    const x = (c + HOUSE) * SX, y = r * S, n = r * 31 + c * 7; X.fillStyle = (r + c) % 2 ? '#a2a697' : '#adb1a1'; X.fillRect(x, y, SX + 1, S + 1);
    X.fillStyle = 'rgba(60,64,52,.22)'; X.fillRect(x, y, SX, 1.5); X.fillRect(x, y, 1.5, S);
    if (rnd(n) > 0.62) { X.strokeStyle = 'rgba(60,64,52,.35)'; X.lineWidth = 1.4; X.beginPath(); X.moveTo(x + S * 0.1, y + S * rnd(n + 1) * 0.3); X.lineTo(x + S * 0.25, y + S * 0.22); X.lineTo(x + S * 0.36, y + S * 0.16); X.stroke(); }
    if (c < COLS) soil(X, x + (SX - S) / 2, y, S, n);
  }
  X.fillStyle = '#6d7366'; X.fillRect(-OX, BH, W, Math.max(0, B - BH)); X.fillStyle = 'rgba(0,0,0,.2)'; X.fillRect(-OX, BH, W, S * 0.06); X.fillStyle = 'rgba(0,0,0,.2)'; X.fillRect(HOUSE * SX, 0, R, S * 0.09);
  yard(X, V, eaten);
}
// eaten: Reihen, deren Kohlkopf gefressen ist, zum Beispiel '02'
function scenery(X, V, theme, eaten) {
  if (theme === 'bunker') { hall(X, V, eaten); return; }
  const { S, SX, W, H, OX, OY } = V, alp = theme === 'alp';
  const BH = ROWS * S, R = W - OX, B = H - OY;
  X.fillStyle = alp ? '#86c652' : '#79b847'; X.fillRect(-OX, -OY, W, H);
  if (alp) { X.save(); X.translate(-OX, 0); SP.mountains(X, W, OY, S); X.restore(); }
  else {
    foliage(X, -OX, -OY, R, -S * 0.2, S, ['#245c33', '#35793b', '#5ca548'], 3);
    for (let i = 0; i < W / S; i++) flower(X, -OX + (i + rnd(i + 5)) * S, -S * 0.42 - rnd(i + 9) * Math.max(0, OY - S * 0.5), S * 0.05, i % 3 ? '#fff' : '#ff9fc0');
  }
  // Rasen im Schachbrett, läuft rechts bis unter das Gebüsch
  const g = alp ? ['#86c652', '#92d05f'] : ['#79b847', '#86c452'], gd = alp ? '#6fb043' : '#65a53a';
  for (let r = 0; r < ROWS; r++) for (let c = 0; (c + HOUSE) * SX < R; c++) {
    const x = (c + HOUSE) * SX, y = r * S, n = r * 31 + c * 7;
    X.fillStyle = g[(r + c) % 2]; X.fillRect(x, y, SX + 1, S + 1);
    tuft(X, x + SX * (0.12 + rnd(n) * 0.2), y + S * (0.3 + rnd(n + 1) * 0.1), S * 0.11, gd);
    tuft(X, x + SX * (0.62 + rnd(n + 2) * 0.25), y + S * (0.2 + rnd(n + 3) * 0.12), S * 0.08, gd);
    if (rnd(n + 4) > (alp ? 0.45 : 0.72)) flower(X, x + SX * (0.82 + rnd(n + 5) * 0.1), y + S * 0.42, S * 0.028, rnd(n + 6) > 0.5 ? '#fff' : alp ? '#8fa8ff' : '#ffd0e0');
    if (c < COLS) soil(X, x + (SX - S) / 2, y, S, n);
  }
  // Wiesenrand unten
  const edge = alp ? '#5f9f38' : '#4c9838';
  X.fillStyle = edge; X.fillRect(-OX, BH, W, Math.max(0, B - BH));
  for (let x = HOUSE * SX, i = 0; x < R; x += S * 0.3, i++) tuft(X, x, BH + S * 0.03, S * (0.13 + rnd(i) * 0.08), edge);
  // Zaun hinter der ersten Reihe
  const fh = S * 0.34, fw = S * 0.13;
  X.fillStyle = 'rgba(30,50,15,.2)'; X.fillRect(HOUSE * SX, 0, R, S * 0.07);
  X.fillStyle = alp ? '#8a5a35' : '#cfb88f'; X.fillRect(-OX, -fh * 0.74, W, fh * 0.15); X.fillRect(-OX, -fh * 0.3, W, fh * 0.15);
  for (let x = -OX; x < R; x += alp ? S * 0.9 : fw * 1.5) {
    X.fillStyle = alp ? '#a7713f' : '#f3e6cb'; X.beginPath(); X.moveTo(x, S * 0.02); X.lineTo(x, -fh * 0.82); X.lineTo(x + fw / 2, -fh); X.lineTo(x + fw, -fh * 0.82); X.lineTo(x + fw, S * 0.02); X.fill();
    X.fillStyle = 'rgba(80,50,20,.16)'; X.fillRect(x + fw * 0.68, -fh * 0.84, fw * 0.32, fh * 0.84 + S * 0.02);
  }
  yard(X, V, eaten);
}
// Terrasse links, darauf liegt die Auswahl der Helfer, daneben das Hochbeet
function yard(X, { S, SX, H, OX, OY }, eaten = '') {
  const B = H - OY;
  const ph = S * 0.62, pw = S * 1.1;
  X.fillStyle = '#8d8672'; X.fillRect(-OX, 0, OX, B);
  for (let y = 0, i = 0; y < B; y += ph, i++) for (let x = -(i % 2) * pw * 0.5, j = 0; x > -OX; x -= pw, j++) {
    const px = x - pw + 2, n = i * 17 + j * 5;
    X.fillStyle = '#a3987f'; SP.rr(X, px, y + 2, pw - 4, ph - 4, S * 0.1);
    X.fillStyle = ['#cbbfa6', '#c2b69c', '#d3c8b0'][(i * 2 + j) % 3]; SP.rr(X, px, y + 2, pw - 4, ph - 4 - S * 0.045, S * 0.1);
    X.fillStyle = 'rgba(255,255,255,.22)'; SP.rr(X, px + S * 0.08, y + 2 + S * 0.05, pw * (0.3 + rnd(n) * 0.3), S * 0.04, S * 0.02);
    if (rnd(n + 3) > 0.6) tuft(X, px, y + ph, S * 0.13, '#6fa83f');
  }
  X.fillStyle = 'rgba(40,30,10,.18)'; X.fillRect(-OX, 0, OX, S * 0.07);
  // Hochbeet mit dem Gemüse, das es zu verteidigen gilt
  const bw = HOUSE * SX, e = S * 0.1;
  X.fillStyle = '#5a341b'; X.fillRect(0, 0, bw, B);
  for (let i = 0; i < ROWS * 9; i++) { X.fillStyle = i % 2 ? '#75492a' : '#4a2a15'; SP.ell(X, e + rnd(i) * (bw - 2 * e), rnd(i + 70) * B, S * 0.035, S * 0.022); }
  for (const x of [0, bw - e]) {
    X.fillStyle = '#b87f4a'; X.fillRect(x, -S * 0.02, e, B); X.fillStyle = '#d49c62'; X.fillRect(x, -S * 0.02, e * 0.4, B);
    X.fillStyle = '#7d5230'; for (let y = S; y < B; y += S) X.fillRect(x, y - 1, e, 2);
  }
  X.fillStyle = 'rgba(30,50,15,.22)'; X.fillRect(bw, 0, S * 0.06, B);
  for (let r = 0; r * S < B; r++) (eaten.includes(r) ? SP.stump : SP.cabbage)(X, bw / 2, (r + 0.55) * S, S);
  camouflage(X, e, bw - e, B, S);
  for (let r = 1; r * S < B; r++) SP.potBunker(X, bw / 2, (r + 0.02) * S, S * 0.62);
}

// Tarnnetz über den Salatköpfen: Maschen und Stofffetzen, in der Mitte jedes Felds offen, damit man den Salat sieht
function camouflage(X, x0, x1, B, S) {
  const w = x1 - x0, g = S * 0.13;
  X.save(); X.beginPath(); X.rect(x0, -S * 0.02, w, B + S * 0.02); X.clip();
  X.strokeStyle = 'rgba(38,48,24,.5)'; X.lineWidth = Math.max(1, S * 0.016); X.beginPath();
  for (let y = -w; y < B + w; y += g) { X.moveTo(x0, y); X.lineTo(x1, y + w); X.moveTo(x0, y + w); X.lineTo(x1, y); }
  X.stroke();
  for (let i = 0; i * S * 0.1 < B; i++) {
    const y = i * S * 0.1, mid = Math.abs(((y / S) % 1) - 0.5) < 0.3, t = rnd(i + 400);
    const x = mid ? (i % 2 ? x0 + t * w * 0.14 : x1 - t * w * 0.14) : x0 + t * w; // Fetzen neben dem Salat
    X.fillStyle = ['#5d6b3a', '#7b8a4a', '#3f4a28', '#8a7a4c'][i % 4]; X.save(); X.translate(x, y); X.rotate(rnd(i + 430) * 3); SP.ell(X, 0, 0, S * 0.085, S * 0.045); SP.ell(X, S * 0.03, S * 0.03, S * 0.045, S * 0.06); X.restore();
  }
  X.restore();
}

// Gebüsch rechts: Die Schnecken kriechen darunter hervor.
function bushes(X, { S, SX, W, H, OX, OY }, theme) {
  const alp = theme === 'alp';
  if (theme === 'bunker') { // Felswand mit einem Stollen pro Reihe
    const x = (COLS + HOUSE + 0.62) * SX, R = Math.max(W - OX, x + S), B = H - OY;
    X.fillStyle = 'rgba(0,0,0,.28)'; X.fillRect(x - S * 0.1, 0, S * 0.12, B); X.fillStyle = '#565d57'; X.fillRect(x, -OY, R - x, H);
    for (let i = 0; i < 46; i++) { const px = x + S * 0.1 + rnd(i) * (R - x), py = -OY + rnd(i + 60) * H, q = S * (0.14 + rnd(i + 90) * 0.2); X.fillStyle = ['#4a514b', '#636a64', '#6f766f'][i % 3]; X.beginPath(); X.moveTo(px - q, py + q * 0.5); X.lineTo(px - q * 0.4, py - q * 0.6); X.lineTo(px + q * 0.8, py - q * 0.4); X.lineTo(px + q, py + q * 0.6); X.fill(); }
    for (let r = 0; r < ROWS; r++) { const y = r * S; X.fillStyle = '#8b918b'; SP.rr(X, x - S * 0.06, y + S * 0.06, S * 0.62, S * 0.88, S * 0.16); X.fillStyle = '#1d221e'; SP.rr(X, x - S * 0.12, y + S * 0.16, S * 0.56, S * 0.72, S * 0.12); }
    return;
  }
  const x0 = (COLS + HOUSE + 0.7) * SX, R = W - OX, B = H - OY, top = alp ? S * 0.1 : -OY, y0 = Math.max(0, top);
  X.fillStyle = 'rgba(25,45,15,.25)'; for (let y = top; y < B + S * 0.3; y += S * 0.28) SP.circ(X, x0 - S * 0.1, y + S * 0.06, S * 0.26);
  foliage(X, x0, top, Math.max(R, x0 + S * 0.3), B + S * 0.3, S, alp ? ['#1f5743', '#2f7459', '#58a37c'] : ['#1f5430', '#2f7038', '#58a046'], 77);
  for (let i = 0; i < 7; i++) flower(X, x0 + S * 0.1 + rnd(i + 200) * Math.max(0, R - x0 - S * 0.2), y0 + (i + rnd(i + 220)) * (B - y0) / 7, S * 0.05, i % 2 ? '#fff' : '#ff9fc0');
}

// Kompost im Anflug: Zielkreuze, die sich zusammenziehen, und am Schluss die Ballen in der Luft
const FLY = 0.9;
function lobbed(X, G, S, SX) {
  for (const a of G.lobs) for (const r of a.rows) {
    const x = (a.c + HOUSE + 0.5) * SX, y = (r + 0.55) * S, k = a.t / a.of, q = S * (0.34 + 0.3 * k), turn = G.t * 1.5;
    X.fillStyle = `rgba(232,64,42,${0.22 + 0.14 * Math.sin(G.t * (10 + (1 - k) * 16))})`; SP.circ(X, x, y, q);
    for (const [w, col] of [[0.13, SP.INK], [0.065, '#ff6a4a']]) {
      X.strokeStyle = col; X.lineWidth = S * w; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, q, 0, Math.PI * 2); X.stroke();
      for (let i = 0; i < 4; i++) { const b = turn + i * Math.PI / 2; X.beginPath(); X.moveTo(x + Math.cos(b) * q * 0.72, y + Math.sin(b) * q * 0.72); X.lineTo(x + Math.cos(b) * q * 1.22, y + Math.sin(b) * q * 1.22); X.stroke(); }
    }
    if (a.t > FLY) continue;
    const f = 1 - a.t / FLY, fx = (a.by.x + HOUSE + 0.4) * SX, fy = (a.by.ry + 0.1) * S, px = fx + (x - fx) * f, py = fy + (y - fy) * f - Math.sin(f * Math.PI) * S * 1.7;
    X.fillStyle = 'rgba(30,20,10,.25)'; SP.ell(X, fx + (x - fx) * f, fy + (y + S * 0.2 - fy) * f, S * 0.2, S * 0.07);
    X.save(); X.translate(px, py); X.rotate(G.t * 9); X.fillStyle = SP.INK; SP.circ(X, 0, 0, S * 0.25); X.fillStyle = '#7a5230'; SP.circ(X, 0, 0, S * 0.195);
    X.fillStyle = '#7fb04a'; SP.ell(X, -S * 0.07, -S * 0.06, S * 0.09, S * 0.045); X.fillStyle = '#ffc233'; SP.ell(X, S * 0.07, S * 0.06, S * 0.07, S * 0.035); X.restore();
  }
}
export function draw(X, G, V, ui) {
  const { S, SX, W, OX, OY, DPR } = V;
  const H = ROWS * S, L = -OX, T = -OY; // Spielfeldhöhe; linke obere Bildschirmecke, vom Spielfeld aus gesehen
  X.setTransform(DPR, 0, 0, DPR, 0, 0); X.clearRect(0, 0, W, V.H);
  X.save(); X.translate(OX, OY);
  const theme = G.bunker ? 'bunker' : G.alp ? 'alp' : '';
  layer(X, 'back', V, theme, scenery, G.eaten.map((e, r) => (e ? r : '')).join('')); // steht still, damit beim Wackeln kein Rand sichtbar wird
  if (G.shake > 0 && !ui.calm) X.translate((Math.random() - 0.5) * 10 * G.shake, (Math.random() - 0.5) * 10 * G.shake);

  // Gleise: Spalten, die gemeinsam fahren, sind unten verbunden
  if (!G.together) for (const L of G.rails) {
    const a = (L[0] + HOUSE) * SX, b = (L[L.length - 1] + HOUSE + 1) * SX;
    X.fillStyle = 'rgba(255,194,51,.16)'; X.fillRect(a, 0, b - a, H);
    for (const c of L) for (const f of [0.1, 0.9]) { const x = (c + HOUSE + f) * SX; X.fillStyle = 'rgba(40,36,30,.5)'; X.fillRect(x - S * 0.045, 0, S * 0.09, H); X.fillStyle = '#cfd6da'; X.fillRect(x - S * 0.022, 0, S * 0.03, H); }
    X.fillStyle = SP.INK; SP.rr(X, a + S * 0.06, H - S * 0.15, b - a - S * 0.12, S * 0.17, S * 0.06); X.fillStyle = '#ffc233'; SP.rr(X, a + S * 0.09, H - S * 0.12, b - a - S * 0.18, S * 0.11, S * 0.04);
  }

  // Spalten, die ein Stein sperrt
  X.fillStyle = 'rgba(40,30,20,.14)';
  for (let c = 0; c < COLS; c++) if (G.grid.some(row => row[c] && row[c].type === 'stein')) X.fillRect((c + HOUSE) * SX, 0, SX, H);

  // Schleimspuren
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = G.slime[r][c]; if (t > 0) { X.save(); X.translate((c + HOUSE + 0.5) * SX, (r + 0.5) * S); X.scale(SX / S, 1); SP.slime(X, 0, 0, S, Math.min(1, t / 1.5)); X.restore(); }
  }

  // Lawine: Die bedrohte Reihe blinkt weissblau
  for (const a of G.slides) if (a.t > 0) {
    X.fillStyle = `rgba(150,215,255,${0.28 + 0.2 * Math.sin(G.t * (8 + (a.of - a.t) * 5))})`; X.fillRect(HOUSE * SX, a.r * S, COLS * SX, S);
  }
  // General: Reihe, in die er gleich wechselt, mit Pfeilen nach links
  for (const s of G.snails) if (s.goto) {
    const y = s.goto.r * S; X.fillStyle = `rgba(232,64,42,${0.2 + 0.1 * Math.sin(G.t * 14)})`; X.fillRect(HOUSE * SX, y, COLS * SX, S);
    X.strokeStyle = '#ffd166'; X.lineWidth = S * 0.08; X.lineCap = X.lineJoin = 'round';
    for (let c = 0; c < COLS; c++) { const x = (c + HOUSE + 0.5 - ((G.t * 1.3) % 1 - 0.5) * 0.5) * SX, q = S * 0.13; X.beginPath(); X.moveTo(x + q, y + S * 0.5 - q); X.lineTo(x, y + S * 0.5); X.lineTo(x + q, y + S * 0.5 + q); X.stroke(); }
  }
  // Wühlschnecke: Spalte, die gleich verrutscht, mit Pfeilen in die Richtung
  for (const s of G.snails) if (s.dug) {
    const x = (s.dug.c + HOUSE) * SX, dir = s.dug.dir; X.fillStyle = `rgba(110,70,35,${0.3 + 0.12 * Math.sin(G.t * 18)})`; X.fillRect(x, 0, SX, H);
    X.strokeStyle = '#ffd166'; X.lineWidth = S * 0.07; X.lineCap = X.lineJoin = 'round';
    for (let r = 0; r < ROWS; r++) { const y = (r + 0.5 + ((G.t * 1.6) % 1 - 0.5) * 0.4 * dir) * S, q = S * 0.13 * dir; for (const px of [x + SX * 0.13, x + SX * 0.87]) { X.beginPath(); X.moveTo(px - S * 0.08, y - q); X.lineTo(px, y); X.lineTo(px + S * 0.08, y - q); X.stroke(); } }
  }

  // Wischen: Spalte hervorheben, Vorschau
  const d = ui.drag;
  if (d && d.mode === 'v' && d.col >= 0 && d.col < COLS) {
    X.fillStyle = d.preview && d.preview.why ? 'rgba(232,67,46,.25)' : 'rgba(255,255,255,.14)';
    for (const c of linked(G, d.col)) X.fillRect((c + HOUSE) * SX, 0, SX, H);
  }
  if (G.sel === 'amsel') {
    X.fillStyle = 'rgba(255,255,255,' + (0.08 + 0.05 * Math.sin(G.t * 6)) + ')';
    for (let r = 0; r < ROWS; r++) X.fillRect(HOUSE * SX, r * S + 3, COLS * SX, S - 6);
  } else if (G.sel && G.sel !== 'salz') {
    X.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.15 * Math.sin(G.t * 6)) + ')';
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!G.grid[r][c]) SP.circ(X, (c + HOUSE + 0.5) * SX, (r + 0.5) * S, S * 0.08);
  }

  // Pflanzen, pro Spalte mit Versatz beim Wischen
  const ammo = ammoType(G);
  for (let c = 0; c < COLS; c++) {
    const off = G.anim[c];
    X.save(); X.beginPath(); X.rect(L, Math.abs(off) > 1 ? 0 : T, W, Math.abs(off) > 1 ? H : V.H); X.clip();
    for (let r = 0; r < ROWS; r++) {
      const p = G.grid[r][c]; if (!p) continue;
      const x = (c + HOUSE + 0.5) * SX, y = (r + 0.5) * S + off;
      if (p.fall > 0 && !ui.calm) { schirm(X, p, x, y, S, G.t, ammo); continue; }
      plant(X, p, x, y, S, G.t, ammo);
      if (off > 1) plant(X, p, x, y - H, S, G.t, ammo); else if (off < -1) plant(X, p, x, y + H, S, G.t, ammo);
    }
    X.restore();
  }

  // Kombo-Vorschau: goldene Ringe dort, wo nach dem Loslassen verschmolzen wird
  if (d && d.preview && d.preview.cells.length) {
    X.strokeStyle = '#ffd166'; X.lineWidth = 3;
    X.globalAlpha = 0.6 + 0.4 * Math.sin(G.t * 10);
    for (const [r, c] of d.preview.cells) { X.beginPath(); X.arc((c + HOUSE + 0.5) * SX, (r + 0.5) * S, S * 0.44, 0, Math.PI * 2); X.stroke(); }
    X.globalAlpha = 1;
    // Rezepte: Name des neuen Helfers
    for (const m of d.preview.merges) if (m.recipe) {
      const [r, c] = m.cells[1], x = (c + HOUSE + 0.5) * SX, y = (r + 0.04) * S; X.font = Math.round(S * 0.26) + 'px "Bagel Fat One",Fredoka,sans-serif'; X.textAlign = 'center'; X.lineJoin = 'round';
      X.strokeStyle = SP.INK; X.lineWidth = S * 0.1; X.strokeText(defOf(m.type).name, x, y + S * 0.1); X.fillStyle = '#ffd166'; X.fillText(defOf(m.type).name, x, y + S * 0.1);
    }
  }

  // Gewählter Helfer fehlt noch für eine Kombo: freies Feld golden, die beiden Partner mit feinem Ring
  if (G.sel && !(d && d.mode === 'v')) for (const { at, cells } of comboSpots(G, G.sel)) {
    const glow = ui.calm ? 0.5 : 0.5 + 0.2 * Math.sin(G.t * 4);
    X.strokeStyle = '#ffd166'; X.fillStyle = '#ffd166'; X.lineWidth = Math.max(2, S * 0.035);
    for (const [r, c] of cells) {
      const own = r === at[0] && c === at[1], x = (c + HOUSE + 0.5) * SX, y = (r + 0.5) * S;
      if (own) { X.globalAlpha = glow * 0.45; SP.circ(X, x, y, S * 0.4); X.setLineDash([S * 0.12, S * 0.09]); }
      X.globalAlpha = own ? glow + 0.25 : glow * 0.7; X.beginPath(); X.arc(x, y, S * 0.42, 0, Math.PI * 2); X.stroke(); X.setLineDash([]);
    }
    X.globalAlpha = 1;
  }

  // Schloss über gesperrten Spalten
  for (let c = 0; c < COLS; c++) {
    if (G.grid.some(row => row[c] && row[c].type === 'stein') || G.slime.some(row => row[c] > 0)) SP.schloss(X, (c + HOUSE + 0.5) * SX, H - S * 0.08, S);
  }

  // Vorschau beim Platzieren
  const hv = ui.hover;
  if (G.sel && hv && hv.r >= 0 && hv.r < ROWS && hv.c >= 0 && hv.c < COLS) {
    const k = G.sel, cx = (hv.c + HOUSE + 0.5) * SX, cy = (hv.r + 0.5) * S;
    const free = !G.grid[hv.r][hv.c] || k === 'salz' || k === 'amsel';
    X.fillStyle = free ? 'rgba(255,255,255,.18)' : 'rgba(232,67,46,.25)';
    if (k === 'salz') X.fillRect((Math.max(0, hv.c - 1) + HOUSE) * SX, Math.max(0, hv.r - 1) * S, (Math.min(COLS, hv.c + 2) - Math.max(0, hv.c - 1)) * SX, (Math.min(ROWS, hv.r + 2) - Math.max(0, hv.r - 1)) * S);
    else if (k === 'amsel') X.fillRect(HOUSE * SX, hv.r * S, COLS * SX, S);
    else if (k === 'bier') X.fillRect((hv.c + HOUSE) * SX, Math.max(0, hv.r - 1) * S, SX * 2.6, (Math.min(ROWS, hv.r + 2) - Math.max(0, hv.r - 1)) * S);
    else if (k === 'kanone') X.fillRect((Math.max(0, hv.c - 1) + HOUSE) * SX, Math.max(0, hv.r - 1) * S, (Math.min(COLS, hv.c + 2) - Math.max(0, hv.c - 1)) * SX, (Math.min(ROWS, hv.r + 2) - Math.max(0, hv.r - 1)) * S);
    else if (k === 'zwerg' || k === 'velo') X.fillRect((hv.c + HOUSE) * SX, hv.r * S, (COLS - hv.c) * SX, S);
    else X.fillRect((hv.c + HOUSE) * SX, hv.r * S, SX, S);
    if (k === 'laterne') { X.strokeStyle = 'rgba(255,214,110,.8)'; X.lineWidth = 2; X.setLineDash([5, 5]); X.beginPath(); X.ellipse(cx, cy, SX * G.M.lightR, S * G.M.lightR, 0, 0, Math.PI * 2); X.stroke(); X.setLineDash([]); }
    if (free && k !== 'salz' && k !== 'amsel') { X.globalAlpha = 0.55; plant(X, { type: k, lvl: 0, hp: 1, max: 1, uses: 3, sleep: 0 }, cx, cy, S, G.t); X.globalAlpha = 1; }
  }

  // Panzertore: geschlossen mit Warnstreifen, sonst hochgezogen. Die Lampe blinkt vor dem Wechsel
  if (G.gate) for (let r = 0; r < ROWS; r++) if (G.gate.sets.some(a => a.includes(r))) {
    const x = (GATE.x + HOUSE) * SX, y = r * S, on = shut(G, r), next = G.gate.sets[(G.gate.i + 1) % G.gate.sets.length].includes(r), warn = G.gate.t < GATE.warn && next !== on;
    const w = S * 0.2, h = on ? S * 0.94 : S * 0.14;
    X.fillStyle = SP.INK; SP.rr(X, x - w / 2 - 2, y + S * 0.02, w + 4, h + 4, S * 0.05); X.save(); X.beginPath(); X.rect(x - w / 2, y + S * 0.02 + 2, w, h); X.clip(); X.fillStyle = '#ffc233'; X.fillRect(x - w, y, w * 2, S);
    X.fillStyle = '#2f352f'; for (let q = -1; q < 8; q++) { X.beginPath(); X.moveTo(x - w / 2, y + q * S * 0.18); X.lineTo(x + w / 2, y + (q - 1) * S * 0.18); X.lineTo(x + w / 2, y + (q - 0.5) * S * 0.18); X.lineTo(x - w / 2, y + (q + 0.5) * S * 0.18); X.fill(); } X.restore();
    X.fillStyle = SP.INK; SP.circ(X, x, y + S * 0.1, S * 0.1); X.fillStyle = warn && Math.sin(G.t * 16) > 0 ? '#fffbe0' : on ? '#ff5a3c' : '#7fdb5c'; SP.circ(X, x, y + S * 0.1, S * 0.065);
  }

  for (const b of G.projs) {
    const k = b.lean ? Math.min(1, (b.x - b.x0) / (b.x1 - b.x0)) : 0; // Bogen in die Nachbarreihe
    SP.projectile(X, b.ammo, (b.x + HOUSE) * SX, (b.r + 0.45 + (b.lean || 0) * k - (b.lean ? Math.sin(k * Math.PI) * 0.25 : 0)) * S, S, b.lvl, G.t);
  }
  // besiegte Schnecken: plattdrücken und ausblenden
  for (const k of G.corpses) {
    const f = k.t / 0.45, x = (k.x + HOUSE + 0.45) * SX, y = (k.ry + 0.5) * S;
    X.save(); X.globalAlpha = f; X.translate(x, y + S * 0.3); X.scale(1 + (1 - f) * 0.4, f); X.translate(-x, -(y + S * 0.3));
    snail(X, { ...k, hp: k.max, hit: 1 - f > 0.5 ? 0 : 0.1 }, x, y, S); X.restore();
  }
  X.globalAlpha = 1;
  for (const s of G.snails) {
    const x = (s.x + HOUSE + 0.45 + (s.type === 'koenigin' ? 0.15 : 0.5) * s.hit) * SX, y = (s.ry + 0.5) * S - (s.hop > 0 ? Math.sin(s.hop / 0.45 * Math.PI) * S * 0.45 : 0);
    snail(X, s, x, y, S, QU.snailPose(s, ui.calm));
    if (s.stun > 0) SP.stunStars(X, x - S * 0.25, y - S * 0.46, S, G.t);
    if (s.poisT > 0) for (let i = 0; i < 3; i++) { const k = (G.t * 0.9 + i / 3) % 1; X.globalAlpha = 1 - k; X.fillStyle = SP.INK; SP.circ(X, x + (i - 1) * S * 0.2, y - k * S * 0.5, S * 0.065); X.fillStyle = '#a6e05c'; SP.circ(X, x + (i - 1) * S * 0.2, y - k * S * 0.5, S * 0.042); X.globalAlpha = 1; }
  }
  for (const s of G.snails) if (s.boss === 'bunker') SP.bossBar(X, s, Math.min((COLS + HOUSE - 0.2) * SX, (s.x + HOUSE + 0.45) * SX), (s.ry + 0.5) * S, S);
  // Schnecken am Ziel fressen den Kohlkopf ihrer Reihe, rülpsen und verschwinden
  for (const f of G.feasts) {
    const left = 1 - f.bites / FEAST.bites.length; // Biss für Biss, darunter liegt schon der Strunk
    if (!f.leftover && left > 0) SP.cabbage(X, (FEAST.cab + HOUSE) * SX, (f.r + 0.55) * S, S, left);
    const fade = Math.min(1, Math.max(0, (FEAST.end - f.t) / (FEAST.end - FEAST.burp))), x = (f.x + HOUSE + 0.45) * SX, y = (f.ry + 0.5) * S;
    const puff = f.burp ? 1 + 0.12 * Math.sin(Math.min(1, (f.t - FEAST.burp) / 0.25) * Math.PI) : 1; // Rülpser bläht kurz auf
    X.save(); X.globalAlpha = fade; X.translate(x, y + S * 0.3); X.scale(puff, puff); X.translate(-x, -(y + S * 0.3));
    snail(X, { ...f, eat: f.t < FEAST.burp }, x, y, S); X.restore();
  }
  X.globalAlpha = 1;
  lobbed(X, G, S, SX);
  layer(X, 'front', V, theme, bushes);
  // Warnzeichen: Schnecke kommt in den nächsten 3 s in diese Reihe
  if (!G.over) {
    const soon = new Set(G.queue.filter(q => q.t - G.waveT < 3).map(q => q.row));
    for (const r of soon) {
      const x = (COLS + HOUSE + 0.25) * SX, y = (r + 0.5) * S, p = 0.85 + 0.15 * Math.sin(G.t * 12);
      X.fillStyle = SP.INK; SP.circ(X, x, y, S * 0.23 * p); X.fillStyle = '#e8402a'; SP.circ(X, x, y, S * 0.185 * p);
      X.fillStyle = '#fff'; X.font = Math.round(S * 0.26) + 'px "Bagel Fat One",Fredoka,sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle';
      X.fillText('!', x, y + 1); X.textBaseline = 'alphabetic';
    }
  }
  // Windböe: Warnung und Böe
  if (G.wind && (G.windWarn > 0 || G.gust > 0)) {
    X.strokeStyle = G.gust > 0 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,' + (0.25 + 0.2 * Math.sin(G.t * 14)) + ')'; X.lineWidth = 2.5; X.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = L + ((i * 137) % 100) / 100 * W, base = ((i * 61 + G.t * 300 * G.windDir) % H + H) % H, len = S * (G.gust > 0 ? 0.9 : 0.45);
      X.beginPath(); X.moveTo(x, base); X.quadraticCurveTo(x + S * 0.15, base + len * 0.5 * G.windDir, x, base + len * G.windDir); X.stroke();
    }
  }
  // Lawine rollt durch die Reihe
  for (const a of G.slides) if (a.t <= 0) {
    const k = -a.t / 0.7; X.globalAlpha = Math.min(1, (1 - k) * 2.5);
    for (let i = 0; i < 16; i++) { const px = (HOUSE + COLS * (1.1 - k * 1.5) + i * 0.17) * SX, q = S * (0.2 + (i * 7 % 5) * 0.035), y = (a.r + 0.5 + Math.sin(i * 2.4 + G.t * 9) * 0.22) * S; X.fillStyle = '#a9c9e2'; SP.circ(X, px, y + S * 0.04, q); X.fillStyle = '#f8fcff'; SP.circ(X, px, y, q * 0.9); }
    X.globalAlpha = 1;
  }
  for (const b of G.birds) SP.amsel(X, (b.x + HOUSE + 0.4) * SX, (b.r + 0.4) * S, S, G.t);
  for (const g of G.rings) {
    const k = 1 - g.t / 0.6; X.strokeStyle = g.col || '#ffd166'; X.lineWidth = 6 * (1 - k) + 1; X.globalAlpha = 1 - k;
    X.beginPath(); X.arc((g.x + HOUSE) * SX, (g.r + 0.5) * S, S * (0.3 + k * 1.3), 0, Math.PI * 2); X.stroke();
  }
  X.globalAlpha = 1;
  for (const p of G.parts) { X.globalAlpha = Math.min(1, p.t * 2); X.fillStyle = p.col; SP.circ(X, (p.x + HOUSE) * SX, p.y * S, p.r); }
  X.globalAlpha = 1;

  if (G.night) {
    nightLayer(X, G, V);
    // Augen von Schnecken im Dunkeln
    for (const s of G.snails) if (!s.lit) {
      const x = (s.x + HOUSE + 0.45) * SX, y = (s.ry + 0.5) * S;
      if (s.shellT > 0) continue;
      X.fillStyle = '#ffe680'; for (const [ex, ey, r] of eyeSpots(s)) SP.ell(X, x + ex * S, y + ey * S, r * S * 0.45, r * S * 0.6);
    }
    for (const f of G.flies) {
      X.globalAlpha = 0.5 + 0.5 * Math.sin(f.a * 3); X.fillStyle = '#fff2a8';
      SP.circ(X, (f.x + HOUSE) * SX, f.y * S, S * 0.03);
    }
    X.globalAlpha = 1;
  }
  const drops = Math.min(160, Math.round(W * V.H / 4500)); // gleiche Dichte auf jedem Bildschirm
  if (G.weather === 'rain' && G.alp) {
    X.fillStyle = 'rgba(230,240,255,.14)'; X.fillRect(L, T, W, V.H);
    X.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < drops; i++) { const x = L + ((i * 97.3 + G.t * 18 + Math.sin(G.t + i) * 12) % W + W) % W, y = T + (i * 53.1 + G.t * 70) % V.H; SP.circ(X, x, y, 1.6 + (i % 3)); }
  } else if (G.weather === 'rain') {
    X.fillStyle = 'rgba(40,90,160,.16)'; X.fillRect(L, T, W, V.H);
    X.strokeStyle = 'rgba(200,230,255,.55)'; X.lineWidth = 1.5; X.beginPath();
    for (let i = 0; i < drops; i++) { const x = L + (i * 97.3 + G.t * 40) % W, y = T + (i * 53.1 + G.t * 520) % V.H; X.moveTo(x, y); X.lineTo(x - 3, y + 12); }
    X.stroke();
  }

  // Wasser zum Einsammeln
  for (const k of G.pickups) {
    if (k.y >= k.ty) { X.fillStyle = 'rgba(0,0,0,.18)'; SP.ell(X, (k.x + HOUSE) * SX, (k.y + 0.3) * S, S * 0.16, S * 0.05); }
    SP.pickup(X, k.kind, (k.x + HOUSE) * SX, k.y * S, S, G.t + k.x, k.t < 2.5);
  }

  // Tutorial-Hand
  const tut = ui.tut;
  if (tut && tut.tap) {
    const [r, c] = tut.tap, ph = (G.t * 1.4) % 1;
    SP.hand(X, (c + HOUSE + 0.55) * SX, (r + 0.55) * S + Math.sin(ph * Math.PI) * -S * 0.12, S, ph > 0.5 ? ph - 0.5 : 0);
  }
  if (tut && tut.swipe && !(d && d.mode)) {
    const { c, r, dir } = tut.swipe, ph = (G.t * 0.8) % 1, e = Math.min(1, ph * 1.6);
    const x = (c + HOUSE + 0.55) * SX, y0 = (r + 0.55) * S;
    X.globalAlpha = 0.5; X.strokeStyle = '#fff7e6'; X.lineWidth = 4; X.setLineDash([6, 6]);
    X.beginPath(); X.moveTo(x - S * 0.05, y0); X.lineTo(x - S * 0.05, y0 + dir * S * 0.9); X.stroke(); X.setLineDash([]);
    X.globalAlpha = ph < 0.85 ? 1 : (1 - ph) / 0.15;
    SP.hand(X, x, y0 + dir * S * 0.9 * e * e * (3 - 2 * e), S, 0);
    X.globalAlpha = 1;
  }

  X.textAlign = 'center'; X.lineJoin = 'round';
  for (const t of G.texts) {
    X.globalAlpha = Math.min(1, t.t * 2); X.font = Math.round(S * 0.26) + 'px "Bagel Fat One",Fredoka,sans-serif';
    X.strokeStyle = SP.INK; X.lineWidth = Math.max(4, S * 0.08); X.strokeText(t.text, (t.x + HOUSE) * SX, t.y * S);
    X.fillStyle = t.col; X.fillText(t.text, (t.x + HOUSE) * SX, t.y * S);
  }
  X.globalAlpha = 1;
  J.draw(X, V, ui.hudDrop); CH.draw(X, V, G, ui.calm);
  if (G.banner && ui.running) {
    // Auf niedrigen Bildschirmen schmal am oberen Rand, damit die erste Reihe sichtbar bleibt
    X.font = (V.low ? 14 : Math.round(Math.max(15, S * 0.28))) + 'px "Bagel Fat One",Fredoka,sans-serif';
    const w = X.measureText(G.banner.msg).width + 28, h = V.low ? 21 : Math.max(30, S * 0.5);
    X.globalAlpha = Math.min(1, G.banner.t * 2);
    const by = V.low ? -3 : S * 0.08, bx = (HOUSE + COLS / 2) * SX;
    X.fillStyle = '#2b1a12'; SP.rr(X, bx - w / 2, by, w, h, h / 2);
    X.fillStyle = '#fff7e6'; X.textBaseline = 'middle'; X.fillText(G.banner.msg, bx, by + h / 2 + 1); X.textBaseline = 'alphabetic';
    X.globalAlpha = 1;
  }
  X.restore();
}

// Nachschub segelt an einem Schirm ein
function schirm(X, p, x, y, S, t, ammo) {
  const k = Math.min(1, p.fall / 0.7), py = y - S * 1.9 * p.fall, sx = Math.sin(t * 7 + x) * S * 0.05, top = py - S * 0.95;
  X.fillStyle = `rgba(0,0,0,${0.24 * (1 - k * 0.7)})`; SP.ell(X, x, y + S * 0.38, S * 0.3 * (1 - k * 0.5), S * 0.08);
  X.strokeStyle = SP.INK; X.lineWidth = Math.max(1.5, S * 0.03); X.beginPath(); for (const d of [-0.42, 0, 0.42]) { X.moveTo(x + sx + d * S, top + S * 0.3); X.lineTo(x + d * S * 0.35, py - S * 0.2); } X.stroke();
  plant(X, p, x, py, S, t, ammo);
  X.beginPath(); X.moveTo(x + sx - S * 0.5, top + S * 0.32); X.quadraticCurveTo(x + sx - S * 0.46, top - S * 0.14, x + sx, top - S * 0.14); X.quadraticCurveTo(x + sx + S * 0.46, top - S * 0.14, x + sx + S * 0.5, top + S * 0.32);
  for (const d of [0.33, 0, -0.33]) X.quadraticCurveTo(x + sx + (d + 0.0835) * S, top + S * 0.2, x + sx + (d - 0.0835) * S - (d < 0 ? S * 0.0835 : 0), top + S * 0.32);
  X.closePath(); X.fillStyle = '#e8402a'; X.fill(); X.lineWidth = Math.max(2, S * 0.05); X.stroke();
}
function plant(X, p, x, y, S, t, ammo) {
  if (p.type === 'stein') { SP.stein(X, x, y, S, t, QU.pose(p)); return; }
  y += Math.sin(t * 2.2 + x * 0.05) * S * 0.015; // leichtes Wippen
  if (p.mv) y -= p.mv.d * S * p.mv.t / 0.3; // Velo unterwegs
  const sc = p.pop > 0 ? 1 + p.pop * 0.8 : 1;
  if (sc !== 1) { X.save(); X.translate(x, y); X.scale(sc, sc); X.translate(-x, -y); }
  if (p.boost > 0) { X.globalAlpha = Math.min(0.5, p.boost); X.fillStyle = '#ffe27a'; SP.circ(X, x, y, S * (0.4 + 0.04 * Math.sin(t * 12))); X.globalAlpha = 1; }
  SP.helper(X, p.type, x, y, S, t, p, ammo, pose(p) || QU.pose(p));
  if (p.fed > 0) { const k = (t * 0.8 + x * 0.01) % 1; X.globalAlpha = 1 - k; X.strokeStyle = SP.INK; X.lineWidth = S * 0.11; X.lineCap = 'round'; const a = x + S * 0.3, b = y - S * (0.2 + k * 0.25), q = S * 0.07; for (const [c, w] of [[SP.INK, 0.11], ['#8fe35a', 0.05]]) { X.strokeStyle = c; X.lineWidth = S * w; X.beginPath(); X.moveTo(a - q, b); X.lineTo(a + q, b); X.moveTo(a, b - q); X.lineTo(a, b + q); X.stroke(); } X.globalAlpha = 1; }
  if (p.frost > 0) SP.frost(X, x, y, S, p.frost);
  if (sc !== 1) X.restore();
  if (p.hp < p.max) SP.bar(X, x - S * 0.3, y - S * 0.48, S * 0.6, p.hp / p.max, '#8fd35a');
  if (p.lvl > 0) for (let i = 0; i < p.lvl; i++) SP.star(X, x - S * 0.33, y + S * 0.34 - i * S * 0.19, S / 60 * 1.25);
}
