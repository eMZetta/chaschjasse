// Dienstgrade: Jeder Stern, jeder erfüllte Auftrag und jede bestandene Inspektion zählt einen Punkt.
// k beschreibt das Abzeichen: v Winkel, b Balken, w breiter Balken, s Stern. kit: neue Ausrüstung deines Zwergs (uniform.js)
export const RANKS = [
  { name: 'Rekrut', at: 0, k: '' }, { name: 'Gefreiter', at: 5, k: 'v', kit: 'Abzeichen auf der Mütze' }, { name: 'Korporal', at: 12, k: 'vv', kit: 'erster Orden' }, { name: 'Wachtmeister', at: 22, k: 'vvv', kit: 'zweiter Orden' },
  { name: 'Feldweibel', at: 34, k: 'vvs', kit: 'Stahlhelm' }, { name: 'Leutnant', at: 46, k: 'b', kit: 'Offiziersmütze' }, { name: 'Oberleutnant', at: 58, k: 'bb', kit: 'goldene Schulterklappen' }, { name: 'Hauptmann', at: 70, k: 'bbb', kit: 'dritter Orden' },
  { name: 'Major', at: 82, k: 'w', kit: 'goldener Mützenrand' }, { name: 'Oberst', at: 96, k: 'www', kit: 'roter Umhang' }, { name: 'General', at: 110, k: 'sss', kit: 'Galauniform mit Federbusch und sieben Orden' },
];
export const RANK_REWARD = 20;
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
export const points = ({ stars, tasks, stats }) => sum(stars) + Object.keys(tasks || {}).length + (stats?.weekly || 0);
export const rankOf = n => RANKS.filter(r => n >= r.at).length - 1;
// Fortschritt zum nächsten Grad
export function rankInfo(n) {
  const i = rankOf(n), next = RANKS[i + 1] || null;
  return { i, rank: RANKS[i], next, left: next ? next.at - n : 0, f: next ? (n - RANKS[i].at) / (next.at - RANKS[i].at) : 1 };
}

const INK = '#2b1a12', STAR = 'M0 -7L2.1 -2.4L7 -2L3.4 1.4L4.5 6.4L0 3.8L-4.5 6.4L-3.4 1.4L-7 -2L-2.1 -2.4Z';
// Inhalt des Abzeichens, Mitte bei 0/0, etwa 40 Einheiten gross
export function insignia(i) {
  const k = RANKS[i].k, n = k.length;
  let s = `<rect x="-20" y="-22" width="40" height="44" rx="7" fill="#5d6b3a" stroke="${INK}" stroke-width="4"/><rect x="-15" y="-17" width="30" height="34" rx="4" fill="none" stroke="#8f9f5c" stroke-width="2"/>`;
  [...k].forEach((c, j) => {
    const o = (j - (n - 1) / 2) * 9;
    if (c === 'v') s += `<path d="M-10 ${o - 3}L0 ${o + 4}L10 ${o - 3}" fill="none" stroke="#ffc233" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (c === 'b') s += `<rect x="${o - 2.5}" y="-11" width="5" height="22" rx="1.5" fill="#ffc233" stroke="none"/>`;
    if (c === 'w') s += `<rect x="-11" y="${o - 3}" width="22" height="6" rx="2" fill="#ffc233" stroke="none"/>`;
    if (c === 's') s += `<path transform="translate(${n === 3 && k === 'sss' ? [0, -7, 7][j] + ' ' + [-7, 6, 6][j] : '0 10'})" d="${STAR}" fill="${k === 'sss' ? '#ffc233' : '#fffdf6'}" stroke="none"/>`;
  });
  return s;
}
export const badge = (i, cls = '') => `<svg class="i ${cls}" viewBox="-24 -26 48 52" aria-hidden="true">${insignia(i)}</svg>`;
// Punkte für die Ranglisten von Tagesaufgabe und Inspektion: Sterne zählen am meisten, dann das Tempo
export const roundPoints = G => (G.won ? G.stars * 1000 + Math.max(0, 900 - Math.round(G.t)) : G.wave * 50);
