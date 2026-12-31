// Kurzes Intro beim Start (gut zwei Sekunden). Es beginnt genau mit dem Startbild der App (Schnecke auf Grün)
// und setzt daraus das Titelbild zusammen. Alle Animationen enden in der normalen Lage der Elemente,
// Abbrechen heisst deshalb einfach: Animationen löschen.
import * as A from './audio.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const SEEN = 'schnaegg-intro';
const POP = 'cubic-bezier(.2,1.7,.4,1)';
let start = null; // Lage der Schnecke auf dem Startbild

const wanted = () => {
  try { if (sessionStorage.getItem(SEEN)) return false; } catch {}
  return !!document.body.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
};

// So früh wie möglich: Schnecke dorthin setzen, wo sie auf dem Startbild von iOS steht
export function prepare() {
  const root = document.documentElement;
  if (!wanted()) { root.classList.remove('boot'); return; }
  const el = $('.hero [data-art="snail"]'), r = el.getBoundingClientRect();
  const unit = Math.max(innerWidth, innerHeight) * 700 / 2732 / 512; // Startbild: 700 von 2732 px, Zeichnung 512 Einheiten
  const k = unit * 400 / r.height; // Ausschnitt der Figur: 460 × 400 Einheiten, Mitte (270, 260)
  start = { el, k, x: innerWidth / 2 + 14 * unit - (r.left + r.width / 2), y: innerHeight / 2 + 4 * unit - (r.top + r.height / 2) };
  el.style.transform = `translate(${start.x}px,${start.y}px) scale(${k})`;
  el.style.visibility = 'visible';
}

// Spielt das Intro ab, falls es vorbereitet wurde. Ein Tipp oder Tastendruck überspringt es.
export function play() {
  if (!start) return;
  try { sessionStorage.setItem(SEEN, '1'); } catch {}
  const { el, x, y, k } = start, anims = [], timers = []; start = null;
  const go = (n, frames, delay, duration, easing = 'ease-out') => { if (n) anims.push(n.animate(frames, { delay, duration, easing, fill: 'backwards' })); };
  const sound = (s, t) => timers.push(setTimeout(() => { if (A.running()) A.play([s]); }, t));

  // 1. Der Garten öffnet sich kreisförmig hinter der Schnecke, sie hüpft an ihren Platz
  go($('#bg'), [{ clipPath: 'circle(0 at 50% 50%)' }, { clipPath: 'circle(75vmax at 50% 50%)' }], 420, 650, 'cubic-bezier(.6,0,.5,1)');
  const at = (f, up, sx = 1, sy = 1) => { const s = k + (1 - k) * f; return `translate(${x * (1 - f)}px,${y * (1 - f) - up}px) scale(${s * sx},${s * sy})`; };
  const hop = innerHeight * 0.16;
  go(el, [
    { transform: at(0, 0), offset: 0 },
    { transform: at(0, 0, 1.1, 0.86), offset: 0.3, easing: 'ease-out' },
    { transform: at(0.5, hop, 0.95, 1.08), offset: 0.62, easing: 'ease-in' },
    { transform: at(1, 0, 1.12, 0.84), offset: 0.86, easing: 'ease-out' },
    { transform: 'none', offset: 1 },
  ], 250, 850, 'linear');
  // 2. Der Zwerg springt dazu, die Schnecke erschrickt
  go($('.hero [data-art="gnome"]'), [
    { transform: 'translateY(-130vh)', easing: 'cubic-bezier(.5,0,.9,.6)' },
    { transform: 'translateY(0) scale(1.14,.8)', offset: 0.6, easing: 'ease-out' },
    { transform: 'translateY(-4%) scale(.96,1.05)', offset: 0.8, easing: 'ease-in' },
    { transform: 'none' },
  ], 1000, 520, 'linear');
  go(el.firstElementChild, [{ transform: 'none', easing: 'ease-out' }, { transform: 'translate(3%,-13%) rotate(5deg)', easing: 'ease-in' }, { transform: 'none' }], 1310, 300, 'linear');
  // 3. Das Logo ploppt Buchstabe für Buchstabe auf, zuletzt fahren die Schneckenaugen aus
  for (const p of $$('.lead .logo [data-i]')) go(p, [{ transform: 'scale(0) rotate(-25deg)' }, { transform: 'none' }], 1050 + p.dataset.i * 45, 360, POP);
  for (const p of $$('.lead .stalk')) go(p, [{ transform: 'scale(1,0)', visibility: 'hidden' }, { transform: 'scale(1,.01)', visibility: 'visible', offset: 0.01 }, { transform: 'none', visibility: 'visible' }], 1780, 300, POP);
  $$('.lead .eyeball').forEach((e, i) => go(e, [{ transform: 'translateY(60px) scale(0)' }, { transform: 'none' }], 1800 + i * 70, 320, POP));
  go($('.lead .logosign'), [{ transform: 'scale(0)' }, { transform: 'none' }], 1600, 380, POP);
  go($('.lead .subtitle'), [{ transform: 'scale(0)' }, { transform: 'none' }], 1750, 380, POP);
  // 4. Bedienung
  go($('#play'), [{ transform: 'scale(0)' }, { transform: 'none' }], 1700, 380, POP);
  $$('.dock button').forEach((b, i) => go(b, [{ transform: 'translateY(180%)' }, { transform: 'none' }], 1600 + i * 50, 420, 'cubic-bezier(.2,1.35,.4,1)'));
  go($('.corner'), [{ transform: 'translateY(-250%)' }, { transform: 'none' }], 1800, 380, 'cubic-bezier(.2,1.35,.4,1)');

  el.style.transform = el.style.visibility = '';
  document.documentElement.classList.remove('boot');
  sound('shift', 520); sound('place', 1310); sound('combo', 1450);

  const block = e => { e.preventDefault(); e.stopPropagation(); };
  const end = () => {
    anims.forEach(a => a.cancel()); timers.forEach(clearTimeout);
    removeEventListener('pointerdown', skip, true); removeEventListener('keydown', end, true);
  };
  // Der überspringende Tipp soll nicht zugleich einen Knopf auslösen, den man noch gar nicht sieht.
  // Sind die Knöpfe da, gilt er ganz normal.
  const t0 = performance.now();
  const skip = () => { end(); if (performance.now() - t0 > 1900) return; addEventListener('click', block, { capture: true, once: true }); setTimeout(() => removeEventListener('click', block, true), 400); };
  addEventListener('pointerdown', skip, true); addEventListener('keydown', end, true);
  Promise.all(anims.map(a => a.finished)).then(end, () => {});
}
