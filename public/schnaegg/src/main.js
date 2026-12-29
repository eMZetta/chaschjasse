// Einstieg: Canvas, Eingabe, HUD, Menüs und Spielschleife.
import * as R from './report.js';
import { ROWS, COLS, HOUSE, PLANTS, SPECIALS, RECIPES, FORKS, SNAILS as SNAILS_ALL } from './config.js';
import * as A from './audio.js';
import { LEVELS, ENDLESS_UNLOCK, WORLDS, REDUIT } from './levels.js';
import * as E from './engine.js';
import { draw } from './render.js';
import * as J from './juice.js';
import * as CH from './chatter.js';
import * as IDLE from './idle.js';
import { createStore } from './store.js';
import * as INTRO from './intro.js';
import { icon, snail, circ, helper } from './sprites.js';
import { ico, calendar, starRow, sticker, freeCanvases } from './ui.js';
import { BACKDROP, GNOME, SNAIL, GENERAL, mapLayout, mapSvg } from './scene.js';
import { LOGO } from './logo.js';
import { UPGRADES, UP_COST, UP_MAX, levelReward, endlessReward } from './meta.js';
import { drawGarden } from './garden.js';
import { tutorialHint } from './tutorial.js';
import { ACHIEVEMENTS, progress, emptyStats, roundStats, merge, check } from './achievements.js';
import { dailyLevel, weeklyLevel, todayKey, weekKey, mulberry32 } from './daily.js';
import { renderAlmanac, renderFilms, formula, paintFormula } from './almanac.js';
import * as ED from './editor.js';
import { CARDS } from './cards.js';
import * as N from './native.js';
import { TALKS, WHO, levelOf } from './story.js';
import { uniform } from './uniform.js';
import { postcard, lines } from './postcard.js';
import { wantsReview } from './review.js';
import { PRIVACY, LICENSES, CONTACT, contactHtml, sections } from './legal.js';
import { scene, FINALE, ZWICK, mapDeko } from './scenes.js';
import { RANKS, RANK_REWARD, points, rankOf, rankInfo, badge, insignia, roundPoints } from './ranks.js';
import { SLOTS, fixedFor, loadout } from './loadout.js';
import { TASK_REWARD, taskText, taskNow, taskDone } from './tasks.js';

const VERSION = '1.1.0', crashedLast = R.install();
const $ = id => document.getElementById(id);
// Eigene Verlaufs-IDs pro Kopie: Verläufe aus ausgeblendeten SVGs werden nicht gezeichnet
const ownIds = (svg, pre) => svg.replace(/(id="|url\(#)/g, '$1' + pre);
// Feste Bilder und Icons einsetzen
const ART = { backdrop: BACKDROP, logo: LOGO, gnome: GNOME, snail: SNAIL };
for (const el of document.querySelectorAll('[data-art]')) el.innerHTML = ART[el.dataset.art];
for (const el of document.querySelectorAll('[data-ico]')) el.insertAdjacentHTML('afterbegin', ico(el.dataset.ico));
$('zwickArt').innerHTML = ZWICK() + ownIds(GENERAL, 'funk-');
INTRO.prepare();
const cv = $('cv'), ctx = cv.getContext('2d'), wrap = $('wrap');
const V = { S: 60, SX: 60, W: 0, H: 0, OX: 0, OY: 0, DPR: 1 }; // S/SX: Höhe und Breite eines Felds, W/H: ganzer Bildschirm, OX/OY: Ecke des Spielfelds
const ALL = ['zwerg', 'nessel', 'igel', 'salz', 'bier', 'amsel'];

// Kommt der gesicherte Stand erst verspätet zurück, wird neu geladen, aber nicht mitten in einer Runde
let reloadDue = false;
const store = createStore({ cloud: N.isNative() ? N.cloud : null, onLate: () => { if (ui.running) reloadDue = true; else location.reload(); } });
await store.load();

let best = store.get('best', 0);
let stars = store.get('stars', {}); // { levelIndex: 1..3 }
let tasks = store.get('tasks', {}); // { levelIndex: true }, erfüllte Sternaufgaben
let veg = store.get('veg', 0);
let up = store.get('up', {});
let sound = store.get('sound', true);
let stats = { ...emptyStats(), ...store.get('stats', {}) };
let achDone = store.get('ach', {});
let daily = store.get('daily', { key: 0, done: false }), weekly = store.get('weekly', { key: 0, done: false });
let talks = store.get('talks', store.get('story', false) ? { start: true } : {}); // schon gehörte Funksprüche
const score = () => points({ stars, tasks, stats });
// Wer schon gespielt hat, bekommt seinen Dienstgrad ohne Auftritt
let rank = store.get('rank', null); if (rank == null) rank = rankOf(score());
// relax: gratis schieben. Wer früher die Regel «Gratis» gewählt hatte, behält sie so.
const opts = { music: true, sfx: true, vib: true, auto: false, relax: store.get('rule', '') === 'frei', ...store.get('opts', {}) };
A.setMusic(opts.music); A.setSfx(opts.sfx); A.setVibration(opts.vib);
A.setSound(sound);
document.addEventListener('pointerdown', A.unlock, true);
function renderSound() {
  $('snd').setAttribute('aria-pressed', String(sound));
  $('snd').setAttribute('aria-label', sound ? 'Ton aus' : 'Ton an');
  $('snd').innerHTML = ico(sound ? 'on' : 'off');
}
let G = E.createGame({ freeShift: opts.relax, level: LEVELS[0], up });
let current = null; // Levelindex oder 'endless'
const ui = { running: false, paused: false, drag: null, speed: 1, tut: null, hover: null, hudDrop: { x: 0, y: 0 }, calm: false };
const calmMq = window.matchMedia('(prefers-reduced-motion: reduce)');
ui.calm = calmMq.matches; calmMq.addEventListener?.('change', () => { ui.calm = calmMq.matches; });

const mainEl = document.querySelector('main'), headEl = document.querySelector('header');
let shopKeys = [];
const LOW = 560; // darunter gilt ein Bildschirm als niedrig (Handy quer)
const GAP = 6, EDGE = 0.45, WIDE = 2; // Abstand der Karten in px; Gebüsch rechts, mindestens so viele Felder breit; Felder höchstens so viel breiter als hoch
function resize() {
  // Der Canvas füllt den ganzen Bildschirm. Die Helferkarten liegen oben in der Hecke, das Spielfeld nimmt die ganze Breite ein.
  // Auf niedrigen Bildschirmen (Handy quer) sind die Felder dafür breiter als hoch und die Karten flach.
  const W = mainEl.clientWidth, H = mainEl.clientHeight; if (!W || !H) return;
  const cs = getComputedStyle(mainEl); // Innenabstand = sichere Ränder (Notch, Home-Balken)
  const sl = parseFloat(cs.paddingLeft), sr = parseFloat(cs.paddingRight), sb = parseFloat(cs.paddingBottom);
  const n = Math.max(1, shopKeys.length), y0 = headEl.offsetTop + headEl.offsetHeight + 4, bot = Math.max(6, sb * 0.7);

  const room = (W - sl - sr - 16 + GAP) / n - GAP, flat = H < LOW && room >= 68;
  const max = flat ? 128 : W >= 1000 && H >= 700 ? 108 : 88, cw = Math.min(max, room), ch = flat ? 46 : H < LOW ? 54 : Math.min(max, Math.max(62, cw));
  const top = y0 + ch + GAP;
  const wide = Math.min((W - sl) / (COLS + HOUSE + EDGE), (W - sl - sr) / (COLS + HOUSE)); // die letzte Spalte bleibt neben der Notch
  V.S = Math.max(20, Math.min(wide, (H - bot - top) / ROWS)); V.SX = Math.max(V.S, Math.min(wide, V.S * WIDE)); V.W = W; V.H = H; V.low = H < LOW;
  V.OX = Math.round(sl + Math.max(0, W - sl - (COLS + HOUSE + EDGE) * V.SX) * 0.5);
  V.OY = Math.round(top + Math.max(0, H - bot - top - ROWS * V.S) * 0.5);
  V.DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * V.DPR); cv.height = Math.round(H * V.DPR);

  const shop = $('shop').style;
  shop.gridTemplateColumns = `repeat(${n},${cw}px)`; shop.gridAutoRows = ch + 'px';
  shop.top = y0 + 'px';
  shop.left = (W + sl - sr - n * (cw + GAP) + GAP) / 2 + 'px';
  const dr = $('dr').parentElement.getBoundingClientRect(); ui.hudDrop = { x: dr.left + 18, y: dr.top + dr.height / 2 };
  shop.setProperty('--ic', Math.round(flat ? 38 : Math.min(cw - 8, ch - (ch < 60 ? 24 : max > 88 ? 49 : 40))) + 'px');
  $('shop').classList.toggle('flat', flat); $('shop').classList.toggle('tight', flat ? cw < 116 : ch < 60);
}
const ro = new ResizeObserver(resize); ro.observe(mainEl); ro.observe(headEl); resize();
window.addEventListener('resize', resize);

// Auf niedrigen Bildschirmen spricht Zwick oben in der Anzeige, an der Stelle von Welle und Wetter, damit er kein Feld verdeckt.
// Fehlt dort der Platz, bleibt er unten rechts.
function zwickPlace() {
  const box = id => { const b = $(id).getBoundingClientRect(); return b.width ? b : null; }, el = $('zwick'), h = headEl.getBoundingClientRect();
  const water = $('dr').parentElement.getBoundingClientRect(), left = water.width ? water.right + 6 : h.left, next = box('chg') || box('hearts') || box('spd');
  const oben = V.H < LOW && !!next && next.top < h.top + 8 && next.left - 6 - left >= 150;
  el.classList.toggle('oben', oben); el.style.left = oben ? left + 'px' : ''; el.style.right = oben ? V.W - next.left + 6 + 'px' : ''; void el.offsetWidth;
  headEl.classList.toggle('funk', oben && !!zShown);
}
let zShown = null;
// Die Anzeigen ändern ihre Breite, zum Beispiel beim Start der Runde: Zwick rückt mit
const zo = new ResizeObserver(() => { if (zShown) zwickPlace(); }); for (const id of ['chg', 'hearts']) zo.observe($(id)); zo.observe($('dr').parentElement);

/* ---------- Hinweise ---------- */
let hintT = 0;
function hint(m) { $('hint').textContent = m; $('hint').hidden = false; hintT = 2.2; }

/* ---------- Eingabe ---------- */
function pos(e) { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left - V.OX, y: e.clientY - b.top - V.OY }; }
const cellAt = p => ({ c: Math.floor(p.x / V.SX - HOUSE), r: Math.floor(p.y / V.S) });
cv.addEventListener('pointerleave', () => { if (!ui.drag) ui.hover = null; });
cv.addEventListener('pointerdown', e => {
  if (!ui.running || G.over || ui.paused) return;
  const p = pos(e);
  if (E.collect(G, p.x / V.SX - HOUSE, p.y / V.S)) return; // Tropfen hat Vorrang
  cv.setPointerCapture(e.pointerId); ui.hover = cellAt(p);
  ui.drag = { x0: p.x, y0: p.y, col: Math.floor(p.x / V.SX - HOUSE), mode: null, dy: 0, preview: null };
});
cv.addEventListener('pointermove', e => {
  const d = ui.drag;
  if (!d) { if (e.pointerType === 'mouse') ui.hover = cellAt(pos(e)); return; }
  const p = pos(e), dx = p.x - d.x0, dy = p.y - d.y0;
  ui.hover = d.mode ? null : cellAt(p);
  if (!d.mode && Math.hypot(dx, dy) > 10) d.mode = Math.abs(dy) > Math.abs(dx) ? 'v' : 'h';
  if (d.mode === 'v' && d.col >= 0 && d.col < COLS) {
    const why = E.shiftBlock(G, d.col);
    const lim = why ? V.S * 0.25 : V.S; // gesperrte Spalten wackeln nur
    d.dy = Math.max(-lim, Math.min(lim, dy)); for (const c of E.linked(G, d.col)) G.anim[c] = d.dy;
    d.preview = Math.abs(dy) > V.S * 0.35 || why ? E.previewShift(G, d.col, Math.sign(dy) || 1) : null;
  }
});
cv.addEventListener('pointerup', e => {
  const d = ui.drag; if (!d) return; ui.drag = null;
  if (e.pointerType !== 'mouse') ui.hover = null;
  if (d.mode === 'v' && d.col >= 0 && d.col < COLS) {
    if (Math.abs(d.dy) > V.S * 0.35) {
      const dir = Math.sign(d.dy), why = E.shift(G, d.col, dir);
      if (why) hint(why); else for (const c of E.linked(G, d.col)) G.anim[c] = d.dy - dir * V.S;
    } else if (d.preview && d.preview.why) hint(d.preview.why);
    return;
  }
  if (!d.mode) tap(d.x0, d.y0);
});
cv.addEventListener('pointercancel', () => { ui.drag = null; });

