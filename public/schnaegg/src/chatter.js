// Sprechblasen im Gefecht: Zwerge und Schnägge kommentieren, was passiert. Nur Anzeige, ohne Einfluss auf die Regeln.
import { ROWS, COLS, HOUSE } from './config.js';
import { INK, rr } from './sprites.js';

export const LINES = {
  zwerg: {
    place: ['Auf Posten!', 'Zu Befehl!', 'Stellung bezogen!', 'Wo gibt es Znüni?'],
    kill: ['Salat gesichert!', 'Treffer!', 'Das war meiner!', 'Schnägg am Boden!'],
    combo: ['Formation steht!', 'Zug, sammeln!', 'Das gibt Muskelkater!'],
    shift: ['Stellungswechsel!', 'Schon wieder zügeln?', 'Im Gleichschritt!'],
    alarm: ['Das ist keine Übung!', 'Alle Mann ins Beet!'],
    life: ['Nicht der Kohl!', 'Sanität! Für den Salat!', 'Das gibt einen Rapport!'],
    lost: ['Verstärkung, bitte!', 'Lücke im Beet!'],
    queen: ['Ui. Die ist gross.', 'Das stand nicht im Dienstplan!', 'Niemand bewegt sich!'],
    wave: ['Ruhn! Znünipause!', 'Beet gehalten!', 'Rechen ab!'],
    idle: ['Ich sehe nichts. Weitermachen.', 'Meine Socken sind nass.', 'Wann ist Feierabend?', 'Noch 47 Tage WK.', 'Der Helm drückt.'],
  },
  schnagg: {
    alarm: ['Rückzug! Langsam!', 'Ich war fast da!', 'Nicht schon wieder!'],
    block: ['Daneben!', 'Ist das alles?'],
    march: ['Rennen? Wir?', 'Marsch, marsch!'],
    idle: ['Sturmangriff! Gemächlich!', 'Sind wir bald da?', 'Ich rieche Salat!', 'Für Schlarpi!', 'Nicht drängeln!', 'Überraschungsangriff!'],
  },
};
// Wer spricht bei welchem Ereignis, wie wahrscheinlich, und darf es eine laufende Blase ablösen
const ON = {
  place: ['zwerg', 0.35], kill: ['zwerg', 0.3], combo: ['zwerg', 0.6], shift: ['zwerg', 0.25], block: ['schnagg', 0.4], lost: ['zwerg', 0.6],
  march: ['schnagg', 1, true], wave: ['zwerg', 0.8], alarm: ['schnagg', 1, true], life: ['zwerg', 1, true], queen: ['zwerg', 1, true],
};
const PAUSE = 6, IDLE = 9, LIFE = 2.1; // Sekunden: Ruhe nach einer Blase, Selbstgespräche, Dauer
let cur = null, cool = 0, idle = 0, lastText = '';
export function reset() { cur = null; cool = 3; idle = IDLE; lastText = ''; }
reset();
export const current = () => cur;

const isZwerg = p => p && (p.type === 'zwerg' || /zwerg|braumeister|alphorn/.test(p.type));
const pick = a => a[Math.floor(Math.random() * a.length)];
// Ort des Sprechers in Feldern, null wenn er weg ist. Helfer wandern beim Schieben mit.
function where(G, b) {
  if (b.side === 'schnagg') return b.who.dead || !G.snails.includes(b.who) ? null : { x: b.who.x + 0.45, y: b.who.ry + 0.5, c: -1 };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.grid[r][c] === b.who) return { x: c + 0.5, y: r + 0.5, c };
  return null;
}
function say(G, side, key, near) {
  const list = side === 'zwerg' ? G.grid.flat().filter(isZwerg)
    : G.snails.filter(s => !s.dead && s.type !== 'koenigin' && !(s.shellT > 0) && s.x < COLS - 0.6 && (!G.night || s.lit));
  if (!list.length) return null;
  const row = p => G.grid.findIndex(q => q.includes(p)), close = near == null || side !== 'zwerg' ? list : list.filter(p => row(p) === near);
  const texts = LINES[side][key].filter(t => t !== lastText);
  lastText = pick(texts); cur = { side, who: pick(close.length ? close : list), text: lastText, t: 0 }; cool = PAUSE; idle = IDLE;
  return cur;
}
// Ereignis der Engine (G.ev oder G.fx). Liefert die neue Sprechblase, damit main.js sie vertonen kann
export function event(G, e) {
  const o = ON[e.k]; if (!o || G.over) return null;
  const [side, chance, urgent] = o; if ((!urgent && (cool > 0 || cur)) || Math.random() > chance) return null;
  return say(G, side, e.k, e.k === 'kill' ? Math.floor(e.y) : null);
}
export function update(G, dt) {
  cool = Math.max(0, cool - dt);
  if (cur && ((cur.t += dt) > LIFE || !where(G, cur))) cur = null;
  if (cur || G.over || (idle -= dt) > 0) return null;
  return say(G, Math.random() < 0.5 ? 'schnagg' : 'zwerg', 'idle') || say(G, 'zwerg', 'idle');
}

