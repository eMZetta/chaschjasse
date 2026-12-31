// Karten im Endlos-Modus: Nach jeder dritten Welle wählt man eine von dreien. Sie gelten nur für diese Runde.
// apply ändert die Werte der Runde (G.M, siehe meta.js), max begrenzt, wie oft eine Karte kommen darf,
// need nennt den Helfer, ohne den sie nutzlos wäre.
import { RECIPES } from './config.js';

export const CARD_EVERY = 3;
export const CARDS = {
  wurf:    { name: 'Starke Arme',      desc: 'Alle Würfe machen +30 % Schaden.',                              icon: 'zwerg',    max: 4, apply: G => { G.M.dmgMul += 0.3; } },
  tempo:   { name: 'Flinke Hände',     desc: 'Alle Zwerge werfen 20 % schneller.',                            icon: 'zwerg',    max: 3, apply: G => { G.M.rateMul += 0.2; } },
  schwung: { name: 'Schwungvoll',      desc: 'Nach dem Schieben werfen die Helfer der Spalte 4 s lang doppelt so schnell.', icon: 'schieben', max: 1, apply: G => { G.M.boost = 4; } },
  ladung:  { name: 'Starker Rücken',   desc: '+1 Schiebe-Ladung, und sie laden 25 % schneller nach.',         icon: 'schieben', max: 3, apply: G => { G.maxCharges++; G.charges++; G.M.rechargeMul *= 0.75; } },
  rausch:  { name: 'Kombo-Rausch',     desc: 'Jede Kombo gibt eine Ladung zurück und doppelt so viel Wasser.', icon: 'schieben', max: 1, apply: G => { G.M.comboMul = 2; G.M.comboCharge = 1; } },
  koch:    { name: 'Meisterkoch',      desc: 'Helfer aus Rezepten machen +50 % Schaden.',                     icon: 'braumeister', max: 2, ok: G => RECIPES.some(r => r.of.every(k => G.plants.includes(k))), apply: G => { G.M.specialMul += 0.5; } },
  regen:   { name: 'Grosse Tropfen',   desc: 'Regen und Schnee bringen 50 % mehr Wasser.',                        icon: 'wasser',   max: 2, apply: G => { G.M.pickMul += 0.5; } },
  ernte:   { name: 'Reiche Ernte',     desc: 'Besiegte Schnecken geben 40 % mehr Wasser.',                    icon: 'wasser',   max: 2, apply: G => { G.M.rewMul += 0.4; } },
  vorrat:  { name: 'Voller Brunnen',   desc: 'Sofort 250 Wasser.',                                            icon: 'wasser',   max: 9, apply: G => { G.drops += 250; } },
  dornen:  { name: 'Wilde Dornen',     desc: 'Nesseln halten 40 % mehr aus und stechen stärker.',             icon: 'nessel',   max: 3, need: 'nessel', apply: G => { G.M.nesselMul += 0.4; } },
  hunger:  { name: 'Grosser Hunger',   desc: 'Igel schlafen nur noch halb so lang.',                          icon: 'igel',     max: 1, need: 'igel', apply: G => { G.M.igelSleep *= 0.5; } },
  fass:    { name: 'Fassbier',         desc: 'Bierfallen fassen 3 Schnecken mehr.',                           icon: 'bier',     max: 2, need: 'bier', apply: G => { G.M.bierUses += 3; } },
  streuer: { name: 'Riesenstreuer',    desc: 'Salz macht +10 Schaden.',                                       icon: 'salz',     max: 2, need: 'salz', apply: G => { G.M.saltDmg += 10; } },
  zaun:    { name: 'Neuer Zaun',       desc: '+1 Leben.',                                                     icon: 'herz',     max: 3, apply: G => { G.lives++; G.maxLives++; } },
  wagnis:  { name: 'Wagnis',           desc: '+80 % Schaden für alle Würfe, dafür 1 Leben weniger.',          icon: 'wagnis',   max: 2, ok: G => G.lives > 1, apply: G => { G.M.dmgMul += 0.8; G.lives--; G.maxLives--; } },
};

export function drawCards(G, rand, n = 3) {
  const pool = Object.keys(CARDS).filter(k => (G.cards[k] || 0) < CARDS[k].max && (!CARDS[k].need || G.plants.includes(CARDS[k].need)) && (!CARDS[k].ok || CARDS[k].ok(G)));
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
}
