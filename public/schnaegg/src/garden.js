// Gartenansicht: für jeden Stern wächst ein Gemüse.
import { circ, ell, rr } from './sprites.js';
import { sticker } from './ui.js';

function carrot(X, x, y, s) {
  X.fillStyle = '#3f9a35';
  for (const a of [-0.5, 0, 0.5]) { X.save(); X.translate(x, y - s * 0.05); X.rotate(a); ell(X, 0, -s * 0.22, s * 0.06, s * 0.2); X.restore(); }
  X.fillStyle = '#f28c28'; X.beginPath(); X.moveTo(x - s * 0.14, y); X.lineTo(x + s * 0.14, y); X.lineTo(x, y + s * 0.32); X.closePath(); X.fill();
}
function cabbage(X, x, y, s) {
  X.fillStyle = '#5fae4a'; circ(X, x, y, s * 0.24);
  X.fillStyle = '#8fd35a'; circ(X, x - s * 0.06, y - s * 0.04, s * 0.15);
  X.strokeStyle = '#3f8f2f'; X.lineWidth = 1.5; X.beginPath(); X.arc(x, y, s * 0.18, 0.4, 2.4); X.stroke();
}
function pumpkin(X, x, y, s) {
  X.fillStyle = '#e8761f'; ell(X, x - s * 0.1, y, s * 0.14, s * 0.18); ell(X, x + s * 0.1, y, s * 0.14, s * 0.18);
  X.fillStyle = '#f39233'; ell(X, x, y, s * 0.14, s * 0.2);
  X.fillStyle = '#4f7a2a'; rr(X, x - s * 0.03, y - s * 0.28, s * 0.06, s * 0.1, 2);
}
const VEG = [carrot, cabbage, pumpkin];

export function drawGarden(cv, total, max) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const X = cv.getContext('2d'); X.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i * 26 < w; i++) { X.fillStyle = i % 2 ? '#7fc04b' : '#89c955'; X.fillRect(i * 26, 0, 26, h); } // gemähter Rasen
  const rows = Math.max(3, Math.round(Math.sqrt(max * h / w * 0.75))), cols = Math.ceil(max / rows), pad = 12;
  const cw = (w - pad * 2 - 8) / cols, rh = (h - pad * 2) / rows, s = Math.min(cw * 1.4, rh * 1.05);
  const veg = VEG.map(f => { const c = document.createElement('canvas'); sticker(c, 48, V => f(V, 24, 24, 40), { line: 2 }); return c; });
  for (let r = 0; r < rows; r++) {
    const y = pad + r * rh, by = y + rh * 0.42, bh = rh * 0.48;
    X.fillStyle = '#2b1a12'; rr(X, pad - 2, by - 2, w - pad * 2 + 4, bh + 5, bh * 0.4);
    X.fillStyle = '#6d4022'; rr(X, pad, by, w - pad * 2, bh, bh * 0.35);
    X.fillStyle = '#8a5530'; rr(X, pad, by, w - pad * 2, bh * 0.55, bh * 0.3);
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c; if (i >= max) continue;
      const x = pad + 4 + (c + 0.5) * cw;
      if (i < total) X.drawImage(veg[r % 3], x - s / 2, by + bh * 0.4 - s * 0.55, s, s);
      else { X.fillStyle = '#4d2a14'; ell(X, x, by + bh * 0.42, cw * 0.2, bh * 0.13); }
    }
  }
  for (const c of veg) c.width = c.height = 0; // sofort freigeben (iOS)
}