function tap(x, y) {
  const c = Math.floor(x / V.SX - HOUSE), r = Math.floor(y / V.S);
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
  if (!G.sel) {
    const p = G.grid[r][c];
    if (p) E.float(G, p.type === 'stein' ? 'Stein' : E.nameOf(p) + (p.lvl ? ' Stufe ' + (p.lvl + 1) : ''), c + 0.5, r, '#fff');
    else hint('Wähle zuerst einen Helfer.');
    return;
  }
  const why = E.place(G, G.sel, r, c);
  if (why) hint(why); else G.sel = null;
}

/* ---------- Shop ---------- */
const dropSvg = ico('drop');
const heartSvg = ico('heart');
const SEL_HINT = {
  salz: 'Tippe auf ein Feld: Salz trifft alle Schnecken rundherum.',
  murmeli: 'Tippe auf ein freies Feld: Das Murmeli betäubt mit seinem Pfiff alle Schnecken vor ihm.',
  amsel: 'Tippe auf eine Reihe: Die Amsel frisst dort alle kleinen Schnecken.',
  bier: 'Tippe auf ein freies Feld: Die Falle lockt Schnecken aus den Nachbarreihen an.',
};
function buildShop(keys) {
  shopKeys = keys;
  resize();
  freeCanvases($('shop')); $('shop').innerHTML = keys.map(k => `<button class="item" id="b-${k}" aria-label="${PLANTS[k].name}, ${PLANTS[k].cost} Wasser"><canvas></canvas><span class="nm">${PLANTS[k].short || PLANTS[k].name}</span><span class="cost">${dropSvg}${PLANTS[k].cost}</span><i class="cool"></i></button>`).join('');
  for (const k of keys) {
    const b = $('b-' + k);
    sticker(b.querySelector('canvas'), 64, X => icon(X, k, 64));
    b.addEventListener('click', () => {
      if (!ui.running || G.over) return;
      G.sel = G.sel === k ? null : k;
      if (G.sel) hint(SEL_HINT[k] || 'Tippe auf ein freies Feld.');
    });
  }
}

/* ---------- Bildschirme ---------- */
const OVS = ['ovMenu', 'ovLevels', 'ovStory', 'ovIntro', 'ovLoad', 'ovCards', 'ovPause', 'ovOver', 'ovRank', 'ovEnd', 'ovGarden', 'ovAch', 'ovSet', 'ovLegal', 'ovAlm', 'ovEd'];
let covered = false; // ein Vollbild-Menü verdeckt das Spielfeld
function show(id) {
  for (const o of OVS) $(o).hidden = o !== id;
  const full = !!id && $(id).classList.contains('screen');
  if (booted && full !== covered && id !== 'ovSet' && shown !== 'ovSet') wipe();
  if (id && id !== shown) R.step(id.slice(2)); // für den Fehlerbericht
  covered = full; shown = id; $('bg').hidden = $('cover').hidden = !full;
}
let shown = null, booted = false;
// Blende: ein Kreis öffnet sich über dem neuen Bildschirm. Eine Maske, nur so gross wie der Bildschirm:
// Die frühere Lösung mit einem riesigen box-shadow liess die App unter iOS abstürzen.
let wipeRaf = 0;
function wipe() {
  const w = $('wipe'); cancelAnimationFrame(wipeRaf);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const R = Math.hypot(innerWidth, innerHeight) / 2 + 2, t0 = performance.now();
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
  const frame = now => {
    const t = Math.min(1, (now - t0) / 600), r = R * ease(t);
    w.style.webkitMaskImage = w.style.maskImage = `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 1}px)`;
    w.style.visibility = t < 1 ? 'visible' : 'hidden';
    if (t < 1) wipeRaf = requestAnimationFrame(frame);
  };
  frame(t0);
}
const totalStars = () => Object.values(stars).reduce((a, b) => a + b, 0);
function purse() {
  for (const el of document.querySelectorAll('[data-veg]')) el.innerHTML = ico('veg') + '<b>' + veg + '</b>';
  $('rankBtn').innerHTML = badge(rank) + '<b>' + RANKS[rank].name + '</b>'; $('rankBtn').setAttribute('aria-label', 'Dienstgrad ' + RANKS[rank].name + ', zu den Erfolgen');
  for (const el of document.querySelectorAll('[data-stars]')) el.innerHTML = ico('star') + '<b>' + totalStars() + '/' + LEVELS.length * 3 + '</b>';
}
// Die ersten drei Levels sind die Gartezwärg-RS (Tutorial), danach folgen die WK-Tage
const RS_DAYS = 3;
const dayName = i => (i < RS_DAYS ? 'RS-Tag ' : 'WK-Tag ') + (i + 1);
const unlocked = i => i === 0 || stars[i - 1] > 0;

