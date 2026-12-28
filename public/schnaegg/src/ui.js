// Gemeinsame Bausteine der Oberfläche: Icons und Figuren mit Tintenkontur.
const INK = '#2b1a12';
const S = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
const ICONS = {
  // Einfarbige Bedienzeichen
  back: '<path d="M30 12L16 24l14 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M15 10.5q0-4 3.600-2l19 12.500q3 2 0 4l-19 12.500q-3.600 2-3.600-2Z" fill="currentColor"/>',
  pause: '<rect x="11" y="8" width="9.500" height="32" rx="3" fill="currentColor"/><rect x="27.500" y="8" width="9.500" height="32" rx="3" fill="currentColor"/>',
  cog: `<g fill="currentColor">${[0, 45, 90, 135].map(a => `<rect x="19" y="4" width="10" height="40" rx="3.500" transform="rotate(${a} 24 24)"/>`).join('')}</g><circle cx="24" cy="24" r="11.500" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="24" cy="24" r="7" fill="var(--hole,#1f4fa8)"/>`,
  on: '<path d="M6 18h8l12-9v30l-12-9H6Z" fill="currentColor"/><path d="M32 17a9 9 0 0 1 0 14M37 11a17 17 0 0 1 0 26" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>',
  off: '<path d="M6 18h8l12-9v30l-12-9H6Z" fill="currentColor"/><path d="M33 18l10 12M43 18L33 30" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>',
  redo: '<path d="M37 17A15 15 0 1 0 39 27" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M40 7v13H27Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  home: '<path d="M6 24L24 8l18 16M12 22v18h24V22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M11 25l9 9 17-20" fill="none" stroke="currentColor" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="currentColor" stroke-width="5.500"/><rect x="9" y="21" width="30" height="21" rx="6" fill="currentColor"/>',
  // Farbige Zeichen
  star: `<path d="M24 4.500l5.800 12.200 13.400 1.700-9.900 9.200 2.600 13.300L24 34.300l-11.900 6.600 2.600-13.300-9.900-9.200 13.400-1.700Z" fill="#ffc233" ${S}/><path d="M17 20l5-9" stroke="#fff0b8" stroke-width="3" stroke-linecap="round"/>`,
  star0: '<path d="M24 4.500l5.800 12.200 13.400 1.700-9.900 9.200 2.600 13.300L24 34.300l-11.900 6.600 2.600-13.300-9.900-9.200 13.400-1.700Z" fill="rgba(20,16,30,.38)" stroke="rgba(20,16,30,.5)" stroke-width="3.400" stroke-linejoin="round"/>',
  veg: `<path d="M22 14Q10 12 11 3q8 0 12 8 0-8 7-9 2 8-3 11 7-5 13-1-3 7-13 6Z" fill="#63b046" ${S}/><path d="M14 19q10-8 20 1-1 14-13 25-9-11-7-26Z" fill="#f58a26" ${S}/><path d="M18 26h6M22 34h5" stroke="#c75f10" stroke-width="3" stroke-linecap="round"/>`,
  drop: `<path d="M24 4Q10 21 10 30a14 14 0 0 0 28 0Q38 21 24 4Z" fill="#4db4f5" ${S}/><path d="M17 30q0 6 5 8" stroke="#d9f1ff" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
  heart: `<path d="M24 42C10 31 5 25 5 17A10 10 0 0 1 24 12a10 10 0 0 1 19 5c0 8-5 14-19 25Z" fill="#ee4530" ${S}/><path d="M12 17q0-5 5-6" stroke="#ffb3a8" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
  flower: `<g fill="#ff8fb8" ${S}>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="24" cy="12.500" rx="8" ry="9.500" transform="rotate(${a} 24 24)"/>`).join('')}</g><circle cx="24" cy="24" r="7.500" fill="#ffc233" ${S}/>`,
  endless: `<path d="M24 24C17 12 5 13 5 24s12 12 19 0 19-11 19 0-12 12-19 0Z" fill="none" stroke="${INK}" stroke-width="13"/><path d="M24 24C17 12 5 13 5 24s12 12 19 0 19-11 19 0-12 12-19 0Z" fill="none" stroke="#b874e0" stroke-width="6.500"/>`,
  garden: `<path d="M34 22L45 12" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M34 22L45 12" stroke="#8fb6c9" stroke-width="3" stroke-linecap="round"/><path d="M12 20C2 18 1 34 12 35" fill="none" ${S} stroke-width="5"/><path d="M11 18h25l-2 24H13Z" fill="#57b0d6" ${S}/><path d="M14 18q9-15 19 0" fill="none" ${S} stroke-width="5"/><path d="M16 25l1 11" stroke="#c9ecfa" stroke-width="3.500" stroke-linecap="round"/>`,
  alarm: `<path d="M24 5v5M7 12l4 4M41 12l-4 4" ${S} stroke-width="5"/><path d="M12 35V27a12 12 0 0 1 24 0v8Z" fill="#e8402a" ${S}/><path d="M18 28q0-6 5-7" stroke="#ffb3a8" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="6" y="34" width="36" height="9" rx="3" fill="#8a97a3" ${S}/>`,
  list: `<rect x="9" y="8" width="30" height="36" rx="4" fill="#fffdf6" ${S}/><rect x="17" y="3" width="14" height="9" rx="3" fill="#8f9f5c" ${S}/><path d="M15 21l3 3 5-6M15 32l3 3 5-6" fill="none" stroke="#4f9d36" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 22h6M28 33h6" stroke="#c9b89a" stroke-width="3.5" stroke-linecap="round"/>`,
  book: `<path d="M6 10q10-4 18 2 8-6 18-2v29q-10-4-18 2-8-6-18-2Z" fill="#fffdf6" ${S}/><path d="M24 12v29" ${S}/><path d="M12 18q4-1 7 1M12 25q4-1 7 1M12 32q4-1 7 1" stroke="#c9b89a" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M29 30q0-11 10-12 1 11-10 12Z" fill="#63b046"/>`,
  share: `<path d="M14 21H10v22h28V21H34" fill="#fffdf6" ${S}/><path d="M24 31V7M15 15l9-9 9 9" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 31V7M15 15l9-9 9 9" fill="none" stroke="#4db4f5" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  film: `<path d="M8 20H42V40Q42 43 39 43H11Q8 43 8 40Z" fill="#fffdf6" ${S}/><path d="M7 12L39 4L41 12L9 20Z" fill="#5d6b3a" ${S}/><path d="M16 10l5 6M27 7l5 6" stroke="#fffdf6" stroke-width="4"/><path d="M21 25l9 6-9 6Z" fill="#e8402a" ${S}/>`,
  cup: `<path d="M14 11H5q0 13 12 14M34 11h9q0 13-12 14" fill="none" ${S}/><path d="M13 6h22v12q0 13-11 13T13 18Z" fill="#ffc233" ${S}/><path d="M24 31v6" ${S} stroke-width="7"/><rect x="14" y="36" width="20" height="7" rx="2.500" fill="#e8402a" ${S}/><path d="M18 11v7q0 4 2 6" stroke="#fff0b8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  edit: `<rect x="5" y="14" width="29" height="29" rx="5" fill="#7fc04b" ${S}/><path d="M5 28.500h29M19.500 14v29" stroke="${INK}" stroke-width="2.600"/><path d="M20 30l3-9L37 5l7 6-14 16Z" fill="#ffc233" ${S}/><path d="M20 30l3-9 7 6Z" fill="#fff3d6" ${S}/>`,
};
export const ico = (k, cls = '') => `<svg class="i ${cls}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[k]}</svg>`;
// Kalenderblatt mit dem heutigen Tag
export const calendar = (day, done) => `<svg class="i" viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="35" rx="6" fill="#fffdf6" ${S}/><path d="M5 19v-5q0-6 6-6h26q6 0 6 6v5Z" fill="#e8402a" ${S}/><path d="M15 4v8M33 4v8" ${S} stroke-width="4.500"/>${done ? '<path d="M15 31l6 6 12-13" fill="none" stroke="#4f9d36" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>' : `<text x="24" y="38.500" text-anchor="middle" font-family="Bagel Fat One" font-size="18" fill="${INK}">${day}</text>`}</svg>`;
export const starRow = n => `<span class="st">${[1, 2, 3].map(i => ico(i <= n ? 'star' : 'star0')).join('')}</span>`;

