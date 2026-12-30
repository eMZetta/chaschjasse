// Treffereffekte: spielt die Ereignisse der Engine (G.ev) ab, ohne die Regeln zu berühren.
// Läuft in echter Zeit weiter, auch während das Spiel für einen Moment anhält.
import { COLS, ROWS, HOUSE } from './config.js';
import * as SP from './sprites.js';
import * as SN from './snails.js';
import { defOf } from './engine.js';

const DISP = '"Bagel Fat One",Fredoka,sans-serif', MAXP = 170;
const CONFETTI = ['#e8402a', '#ffc233', '#1f4fa8', '#63b046', '#b874e0', '#fffdf6'];
const rand = (a, b) => a + Math.random() * (b - a);
const back = t => { const u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }; // federt über das Ziel hinaus
const clamp = t => Math.max(0, Math.min(1, t));

let parts, debris, words, bursts, merges, drops, stop, slow, queen, hurt, bump;
export function reset() { parts = []; debris = []; words = []; bursts = []; merges = []; drops = []; stop = slow = hurt = bump = 0; queen = null; }
reset();

// Positionen in Feldern; x zählt ab der ersten Spalte, y ab der obersten Reihe
function puff(x, y, cols, n, power = 1) {
  for (let i = 0; i < n && parts.length < MAXP; i++) {
    const a = rand(0, Math.PI * 2), v = rand(0.6, 2.6) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6 * power, g: 7, t: 0, life: rand(0.35, 0.75), r: rand(0.03, 0.085), col: cols[i % cols.length] });
  }
}
function confetti(x, y, n, spread) {
  for (let i = 0; i < n && parts.length < MAXP; i++)
    parts.push({ x: x + rand(-spread, spread), y, vx: rand(-2.4, 2.4), vy: rand(-5.5, -2), g: 4.5, t: 0, life: rand(1, 1.9), r: rand(0.05, 0.09), col: CONFETTI[i % CONFETTI.length], flat: rand(3, 9) });
}
const fling = (kind, x, y, k = 1) => debris.push({ kind, x, y, floor: y + 0.28, vx: rand(1.2, 2.6), vy: rand(-5.2, -4), a: 0, va: rand(5, 11), k, t: 0, bounces: 0 });
function word(text, x, y, size, o = {}) { words.push({ text, x, y, size, t: 0, life: 1, col: '#ffc233', edge: '#d8371f', tilt: rand(-0.09, 0.09), ...o }); }
function water(x, y, n) { for (let i = 0; i < n && drops.length < 24; i++) drops.push({ x, y, bx: x + rand(-0.9, 0.9), by: y - rand(0.3, 1.3), t: -i * 0.06, life: rand(0.42, 0.55) }); }

