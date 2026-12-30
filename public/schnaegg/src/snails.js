// Alle Schnecken als Canvas-Zeichnungen. Jede Art hat ihren eigenen Körper, ihr eigenes Gesicht und ihren eigenen Gang.
// Einheiten wie das App-Icon: Boden bei y = 430, der Kopf schaut nach links. Haltung und Gesten kommen aus quirks.js.
import { INK, circ, ell, ink, line, dot, shadow, bar } from './sprites.js';

export const SNAIL_COLORS = {
  nackt:    { c: '#e88f3c', d: '#c76c22', l: '#ffc182' },
  weinberg: { c: '#ecd0a0', d: '#cda772', l: '#fff0d2', sh: ['#b5632f', '#8f4519', '#f7d9a6'] },
  turbo:    { c: '#a8d34a', d: '#7ea92b', l: '#dcf59a' },
  koenigin: { c: '#c98aec', d: '#9c5cc6', l: '#ecccff', sh: ['#7a43b8', '#552a8a', '#ecccff'] },
  schleim:  { c: '#5fd0b4', d: '#36a58b', l: '#c5fff0' },
  panzer:   { c: '#b7a58e', d: '#8f7d67', l: '#dccdb9' },
  berg:     { c: '#ea9ab4', d: '#c66f8d', l: '#ffd3e0' },
  schild:   { c: '#8fb0d8', d: '#5f82b0', l: '#d3e4f8' },
  blase:    { c: '#b7e36a', d: '#86b53c', l: '#eaffc0' },
  wuehl:    { c: '#b58a6a', d: '#8a6346', l: '#e0bfa4' },
  nachtkoenigin: { c: '#6f86d8', d: '#4457a0', l: '#c3cffc', sh: ['#2c2f6e', '#1b1d4a', '#ffe27a'] },
  general:       { c: '#a9b05e', d: '#7c8440', l: '#dfe4a6', sh: ['#5d6b3a', '#3f4a28', '#ffc233'] },
  alpkoenigin:   { c: '#a8dcf0', d: '#70aecb', l: '#ecfaff', sh: ['#4a9ac4', '#2f7299', '#ffffff'] },
};

/* ---------- Formen ----------
   body: Umriss. shade, light: Schatten am Bauch, Glanz am Kopf. head: [dx, dy, Grösse], verschiebt alles, was am Kopf sitzt.
   eyes: je Auge [Fuss x, Fuss y, Auge x, Auge y, Radius], im Mass des Kopfs. stalk: Dicke der Stiele, 0 = Augen im Gesicht.
   gait: [Tempo, Strecken, Stauchen]. brow: Brauen links und rechts. lid: So weit hängen die Lider immer. pf: Ort des Pflasters */