function menu() {
  if (reloadDue) { location.reload(); return; }
  ui.running = false; G.sel = null;
  const ok = unlocked(ENDLESS_UNLOCK);
  $('endless').disabled = !ok;
  $('endless').innerHTML = ico(ok ? 'endless' : 'lock') + '<span>' + (ok ? 'Endlos' : 'Ab ' + dayName(ENDLESS_UNLOCK)) + '</span>';
  $('endless').setAttribute('aria-label', ok ? 'Endlos-Modus' : 'Endlos-Modus, ab ' + dayName(ENDLESS_UNLOCK));
  $('dailyBtn').innerHTML = calendar(new Date().getDate(), dailyDone()) + '<span>Tagesaufgabe</span>';
  $('dailyBtn').classList.toggle('fresh', !dailyDone());
  $('dailyBtn').setAttribute('aria-label', 'Tagesaufgabe' + (dailyDone() ? ', heute geschafft' : ''));
  const next = nextLevel();
  $('playSub').textContent = next < 0 ? 'Alle Diensttage geleistet' : dayName(next) + ': ' + LEVELS[next].name;
  purse();
  for (const el of document.querySelectorAll('.fig-gnome')) pinBadge(el);
  A.music('menu');
  show('ovMenu'); syncCloud();
}
// Der Zwerg trägt Abzeichen und Ausrüstung deines Dienstgrads
function pinBadge(svg) {
  for (const e of svg.querySelectorAll('.grad')) e.remove(); if (!rank) return;
  const { back, front } = uniform(rank), body = svg.querySelector('.breathe');
  for (const [html, put] of [[back, 'prepend'], [front, 'append']]) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'grad'); g.innerHTML = html; body[put](g);
  }
}
// iCloud: im Menü nachsehen, ob ein anderes Gerät weiter ist
let syncAt = 0;
async function syncCloud() {
  if (!N.isNative() || Date.now() - syncAt < 20000) return; syncAt = Date.now();
  if (await store.sync()) { if (ui.running) reloadDue = true; else location.reload(); }
}
const nextLevel = () => LEVELS.findIndex((_, i) => !stars[i]);
const drawSnail = (X, k, s) => snail(X, { type: k, hp: 1, max: 1, wob: 0, hit: 0, eat: false, shellT: 0, board: k === 'turbo' }, s * 0.5, s * (k === 'koenigin' ? 0.52 : 0.46), s * (k === 'koenigin' ? 0.6 : 0.8));
const MAP = mapLayout(LEVELS);
function levels() {
  const next = nextLevel(), at = next < 0 ? LEVELS.length - 1 : next;
  const pos = (x, y) => `left:${x / MAP.W * 100}%;top:${y / MAP.H * 100}%`;
  const signs = MAP.worlds.map(({ w, x0, idx }) => {
    const got = idx.reduce((a, i) => a + (stars[i] || 0), 0);
    return `<div class="sign w${w}" style="${pos(x0 + 94, 226)}"><b>${WORLDS[w]}</b><span>${ico('star')}${got}/${idx.length * 3}</span></div>`;
  }).join('');
  const nodes = LEVELS.map((L, i) => {
    const ok = unlocked(i), n = MAP.nodes[i];
    return `<button class="node w${L.world}${i === next ? ' cur' : ''}" data-lv="${i}" style="${pos(n.x, n.y)}" ${ok ? '' : 'disabled'} aria-label="${dayName(i)}: ${L.name}${ok ? ', ' + (stars[i] || 0) + ' von 3 Sternen' + (tasks[i] ? ', Aufgabe erfüllt' : '') : ', gesperrt'}"><span class="plate w${L.world}">${ok ? i + 1 : ico('lock')}</span>${stars[i] ? starRow(stars[i]) : ''}${tasks[i] ? ico('flower', 'fl') : ''}</button>`;
  }).join('');
  const pin = `<div class="pin" style="${pos(MAP.nodes[at].x, MAP.nodes[at].y)}">${ownIds(GNOME, 'pin-')}</div>`;
  $('lvgrid').innerHTML = `<div class="mapin" style="aspect-ratio:${MAP.W}/${MAP.H}">${mapSvg(MAP, at, mapDeko(MAP))}${signs}${nodes}${pin}</div>`;
  $('weekBtn').hidden = !unlocked(ENDLESS_UNLOCK); $('weekBtn').classList.toggle('fresh', !weeklyDone()); $('weekBtn').setAttribute('aria-label', 'Inspektion der Woche' + (weeklyDone() ? ', bestanden' : ''));
  pinBadge($('lvgrid').querySelector('.fig-gnome')); purse(); show('ovLevels');
  const el = $('lvgrid'); el.scrollLeft = MAP.nodes[at].x / MAP.W * el.scrollWidth - el.clientWidth / 2;
}
// Karte mit Mausrad und Ziehen bewegen (Touch scrollt von selbst)
{
  const el = $('lvgrid'); let drag = null, moved = false;
  el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  el.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse') drag = { x: e.clientX, s: el.scrollLeft }; });
  window.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 6) moved = true; if (moved) el.scrollLeft = drag.s - d; });
  window.addEventListener('pointerup', () => { drag = null; });
  el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
}
/* ---------- Funksprüche ---------- */
// Zeigt die Szene, falls es sie gibt und sie neu ist, und macht danach mit then weiter
function talk(id, then) {
  const T = TALKS[id]; if (!T || talks[id]) { then(); return; }
  film(T, T.go, () => { talks[id] = true; store.set('talks', talks); then(); });
}
function film(T, go, then) {
  let n = 0;
  const line = () => {
    const l = T.lines[n], w = WHO[l.who], end = n === T.lines.length - 1;
    $('stScene').innerHTML = ownIds(scene(l.bild), 'story-'); $('ovStory').className = 'ov screen story ' + l.who; $('stOrt').textContent = l.ort;
    $('stKick').textContent = w.kick; $('stKick').className = l.who; $('stWho').textContent = l.title || w.name; $('stText').textContent = l.text;
    $('stGo').innerHTML = end ? ico('play') + go : 'Weiter';
    A.babble(l.who, l.text, { radio: true });
  };
  $('stGo').onclick = () => { if (++n < T.lines.length) { line(); return; } A.hush(); then(); $('stScene').innerHTML = ''; };
  line(); show('ovStory');
}
const stamp = (t, red) => { $('inStamp').textContent = t; $('inStamp').className = 'stamp' + (red ? ' red' : ''); };
const intro = i => talk('vor' + i, () => brief(i));
function brief(i) {
  short = false; current = i; const L = LEVELS[i]; R.step(`Vorbereitung Level ${i + 1}`);
  $('inNum').textContent = i + 1; $('inNum').className = 'plate w' + L.world; $('inNum').setAttribute('aria-label', dayName(i)); $('inDay').textContent = i < RS_DAYS ? `Gartezwärg-RS, Tag ${i + 1} von ${RS_DAYS}` : dayName(i);
  $('inName').textContent = L.name; $('inText').textContent = L.intro;
  // Neues zeigen: neuer Helfer oder neue Schnecke
  const prev = i > 0 ? LEVELS[i - 1].plants : [];
  const newPlant = L.plants.find(k => !prev.includes(k));
  const what = L.newSnail || newPlant || L.recipe || L.plants[L.plants.length - 1] || L.preset[0][2];
  sticker($('inIcon'), 180, X => (L.newSnail ? drawSnail(X, what, 180) : icon(X, what, 180)));
  $('ovIntro').dataset.w = L.night ? 'nacht' : L.bunker ? 'berg' : L.alp ? 'alp' : 'tag';
  stamp(L.newSnail ? 'Feind erkannt' : newPlant ? 'Diensttauglich' : L.recipe ? 'Geheimrezept' : 'Streng geheim', !newPlant || !!L.newSnail);
  $('inNew').hidden = !(L.newSnail || newPlant || L.recipe || L.teach);
  $('inNew').textContent = 'Neu: ' + (L.teach || (SNAILS_ALL[what] || E.defOf(what)).name);
  $('inRec').hidden = !L.recipe;
  freeCanvases($('inRec')); if (L.recipe) { $('inRec').innerHTML = formula(L.recipe) + `<span>Rezept: ergibt ${SPECIALS[L.recipe].name}</span>`; paintFormula($('inRec')); }
  taskLine($('inTask'), L, !!tasks[i]); $('inShort').hidden = !shortOk();
  // Spielfeld schon zeigen
  G = E.createGame({ freeShift: opts.relax, level: L, up }); buildShop(L.plants);
  show('ovIntro');
}
// Zeile mit der Sternaufgabe: Blume farbig, wenn sie erfüllt ist
function taskLine(el, L, done, extra = '') {
  el.hidden = !L?.task; if (!L?.task) return;
  el.classList.toggle('open', !done); el.innerHTML = ico('flower') + `<span>${done ? 'Auftrag erfüllt' : 'Auftrag'}: ${taskText(L.task)}${extra}</span>`;
}
/* ---------- Helferauswahl vor der Runde ---------- */
const event = () => (current === 'daily' ? dailyLevel() : current === 'weekly' ? weeklyLevel() : null);
const roundLevel = () => (event() ? event().level : typeof current === 'number' ? LEVELS[current] : null);
// Im Endlos-Modus stehen alle freigeschalteten Helfer bereit, eigene Levels haben keine Auswahl
const poolFor = L => (L ? L.plants : Object.keys(PLANTS).filter(k => ALL.includes(k) || helperUnlocked(k)));
let loads = store.get('loads', {}); // letzte Auswahl je Level, Tagesaufgabe und Endlos-Modus
const chosen = L => loadout(poolFor(L), fixedFor(L), loads[current]);
function prepare() {
  const L = roundLevel();
  if (current === 'custom' || poolFor(L).length <= SLOTS) { start(); return; }
  const types = L ? Object.keys(SNAILS_ALL).filter(k => L.waves.some(w => w.s.some(([t]) => t === k))) : [];
  freeCanvases($('ldFoes')); $('ldFoes').innerHTML = L ? '<span>Feind im Anmarsch:</span>' + types.map(k => `<canvas data-foe="${k}" role="img" aria-label="${SNAILS_ALL[k].name}"></canvas>`).join('') : '<span>Im Endlos-Modus kommen nach und nach alle Schnecken.</span>';
  for (const c of $('ldFoes').querySelectorAll('canvas')) sticker(c, 40, X => drawSnail(X, c.dataset.foe, 40));
  renderLoad(L); show('ovLoad');
}
function renderLoad(L) {
  const pool = poolFor(L), fixed = fixedFor(L), sel = chosen(L);
  $('ldTitle').textContent = `Wähle ${SLOTS} Helfer`; $('ldN').textContent = sel.length + '/' + SLOTS;
  $('ldPicks').style.setProperty('--n', pool.length);
  freeCanvases($('ldPicks')); $('ldPicks').innerHTML = pool.map(k => { const on = sel.includes(k), fix = fixed.includes(k); return `<button data-pick="${k}" class="${fix ? 'fix' : ''}" aria-pressed="${on}"${fix ? ` aria-label="${PLANTS[k].name}, fest dabei"` : ''}><canvas></canvas>${PLANTS[k].short || PLANTS[k].name}<small>${ico('drop')}${PLANTS[k].cost}</small>${on ? ico(fix ? 'lock' : 'check') : ''}</button>`; }).join('');
  for (const b of $('ldPicks').children) sticker(b.querySelector('canvas'), 58, X => icon(X, b.dataset.pick, 58));
}
$('ldPicks').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const L = roundLevel(), k = b.dataset.pick, sel = chosen(L);
  if (fixedFor(L).includes(k)) { toast('<b>' + PLANTS[k].name + ' ist hier fest dabei</b>'); return; }
  if (!sel.includes(k) && sel.length >= SLOTS) { toast('<b>Nimm zuerst einen anderen heraus</b>'); return; }
  loads[current] = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; store.set('loads', loads); renderLoad(L);
});
$('ldGo').addEventListener('click', () => start());
$('ldBack').addEventListener('click', () => (current === 'daily' || current === 'weekly' ? introEvent(current) : current === 'endless' ? menu() : intro(current)));