// Nullpunkt ist wie in render.js die linke obere Ecke des Spielfelds
export function draw(X, V, G, calm) {
  const p = cur && where(G, cur); if (!p) return;
  const { S, SX, W, OX } = V, size = Math.max(13, S * 0.23), pop = calm ? 1 : Math.min(1, cur.t / 0.12), out = Math.min(1, (LIFE - cur.t) / 0.2);
  X.save(); X.font = Math.round(size) + 'px "Bagel Fat One",Fredoka,sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle';
  const w = X.measureText(cur.text).width + size * 1.3, h = size * 1.75, x = (p.x + HOUSE) * SX, below = p.y < 1; // oberste Reihe: Blase nach unten, sonst läge sie unter den Anzeigen
  const y = p.y * S + (p.c >= 0 ? G.anim[p.c] : 0) + (below ? S * 0.62 + h / 2 : -S * 0.66 - h / 2);
  const bx = Math.max(w / 2 - OX + 8, Math.min(W - OX - w / 2 - 8, x)), d = below ? -1 : 1, ty = y + d * h / 2, tx = Math.max(bx - w / 2 + size, Math.min(bx + w / 2 - size, x));
  X.translate(tx, ty); X.scale(pop, pop); X.translate(-tx, -ty); X.globalAlpha = Math.max(0, out);
  const lw = Math.max(2, S * 0.045), tail = q => { X.beginPath(); X.moveTo(tx - size * 0.42 - q, ty - d * 2); X.lineTo(tx, ty + d * (size * 0.6 + q * 1.5)); X.lineTo(tx + size * 0.42 + q, ty - d * 2); X.fill(); };
  X.fillStyle = INK; rr(X, bx - w / 2 - lw, y - h / 2 - lw, w + lw * 2, h + lw * 2, h * 0.42); tail(lw);
  X.fillStyle = cur.side === 'schnagg' ? '#fdebc0' : '#fffdf6'; rr(X, bx - w / 2, y - h / 2, w, h, h * 0.36); tail(0);
  X.fillStyle = INK; X.fillText(cur.text, bx, y + size * 0.04); X.restore();
}