const ANGRY = 'M58 90L124 108M250 76L182 98';
const EYES = [[118, 276, 98, 136, 41], [182, 268, 206, 124, 41]];
const SHAPES = {
  // Schlank und lang, mit Mantelschild und hochgestelltem Schwänzchen
  nackt: { body: 'M62 342C54 262 102 226 154 230C200 233 216 268 240 286C262 262 330 262 356 306C392 344 440 372 482 380C504 390 500 424 470 430L112 430C78 430 66 388 62 342Z',
    shade: 'M98 410C150 418 340 418 446 412', light: 'M86 304C92 264 118 250 148 252', head: [0, 0, 1], eyes: EYES, stalk: 20, gait: [5, 0.04, 0.045], brow: ANGRY, lid: 0, pf: [180, 388] },
  // Der Grossvater: kräftiger Hals, schwere Lider, Brille
  weinberg: { body: 'M60 346C50 262 100 224 156 230C216 236 240 280 250 330L404 372C452 384 486 404 480 420C478 428 468 430 456 430L112 430C78 430 64 392 60 346Z',
    shade: 'M98 410C150 418 340 418 446 412', light: 'M84 306C90 266 116 250 146 252', head: [0, 6, 1], eyes: [[118, 276, 100, 140, 37], [182, 268, 200, 134, 37]], stalk: 26, gait: [3.4, 0.015, 0.022], brow: 'M62 84Q92 66 126 86M172 80Q206 60 238 82', lid: 0.34, pf: [196, 392] },
  // Ein flacher Keil mit Augen im Fahrtwind
  turbo: { body: 'M46 380C40 312 88 278 142 280C206 282 242 316 306 324C382 334 446 366 492 404C504 420 494 430 470 430H104C68 430 50 412 46 380Z',
    shade: 'M88 412C150 420 330 420 430 408', light: 'M70 342C76 312 100 300 126 300', head: [-8, 46, 0.92], eyes: [[126, 276, 134, 124, 37], [180, 272, 236, 134, 37]], stalk: 20, gait: [9, 0.03, 0.02], brow: '', lid: 0, pf: [190, 392] },
  // Ein zerlaufender Haufen: wellige Pfütze, ein grosses und ein kleines Auge
  schleim: { body: 'M70 330C58 246 108 212 168 220C232 228 246 270 300 272C364 276 394 330 416 370C452 380 498 390 490 412C486 432 466 432 450 426C434 420 424 438 402 434C380 426 366 440 340 434C312 424 296 440 268 434C240 424 222 440 196 434C168 424 150 440 124 434C104 426 88 440 62 434C30 428 34 402 56 394C70 380 74 354 70 330Z',
    shade: 'M76 414Q180 406 262 414T446 408', light: 'M94 300C98 256 126 240 158 242', head: [6, -4, 1], eyes: [[116, 276, 92, 150, 48], [184, 268, 210, 104, 31]], stalk: 22, gait: [4, 0.05, 0.07], brow: '', lid: 0.12, pf: [330, 372] },
  // Ein Klotz mit breitem Kiefer, die Augen lugen unter dem Helm hervor
  panzer: { body: 'M42 366C34 282 74 228 148 228C222 228 254 268 256 322L424 366C464 378 494 402 486 420C482 430 468 430 454 430H98C60 430 46 408 42 366Z',
    shade: 'M84 412C150 420 340 420 450 412', light: 'M64 330C68 290 84 268 106 258', head: [0, 2, 1.06], eyes: [[0, 0, 106, 270, 30], [0, 0, 184, 264, 30]], stalk: 0, gait: [3, 0.012, 0.03], brow: 'M72 238L134 256M222 228L162 250', lid: 0.24, pf: [150, 404] },
  // Aufrecht wie ein Bergführer
  berg: { body: 'M78 300C62 208 106 176 158 180C214 184 236 224 234 268C234 312 262 334 300 344L420 378C462 388 488 404 480 420C478 430 466 430 452 430H134C98 430 88 372 84 338Z',
    shade: 'M122 412C170 420 340 420 446 412', light: 'M96 262C98 220 122 202 148 202', head: [6, -50, 0.92], eyes: EYES, stalk: 20, gait: [5.5, 0.02, 0.05], brow: 'M64 82L124 88M246 72L184 82', lid: 0, pf: [168, 400] },
  // Geduckt hinter dem Deckel, der Rücken macht einen Buckel
  schild: { body: 'M66 372C58 300 104 266 154 268C194 270 214 282 240 270C306 244 390 288 418 360C436 384 490 394 484 416C480 430 466 430 452 430H112C80 430 70 408 66 372Z',
    shade: 'M98 412C150 420 340 420 446 412', light: 'M256 290C304 276 348 298 372 334', head: [4, 42, 0.92], eyes: [[118, 276, 104, 128, 44], [182, 268, 210, 122, 44]], stalk: 16, gait: [6, 0.02, 0.03], brow: 'M64 92L118 66M250 82L196 58', lid: 0, pf: [330, 350] },
  // Dicke Ringe wie ein Regenwurm, Rüsselnase, winzige Augen
  wuehl: { body: 'M56 356C48 286 94 250 152 250C206 250 232 274 250 296C276 280 312 286 326 314C352 302 386 314 396 342C430 338 486 372 482 410C480 430 466 430 452 430H112C78 430 62 402 56 356Z',
    shade: 'M98 412C150 420 340 420 446 412', light: 'M92 322C96 290 114 274 136 270', head: [2, 24, 1], eyes: [[112, 266, 98, 160, 25], [184, 262, 200, 154, 25]], stalk: 18, gait: [6, 0.045, 0.05], brow: 'M70 126L124 138M228 118L176 132', lid: 0, pf: [198, 396] },
  // Klein, rund und mit vollen Backen
  blase: { body: 'M50 340C40 250 96 214 156 218C224 222 262 274 256 338C304 358 384 366 420 382C458 392 474 408 466 422C462 430 454 430 442 430H118C78 430 56 396 50 340Z',
    shade: 'M100 412C150 420 330 420 430 412', light: 'M76 296C84 256 112 238 146 240', head: [0, -8, 1.04], eyes: [[122, 276, 116, 142, 36], [178, 270, 196, 136, 36]], stalk: 20, gait: [5, 0.02, 0.05], brow: '', lid: 0, pf: [190, 404] },
  // Königinnen und General: stattliche Brust
  koenigin: { body: 'M56 340C46 258 100 224 156 230C216 236 238 278 248 330L404 372C452 384 486 404 480 420C478 428 468 430 456 430L108 430C62 430 34 410 40 386C44 370 58 366 56 340Z',
    shade: 'M78 412C150 420 340 420 446 412', light: 'M82 304C88 264 114 250 146 252', head: [0, 0, 1], eyes: EYES, stalk: 20, gait: [4, 0.015, 0.025], brow: 'M56 78Q88 62 124 92M252 64Q216 50 182 82', lid: 0.2, pf: null },
  general: { body: 'M56 340C46 258 100 224 156 230C216 236 238 278 248 330L404 372C452 384 486 404 480 420C478 428 468 430 456 430L104 430C46 430 16 404 26 374C34 352 58 364 56 340Z',
    shade: 'M66 414C150 422 340 420 446 412', light: 'M82 304C88 264 114 250 146 252', head: [0, 0, 1], eyes: EYES, stalk: 20, gait: [4, 0.012, 0.03], brow: ANGRY, lid: 0.1, pf: null },
};
export const SNAIL_SHAPES = SHAPES;
const shapeOf = sn => SHAPES[sn.skin === 'general' ? 'general' : sn.type];
const SPIRAL = (() => { let d = ''; for (let i = 0; i <= 60; i++) { const t = i / 60, a = 2.5 - t * 14.45, q = 98 * (1 - t * 0.93); d += (i ? 'L' : 'M') + (326 + Math.cos(a) * q).toFixed(1) + ' ' + (262 + Math.sin(a) * q).toFixed(1); } return d; })();
const toHead = (H, x, y) => [150 + H[0] + (x - 150) * H[2], 320 + H[1] + (y - 320) * H[2]];

// Augen in Feldern, vom Ort der Schnecke aus: [x, y, Radius]. Für das Leuchten in der Nacht
export function eyeSpots(sn) {
  const q = sn.type === 'koenigin', F = shapeOf(sn), k = 0.135 / 60 * (q ? 1.4 : 1);
  return F.eyes.map(e => { const [x, y] = toHead(F.head, e[2], e[3]); return [(x - 268) * k, (q ? 16 : sn.board ? 15 : 20) / 60 + (y - 430) * k, e[4] * F.head[2] * k]; });
}