// Auf Stufe 3 eine von zwei Varianten wählen
function forkCards() {
  const p = G.forks[0];
  $('deckTitle').textContent = `${PLANTS[p.type].name} auf Stufe 3`; $('deck').className = 'deck two';
  freeCanvases($('deck')); $('deck').innerHTML = Object.entries(FORKS[p.type]).map(([k, f]) => `<button data-fork="${k}"><span class="im"><canvas></canvas></span><b>${f.name}</b><small>${f.desc}</small></button>`).join('');
  for (const b of $('deck').children) sticker(b.querySelector('canvas'), 100, X => helper(X, p.type, 50, 54, 78, 0, { lvl: 2, variant: b.dataset.fork }));
  ui.drag = null; show('ovCards');
}
// Endlos-Modus: eine von drei Karten wählen
function cards() {
  $('deckTitle').textContent = 'Wähle eine Karte'; $('deck').className = 'deck';
  freeCanvases($('deck')); $('deck').innerHTML = G.choice.map(k => `<button data-card="${k}"><span class="im"><canvas></canvas></span><b>${CARDS[k].name}</b><small>${CARDS[k].desc}</small>${G.cards[k] ? `<em>schon ${G.cards[k]}× gewählt</em>` : ''}</button>`).join('');
  for (const b of $('deck').children) { const k = CARDS[b.dataset.card].icon; sticker(b.querySelector('canvas'), 100, X => { X.scale(100 / 44, 100 / 44); upIcon(X, k); }, { line: PLANTS[k] || SPECIALS[k] ? 0 : 3 }); }
  ui.drag = null; show('ovCards');
}
$('deck').addEventListener('click', e => { const f = e.target.closest('[data-fork]'); if (f && G.forks.length) { E.pickFork(G, f.dataset.fork); show(null); } });
$('deck').addEventListener('click', e => { const b = e.target.closest('[data-card]'); if (!b || !G.choice) return; E.pickCard(G, b.dataset.card); show(null); });
let forkWait = 0.5; // die Verschmelzung kurz zeigen, bevor die Wahl erscheint
const baseSong = () => (G.bunker ? 'bunker' : G.night ? 'night' : G.alp ? 'alp' : 'day');
// Abkürzung zum General: nach zwei Niederlagen im selben Level, höchstens ein Stern
let short = false;
const shortOk = () => typeof current === 'number' && !!LEVELS[current].shortcut && !stars[current] && (store.get('losses', {})[current] || 0) >= 2;
for (const id of ['inShort', 'overShort']) $(id).addEventListener('click', () => { short = true; prepare(); });
function start() {
  let level = null, rng = null;
  const d = event(); if (d) { level = d.level; rng = mulberry32(d.seed); }
  else if (current === 'custom') level = ED.toLevel(draft);
  else if (current !== 'endless') level = LEVELS[current];
  const plants = current === 'custom' ? level.plants : chosen(level);
  G = E.createGame({ freeShift: opts.relax, level, up, rng, autoCollect: !!opts.auto, plants, alarm: current === 'endless' && unlocked(REDUIT) ? 1 : null, short });
  short = false;
  R.step(`Start ${roundName()}, Helfer ${plants.join('/')}`);
  buildShop(plants); forkWait = 0.5;
  J.reset(); CH.reset(); IDLE.reset(); CH.resetZwick(); shownDrops = G.drops;
  ui.running = true; ui.paused = false; show(null);
  A.music(baseSong());
}
const roundName = () => (typeof current === 'number' ? 'Level ' + (current + 1) : current);
function finish() {
  if (typeof current === 'number' && LEVELS[current].shortcut && !G.won) { const n = store.get('losses', {}); store.set('losses', { ...n, [current]: (n[current] || 0) + 1 }); }
  const isLevel = typeof current === 'number', week = current === 'weekly', isDaily = current === 'daily' || week, isCustom = current === 'custom';
  const firstDaily = isDaily && G.won && !(week ? weeklyDone() : dailyDone());
  R.step(`Ende ${roundName()}, ${G.won ? 'gewonnen' : 'verloren'}, Welle ${G.wave}`);
  if (isDaily) N.submit(week ? 'woche' : 'tag', roundPoints(G)); else if (current === 'endless') N.submit('endlos', G.wave);
  const gain = isCustom ? 0 : isLevel ? levelReward(stars[current], G.stars, G.won) : isDaily ? (firstDaily ? (week ? WEEK_REWARD : 25) : 2) : endlessReward(G.wave);
  const did = isLevel && G.won && !G.short && taskDone(G, LEVELS[current].task), freshTask = did && !tasks[current], total = gain + (freshTask ? TASK_REWARD : 0);
  if (freshTask) { tasks[current] = true; store.set('tasks', tasks); }
  if (isLevel) taskLine($('overTask'), LEVELS[current], did || !!tasks[current], did || tasks[current] ? '' : ` (${taskNow(G, LEVELS[current].task)})`); else $('overTask').hidden = true;
  veg += total; store.set('veg', veg);
  $('overVeg').hidden = !total; $('overVeg').innerHTML = vegSvg + '<b>+' + total + '</b> Gemüse';
  const rep = CH.report({ won: G.won, stars: G.stars, level: isLevel || isCustom, record: current === 'endless' && G.wave > best, short: G.short });
  $('ovOver').classList.toggle('won', !!G.won); $('overArt').className = 'cheer ' + rep.who;
  $('overArt').innerHTML = rep.who === 'gen' ? ownIds(GENERAL, 'over-') : ZWICK(rep);
  $('overArt').insertAdjacentHTML('beforeend', `<q>${rep.text}</q>`); $('overStamp').textContent = rep.stamp; $('overStamp').className = 'stamp' + (rep.who === 'gen' ? ' red' : '');
  if (isLevel && G.won) { stars[current] = Math.max(stars[current] || 0, G.stars); store.set('stars', stars); }
  if (current === 'endless' && G.wave > best) { best = G.wave; store.set('best', best); }
  if (firstDaily && week) { weekly = { key: weekKey(), done: true }; store.set('weekly', weekly); }
  else if (firstDaily) { daily = { key: todayKey(), done: true }; store.set('daily', daily); }
  // Statistik und Erfolge
  stats = merge(stats, roundStats(G));
  stats.perfect = Object.values(stars).filter(n => n === 3).length;
  stats.nightWins += isLevel && G.won && LEVELS[current].night ? 1 : 0;
  stats.tasks = Object.keys(tasks).length; stats.bestWave = best; stats.daily += firstDaily && !week ? 1 : 0; stats.weekly += firstDaily && week ? 1 : 0;
  if (current === LEVELS.length - 1 && G.won) stats.reduit = 1;
  store.set('stats', stats); unlockAch(stats); store.flush();
  if (G.won) navigator.storage?.persist?.().catch(() => {}); // Browser: Speicher möglichst dauerhaft behalten

  $('ovStars').innerHTML = isLevel && G.won ? [1, 2, 3].map(i => ico(i <= G.stars ? 'star' : 'star0')).join('') : '';
  $('ovStars').hidden = !(isLevel && G.won);
  if (isLevel && G.won) for (let i = 0; i < G.stars; i++) setTimeout(() => A.play(['pickup']), 350 + i * 220);
  $('overTitle').textContent = G.won ? 'Beet gehalten!' : 'Ade Salat ...';
  $('overTxt').textContent = current === 'endless'
    ? 'Du hast bis Welle ' + G.wave + ' durchgehalten und ' + G.kills + ' Schnecken erwischt. Rekord: Welle ' + best + '.'
    : isDaily ? (week ? (!G.won ? 'Nicht bestanden. Feldweibel Zwick drückt ein Auge zu: nochmal!' : firstDaily ? 'Inspektion bestanden! Am Montag kommt die nächste.' : 'Bestanden! Die Belohnung gab es diese Woche schon.')
      : !G.won ? 'Die Schnecken waren heute stärker. Versuch es nochmal.' : firstDaily ? 'Tagesaufgabe geschafft! Morgen gibt es eine neue.' : 'Geschafft! Die Belohnung gab es heute schon.') + ' Punkte: ' + roundPoints(G) + '.'
    : G.won ? (G.short ? 'Über die Abkürzung gibt es einen Stern. Für mehr spielst du alle drei Wellen.' : G.stars === 3 ? 'Ohne Verluste. Perfekt!' : 'Für 3 Sterne darf keine Schnecke durchkommen.')
    : 'Die Schnecken haben es in Welle ' + G.wave + ' von ' + G.totalWaves + ' geschafft.';
  rapport = {
    where: isLevel ? `${dayName(current)}: ${LEVELS[current].name}` : week ? 'Inspektion der Woche' : isDaily ? 'Tagesaufgabe' : isCustom ? 'Eigenes Level' : 'Endlos-Modus',
    title: current === 'endless' ? `Bis Welle ${G.wave} gehalten` : $('overTitle').textContent, stars: isLevel && G.won ? G.stars : null,
    rows: lines(G), quote: rep.text, stamp: rep.stamp, bad: rep.who === 'gen', flip: rep.who === 'gen', figure: rep.who === 'gen' ? GENERAL : ZWICK(rep),
  };
  const review = wantsReview({ asked: store.get('review', false), won: G.won, level: isLevel, queens: G.killsBy.koenigin || 0 });
  const hasNext = isLevel && G.won && current + 1 < LEVELS.length;
  $('overMain').textContent = hasNext ? 'Nächster Tag' : isLevel && G.won ? 'Zum Dienstplan' : isDaily && G.won ? 'Zum Menü' : 'Nochmal';
  $('overMain').onclick = hasNext ? () => intro(current + 1) : isLevel && G.won ? levels : isDaily && G.won ? menu : () => { short = false; prepare(); };
  $('again').hidden = !(isLevel && G.won); $('overShort').hidden = !shortOk();
  if (isCustom) { $('overMain').textContent = 'Zum Editor'; $('overMain').onclick = editor; $('again').hidden = false; }
  // Nach dem Sieg: Funkspruch, Schlussbild, Beförderung, dann das Ergebnis
  const promo = () => promote(() => { show('ovOver'); clearTimeout(repT); repT = setTimeout(() => { if (shown === 'ovOver' && $('overArt').offsetHeight) A.babble(rep.who, rep.text); }, 900); if (review) askReview(); }); // nach der Fanfare
  if (!isLevel || !G.won) { promo(); return; }
  const end = current === LEVELS.length - 1 && !talks['nach' + current];
  talk('nach' + current, end ? () => finale(promo) : promo);
}
let repT = 0, rapport = null, sharing = false;
// Erst wenn der Rapport in Ruhe gelesen ist. Wer schon weitergetippt hat, wird beim nächsten Mal gefragt
function askReview() {
  const mine = rapport;
  setTimeout(async () => { if (shown === 'ovOver' && rapport === mine && !sharing && await N.askReview()) store.set('review', true); }, 4500);
}
$('overShare').addEventListener('click', async () => {
  if (sharing || !rapport) return;
  sharing = true; let c = null;
  try {
    c = await postcard({ ...rapport, rank });
    const text = `Mein Tagesrapport aus «Grüezi Schnägg»: ${rapport.title}`;
    if (N.isNative()) { if (!await N.share(text, c.toDataURL('image/png').split(',')[1])) throw new Error('Teilen abgelehnt'); return; }
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'Tagesrapport.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
    toast('<b>Bild gespeichert</b>');
  } catch (e) { if (e?.name !== 'AbortError') { R.add('Fehler', 'Teilen: ' + (e?.message || e)); toast('<b>Teilen ging nicht</b>'); } } finally { if (c) c.width = c.height = 0; sharing = false; }
});
$('ovOver').addEventListener('click', e => { if (e.target.closest('button')) { clearTimeout(repT); A.hush(); } }, true);
function promote(then) {
  const now = rankOf(score()); if (now <= rank) { then(); return; }
  const gain = (now - rank) * RANK_REWARD; rank = now; store.set('rank', rank); veg += gain; store.set('veg', veg);
  const { next, left } = rankInfo(score());
  $('rkBadge').innerHTML = badge(rank); $('rkArt').innerHTML = ZWICK({ pose: 'gruss' }); $('rkName').textContent = RANKS[rank].name;
  $('rkText').textContent = `Für tadellosen Dienst am Salat, dazu ${gain} Gemüse. Neu: ${RANKS[rank].kit}. ` + (next ? `Noch ${left} ${left === 1 ? 'Punkt' : 'Punkte'} bis ${next.name}.` : 'Höher geht es nicht.');
  $('rkGo').onclick = then; show('ovRank'); A.play(['win']);
}
function finale(then) {
  const st = [['Schnecken', stats.kills], ['Geschoben', stats.shifts + '×'], ['Sterne', totalStars() + '/' + LEVELS.length * 3], ['Grad', RANKS[rankOf(score())].name]];
  $('endStats').innerHTML = st.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('endScene').innerHTML = ownIds(FINALE(), 'end-'); $('endGo').onclick = () => { then(); $('endScene').innerHTML = ''; }; A.music('menu'); show('ovEnd');
}

