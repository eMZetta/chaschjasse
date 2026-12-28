// Erfolge. stats ist die Summe aller bisherigen Runden plus die laufende Runde.
import { RECIPES } from './config.js';
// Anzahl verschiedener Rezepte, die schon einmal gemischt wurden
export const recipes = s => RECIPES.filter(r => s['rz_' + r.makes] > 0).length;

export const ACHIEVEMENTS = [
  { id: 'kombo',     name: 'Erste Kombo',        desc: 'Verschmelze drei Helfer.',              reward: 10, test: s => s.combos >= 1 },
  { id: 'schieber',  name: 'Fleissiger Schieber', desc: 'Schiebe insgesamt 200 Spalten.',        reward: 20, test: s => s.shifts >= 200 },
  { id: 'jaeger',    name: 'Schneckenjäger',     desc: 'Erwische insgesamt 500 Schnecken.',     reward: 30, test: s => s.kills >= 500 },
  { id: 'koenig',    name: 'Königsfall',         desc: 'Besiege eine Schneckenkönigin.',        reward: 25, test: s => s.queens >= 1 },
  { id: 'bier',      name: 'Bierkeller',         desc: 'Ertränke 30 Schnecken in Bierfallen.',  reward: 20, test: s => s.bier >= 30 },
  { id: 'amsel',     name: 'Amselfutter',        desc: 'Die Amsel frisst 25 Schnecken.',        reward: 20, test: s => s.birds >= 25 },
  { id: 'makellos',  name: 'Makellos',           desc: 'Hol in 10 Levels 3 Sterne.',            reward: 30, test: s => s.perfect >= 10 },
  { id: 'nacht',     name: 'Nachtwache',         desc: 'Gewinne ein Level im Nachtgarten.',     reward: 20, test: s => s.nightWins >= 1 },
  { id: 'endlos',    name: 'Durchhalter',        desc: 'Erreiche Welle 10 im Endlos-Modus.',    reward: 30, test: s => s.bestWave >= 10 },
  { id: 'rezept',    name: 'Experimentierfreudig', desc: 'Mische deinen ersten Helfer aus einem Rezept.', reward: 15, test: s => recipes(s) >= 1 },
  { id: 'rezepte',   name: 'Rezeptbuch',         desc: 'Mische alle 5 Rezepte.',                reward: 40, test: s => recipes(s) >= 5 },
  { id: 'blumen',    name: 'Blumenstrauss',      desc: 'Erfülle 10 Sternaufgaben.',             reward: 40, test: s => s.tasks >= 10 },
  { id: 'inspektion', name: 'In Reih und Glied',  desc: 'Bestehe eine Inspektion.',              reward: 30, test: s => s.weekly >= 1 },
  { id: 'reduit',    name: 'Operation Réduit',   desc: 'Besiege General Schlarpi.',             reward: 60, test: s => s.reduit >= 1 },
  { id: 'tag',       name: 'Tagesheld',          desc: 'Schaffe 3 Tagesaufgaben.',              reward: 25, test: s => s.daily >= 3 },
];

// Zählerstand und Ziel für die Fortschrittsanzeige
const GOALS = { kombo: ['combos', 1], schieber: ['shifts', 200], jaeger: ['kills', 500], koenig: ['queens', 1], bier: ['bier', 30], amsel: ['birds', 25], makellos: ['perfect', 10], nacht: ['nightWins', 1], endlos: ['bestWave', 10], tag: ['daily', 3], rezept: [recipes, 1], rezepte: [recipes, 5], blumen: ['tasks', 10], inspektion: ['weekly', 1], reduit: ['reduit', 1] };
export const progress = (a, stats) => { const [k, of] = GOALS[a.id]; return [Math.min(of, (typeof k === 'function' ? k(stats) : stats[k]) || 0), of]; };

export const emptyStats = () => ({ combos: 0, shifts: 0, kills: 0, queens: 0, bier: 0, birds: 0, perfect: 0, nightWins: 0, bestWave: 0, daily: 0, weekly: 0, reduit: 0, tasks: 0 });

// Werte einer laufenden Runde, die zu den gespeicherten addiert werden
export const roundStats = G => ({
  combos: G.combos, shifts: G.shifts, kills: G.kills, queens: G.killsBy.koenigin || 0, bier: G.bierKills, birds: G.birdKills,
  ...Object.fromEntries(Object.entries(G.made).map(([k, n]) => ['rz_' + k, n])),
});

export function merge(base, add) {
  const out = { ...base };
  for (const k in add) out[k] = (out[k] || 0) + add[k];
  return out;
}

// Liefert neu erreichte Erfolge
export function check(stats, done) {
  return ACHIEVEMENTS.filter(a => !done[a.id] && a.test(stats));
}