// calm: System-Einstellung «Bewegung reduzieren». Dann weder Zeitstopp noch Blitzen noch Fliegendes.
export function event(e, calm) {
  if (e.k === 'hit') { bursts.push({ x: e.x, y: e.y, t: 0, life: 0.16, n: 6, r: 0.2 + e.lvl * 0.07, a: rand(0, 1) }); return; }
  if (e.k === 'pickup') { water(e.x, e.y, 4); return; }
  if (e.k === 'bite') { puff(e.x + 0.12, e.y - 0.05, e.leftover ? ['#cfe3a4', '#8a5633'] : ['#4c9a43', '#9bd66a', '#e0f7bd'], calm ? 3 : 7, 0.55); return; } // Kohlkrümel
  if (e.k === 'life') { hurt = 1; if (!calm) stop = Math.max(stop, 0.1); return; }
  if (e.k === 'block') { bursts.push({ x: e.x, y: e.y, t: 0, life: 0.18, n: 5, r: 0.26, a: rand(0, 1), col: '#dfe8ee' }); return; }
  if (e.k === 'alarm') { for (let i = 0; i < 3; i++) bursts.push({ x: COLS / 2, y: ROWS / 2, t: 0, life: 0.45 + i * 0.12, n: 18, r: 2.2 + i, a: i * 0.2, col: '#ff6a4a' }); word('Alarm!', COLS / 2, ROWS * 0.42, 0.9, { col: '#fffdf2' }); return; }
  if (e.k === 'slide') { puff(COLS * 0.5, e.r + 0.5, ['#ffffff', '#d5e8f7'], 24, 2); return; }
  if (e.k === 'rage') { bursts.push({ x: e.x + 0.5, y: e.y + 0.4, t: 0, life: 0.6, n: 16, r: 1.5, a: 0, col: '#ff6a4a' }); word(e.text || 'Wütend!', e.x + 0.5, e.y - 0.4, 0.5, { col: '#ffd166' }); if (!calm) stop = Math.max(stop, 0.18); return; }
  if (e.k === 'lob') {
    for (const r of e.rows) { puff(e.c + 0.5, r + 0.6, ['#7a5230', '#5a3a20', '#7fb04a'], calm ? 5 : 14, 1.3); bursts.push({ x: e.c + 0.5, y: r + 0.5, t: 0, life: 0.25, n: 9, r: 0.6, a: rand(0, 1), col: '#a9793f' }); }
    if (!e.hits) word('Daneben!', e.c + 0.5, e.rows[0] + 0.3, 0.55, { col: '#d9f7b0', edge: '#3f7a2a' });
    return;
  }
  if (e.k === 'board') { if (!calm) fling('brett', e.x, e.y); return; }
  if (e.k === 'win') { if (!calm) for (const x of [0.12, 0.5, 0.88]) confetti(COLS * x, ROWS * 0.75, 34, 0.5); return; }
  if (e.k === 'queen') { queen = { t: 0, name: e.name, skin: e.skin }; if (!calm) slow = 1.1; return; }
  if (e.k === 'kill') {
    const c = SN.SNAIL_COLORS[e.skin || e.type], boss = e.type === 'koenigin';
    water(e.x, e.y, boss ? 8 : 1);
    if (e.how === 'bier') return;
    puff(e.x, e.y + 0.15, [c.c, c.d, c.l], boss ? 40 : 11, boss ? 2 : 1);
    bursts.push({ x: e.x, y: e.y, t: 0, life: boss ? 0.5 : 0.22, n: boss ? 14 : 8, r: boss ? 1.5 : 0.42, a: rand(0, 1) });
    if (calm) return;
    if (c.sh || e.type === 'panzer') fling(e.skin || e.type, e.x + 0.1, e.y, boss ? 1.4 : 1);
    if (e.board) fling('brett', e.x, e.y);
    if (SN.hasNut(e.type)) fling('nuss', e.x - 0.25, e.y - 0.15);
    if (boss) { fling(e.skin === 'general' ? 'muetze' : 'krone', e.x - 0.3, e.y - 0.4, 1.4); confetti(e.x, e.y, 50, 0.6); word(e.skin === 'general' ? 'General besiegt!' : 'Königin besiegt!', COLS / 2, ROWS * 0.4, 0.8, { life: 1.9, col: '#ecccff', edge: '#7a43b8' }); stop = 0.22; slow = 1.1; }
    return;
  }
  if (e.k === 'combo') {
    const big = Math.min(4, e.chain - 1), x = e.c + 1.5, y = e.r + 0.5;
    merges.push({ ...e, t: 0, life: 0.2 });
    bursts.push({ x, y, t: 0, life: 0.45, n: 12, r: 0.95 + big * 0.2, a: rand(0, 1), col: '#ffe9a8', late: 0.12 });
    puff(x, y, ['#ffc233', '#ffe9a8', '#fffdf6'], 16 + big * 6, 1.3);
    word(e.makes ? defOf(e.makes).name + '!' : e.chain > 1 ? 'Kette ×' + e.chain + '!' : e.lvl === 1 ? 'Superkombo!' : 'Kombo!', x, y - 0.75, 0.46 + big * 0.1, { late: 0.1 });
    if (!calm) stop = Math.max(stop, 0.11 + big * 0.03);
  }
}