/* ---------- Erfolge ---------- */
let toastT = null;
function toast(html) {
  const t = $('toast'); t.innerHTML = html; t.hidden = false; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in');
  clearTimeout(toastT); toastT = setTimeout(() => { t.classList.remove('in'); }, 2800);
}
function unlockAch(st) {
  const fresh = check(st, achDone);
  fresh.forEach((a, i) => {
    achDone[a.id] = true; veg += a.reward;
    setTimeout(() => toast('<b>Erfolg: ' + a.name + '</b><span>' + vegSvg + '+' + a.reward + '</span>'), i * 1200);
  });
  if (fresh.length) { store.set('ach', achDone); store.set('veg', veg); A.play(['combo']); }
}
function achList() {
  const st = { ...stats, perfect: Object.values(stars).filter(n => n === 3).length, bestWave: best };
  const ri = rankInfo(score());
  $('achs').innerHTML = `<div class="ach grade">${badge(ri.i)}<div><b>${ri.rank.name}</b><small>${ri.next ? `Noch ${ri.left} ${ri.left === 1 ? 'Punkt' : 'Punkte'} bis ${ri.next.name}. Sterne, Aufträge und Inspektionen zählen je einen Punkt. Dann neu: ${ri.next.kit}.` : 'Höchster Dienstgrad erreicht. Der Salat salutiert.'}</small><span class="prog"><i style="width:${ri.f * 100}%"></i></span></div></div>` + ACHIEVEMENTS.map(a => {
    const done = achDone[a.id], [n, of] = progress(a, st);
    return `<div class="ach${done ? ' done' : ''}"><div class="medal">${ico(done ? 'cup' : 'lock')}</div><div><b>${a.name}</b><small>${a.desc}</small>${done ? '' : `<span class="prog"><i style="width:${n / of * 100}%"></i></span><em>${n}/${of}</em>`}</div><span class="gain">${done ? ico('check') : vegSvg + a.reward}</span></div>`;
  }).join('');
  $('achN').textContent = Object.keys(achDone).length + ' von ' + ACHIEVEMENTS.length + ' erreicht';
  show('ovAch'); N.services().then(ok => { $('gcBtn').hidden = !ok; });
}
$('rankBtn').addEventListener('click', achList);
$('gcBtn').addEventListener('click', async () => {
  if (!await N.login()) { toast('<b>Game Center ist nicht angemeldet</b>'); return; }
  store.set('gc', true); if (best) await N.submit('endlos', best);
  N.showBoards();
});

