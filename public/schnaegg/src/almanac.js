// Dienstbüchlein: alle Helfer und Schnecken mit Bild und Werten.
import { PLANTS, SPECIALS, RECIPES, SNAILS } from './config.js';
import { icon } from './sprites.js';
import { portrait } from './snails.js';
import { ico, sticker, freeCanvases } from './ui.js';
import { TALKS, WHO } from './story.js';
import { scene } from './scenes.js';
import * as STAGE from './stage.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const de = n => String(n).replace('.', ','); // Dezimalkomma
function plantStats(k) {
  const d = PLANTS[k] || SPECIALS[k], out = d.cost ? [['Kosten', d.cost], ['Nachladen', de(d.cd) + ' s']] : [];
  if (d.hp) out.push(['Leben', d.hp.join(' / ')]);
  if (d.dmg && Array.isArray(d.dmg)) out.push(['Schaden', d.dmg.map(de).join(' / ')]);
  if (d.dmg && !Array.isArray(d.dmg)) out.push(['Schaden', de(d.dmg)]);
  return out;
}
function snailStats(k) {
  const d = SNAILS[k];
  return [['Leben', d.hp], ['Tempo', de(d.sp)], ['Biss', de(d.bite)], ['Wasser', '+' + d.rew]];
}

// Kleine Formel: drei Helfer nebeneinander
export const formula = k => `<div class="formula">${RECIPES.find(r => r.makes === k).of.map((p, i) => `${i ? '<b>+</b>' : ''}<span><canvas data-ing="${p}"></canvas>${esc(PLANTS[p].short || PLANTS[p].name)}</span>`).join('')}</div>`;
export const paintFormula = el => { for (const c of el.querySelectorAll('[data-ing]')) sticker(c, 44, X => icon(X, c.dataset.ing, 44)); };

const paint = (tab, k, s) => X => {
  (tab === 'snails' ? portrait : icon)(X, k, s);
};

// Links alle Einträge als Kacheln, rechts der gewählte gross mit Werten
export function renderAlmanac(el, tab, known, sel) {
  const all = { snails: SNAILS, recipes: SPECIALS, plants: PLANTS }[tab], list = Object.keys(all);
  if (!all[sel]) sel = list[0];
  const d = all[sel], ok = known(sel), stats = ok ? (tab === 'snails' ? snailStats(sel) : plantStats(sel)) : [];
  freeCanvases(el); el.innerHTML = `<div class="tiles">${list.map(k => `<button class="tile" data-entry="${k}" aria-pressed="${k === sel}"><canvas></canvas><span>${known(k) ? esc(all[k].short || all[k].name).replace(/(?<=[a-zäöü])schnecke/, '&shy;schnecke') : '???'}</span></button>`).join('')}</div>
    <div class="sheet ${tab}"><div class="pic${ok ? ' live' : ''}"><canvas></canvas></div><h3>${ok ? esc(d.name) : 'Unbekannt'}</h3>
    ${ok && tab === 'recipes' ? formula(sel) : ''}<p>${ok ? esc(d.info || '') : 'Spiele weiter, um diesen Eintrag zu entdecken.'}</p>
    <dl>${stats.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
  for (const b of el.querySelectorAll('[data-entry]')) sticker(b.querySelector('canvas'), 64, paint(tab, b.dataset.entry, 64), { locked: !known(b.dataset.entry) });
  paintFormula(el);
  const cv = el.querySelector('.pic canvas'); // gross und in Bewegung, Antippen zeigt die nächste Geste
  if (ok) STAGE.enter(cv, tab, sel); else { STAGE.enter(null); sticker(cv, 130, paint(tab, sel, 130), { locked: true }); }
}

// Filmarchiv: links die Rollen, rechts das erste Bild gross. Nur ein Bild aufs Mal, um unter iOS Speicher zu sparen
export function renderFilms(el, known, sel) {
  const list = Object.keys(TALKS); if (!TALKS[sel]) sel = list.filter(known).pop() || list[0];
  const T = TALKS[sel], ok = known(sel), who = [...new Set(T.lines.map(l => WHO[l.who].name))].join(' und ');
  freeCanvases(el); el.innerHTML = `<div class="tiles">${list.map((k, i) => `<button class="tile film" data-entry="${k}" aria-pressed="${k === sel}">${ico(known(k) ? 'film' : 'lock')}<small>Rolle ${i + 1}</small><span>${known(k) ? esc(TALKS[k].titel) : 'Streng geheim'}</span></button>`).join('')}</div>
    <div class="sheet films"><div class="pic">${ok ? scene(T.lines[0].bild).replace(/(id="|url\(#)/g, '$1film-') : ico('lock')}</div><h3>${ok ? esc(T.titel) : 'Streng geheim'}</h3>
    <p>${ok ? `Mit ${who}. ${T.lines.length} ${T.lines.length === 1 ? 'Szene' : 'Szenen'}.` : 'Dieser Film ist noch unter Verschluss. Spiele weiter, um ihn freizugeben.'}</p>
    ${ok ? `<button class="big" data-film="${sel}">${ico('play')}Abspielen</button>` : ''}</div>`;
}