/* ---------- Einzelteile um ihre eigene Mitte, für Figur und Trümmer ---------- */
function house(X, kind, hit) {
  const T = SNAIL_COLORS[kind];
  if (kind === 'weinberg') { ink(X, 'M44 -112V-172H86V-88Z', hit ? '#fff' : '#a3a9ad', 16); ink(X, 'M34 -190H96V-166H34Z', hit ? '#fff' : '#c3ccd2', 14); }
  dot(X, 0, 0, 132, hit ? '#fff' : T.sh[0], 19); if (hit) return;
  X.save(); X.translate(-326, -262);
  line(X, 'M222 330Q262 388 338 386Q410 378 442 316', T.sh[1], 18); line(X, SPIRAL, T.sh[2], 22); line(X, 'M248 186Q276 154 318 148', 'rgba(255,255,255,.5)', 15);
  if (kind === 'weinberg') { // Fenster mit Licht und Blumenkistchen
    dot(X, 392, 300, 36, '#ffe27a', 13); line(X, 'M392 268V332M360 300H424', INK, 9); ink(X, 'M350 334H434L426 360H358Z', '#8a5a2b', 11);
    for (const [a, c] of [[366, '#e8402a'], [392, '#fffdf6'], [418, '#e8402a']]) dot(X, a, 330, 10, c, 6);
  } else if (kind === 'nachtkoenigin') { X.fillStyle = '#ffe27a'; for (const [a, b, r] of [[262, 214, 8], [402, 200, 7], [420, 300, 9], [276, 340, 7]]) circ(X, a, b, r); }
  else if (kind === 'alpkoenigin') { ink(X, 'M212 210Q240 128 326 128Q414 128 440 212Q420 236 400 210Q382 240 356 206Q330 236 306 204Q282 236 262 208Q236 236 212 210Z', '#ffffff', 13); line(X, 'M250 180Q276 152 312 148', '#bcd6ee', 10); }
  else if (kind === 'koenigin') for (const [a, b, c] of [[240, 300, '#ff8fb8'], [326, 370, '#ffe27a'], [410, 306, '#ff8fb8']]) dot(X, a, b, 12, c, 7);
  X.restore();
}
function dome(X, hit) {
  ink(X, 'M190 384Q186 218 322 214Q460 218 462 384Q326 408 190 384Z', hit ? '#fff' : '#7d8995', 19); if (hit) return;
  ink(X, 'M250 392Q250 250 322 214Q398 250 400 392Q326 402 250 392Z', '#98a5b1', 12); line(X, 'M220 320Q226 270 258 248', '#d3dce3', 14);
  X.fillStyle = INK; circ(X, 216, 360, 10); circ(X, 325, 370, 10); circ(X, 434, 360, 10);
  line(X, 'M288 318L306 336M306 318L288 336', '#69737b', 9); // Kratzer von früheren Einsätzen
}
// Luke auf dem Panzer. up: wie weit sie offen steht
function hatch(X, up, hit) {
  if (up > 0.02 && !hit) { X.fillStyle = INK; ell(X, 324, 216, 46, 17); }
  X.save(); X.translate(282, 218); X.rotate(-0.95 * up); ink(X, 'M-8 4Q40 -34 92 4Q42 18 -8 4Z', hit ? '#fff' : '#b3bfc9', 14); dot(X, 42, -20, 9, '#e8402a', 8); X.restore();
}
const CROWN = 'M84 248L72 176L112 206L148 156L184 204L222 168L214 246Q148 222 84 248Z';
const crown = X => { ink(X, CROWN, '#ffc233', 14); X.fillStyle = '#e8402a'; circ(X, 148, 214, 11); };
// Schirmmütze des Generals mit Goldrand
const cap = X => {
  ink(X, 'M72 196Q60 128 150 120Q244 126 230 196Q150 168 72 196Z', '#5d6b3a', 15); line(X, 'M92 160Q100 142 132 138', '#8f9f5c', 12);
  ink(X, 'M78 238L74 194Q150 164 228 194L222 238Q150 212 78 238Z', '#e8402a', 14); line(X, 'M92 214Q150 190 208 214', '#ffc233', 9); ink(X, 'M42 262Q50 226 152 226Q136 252 42 262Z', '#2b1a12', 8);
  ink(X, 'M150 140L157 156L174 158L161 169L165 186L150 177L135 186L139 169L126 158L143 156Z', '#ffc233', 8);
};
// Helm der Schnägge: eine halbe Nussschale
const nut = (X, hit) => { ink(X, 'M66 252Q64 164 150 164Q236 164 236 250Q150 222 66 252Z', hit ? '#fff' : '#b98a52', 16); if (!hit) { line(X, 'M150 176V222M108 190Q116 208 110 226M192 190Q184 208 190 224', '#7a5228', 9); line(X, 'M88 206Q96 188 112 182', '#e2bd8a', 9); } };
const NUTS = ['nackt', 'weinberg', 'turbo', 'schleim', 'panzer', 'schild', 'blase'];
export const hasNut = type => NUTS.includes(type);
function skateboard(X) {
  dot(X, -16, 2, 4, '#fff3cf'); dot(X, 18, 2, 4, '#fff3cf');
  const b = 'M-32 -7Q-28 -3 -24 -3H26Q31 -3 34 -8'; line(X, b, INK, 8); line(X, b, '#e8402a', 3.4);
}
// Wegfliegende Teile: Häuser, Panzer, Krone, Skateboard
export function debris(X, kind, x, y, S, a) {
  X.save(); X.translate(x, y); X.scale(S / 60, S / 60); X.rotate(a);
  if (kind === 'brett') skateboard(X);
  else {
    X.scale(0.135, 0.135);
    if (kind === 'krone') { X.translate(-148, -206); crown(X); }
    else if (kind === 'muetze') { X.translate(-148, -200); cap(X); }
    else if (kind === 'nuss') { X.translate(-150, -208); nut(X, false); }
    else if (kind === 'panzer') { X.translate(-326, -310); dome(X, false); hatch(X, 0, false); }
    else house(X, kind, false);
  }
  X.restore();
}