/* ---------- Almanach ---------- */
let almTab = 'plants', almSel = null;
// Auch wer ein Level schon vor dem neuen Funkspruch geschafft hat, darf ihn ansehen
const filmKnown = id => !!talks[id] || stars[levelOf(id)] > 0;
$('alms').addEventListener('click', e => { const b = e.target.closest('[data-film]'); if (b) { almSel = b.dataset.film; film(TALKS[almSel], 'Ende', almanac); } });
const seenSnail = k => LEVELS.some((L, i) => unlocked(i) && L.waves.some(w => w.s.some(([t]) => t === k)));
function almanac() {
  for (const b of document.querySelectorAll('[data-alt]')) b.setAttribute('aria-pressed', String(b.dataset.alt === almTab));
  if (almTab === 'films') renderFilms($('alms'), filmKnown, almSel);
  else renderAlmanac($('alms'), almTab, k => (almTab === 'snails' ? seenSnail(k) : almTab === 'recipes' ? RECIPES.find(r => r.makes === k).of.every(helperUnlocked) : helperUnlocked(k)), almSel);
  show('ovAlm');
}
$('almTabs').addEventListener('click', e => { const b = e.target.closest('[data-alt]'); if (b) { almTab = b.dataset.alt; almSel = null; almanac(); } });
$('alms').addEventListener('click', e => { const b = e.target.closest('[data-entry]'); if (b) { const y = $('alms').firstElementChild.scrollTop; almSel = b.dataset.entry; almanac(); $('alms').firstElementChild.scrollTop = y; $('alms').querySelector(`[data-entry="${almSel}"]`).focus({ preventScroll: true }); } });
$('almBtn').addEventListener('click', almanac);
$('almBack').addEventListener('click', menu);

/* ---------- Level-Editor ---------- */
let draft = store.get('draft', null) || ED.defaultDraft(), edWave = 0, edMsg = '';
const NAMES = Object.fromEntries([...Object.entries(PLANTS), ...Object.entries(SNAILS_ALL)].map(([k, d]) => [k, d.short || d.name]));
const escH = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function editor() {
  current = 'custom'; edWave = Math.min(edWave, draft.waves.length - 1);
  const w = draft.waves[edWave] || {};
  const isStone = (r, c) => draft.stones.some(([a, b]) => a === r && b === c);
  $('edForm').innerHTML = `<div class="edcols">
    <section><h3>Name</h3><input type="text" id="edName" maxlength="40" value="${escH(draft.name)}"></section>
    <section><h3>Umgebung</h3>
      <div class="chips">${Object.entries(ED.LOOKS).map(([k, n]) => `<button class="chip" data-look="${k}" aria-pressed="${draft.look === k}">${n}</button>`).join('')}</div>
      <div class="chips"><button class="chip" data-tog="weather" aria-pressed="${draft.weather}">Wetterwechsel</button><button class="chip" data-tog="wind" aria-pressed="${draft.wind}">Windböen</button></div>
      <div class="cnt">Startwasser <button data-drops="-20" aria-label="Weniger">−</button><b>${draft.drops}</b><button data-drops="20" aria-label="Mehr">+</button></div></section>
    <section><h3>Helfer</h3><div class="chips">${ED.PLANT_KEYS.map(k => `<button class="chip" data-plant="${k}" aria-pressed="${draft.plants.includes(k)}">${NAMES[k]}</button>`).join('')}</div></section>
    <section><h3>Steine (Feld antippen)</h3><div class="mini">${Array.from({ length: ROWS * COLS }, (_, i) => { const r = Math.floor(i / COLS), c = i % COLS; return `<button data-stone="${r},${c}" aria-pressed="${isStone(r, c)}" aria-label="Reihe ${r + 1}, Spalte ${c + 1}"></button>`; }).join('')}</div></section>
    <section><h3>Wellen</h3>
      <div class="chips">${draft.waves.map((_, i) => `<button class="chip" data-wave="${i}" aria-pressed="${i === edWave}">Welle ${i + 1}</button>`).join('')}${draft.waves.length < 8 ? '<button class="chip" data-addwave>+ Welle</button>' : ''}</div>
      <div class="cnts">${ED.SNAIL_KEYS.map(k => `<div>${NAMES[k]}<span class="cnt"><button data-sn="${k}" data-d="-1" aria-label="${NAMES[k]} weniger">−</button><b>${w[k] || 0}</b><button data-sn="${k}" data-d="1" aria-label="${NAMES[k]} mehr">+</button></span></div>`).join('')}</div>
      ${draft.waves.length > 1 ? '<button class="ghost" data-delwave>Diese Welle löschen</button>' : ''}</section>
    <section><h3>Teilen</h3>
      <textarea id="edCode" aria-label="Level-Code">${ED.encode(draft)}</textarea>
      <div class="row"><button class="ghost" data-copy>Code kopieren</button><button class="ghost" data-load>Code aus dem Feld laden</button></div>
      <p class="small" id="edMsg">${escH(edMsg)}</p></section></div>`;
  edMsg = '';
  show('ovEd');
}
function saveDraft() { store.set('draft', draft); editor(); }
$('edForm').addEventListener('input', e => { if (e.target.id === 'edName') { draft.name = e.target.value; store.set('draft', draft); $('edCode').value = ED.encode(draft); } });
$('edForm').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.look) draft.look = d.look;
  else if (d.tog) draft[d.tog] = !draft[d.tog];
  else if (d.drops) draft.drops = Math.max(50, Math.min(999, draft.drops + +d.drops));
  else if (d.plant) draft.plants = draft.plants.includes(d.plant) ? draft.plants.filter(k => k !== d.plant) : [...draft.plants, d.plant];
  else if (d.stone) { const [r, c] = d.stone.split(',').map(Number); const i = draft.stones.findIndex(([a, b2]) => a === r && b2 === c); if (i >= 0) draft.stones.splice(i, 1); else if (draft.stones.length < 10) draft.stones.push([r, c]); }
  else if (d.wave) edWave = +d.wave;
  else if ('addwave' in d) { draft.waves.push({ nackt: 5 }); edWave = draft.waves.length - 1; }
  else if ('delwave' in d) { draft.waves.splice(edWave, 1); edWave = Math.max(0, edWave - 1); }
  else if (d.sn) { const w = draft.waves[edWave]; w[d.sn] = Math.max(0, Math.min(30, (w[d.sn] || 0) + +d.d)); }
  else if ('copy' in d) {
    const code = $('edCode').value;
    try { await navigator.clipboard.writeText(code); edMsg = 'Code kopiert.'; }
    catch { $('edCode').select(); edMsg = 'Kopieren ging nicht. Der Code ist markiert, kopiere ihn von Hand.'; $('edMsg').textContent = edMsg; return; }
  } else if ('load' in d) {
    try { draft = ED.decode($('edCode').value); edWave = 0; edMsg = 'Level geladen: ' + draft.name; }
    catch { edMsg = 'Dieser Code ist ungültig.'; }
  } else return;
  saveDraft();
});
$('edBtn').addEventListener('click', editor);
$('edBack').addEventListener('click', menu);
$('edPlay').addEventListener('click', () => {
  const L = ED.toLevel(draft);
  if (!L.waves.length) { edMsg = 'Füge mindestens eine Schnecke hinzu.'; editor(); return; }
  current = 'custom'; start();
});