// Zwei Hilfs-Canvas für alle Figuren. Neue bei jedem Aufruf würden sich unter iOS stapeln:
// WebKit gibt ihren Speicher erst frei, wenn der Garbage Collector läuft, und beendet die App vorher.
let src = null, sil = null;
// Breite neu setzen leert das Canvas und setzt den ganzen Zeichenzustand zurück.
const scratch = (c, px) => { c ||= document.createElement('canvas'); c.width = c.height = px; return c; };
// Zeichnet eine Figur mit Tintenkontur wie auf dem App-Icon. paint(X) zeichnet in size×size CSS-Pixeln.
// line: zusätzliche Kontur für Bilder, die selbst keine haben.
export function sticker(cv, size, paint, { line = 0, locked = false } = {}) {
  const k = Math.min(3, (window.devicePixelRatio || 1) * 1.5), px = Math.round(size * k);
  src = scratch(src, px);
  const A = src.getContext('2d'); A.scale(k, k); paint(A);
  // Bodenschatten und Schein weglassen, sonst würden sie zu schwarzen Flächen.
  // Fehlt Speicher, wirft getImageData. Dann bleiben sie eben drin, statt dass der Start abbricht.
  try {
    const im = A.getImageData(0, 0, px, px), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = Math.max(0, (d[i] - 80) * 255 / 175);
    A.putImageData(im, 0, 0);
  } catch {}
  sil = scratch(sil, px);
  const B = sil.getContext('2d'); B.drawImage(src, 0, 0); B.globalCompositeOperation = 'source-in'; B.fillStyle = INK; B.fillRect(0, 0, px, px);
  cv.width = cv.height = px;
  const X = cv.getContext('2d'); X.clearRect(0, 0, px, px);
  if (locked) { X.globalAlpha = .3; X.drawImage(sil, 0, 0); X.globalAlpha = 1; return; }
  if (line) for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; X.drawImage(sil, Math.cos(a) * line * k, Math.sin(a) * line * k); }
  X.drawImage(src, 0, 0);
}
// Vor dem Ersetzen von HTML: Speicher der alten Canvas sofort freigeben, nicht erst beim Garbage Collector
export const freeCanvases = el => { for (const c of el.querySelectorAll('canvas')) c.width = c.height = 0; };