// Rückt die Effekte vor und liefert, wie schnell das Spiel gerade laufen soll (0 = Zeitstopp).
export function update(dt, calm) {
  const pace = stop > 0 ? 0 : slow > 0 ? 0.35 : 1;
  stop = Math.max(0, stop - dt); if (!stop) slow = Math.max(0, slow - dt);
  hurt = Math.max(0, hurt - dt * 1.8); bump = Math.max(0, bump - dt * 5);
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; if (p.flat) p.vx *= 1 - dt * 1.5; if (p.flat && p.vy > 1.6) p.vy = 1.6; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const d of debris) {
    d.t += dt; d.vy += 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt;
    if (d.y > d.floor && d.vy > 0 && d.bounces < 3) { d.y = d.floor; d.vy *= -0.5; d.va *= 0.65; d.vx *= 0.8; d.bounces++; d.knock = d.kind !== 'nuss'; }
    if (d.bounces >= 3) { d.y = d.floor; d.vy = 0; d.va = 0; d.vx *= 0.9; }
  }
  for (const l of [words, bursts, merges, drops]) for (const e of l) e.t += dt;
  for (const d of drops) if (d.t >= d.life) bump = 1;
  if (queen && (queen.t += dt) > 2) queen = null;
  const alive = e => e.t < e.life + (e.late || 0);
  parts = parts.filter(alive); words = words.filter(alive); bursts = bursts.filter(alive); merges = merges.filter(alive); drops = drops.filter(alive);
  debris = debris.filter(d => d.t < 1.5);
  return calm ? 1 : pace;
}
// Anzahl Aufschläge seit der letzten Abfrage, für den Ton
export function knocks() { let n = 0; for (const d of debris) if (d.knock) { d.knock = false; n++; } return n; }
export const counterBump = () => bump;

/* ---------- Zeichnen. Nullpunkt ist die linke obere Ecke des Spielfelds ---------- */
function burst(X, b, S, SX) {
  const t = b.t - (b.late || 0); if (t < 0) return;
  const k = clamp(t / b.life), x = (b.x + HOUSE) * SX, y = b.y * S, r0 = b.r * S * (0.35 + k * 0.5), r1 = b.r * S * (0.6 + k * 0.75);
  X.strokeStyle = b.col || '#fffdf6'; X.lineWidth = Math.max(1.5, S * 0.07 * (1 - k)); X.lineCap = 'round'; X.globalAlpha = 1 - k * k; X.beginPath();
  for (let i = 0; i < b.n; i++) { const a = b.a + i / b.n * Math.PI * 2, f = i % 2 ? 0.78 : 1; X.moveTo(x + Math.cos(a) * r0 * f, y + Math.sin(a) * r0 * f); X.lineTo(x + Math.cos(a) * r1 * f, y + Math.sin(a) * r1 * f); }
  X.stroke(); X.globalAlpha = 1;
}
// Schriftzug wie das Logo: Tinte aussen, farbige Kante nach unten versetzt, helle Fläche
function lettering(X, text, size, col, edge) {
  X.font = Math.round(size) + 'px ' + DISP; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  const d = size * 0.09;
  X.strokeStyle = SP.INK; X.lineWidth = size * 0.34; X.strokeText(text, 0, d); X.strokeText(text, 0, 0);
  X.strokeStyle = edge; X.lineWidth = size * 0.15; X.strokeText(text, 0, d); X.strokeText(text, 0, 0);
  const g = X.createLinearGradient(0, -size * 0.4, 0, size * 0.4); g.addColorStop(0.3, '#fffdf2'); g.addColorStop(1, col);
  X.fillStyle = g; X.fillText(text, 0, 0); X.textBaseline = 'alphabetic';
}