/* ---------- Tagesaufgabe ---------- */
const WEEK_REWARD = 75;
function dailyDone() { return daily.key === todayKey() && daily.done; }
function weeklyDone() { return weekly.key === weekKey() && weekly.done; }
function introEvent(kind) {
  current = kind; const { level: L, seed } = event(), week = kind === 'weekly', done = week ? weeklyDone() : dailyDone();
  const d = new Date();
  $('inNum').textContent = week ? 'W' : d.getDate(); $('inNum').className = 'plate daily'; $('inNum').setAttribute('aria-label', week ? 'Inspektion der Woche' : 'Tagesaufgabe vom ' + d.toLocaleDateString('de-CH')); $('inDay').textContent = week ? 'Inspektion der Woche' : 'Tagesaufgabe';
  $('inName').textContent = L.mod; $('inText').textContent = L.intro + (done ? (week ? ' (Diese Woche schon bestanden.)' : ' (Heute schon geschafft.)') : ` Belohnung: ${week ? WEEK_REWARD : 25} Gemüse.`);
  const star = L.night ? 'laterne' : L.extra || (L.rain ? 'weinberg' : 'zwerg');
  $('ovIntro').dataset.w = L.night ? 'nacht' : L.bunker ? 'berg' : L.alp ? 'alp' : 'tag'; stamp('Tagesbefehl', true);
  sticker($('inIcon'), 180, X => (SNAILS_ALL[star] ? drawSnail(X, star, 180) : icon(X, star, 180)));
  $('inNew').hidden = false; $('inNew').textContent = week ? 'Inspektion' : 'Tagesaufgabe'; $('inRec').hidden = $('inTask').hidden = true;
  G = E.createGame({ freeShift: opts.relax, level: L, up, rng: mulberry32(seed) }); buildShop(L.plants);
  show('ovIntro');
}

/* ---------- Garten ---------- */
const vegSvg = ico('veg');
let gardenFrom = 'ovMenu';
function helperUnlocked(k) { return !k || LEVELS.some((L, i) => unlocked(i) && (L.plants.includes(k) || L.preset?.some(p => p[2] === k))); }
function upIcon(X, key) {
  if (key === 'wasser') {
    X.fillStyle = '#5ab8ff'; X.beginPath(); X.moveTo(22, 6); X.quadraticCurveTo(10, 22, 12, 28); X.arc(22, 28, 10, Math.PI, 0, true); X.quadraticCurveTo(34, 22, 22, 6); X.fill();
  } else if (key === 'schieben') {
    X.fillStyle = '#ffd166';
    X.beginPath(); X.moveTo(22, 4); X.lineTo(31, 15); X.lineTo(13, 15); X.closePath(); X.fill();
    X.beginPath(); X.moveTo(22, 40); X.lineTo(31, 29); X.lineTo(13, 29); X.closePath(); X.fill();
    X.fillStyle = '#fff7e6'; circ(X, 22, 22, 4);
  } else if (key === 'herz' || key === 'wagnis') {
    X.fillStyle = '#ee4530'; X.beginPath(); X.moveTo(22, 38); X.bezierCurveTo(2, 24, 5, 8, 14, 8); X.bezierCurveTo(19, 8, 22, 13, 22, 14); X.bezierCurveTo(22, 13, 25, 8, 30, 8); X.bezierCurveTo(39, 8, 42, 24, 22, 38); X.fill();
    if (key === 'wagnis') { X.fillStyle = '#ffd166'; X.beginPath(); X.moveTo(26, 4); X.lineTo(14, 25); X.lineTo(21, 25); X.lineTo(17, 41); X.lineTo(31, 18); X.lineTo(23, 18); X.closePath(); X.fill(); }
  } else icon(X, key, 44);
}
function garden(from) {
  gardenFrom = from || 'ovMenu';
  purse();
  const total = totalStars(), max = LEVELS.length * 3;
  $('gardenTxt').textContent = 'Für jeden Stern wächst ein Gemüse: ' + total + ' von ' + max + '.';
  freeCanvases($('ups')); $('ups').innerHTML = UPGRADES.map(u => {
    const lv = up[u.key] || 0, ok = helperUnlocked(u.needs), cost = UP_COST[lv];
    const btn = !ok ? '<button class="buy" disabled>Gesperrt</button>'
      : lv >= UP_MAX ? '<button class="buy" disabled>Max</button>'
      : `<button class="buy" data-up="${u.key}" ${veg < cost ? 'disabled' : ''}>${vegSvg}${cost}</button>`;
    return `<div class="up${ok ? '' : ' locked'}"><canvas data-upic="${u.key}"></canvas><div><b>${u.name}</b><small>${u.desc}</small><span class="pips">${[1, 2, 3].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span></div>${btn}</div>`;
  }).join('');
  for (const c of document.querySelectorAll('[data-upic]')) sticker(c, 44, X => upIcon(X, c.dataset.upic), { line: PLANTS[c.dataset.upic] ? 0 : 1.8 });
  show('ovGarden');
  drawGarden($('gardenCv'), total, max);
}
$('ups').addEventListener('click', e => {
  const b = e.target.closest('[data-up]'); if (!b) return;
  const k = b.dataset.up, lv = up[k] || 0, cost = UP_COST[lv];
  if (lv >= UP_MAX || veg < cost) return;
  veg -= cost; up[k] = lv + 1; store.set('veg', veg); store.set('up', up);
  garden(gardenFrom);
});
$('gardenBtn').addEventListener('click', () => garden('ovMenu'));
$('overGarden').addEventListener('click', () => garden('ovOver'));
$('gardenBack').addEventListener('click', () => show(gardenFrom));

/* ---------- Querformat erzwingen ---------- */
const portraitTouch = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
const onOrient = () => { if (portraitTouch.matches) pause(true); resize(); };
portraitTouch.addEventListener ? portraitTouch.addEventListener('change', onOrient) : portraitTouch.addListener(onOrient);
// Auf Android im Browser: Vollbild und Querformat sperren (iPhone erlaubt das im Browser nicht).
// Nie in der App: Sie ist schon Vollbild und Querformat, und das Vollbild des WebViews kann sie unter iOS abstürzen lassen.
function lockLandscape() {
  if (window.Capacitor?.isNativePlatform?.()) return;
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    } else screen.orientation?.lock?.('landscape')?.catch?.(() => {});
  } catch {}
}
document.addEventListener('click', e => { if (e.target.closest('#play, #inGo, #endless, #edPlay')) lockLandscape(); }, true);

function pause(on) {
  if (!ui.running || G.over) return;
  ui.paused = on; const p = $('pzInfo'), L = typeof current === 'number' ? LEVELS[current] : null, deck = Object.entries(G.cards);
  if (on) { taskLine(p, L, !!tasks[current], L && !tasks[current] ? ` (${taskNow(G, L.task)})` : ''); if (deck.length) { p.hidden = false; p.classList.remove('open'); p.textContent = 'Karten: ' + deck.map(([k, n]) => CARDS[k].name + (n > 1 ? ' ×' + n : '')).join(', '); } }
  show(on ? 'ovPause' : null); // eine offene Kartenwahl blendet die Spielschleife wieder ein
}

$('play').addEventListener('click', () => talk('start', levels));
$('endless').addEventListener('click', () => { short = false; current = 'endless'; prepare(); });
$('lvgrid').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) intro(+b.dataset.lv); });
$('inGo').addEventListener('click', () => { short = false; prepare(); });
$('inBack').addEventListener('click', () => (current === 'daily' ? menu() : levels())); // die Inspektion wird im Dienstplan gestartet
$('weekBtn').addEventListener('click', () => introEvent('weekly'));
$('dailyBtn').addEventListener('click', () => introEvent('daily'));
$('achBtn').addEventListener('click', achList);
$('achBack').addEventListener('click', menu);
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', menu);
$('again').addEventListener('click', prepare);
$('restart').addEventListener('click', start);
$('pz').addEventListener('click', () => pause(!ui.paused));
$('spd').addEventListener('click', () => { ui.speed = ui.speed === 1 ? 2 : 1; });
$('alarm').addEventListener('click', () => { if (ui.running && !ui.paused) E.alarm(G); });
$('snd').addEventListener('click', () => { sound = !sound; store.set('sound', sound); A.setSound(sound); A.setVibration(sound && opts.vib); renderSound(); });

