// Sternaufgaben: Jedes Level hat eine Zusatzaufgabe. Wer das Level gewinnt und sie erfüllt, bekommt eine Blume.
import { PLANTS, SPECIALS } from './config.js';

export const TASK_REWARD = 15;
const KINDS = {
  shifts:  { text: n => `Schiebe höchstens ${n}-mal.`,               ok: (G, n) => G.shifts <= n,      now: (G, n) => `${G.shifts}/${n}` },
  without: { text: k => `Gewinne ohne ${PLANTS[k].name}.`,           ok: (G, k) => !G.placed[k],       now: (G, k) => (G.placed[k] ? 'verpasst' : 'bisher gut') },
  combos:  { text: n => `Löse ${n} Kombos aus.`,                     ok: (G, n) => G.combos >= n,      now: (G, n) => `${Math.min(n, G.combos)}/${n}` },
  chain:   { text: n => `Schaffe eine ${n}er-Kette.`,                ok: (G, n) => G.bestChain >= n,   now: (G, n) => `${Math.min(n, G.bestChain)}/${n}` },
  make:    { text: k => `Mische das Rezept «${SPECIALS[k].name}».`,  ok: (G, k) => G.made[k] > 0,      now: (G, k) => (G.made[k] ? 'geschafft' : 'noch offen') },
  lost:    { text: n => (n ? `Verliere höchstens ${n} Helfer.` : 'Verliere keinen einzigen Helfer.'), ok: (G, n) => G.lost <= n, now: (G, n) => `${G.lost}/${n}` },
  helpers: { text: n => `Setze höchstens ${n} Helfer ein.`,          ok: (G, n) => G.placedN <= n,     now: (G, n) => `${G.placedN}/${n}` },
  calm:    { text: () => 'Gewinne, ohne Alarm auszulösen.',             ok: G => !G.alarms,                 now: G => (G.alarms ? 'verpasst' : 'bisher gut') },
  level3:  { text: () => 'Bring einen Helfer auf Stufe 3.',          ok: G => G.bestLvl >= 2,          now: G => (G.bestLvl >= 2 ? 'geschafft' : 'noch offen') },
};
// task = [Art, Wert]
export const taskText = ([k, v]) => KINDS[k].text(v);
export const taskNow = (G, [k, v]) => KINDS[k].now(G, v);
export const taskDone = (G, [k, v]) => KINDS[k].ok(G, v);
export const taskKinds = Object.keys(KINDS);
