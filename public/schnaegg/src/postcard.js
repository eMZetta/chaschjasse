// Der Tagesrapport als Bild zum Teilen (1080 × 1080). Wird erst beim Antippen gezeichnet und nirgends gespeichert.
import { LOGO } from './logo.js';
import { RANKS, badge } from './ranks.js';
import { ico } from './ui.js';

const SIZE = 1080, INK = '#2b1a12', DISP = '"Bagel Fat One", Fredoka, sans-serif', TEXT = 'Fredoka, sans-serif';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Zahlen der Runde als Zeilen
export function lines({ kills = 0, shifts = 0, combos = 0, lives = 0, won = false }) {
  return [plural(kills, 'Schnecke', 'Schnecken') + ' abgewehrt', plural(shifts, 'Spalte', 'Spalten') + ' geschoben', plural(combos, 'Kombo', 'Kombos') + ' ausgelöst', won ? plural(lives, 'Kohlkopf', 'Kohlköpfe') + ' in Reserve' : 'Salat: vermisst'];
}
// Bricht Text um. width misst die Breite einer Zeile
export function wrap(text, max, width) {
  const out = []; let row = '';
  for (const w of text.split(' ')) { const next = row ? row + ' ' + w : w; if (row && width(next) > max) { out.push(row); row = w; } else row = next; }
  return row ? [...out, row] : out;
}
// Verkleinert die Schrift, bis die Zeile passt
function fit(X, text, x, y, size, max, font = DISP, weight = 400) {
  do X.font = `${weight} ${size}px ${font}`; while (X.measureText(text).width > max && (size -= 2) > 16);
  X.fillText(text, x, y);
}
// SVG aus dem Spiel als Bild. Safari braucht dafür feste Masse und den Namensraum
async function draw(X, svg, x, y, h, flip = false) {
  const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number), w = h * vw / vh;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg ${svg.includes('xmlns=') ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${Math.round(w)}" height="${Math.round(h)}" `));
  await img.decode();
  X.save(); X.translate(x, y); if (flip) X.scale(-1, 1); X.drawImage(img, -w / 2, 0, w, h); X.restore();
}
function box(X, x, y, w, h, r, fill, line = 7) { X.beginPath(); X.roundRect(x, y, w, h, r); X.fillStyle = fill; X.fill(); if (line) { X.lineWidth = line; X.strokeStyle = INK; X.stroke(); } }

// d: { where, title, stars (null = keine), rows, quote, stamp, figure (SVG), flip, bad, rank }. Liefert die Canvas, der Aufrufer gibt sie frei
export async function postcard(d) {
  await Promise.all([document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('600 40px Fredoka')]).catch(() => {});
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const X = c.getContext('2d');
  X.lineJoin = 'round';
  X.fillStyle = '#5d6b3a'; X.fillRect(0, 0, SIZE, SIZE);
  for (const [x, y, rx, ry, a, f] of [[90, 60, 210, 110, .3, '#6f7f42'], [1000, 190, 170, 120, -.5, '#6f7f42'], [60, 900, 150, 220, .2, '#4c5a30'], [980, 980, 260, 120, -.2, '#6f7f42'], [760, 40, 190, 70, .1, '#4c5a30'], [1050, 620, 90, 200, .1, '#4c5a30']]) { X.fillStyle = f; X.beginPath(); X.ellipse(x, y, rx, ry, a, 0, 7); X.fill(); }
  await draw(X, LOGO, 540, 18, 208);
  // Papier mit Häuschen
  box(X, 50, 258, 980, 780, 40, INK, 0); box(X, 50, 246, 980, 780, 40, '#fffdf6', 9);
  X.save(); X.beginPath(); X.roundRect(55, 251, 970, 770, 36); X.clip(); X.strokeStyle = 'rgba(93,107,58,.14)'; X.lineWidth = 3;
  for (let i = 100; i < 1030; i += 50) { X.beginPath(); X.moveTo(i, 246); X.lineTo(i, 1026); X.moveTo(50, i + 190); X.lineTo(1030, i + 190); X.stroke(); }
  X.restore();
  X.textBaseline = 'alphabetic'; X.textAlign = 'left';
  box(X, 90, 284, 330, 62, 14, '#5d6b3a', 0); X.fillStyle = '#fffdf6'; X.textAlign = 'center'; fit(X, 'Tagesrapport', 255, 329, 40, 300);
  X.textAlign = 'left'; X.fillStyle = '#6f5a4c'; fit(X, d.where, 446, 327, 34, 545, TEXT, 600);
  X.fillStyle = INK; fit(X, d.title, 90, 432, 78, 550);
  // Figur mit Sprechblase
  // Rand dazu, denn Schoggi, Fühler und Arme ragen über den Kasten der Figur hinaus
  await draw(X, d.figure.replace(/viewBox="([^"]+)"/, (_, v) => { const [x, y, w, h] = v.split(' ').map(Number); return `viewBox="${x - 60} ${y - 10} ${w + 120} ${h + 20}"`; }), d.bad ? 272 : 260, d.bad ? 644 : 618, d.bad ? 372 : 400, d.flip);
  X.font = `400 32px ${DISP}`; const q = wrap(d.quote, 300, s => X.measureText(s).width), bh = q.length * 38 + 28, by = 612 - bh;
  box(X, 90, by, 340, bh, 24, '#fffdf6'); X.beginPath(); X.moveTo(226, 609); X.lineTo(250, 640); X.lineTo(274, 609); X.fillStyle = INK; X.fill();
  X.fillStyle = INK; X.textAlign = 'center'; q.forEach((s, i) => X.fillText(s, 260, by + 45 + i * 38)); X.textAlign = 'left';
  // Sterne und Zahlen
  let y = 470; if (d.stars != null) { for (let i = 1; i <= 3; i++) await draw(X, ico(i <= d.stars ? 'star' : 'star0'), 470 + i * 118, y, 124); y += 128; }
  y += 46; for (const r of d.rows) { X.fillStyle = '#5d6b3a'; X.beginPath(); X.arc(522, y - 12, 9, 0, 7); X.fill(); X.fillStyle = INK; fit(X, r, 550, y, 38, 450, TEXT, 600); y += 56; }
  // Dienstgrad
  await draw(X, badge(d.rank), 552, 898, 92); X.fillStyle = '#6f5a4c'; fit(X, 'Dienstgrad', 612, 932, 28, 240, TEXT, 600); X.fillStyle = INK; fit(X, RANKS[d.rank].name, 612, 976, 42, 240);
  // Stempel
  X.save(); X.translate(842, 404); X.rotate(-.13); X.font = `400 38px ${DISP}`; const t = d.stamp.toUpperCase(), w = X.measureText(t).width + 44;
  X.strokeStyle = X.fillStyle = d.bad ? '#a52513' : '#3f6a24'; X.lineWidth = 7; X.beginPath(); X.roundRect(-w / 2, -34, w, 66, 12); X.save(); X.fillStyle = '#fffdf6'; X.fill(); X.restore(); X.stroke(); X.textAlign = 'center'; X.fillText(t, 0, 13); X.restore();
  return c;
}