/* ---------- Gesicht ---------- */
// Lid in Körperfarbe, von oben. f: 0 offen, 1 zu
function eyelid(X, x, y, r, f, col) {
  const a = Math.asin(Math.max(-1, Math.min(1, 2 * f - 1)));
  X.beginPath(); X.arc(x, y, r, Math.PI - a, Math.PI * 2 + a); X.closePath(); X.fillStyle = col; X.fill(); X.strokeStyle = INK; X.lineWidth = 12; X.lineJoin = 'round'; X.stroke();
}
function eyes(X, sn, F, Q, col, T, stun) {
  const lash = sn.type === 'koenigin' && sn.skin !== 'general', goggles = sn.type === 'turbo', hit = sn.hit > 0;
  const at = F.eyes.map((e, i) => [e[2] + (Q.eyeX || 0) * (i ? 1 : 0.85), e[3] + ((i ? Q.eyeR : Q.eyeL) || 0), e[4] * (1 + 0.16 * (Q.wide || 0))]);
  if (goggles) line(X, 'M96 150Q196 200 276 154', INK, 20);
  for (let i = 0; i < 2; i++) {
    const [x, y, r] = at[i], lid = i && Q.wink ? 1 : Math.max(F.lid * (1 - (Q.wide || 0)), Q.lid || 0);
    if (goggles) dot(X, x, y, r + 15, '#e8402a', 12);
    if (sn.type === 'weinberg' && !stun) dot(X, x, y, r, '#fff', 13); else dot(X, x, y, r, goggles ? '#e6f7ff' : '#fff', goggles ? 10 : 16);
    if (stun) { X.save(); X.translate(x, y); X.scale(r / 41, r / 41); line(X, 'M-15 -15L15 15M15 -15L-15 15', INK, 12); X.restore(); continue; }
    const lx = Q.cross ? (i ? -0.42 : 0.42) * Q.cross + (1 - Q.cross) * (Q.lx ?? -0.27) : Q.lx ?? -0.27, ly = Q.ly ?? 0.17, p = r * 0.49;
    X.fillStyle = INK; circ(X, x + lx * r, y + ly * r, p); X.fillStyle = '#fff'; circ(X, x + lx * r - p * 0.3, y + ly * r - p * 0.35, p * 0.35);
    if (lid > 0.03) eyelid(X, x, y, r, lid, hit ? '#fff' : lash ? T.d : T.c);
    if (lash) line(X, i ? 'M236 100L262 84M246 118L274 110' : 'M66 112L40 98M58 130L30 126', INK, 10);
  }
  if (sn.type === 'weinberg' && !stun) { // Brille, rutscht mit Q.p über die Stiele hinunter
    X.save(); X.translate(0, 30 * (Q.p || 0)); const [a, b] = at; X.beginPath(); X.arc(a[0], a[1], a[2] + 9, 0, Math.PI * 2); X.moveTo(b[0] + b[2] + 9, b[1]); X.arc(b[0], b[1], b[2] + 9, 0, Math.PI * 2); X.moveTo(a[0] + a[2] + 9, a[1]); X.lineTo(b[0] - b[2] - 9, b[1]);
    X.strokeStyle = INK; X.lineWidth = 17; X.stroke(); X.strokeStyle = '#ffc233'; X.lineWidth = 7; X.stroke(); X.restore();
  }
  if (F.brow && !stun) { X.save(); X.translate(Q.eyeX || 0, ((Q.eyeL || 0) + (Q.eyeR || 0)) / 2 - 8 * (Q.wide || 0)); line(X, F.brow, sn.type === 'weinberg' ? '#fffdf6' : INK, sn.type === 'weinberg' ? 15 : lash ? 13 : 20); X.restore(); }
}
function mouth(X, sn, F, Q, crawl) {
  const t = sn.type, gen = sn.skin === 'general', low = t === 'panzer' ? 34 : 0;
  if (sn.eat) { // kauen
    const o = Math.abs(crawl); X.beginPath(); X.ellipse(116, 346 + low, 34, 14 + o * 24, 0, 0, Math.PI * 2);
    X.fillStyle = '#7a1f1a'; X.fill(); X.strokeStyle = INK; X.lineWidth = 15; X.stroke(); X.fillStyle = '#fff'; X.fillRect(102, 334 + low - o * 18, 28, 12); return;
  }
  const m = Q.mouth || 0;
  if (m > 0.08) { X.beginPath(); X.ellipse(120, 344 + low, 18 + 14 * m, 8 + 26 * m, 0, 0, Math.PI * 2); X.fillStyle = '#7a1f1a'; X.fill(); X.strokeStyle = INK; X.lineWidth = 14; X.stroke(); if (m > 0.4) { X.fillStyle = '#f0735a'; ell(X, 120, 356 + low + 6 * m, 15 * m, 9 * m); } return; }
  if (Q.tongue > 0) { X.save(); X.translate(118 + 40 * (Q.tx || 0), 344); X.rotate(-0.5 * (Q.tx || 0)); X.scale(1, Q.tongue); ink(X, 'M-15 0V26Q0 48 15 26V0Z', '#f0735a', 12); X.restore(); }
  if (t === 'weinberg') { line(X, 'M90 344Q120 358 154 340', INK, 14); ink(X, 'M104 366Q120 356 138 364Q142 394 120 408Q102 392 104 366Z', '#fffdf6', 11); } // Bärtchen
  else if (t === 'turbo') { ink(X, 'M78 330Q116 340 168 318Q164 372 112 368Q84 360 78 330Z', '#fff', 13); line(X, 'M104 338V362M134 334V360', INK, 8); } // verbissenes Grinsen
  else if (t === 'schleim') { ink(X, 'M84 330Q122 372 172 326Q160 384 118 380Q90 372 84 330Z', '#7a1f1a', 13); ink(X, 'M136 366Q152 356 158 344Q166 380 154 398Q138 400 136 366Z', '#c5fff0', 9); }
  else if (t === 'panzer') { ink(X, 'M76 372Q122 352 176 368L172 386Q122 374 80 390Z', '#7a1f1a', 12); ink(X, 'M88 378L96 350L108 374ZM146 372L160 344L168 374Z', '#fffdf6', 10); } // Unterbiss
  else if (t === 'schild') line(X, 'M92 350Q104 336 116 348T140 346T164 342', INK, 14); // schlotternde Lippen
  else if (t === 'wuehl') { ink(X, 'M108 356Q134 370 162 350Z', '#7a1f1a', 12); ink(X, 'M118 358H146V380H118Z', '#fffdf6', 9); line(X, 'M132 362V378', INK, 6); }
  else if (t === 'blase') { X.fillStyle = INK; ell(X, 120, 342, 17, 15); X.fillStyle = '#7a1f1a'; ell(X, 120, 344, 8, 7); }
  else if (t === 'berg') { ink(X, 'M84 322Q122 336 166 318Q160 372 122 370Q92 364 84 322Z', '#7a1f1a', 13); X.fillStyle = '#fff'; X.fillRect(104, 334, 40, 11); }
  else if (t === 'koenigin' && !gen) { ink(X, 'M88 338Q104 322 118 332Q134 320 156 334Q128 364 88 338Z', '#e0315f', 11); line(X, 'M94 338Q122 346 150 335', INK, 7); }
  else { ink(X, 'M86 326Q118 366 162 330Z', '#7a1f1a', 14); X.fillStyle = '#fff'; X.fillRect(108, 332, 28, t === 'nackt' ? 20 : 12); }
}
// Was zum Gesicht gehört, aber nicht zum Mund: Backen, Nase, Schnauz
function features(X, sn, Q) {
  const t = sn.type, w = Q.p || 0;
  if (t === 'berg' || t === 'blase') { X.fillStyle = t === 'berg' ? 'rgba(226,64,80,.5)' : 'rgba(255,255,220,.75)'; const g = t === 'blase' ? 1 + 0.35 * (Q.puff || 0) : 0.8; ell(X, t === 'blase' ? 84 : 92, 336, 18 * g, 16 * g); ell(X, 190, 330, 26 * g, 21 * g); }
  if (t === 'weinberg') line(X, 'M196 306Q208 316 222 312M200 330Q212 340 228 334', SNAIL_COLORS.weinberg.d, 9); // Halsfalten
  if (t === 'wuehl') { // Rüsselnase mit Schnauzhaaren
    X.save(); X.translate(0, Math.sin(w * 40) * 7 * (w > 0 && w < 1 ? 1 : 0)); line(X, 'M98 316L148 296M100 328L154 326M98 340L146 354', INK, 6);
    ink(X, 'M100 296Q58 284 34 306Q18 326 40 342Q74 356 104 340Z', '#f0a9a0', 13); X.fillStyle = INK; ell(X, 40, 318, 7, 9); line(X, 'M58 306Q72 302 84 306', '#ffd9d2', 8); X.restore();
  }
  if (sn.skin === 'general') { X.save(); X.translate(124, 312); X.rotate(0.22 * Math.sin(w * 18) * (w > 0 && w < 1 ? 1 : 0)); ink(X, 'M0 0Q-20 -22 -46 -4Q-64 6 -70 -10Q-66 26 -34 22Q-12 20 0 8Q14 22 38 18Q66 20 70 -14Q60 2 44 -8Q18 -22 0 0Z', '#fffdf6', 10); X.restore(); }
}