/* ---------- Feldweibel Zwick am Funk ---------- */
export const ZWICK_LINES = {
  start: ['Augen auf, Rechen hoch!', 'Heute wird nicht gejätet, heute wird gehalten!'],
  combo: ['Saubere Formation!', 'So steht es im Reglement!', 'Das üben wir seit Wochen!'],
  alarm: ['Alarm! Und wer putzt nachher?', 'Alles zurück, Marsch!'],
  life: ['Ein Kohl weniger. Ich habe es gesehen!', 'Das kommt in den Rapport!'],
  last: ['Letzter Kohl! Jetzt gilt es ernst!', 'Noch einer durch, und es gibt Büchsensalat!'],
  queen: ['Ruhig bleiben. Das sage ich auch mir.', 'Hoher Besuch! Haltung annehmen!'],
  final: ['Letzte Welle! Danach gibt es Suppe.', 'Das ist der Rest. Durchhalten!'],
  idle: ['Helm gerade, da hinten!', 'Ich sehe alles. Fast alles.', 'Wer hat meine Trillerpfeife?'],
};
// Streit über Funk im Endkampf: Zeile um Zeile, [wer, Text]
export const DUEL = {
  enter: [['gen', 'Feldweibel! Ich komme persönlich.'], ['fw', 'Man sieht Sie seit drei Tagen kommen.']],
  phase1: [['gen', 'Jetzt wird es taktisch!'], ['fw', 'Er sucht die Lücke. Spalten schieben!'], ['gen', 'Sie hören meinen Funk ab? Frechheit!']],
  phase2: [['gen', 'Genug! Bringt den Kompost!'], ['fw', 'Kompost im Anflug! Weg mit der Spalte!'], ['gen', 'Das ist gutes Material. Zwei Jahre gelagert!']],
  miss: [['gen', 'Das war … ein Warnwurf.'], ['fw', 'Er schnauft! Jetzt alles werfen!']],
  hit: [['fw', 'Volltreffer. Das wächst wieder nach.']],
  down: [['gen', 'Meine Mütze! Wo ist meine Mütze?'], ['fw', 'Mütze sichergestellt.']],
};
const BOSS_PAUSE = 13, BOSS_LIFE = 3;
let boss = null, bossCool = 0, bossIdle = 0, bossLast = '', wave = 0, later = [];
export function resetZwick() { boss = null; later = []; bossCool = 0; bossIdle = 24; wave = 0; }
export const zwick = () => boss;
function duel(key) { later = [...DUEL[key]]; return next(); }
function next() {
  const [side, text] = later.shift(); boss = { side, text, t: 0 }; bossCool = BOSS_PAUSE; bossIdle = 24; cool = Math.max(cool, 4);
  return boss;
}
function order(key) {
  later = [];
  bossLast = pick(ZWICK_LINES[key].filter(t => t !== bossLast)); boss = { side: 'fw', text: bossLast, t: 0 }; bossCool = BOSS_PAUSE; bossIdle = 24; cool = Math.max(cool, 4);
  return boss;
}
const duelKey = e => (e.k === 'queen' && e.skin === 'general' ? 'enter' : e.k === 'kill' && e.skin === 'general' ? 'down' : e.k === 'rage' && e.phase ? 'phase' + e.phase : e.k === 'lob' ? (e.hits ? 'hit' : 'miss') : null);
// Welche Meldung passt zum Ereignis? Liefert [Schlüssel, Wahrscheinlichkeit, dringend]
function topic(G, e) {
  if (e.k === 'combo') return e.chain > 1 || e.lvl > 0 || e.makes ? ['combo', 0.7] : null;
  if (e.k === 'alarm' || e.k === 'queen') return [e.k, 1, true];
  if (e.k === 'life') return G.lives === 1 ? ['last', 1, true] : ['life', 0.6];
  return null;
}
export function zwickEvent(G, e) {
  const D = !G.over && duelKey(e); if (D && (D !== 'hit' || bossCool <= 0)) return duel(D);
  const T = !G.over && topic(G, e); if (!T || (!T[2] && bossCool > 0) || Math.random() > T[1]) return null;
  return order(T[0]);
}
export function zwickUpdate(G, dt) {
  bossCool = Math.max(0, bossCool - dt); if (boss && (boss.t += dt) > BOSS_LIFE) boss = null;
  if (!boss && later.length) return next(); // auch nach dem Sieg ausreden lassen
  if (G.over) return null;
  if (G.wave !== wave) { wave = G.wave; if (!boss && wave === 1) return order('start'); if (!boss && wave > 1 && wave === G.totalWaves) return order('final'); }
  return !boss && !cur && (bossIdle -= dt) <= 0 ? order('idle') : null;
}

/* ---------- Tagesrapport: Kommentar auf dem Ergebnis-Bildschirm ---------- */
export const REPORT = {
  top: { who: 'fw', pose: 'schoggi', froh: true, stamp: 'Tadellos', lines: ['Tadellos. Dafür gibt es Schoggi!', 'Kein Blatt gekrümmt. Respekt!'] },
  won: { who: 'fw', pose: 'gruss', stamp: 'Beet gehalten', lines: ['Gehalten! Aber ein Kohl fehlt.', 'Knapp. Ich habe kurz weggeschaut.'] },
  short: { who: 'fw', pose: 'gruss', stamp: 'Beet gehalten', lines: ['Abkürzung genommen. Steht auch im Reglement.', 'Gehalten! Über den Rest reden wir nicht.'] },
  day: { who: 'fw', pose: 'gruss', stamp: 'Bestanden', lines: ['Bestanden. Wegtreten zum Znacht!', 'Das hänge ich in den Geräteschuppen.'] },
  record: { who: 'fw', pose: 'schoggi', froh: true, stamp: 'Neuer Rekord', lines: ['Rekord! Das hänge ich in den Geräteschuppen!'] },
  lost: { who: 'gen', stamp: 'Nachsitzen', lines: ['Köstlich. Morgen wieder?', 'Langsam, aber gewonnen!', 'Danke für die Einladung zum Znacht.'] },
};
export function report({ won, stars, level, record, short }) {
  const R = REPORT[won ? (short ? 'short' : !level ? 'day' : stars === 3 ? 'top' : 'won') : record ? 'record' : 'lost'];
  return { ...R, text: pick(R.lines) };
}