/* ---------- Einstellungen ---------- */
let setFrom = 'ovMenu', resetArm = false;
function renderOpts() { for (const b of document.querySelectorAll('[data-opt]')) b.setAttribute('aria-pressed', String(!!opts[b.dataset.opt])); }
// Kurzer Ton bei jedem Knopf in den Menüs
document.addEventListener('click', e => { if (e.target.closest('.ov button')) A.play(['ui']); });
function settings(from) { setFrom = from; resetArm = false; $('reset').textContent = 'Fortschritt löschen'; renderOpts(); show('ovSet'); }
for (const b of document.querySelectorAll('[data-settings]')) b.addEventListener('click', () => settings(b.closest('.ov').id));
for (const b of document.querySelectorAll('[data-opt]')) b.addEventListener('click', () => {
  const k = b.dataset.opt; opts[k] = !opts[k]; store.set('opts', opts); G.freeShift = opts.relax; // gilt auch in der pausierten Runde
  A.setMusic(opts.music); A.setSfx(opts.sfx); A.setVibration(opts.vib && sound); renderOpts();
});
$('setBack').addEventListener('click', () => show(setFrom));
$('reset').addEventListener('click', async () => {
  if (!resetArm) { resetArm = true; $('reset').textContent = 'Wirklich alles löschen?'; return; }
  await store.clear();
  location.reload();
});
$('legal').addEventListener('click', () => {
  const c = contactHtml();
  $('legalPriv').innerHTML = sections(PRIVACY);
  $('legalLic').innerHTML = (c ? `<h3>Kontakt</h3><p class="hint">${c}</p>` : '') + (CONTACT.web ? `<p class="hint"><a href="${CONTACT.web}/datenschutz.html" target="_blank" rel="noopener">Datenschutz im Web</a></p>` : '') + sections(LICENSES);
  show('ovLegal');
});
$('legalBack').addEventListener('click', () => show('ovSet'));
$('report').addEventListener('click', async () => {
  const t = R.text(VERSION, await N.crashes());
  if (await N.share(t)) return;
  try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(t); toast('<b>Bericht kopiert</b>'); } catch { toast('<b>Teilen ging nicht</b>'); }
});
$('resume').addEventListener('click', () => { if (!portraitTouch.matches) pause(false); });
// App-Übersicht oder Kontrollzentrum: Die Seite bleibt sichtbar, kann aber gleich weggewischt werden
window.addEventListener('sgInactive', () => { pause(true); store.flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); store.flush(); } else if (!ui.running && shown === 'ovMenu') syncCloud(); });

/* ---------- HUD ---------- */
let shownDrops = 0, lastBump = 0;
function set(id, v) { const e = $(id); v = String(v); if (e.textContent !== v) e.textContent = v; }
// Nur bei einer Änderung schreiben: hidden und disabled lösen sonst bei jedem Bild ein neues Layout aus
function prop(e, k, v) { if (e[k] !== v) e[k] = v; }
function hud() {
  // Zähler läuft nach oben weich mit, damit man die eingesammelten Tropfen ankommen sieht
  shownDrops = G.drops < shownDrops ? G.drops : Math.min(G.drops, shownDrops + Math.max(0.5, (G.drops - shownDrops) * 0.14));
  set('dr', Math.floor(shownDrops + 0.001));
  const k = J.counterBump(), box = $('dr').parentElement;
  prop(box.style, 'visibility', G.plants.length ? '' : 'hidden');
  if (k !== lastBump) { lastBump = k; box.style.transform = k ? `scale(${1 + 0.16 * k})` : ''; }
  set('wv', 'Welle ' + G.wave + (G.level ? '/' + G.totalWaves : ''));
  set('wx', G.bunker ? (G.night ? 'Stromausfall' : 'Im Berg') : G.weatherOn ? (G.weather === 'rain' ? (G.alp ? 'Schnee ' : 'Regen ') : G.night ? 'Klar ' : 'Trocken ') + Math.ceil(G.wT) + 's' : G.weather === 'rain' ? 'Dauerregen' : G.night ? 'Nacht' : 'Sonnig');
  $('wx').classList.toggle('rain', G.weather === 'rain');
  const he = $('hearts'), n = Math.max(0, G.lives);
  if (he.dataset.n !== String(n)) { he.dataset.n = n; he.innerHTML = n ? heartSvg.repeat(n) : '–'; }
  const ch = $('chg'); prop(ch, 'hidden', !!G.freeShift);
  const key = G.charges + '/' + G.maxCharges;
  if (ch.dataset.k !== key) { ch.dataset.k = key; ch.innerHTML = Array.from({ length: G.maxCharges }, (_, i) => `<i class="chg${i < G.charges ? '' : ' off'}"></i>`).join(''); }
  prop($('alarm'), 'hidden', !(G.alarm || G.alarms)); prop($('alarm'), 'disabled', !G.alarm);
  set('spd', ui.speed + '×');
  for (const k of shopKeys) {
    const b = $('b-' + k);
    b.classList.toggle('pulse', !!(ui.tut && ui.tut.shop === k));
    b.classList.toggle('sel', G.sel === k); b.classList.toggle('poor', G.drops < PLANTS[k].cost);
    prop(b.querySelector('.cool').style, 'height', (G.cds[k] / PLANTS[k].cd * 100) + '%');
  }
}

/* ---------- Schleife ---------- */
let last = 0, achT = 1;
// Sprechblasen: nicht, solange das Tutorial etwas zeigt
const speak = b => { if (b) A.babble(b.side, b.text, { max: 9 }); };
// Der Feldweibel hat Vorrang, sonst reden die Leute im Beet
const chat = e => { if (ui.running && !ui.tut) { const z = CH.zwickEvent(G, e); if (z) A.babble(z.side, z.text, { radio: true, max: 16 }); else speak(CH.event(G, e)); } };
function showZwick() {
  const z = ui.running && !covered ? CH.zwick() : null; if (z === zShown) return; zShown = z;
  if (z) { zwickPlace(); $('zwickTxt').textContent = z.text; $('zwick').classList.toggle('gen', z.side === 'gen'); $('zwick').classList.toggle('duel', G.snails.some(s => s.boss === 'bunker')); } $('zwick').classList.toggle('on', !!z); if (!z) headEl.classList.remove('funk');
}
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (ui.running && !ui.paused) {
    const pace = J.update(dt, ui.calm); // Zeitstopp und Zeitlupe
    for (let i = 0; i < ui.speed && !G.over && pace; i++) E.update(G, dt * pace);
    if (G.over) { ui.running = false; const g = G; setTimeout(() => { if (G === g) finish(); }, G.feasts.length ? 2300 : G.won ? 1500 : 900); } // die letzte Schnecke fertig fressen lassen
  } else if (G.over) { J.update(dt, ui.calm); E.effects(G, dt); } // Effekte nach dem Ende ausklingen lassen
  if (ui.running && !ui.paused && shown !== 'ovCards') {
    if (G.forks.length) { if ((forkWait -= dt) <= 0) { forkWait = 0.5; forkCards(); } }
    else if (G.choice) cards();
  }
  for (const e of G.ev) {
    if (e.k === 'shove') { if (ui.drag && E.linked(G, e.c).includes(ui.drag.col)) ui.drag = null; G.anim[e.c] = -e.dir * V.S; } // Wühlschnecke: Spalte rutscht sichtbar nach
    J.event(e, ui.calm); if (e.k !== 'alarm') chat(e);
  }
  G.ev.length = 0;
  if (J.knocks()) A.play(['clonk']);
  for (const k of G.fx) if (['place', 'shift', 'lost', 'march', 'wave', 'alarm'].includes(k)) chat({ k });
  if (ui.running && !ui.paused && !covered && !ui.tut) { const z = CH.zwickUpdate(G, dt); if (z) A.babble(z.side, z.text, { radio: true, max: 16 }); else speak(CH.update(G, dt)); }
  if (ui.running && !ui.paused && !covered) IDLE.update(G, dt, ui.calm);
  showZwick();
  if (G.fx.length) { A.play(G.fx); G.fx.length = 0; }
  for (let c = 0; c < COLS; c++) if (!ui.drag || !E.linked(G, c).includes(ui.drag.col)) G.anim[c] += (0 - G.anim[c]) * Math.min(1, dt * 14);
  if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').hidden = true; }
  achT -= dt;
  if (ui.running && achT <= 0) { achT = 1; A.music(G.snails.some(s => s.type === 'koenigin') ? 'boss' : baseSong()); unlockAch(merge(stats, roundStats(G))); }
  ui.tut = ui.running && typeof current === 'number' ? tutorialHint(G, current) : null;
  if (!covered) { draw(ctx, G, V, ui); hud(); }
  requestAnimationFrame(loop);
}
buildShop(ALL);
renderSound(); A.setVibration(sound && opts.vib);
menu(); booted = true;
if (store.get('gc', false)) N.login(); // nur wer die Rangliste schon einmal geöffnet hat
if (crashedLast && N.isNative()) setTimeout(() => toast('<b>Letztes Mal brach das Spiel ab. Bericht: Einstellungen</b>'), 4500);
if (window.Capacitor?.isNativePlatform?.()) { A.unlock(); R.step('Ton bereit'); } // die App darf Ton ohne Antippen abspielen
INTRO.play();
requestAnimationFrame(t => { loop(t); R.step('erstes Bild'); });

// Offline-Fähigkeit, wenn die Seite selbst gehostet wird (im Artifact-Viewer nicht möglich)
if ('serviceWorker' in navigator && !window.Capacitor && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai')) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
}

// Für automatische Tests
window.__game = { get G() { return G; }, E, IDLE, start, intro, brief, introEvent, finale, ui, V, LEVELS };