/* ---------- Muster und Gepäck auf dem Körper ---------- */
function skin(X, sn, T, Q, crawl) {
  const t = sn.type;
  if (t === 'nackt') { // Mantelschild mit Atemloch, das auf und zu geht
    ink(X, 'M240 288Q262 266 300 270Q340 278 356 308Q366 340 336 350Q280 362 240 340Q222 318 240 288Z', T.d, 0); line(X, 'M256 300Q274 284 304 288', T.l, 11);
    X.fillStyle = INK; ell(X, 322, 330, 11, 7 + 4 * crawl); X.fillStyle = T.d; ell(X, 384, 372, 13, 9); ell(X, 424, 390, 10, 7); ell(X, 206, 380, 11, 8); ell(X, 344, 386, 10, 7);
  } else if (t === 'turbo') { // Rennstreifen und Startnummer
    line(X, 'M196 316Q300 344 452 396', '#fffdf6', 16); dot(X, 296, 376, 33, '#fffdf6', 11); line(X, 'M282 360H309L292 394', INK, 10);
  } else if (t === 'schleim') {
    X.fillStyle = 'rgba(225,255,246,.85)'; circ(X, 250, 316, 15); circ(X, 306, 334 + crawl * 5, 10); circ(X, 352, 356, 13); circ(X, 214, 372 - crawl * 6, 8); circ(X, 396, 394, 8);
    ink(X, 'M282 280Q284 312 296 322Q312 316 308 282Z', T.l, 0);
  } else if (t === 'panzer') line(X, 'M70 296Q58 330 66 366', T.d, 10);
  else if (t === 'schild') line(X, 'M268 318Q300 306 330 322M286 350Q318 338 348 354M330 382Q356 374 380 384', T.d, 10);
  else if (t === 'wuehl') { // Ringe und Erde auf dem Buckel
    line(X, 'M250 298Q228 350 246 410M326 316Q304 360 322 412M396 344Q378 376 392 412', T.d, 13);
    X.fillStyle = '#5a341b'; for (const [a, b, r] of [[286, 292, 11], [300, 306, 7], [362, 318, 9], [434, 362, 7]]) circ(X, a, b, r);
  } else if (sn.skin === 'nachtkoenigin') { X.fillStyle = '#ffe27a'; for (const [a, b, r] of [[196, 394, 8], [402, 398, 7], [226, 366, 5], [440, 412, 5]]) circ(X, a, b, r); }
}
const ermine = X => { // Hermelinkragen
  ink(X, 'M50 380Q34 400 52 416Q66 434 90 420Q112 438 136 420Q160 436 182 416Q206 424 220 400Q236 380 222 362Q206 384 178 378Q152 396 126 382Q100 396 80 378Q62 386 50 380Z', '#fffdf6', 13);
  X.fillStyle = INK; for (const [a, b] of [[76, 402], [116, 406], [156, 402], [196, 394]]) ell(X, a, b, 5, 9);
};
function backpack(X, hit, Q) { // Rucksack mit Schlafrolle, Seil und Pickel
  X.save(); X.translate(0, -8 * (Q.puff || 0)); line(X, 'M412 330L398 158', INK, 22); line(X, 'M412 330L398 158', '#c98a4a', 9); ink(X, 'M354 170Q392 138 446 156Q412 160 402 174Z', hit ? '#fff' : '#c3ccd2', 11);
  ink(X, 'M262 316Q258 206 330 204Q400 206 398 340Q330 354 262 316Z', hit ? '#fff' : '#3f78b8', 19); line(X, 'M286 268H376', INK, 13);
  ink(X, 'M256 206Q256 178 284 178H376Q402 178 402 206Q402 232 376 232H284Q256 232 256 206Z', hit ? '#fff' : '#f2b23a', 16);
  if (!hit) { for (const [c, w] of [[INK, 17], ['#fffdf6', 7]]) { X.beginPath(); X.ellipse(332, 304, 26, 22, 0, 0, Math.PI * 2); X.strokeStyle = c; X.lineWidth = w; X.stroke(); } }
  X.restore();
}
function bubble(X, hit, crawl, wob) { // grosse Schleimblase, darin treibt ein geklautes Salatblatt
  const g = 1 + crawl * 0.05; X.save(); X.translate(330, 264); X.scale(g, 2 - g); dot(X, 0, 0, 108, hit ? '#fff' : 'rgba(95,208,180,.9)', 17);
  if (!hit) {
    X.save(); X.translate(8 + Math.sin(wob * 0.9) * 14, 14 + Math.sin(wob * 1.4) * 12); X.rotate(Math.sin(wob * 0.7) * 0.7); ink(X, 'M-40 8Q-44 -26 -12 -28Q8 -46 28 -24Q50 -10 34 14Q14 34 -10 24Q-34 28 -40 8Z', '#63b046', 10); line(X, 'M-26 6Q0 -4 24 -8', '#d9f7b0', 8); X.restore();
    X.fillStyle = 'rgba(235,255,250,.95)'; ell(X, -46, -54, 28, 17); circ(X, 52, 58, 9); const f = wob * 0.5 % 1; circ(X, -44 + f * 10, 66 - f * 80, 8);
  }
  X.restore();
}
const plaster = (X, [x, y]) => { X.save(); X.translate(x, y); for (const a of [0.6, -0.9]) { X.save(); X.rotate(a); ink(X, 'M-30 -9H30V9H-30Z', '#ffe0bd', 8); X.restore(); } X.fillStyle = '#e0a884'; circ(X, 0, 0, 5); X.restore(); };
// Kleine Zeichen einer Geste: Noten, Dampf, Rauch, Blase am Mund. t in Sekunden
function signs(X, [k, t]) {
  if (k === 'blase') { const r = 44 * Math.min(1, t / 1.3), f = Math.max(0, t - 1.3); X.save(); X.globalAlpha *= Math.max(0, 1 - f * 1.4); dot(X, 92 - r - f * 60, 344 - f * 130, r, 'rgba(200,255,240,.8)', 9); X.fillStyle = '#fff'; circ(X, 84 - r - f * 60, 332 - f * 130, r * 0.24); X.restore(); return; }
  const [x, y] = k === 'dampf' ? [324, 190] : k === 'rauch' ? [392, 60] : k === 'staub' ? [20, 330] : [40, 190];
  for (let i = 0; i < 3; i++) {
    const f = (t - i * 0.35) / 1.1; if (f <= 0 || f >= 1) continue;
    X.save(); X.globalAlpha *= Math.min(1, f * 6, (1 - f) * 2.5);
    if (k === 'note') { X.translate(x - f * 30 - i * 14, y - f * 120); line(X, 'M-8 26V-28L28 -38V14', INK, 24); line(X, 'M-8 26V-28L28 -38V14', '#fffdf6', 9); dot(X, -18, 28, 14, '#fffdf6', 9); dot(X, 18, 17, 14, '#fffdf6', 9); }
    else if (k === 'tropf') { X.translate(x - 20 - f * 40, y - 20 - 60 * f + 130 * f * f); ink(X, 'M0 -26Q-18 0 -16 10A16 16 0 0 0 16 10Q18 0 0 -26Z', '#8fd4ff', 9); }
    else { X.fillStyle = k === 'staub' ? 'rgba(138,86,51,.9)' : 'rgba(255,255,255,.85)'; circ(X, x + Math.sin(f * 5 + i * 2) * 16 - (k === 'staub' ? 40 * f : 0), y - f * 90, 14 + f * 22); }
    X.restore();
  }
}