export function draw(X, V, hudDrop) {
  const { S, SX, W, H, OX, OY } = V;
  X.save();
  // Verschmelzen: die beiden äusseren Helfer fliegen in die Mitte
  for (const m of merges) {
    const k = clamp(m.t / m.life), e = k * k, y = (m.r + 0.5) * S - Math.sin(k * Math.PI) * S * 0.25;
    for (const side of [-1, 1]) {
      const x = (m.c + 1.5 + side * (1 - e) + HOUSE) * SX;
      SP.helper(X, m.type, x, y, S * (1 - e * 0.3), 0, { lvl: m.lvl });
    }
  }
  for (const b of bursts) burst(X, b, S, SX);
  for (const p of parts) {
    const a = 1 - p.t / p.life; X.globalAlpha = Math.min(1, a * 2.5);
    const x = (p.x + HOUSE) * SX, y = p.y * S, r = p.r * S;
    if (p.flat) { X.save(); X.translate(x, y); X.rotate(p.t * p.flat); X.scale(1, Math.cos(p.t * p.flat * 1.7)); X.fillStyle = p.col; X.fillRect(-r, -r * 0.65, r * 2, r * 1.3); X.restore(); }
    else { X.fillStyle = SP.INK; SP.circ(X, x, y, r * (0.5 + a * 0.5) + S * 0.018); X.fillStyle = p.col; SP.circ(X, x, y, r * (0.5 + a * 0.5)); }
  }
  X.globalAlpha = 1;
  for (const d of debris) { X.globalAlpha = clamp((1.5 - d.t) * 4); SN.debris(X, d.kind, (d.x + HOUSE) * SX, d.y * S, S * d.k, d.a); }
  X.globalAlpha = 1;
  // Wasser fliegt zum Zähler
  for (const d of drops) {
    const t = clamp(d.t / d.life), e = t * t * (3 - 2 * t), u = 1 - e;
    const x0 = (d.x + HOUSE) * SX, y0 = d.y * S, x1 = (d.bx + HOUSE) * SX, y1 = d.by * S;
    if (d.t >= 0) SP.droplet(X, u * u * x0 + 2 * u * e * x1 + e * e * (hudDrop.x - OX), u * u * y0 + 2 * u * e * y1 + e * e * (hudDrop.y - OY), S * (0.5 - e * 0.18));
  }
  for (const w of words) {
    const t = w.t - (w.late || 0); if (t < 0) continue;
    const size = w.size * S, half = size * w.text.length * 0.3;
    const x = Math.max(half - OX + 6, Math.min(W - OX - half - 6, (w.x + HOUSE) * SX)), y = Math.max(size * 0.8, w.y * S);
    X.save(); X.translate(x, y - t * S * 0.16); X.rotate(w.tilt);
    const k = back(clamp(t / 0.2)), out = clamp((w.life - t) / 0.2); X.scale(k, k); X.globalAlpha = out;
    lettering(X, w.text, size, w.col, w.edge); X.restore();
  }
  // Roter Rand, wenn eine Schnecke durchgekommen ist
  if (hurt > 0) {
    const g = X.createRadialGradient(W / 2 - OX, H / 2 - OY, Math.min(W, H) * 0.35, W / 2 - OX, H / 2 - OY, Math.hypot(W, H) * 0.55);
    g.addColorStop(0, 'rgba(220,40,20,0)'); g.addColorStop(1, `rgba(220,40,20,${0.6 * hurt})`); X.fillStyle = g; X.fillRect(-OX, -OY, W, H);
  }
  if (queen) entrance(X, V);
  X.restore();
}

// Auftritt der Königin: violettes Band mit grossem Porträt
function entrance(X, { S, W, H, OX, OY }) {
  const t = queen.t, open = clamp(t / 0.22) * clamp((2 - t) / 0.25), h = Math.min(H * 0.44, S * 2.6) * open, cy = H * 0.52;
  X.save(); X.translate(-OX, -OY);
  X.fillStyle = `rgba(24,10,40,${0.4 * open})`; X.fillRect(0, 0, W, H);
  X.translate(0, cy); X.rotate(-0.035); X.beginPath(); X.rect(-40, -h / 2, W + 80, h); X.save(); X.clip();
  X.fillStyle = '#552a8a'; X.fillRect(-40, -h / 2, W + 80, h);
  X.fillStyle = '#6b38a6'; const st = S * 0.9; for (let x = -st * 4 - (t * S * 1.6) % (st * 2); x < W + st * 3; x += st * 2) { X.beginPath(); X.moveTo(x, h / 2); X.lineTo(x + st, h / 2); X.lineTo(x + st + h * 0.5, -h / 2); X.lineTo(x + h * 0.5, -h / 2); X.fill(); }
  X.restore(); X.strokeStyle = SP.INK; X.lineWidth = S * 0.1; if (h > 4) X.stroke();
  // Schriftzug rechts neben den Helferkarten, die Königin ragt oben aus dem Band heraus
  const enter = 1 - Math.pow(1 - clamp((t - 0.1) / 0.4), 3), size = Math.min(S * 2, H * 0.34), left = OX + S * 0.5, qx = W - size * 0.95;
  X.globalAlpha = clamp((2 - t) / 0.2);
  SN.snail(X, { type: 'koenigin', skin: queen.skin, hp: 1, max: 1, wob: t * 2, hit: 0, eat: false, shellT: 0 }, qx + size * 2 * (1 - enter) - t * S * 0.1, size * 0.08, size);
  const room = qx - size * 0.85 - left, fit = Math.min(S * 0.85, room / (queen.name.length * 0.56));
  X.translate(left + room / 2 - W * 0.8 * (1 - enter) + t * S * 0.06, 0);
  lettering(X, queen.name, fit, '#ffc233', '#d8371f');
  X.restore();
}