// Porträt für Menüs, s: Kantenlänge des Bilds. o, Q: Zustand und Haltung für die bewegte Figur im Dienstbüchlein
export function portrait(X, k, s, o, Q) {
  const q = k === 'koenigin'; snail(X, { type: k, hp: 1, max: 1, wob: 0, hit: 0, eat: false, shellT: 0, board: k === 'turbo', ...o }, s * (k === 'schild' ? 0.56 : 0.5), s * (q ? 0.55 : 0.52), s * (q ? 0.6 : 0.8), Q);
}

/* ---------- Die ganze Schnecke ---------- */
// sn.bare: ohne Haus, Panzer und Brett (die sind beim Besiegen weggeflogen). Q: Haltung aus quirks.js oder null
export function snail(X, sn, x, y, S, Q) {
  Q ||= {};
  const q = sn.type === 'koenigin', gen = sn.skin === 'general', k = S / 60 * (q ? 1.4 : 1), kind = sn.skin || sn.type, T = SNAIL_COLORS[kind], F = shapeOf(sn), LW = 19;
  const hit = sn.hit > 0, bare = !!sn.bare, inShell = sn.shellT > 0 && !bare, stun = sn.stun > 0, crawl = Math.sin(sn.wob * (sn.eat ? 14 : F.gait[0]));
  const col = hit ? '#fff' : T.c, w = crawl * 8;
  X.save(); X.translate(x, y + (q ? 16 : 20) * S / 60); X.scale(k, k);
  const board = sn.board && !bare;
  shadow(X, 1, board ? 4 : 0.5, 29, 4.5);
  if (board) { if (Q.tilt) { X.translate(18, 2); X.rotate(Q.tilt); X.translate(-18, -2); } skateboard(X); X.translate(0, -5); }
  // Kriechen: Der Körper streckt und staucht sich vom Boden aus, jede Art auf ihre Weise
  X.translate((Q.shake || 0), -(Q.hop || 0)); X.scale(0.135 * (1 + crawl * F.gait[1]), 0.135 * (1 - crawl * F.gait[2] + (Q.puff || 0) * 0.03)); if (sn.type === 'schleim') X.transform(1, 0, Math.sin(sn.wob * 2.6) * 0.05, 1, 0, 0); X.translate(-268, -430);
  const H = F.head, head = f => { X.save(); X.translate(150 + H[0] + w + (Q.hx || 0), 320 + H[1] + (Q.hy || 0)); X.rotate(Q.hr || 0); X.scale(H[2], H[2]); X.translate(-150, -320); f(); X.restore(); };
  if (!inShell) {
    if (F.stalk) head(() => { // Augenstiele biegen sich, ohne Path2D, denn die Punkte ändern sich in jedem Bild
      X.lineCap = 'round'; for (const [c, lw] of [[INK, F.stalk + 30], [col, F.stalk]]) { X.strokeStyle = c; X.lineWidth = lw; X.beginPath(); F.eyes.forEach((e, i) => { const ey = e[3] + ((i ? Q.eyeR : Q.eyeL) || 0); X.moveTo(e[0], e[1]); X.quadraticCurveTo(e[0] + (e[2] - e[0]) * 0.2, (e[1] + ey) / 2, e[2] + (Q.eyeX || 0), ey + 14); }); X.stroke(); }
    });
    ink(X, F.body, col, 0);
    if (!hit) { line(X, F.shade, T.d, 16); line(X, F.light, T.l, 13); skin(X, sn, T, Q, crawl); }
    ink(X, F.body, null, LW);
  }
  if (sn.type === 'panzer' && !bare) { X.save(); X.translate(Math.sin((Q.rattle || 0) * 60) * 5 * (Q.rattle ? 1 : 0), 0); hatch(X, Q.p || 0, hit); dome(X, hit); X.restore(); }
  if (sn.type === 'berg' && !inShell) backpack(X, hit, Q);
  if (sn.type === 'blase' && !bare) bubble(X, hit, crawl + (Q.puff || 0), sn.wob);
  if (sn.type === 'wuehl') { // Grabkrallen, beim Buddeln in Bewegung
    const g = sn.dug ? Math.sin(sn.wob * 22) * 22 : 0; X.save(); X.translate(0, g);
    ink(X, 'M60 372Q20 372 8 402Q30 400 34 410Q52 402 60 416Q84 412 92 392Q84 372 60 372Z', hit ? '#fff' : '#f0c7b4', 14); X.restore();
  }
  if (T.sh && !bare) {
    X.save(); X.translate(inShell ? 268 : 326, inShell ? 296 : 262); if (inShell) X.rotate(Math.sin(sn.wob * 16) * 0.035); house(X, kind, hit);
    if (inShell && !hit) { // Zwei Augen blinzeln aus dem dunklen Eingang
      ink(X, 'M-128 62Q-120 8 -72 12Q-26 22 -30 84Q-48 122 -84 104Q-120 92 -128 62Z', '#2b1a12', 14);
      const lid = sn.wob % 1.7 < 0.14; for (const a of [-98, -58]) { if (lid) { X.fillStyle = '#fff'; ell(X, a, 58, 14, 3); } else { X.fillStyle = '#fff'; circ(X, a, 58, 15); X.fillStyle = INK; circ(X, a - 4 + Math.sin(sn.wob * 3) * 5, 60, 7); } }
    }
    X.restore();
  }
  if (!inShell) {
    if (sn.type === 'berg' && !hit) { line(X, 'M88 324Q160 366 236 306', INK, 46); ink(X, 'M190 330L222 398L252 384L226 318Z', '#e8402a', 12); line(X, 'M88 324Q160 366 236 306', '#e8402a', 24); line(X, 'M110 326V346M150 334V354M192 326V346', '#fffdf6', 8); } // Halstuch
    if (q && !gen && !hit && !bare) ermine(X);
    if (F.pf && sn.hp < sn.max / 2 && !hit && !bare) plaster(X, F.pf); // schon ziemlich mitgenommen
    if (gen && !hit) { for (const [a, c2] of [[0, '#e8402a'], [34, '#1f4fa8'], [68, '#ffc233']]) { line(X, `M${104 + a} 372V388`, c2, 18); dot(X, 104 + a, 400, 11, '#ffc233', 7); } ink(X, 'M182 352Q212 330 240 350L234 372Q210 358 186 374Z', '#ffc233', 11); } // Orden und Achselstück
    head(() => {
      if (sn.type === 'turbo') { // Stirnband, die Enden flattern
        X.save(); X.translate(212, 278); X.rotate(Math.sin(sn.wob * 17) * 0.16); ink(X, 'M-8 -6L72 -34L52 0L78 26L-6 14Z', '#e8402a', 13); X.restore();
        line(X, 'M70 290Q140 262 212 280', INK, 44); line(X, 'M70 290Q140 262 212 280', '#e8402a', 20);
      }
      if (sn.type === 'panzer') { if (hasNut(sn.type) && !bare) nut(X, hit); if (!hit) features(X, sn, Q); eyes(X, sn, F, Q, col, T, stun); }
      else { eyes(X, sn, F, Q, col, T, stun); if (!hit) features(X, sn, Q); if (hasNut(sn.type) && !bare) nut(X, hit); }
      mouth(X, sn, F, Q, crawl);
      if (Q.drool > 0 && !sn.eat && !stun) { const f = sn.wob * 0.7 % 1; ink(X, 'M92 346Q82 366 90 376Q102 378 102 350Z', '#bfe9ff', 8); X.fillStyle = '#bfe9ff'; circ(X, 92, 384 + f * 40, 7 * (1 - f)); } // Der Salat ist nah
      if (sn.type === 'berg') { // Filzhut mit Feder
        line(X, 'M186 200Q206 166 236 166', INK, 26); line(X, 'M186 200Q206 166 236 166', '#e8402a', 11);
        ink(X, 'M106 230Q114 184 150 188Q188 184 196 230Z', hit ? '#fff' : '#3c9456', 15); ink(X, 'M74 236Q150 206 228 236Q150 262 74 236Z', hit ? '#fff' : '#2f7a44', 15);
      }
      if (q && !bare) (gen ? cap : crown)(X);
      if (gen && !bare && !hit) { // Monokel an der Schnur, fällt ihm bei Gelegenheit herunter
        const p = Q.p || 0, mx = 206 + 14 * p + Math.sin(p * 9) * 12 * p, my = 124 + 200 * p; X.beginPath(); X.moveTo(236, 250); X.quadraticCurveTo(272, 200 + 80 * p, mx + 40, my + 20); X.strokeStyle = INK; X.lineWidth = 7; X.stroke();
        X.beginPath(); X.arc(mx, my, 48, 0, Math.PI * 2); X.strokeStyle = INK; X.lineWidth = 18; X.stroke(); X.strokeStyle = '#ffc233'; X.lineWidth = 8; X.stroke();
      }
      if (q && !bare && sn.rage) { line(X, 'M60 70L130 112M250 58L176 104', '#e8402a', 22); line(X, 'M20 190Q-6 172 8 148M8 240Q-22 232 -20 206', '#fff', 14); }
      if (sn.type === 'wuehl') { // Grubenhelm mit Lampe
        ink(X, 'M78 236Q80 176 150 176Q220 176 224 236Z', hit ? '#fff' : '#ffc233', 15); if (Q.lamp > 0) { X.fillStyle = `rgba(255,246,200,${0.55 * Q.lamp})`; circ(X, 112, 206, 48); } dot(X, 120, 206, 21, Q.lamp < 0 ? '#8a7a4c' : '#fff6d0', 12);
      }
    });
    if (sn.type === 'schild' && !bare) { // Topfdeckel als Schild
      X.save(); X.translate(stun ? -10 : 0, stun ? 70 : -(Q.p || 0) * 26); X.beginPath(); X.ellipse(18, 318, 46, 116, 0, 0, Math.PI * 2); X.fillStyle = hit ? '#fff' : '#c9d3da'; X.fill(); X.strokeStyle = INK; X.lineWidth = LW; X.stroke();
      X.beginPath(); X.ellipse(14, 318, 26, 82, 0, 0, Math.PI * 2); X.strokeStyle = '#8d99a3'; X.lineWidth = 9; X.stroke(); dot(X, 4, 318, 20, '#e8402a', 12); line(X, 'M30 238Q44 270 46 302', '#fff', 10); X.restore();
    }
    if (Q.fx && !hit) signs(X, Q.fx);
  }
  X.restore();
  if (sn.hp < sn.max && sn.boss !== 'bunker') bar(X, x - S * 0.3, y - S * (q ? 0.74 : 0.52), S * 0.6, sn.hp / sn.max, '#ee4530');
}
