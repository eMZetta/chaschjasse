// Meta-Fortschritt: Gemüse verdienen und Helfer im Garten ausbauen.
export const UPGRADES = [
  { key: 'zwerg',    needs: 'zwerg',  name: 'Kräftigere Würfe', desc: 'Zwerge machen +8 % Schaden pro Stufe.' },
  { key: 'nessel',   needs: 'nessel', name: 'Dornige Nesseln',   desc: 'Nesseln halten 20 % mehr aus und stechen stärker.' },
  { key: 'igel',     needs: 'igel',   name: 'Wacher Igel',       desc: 'Der Igel schläft 1,5 s kürzer.' },
  { key: 'salz',     needs: 'salz',   name: 'Grobes Salz',       desc: 'Salz macht +4 Schaden.' },
  { key: 'bier',     needs: 'bier',   name: 'Grosse Krüge',      desc: 'Bierfallen fassen eine Schnecke mehr.' },
  { key: 'amsel',    needs: 'amsel',  name: 'Flinke Amsel',      desc: 'Die Amsel ist 6 s früher wieder bereit.' },
  { key: 'laterne',  needs: 'laterne', name: 'Helle Laternen',  desc: 'Laternen leuchten ein Stück weiter.' },
  { key: 'murmeli',  needs: 'murmeli', name: 'Lauter Pfiff',    desc: 'Das Murmeli betäubt 0,7 s länger.' },
  { key: 'wasser',   needs: null,     name: 'Regentonne',        desc: '+20 Startwasser, sobald du selber baust.' },
  { key: 'schieben', needs: null,     name: 'Gute Handschuhe',   desc: '+1 Schiebe-Ladung pro Stufe.' },
];
// Teuer genug, dass man auswählen muss: Bis Level 14 reicht es etwa für die Handschuhe und eine weitere Verbesserung.
// Schon wenig mehr Schaden macht die Wisch-Levels leicht, darum gibt es dort nur die Handschuhe zu kaufen (upgradeOpen)
export const UP_COST = [40, 80, 140];
export const upgradeOpen = (key, building) => building || key === 'schieben';
export const UP_MAX = 3;

// Abgeleitete Werte für eine Runde
export function mods(up = {}) {
  const u = k => up[k] || 0;
  return {
    dmgMul: 1 + 0.08 * u('zwerg'),
    nesselMul: 1 + 0.2 * u('nessel'),
    igelSleep: 7 - 1.5 * u('igel'),
    saltDmg: 12 + 4 * u('salz'),
    bierUses: 3 + u('bier'),
    amselCd: 30 - 6 * u('amsel'),
    startDrops: 20 * u('wasser'),
    lightR: 1.8 + 0.3 * u('laterne'),
    stun: 2 + 0.7 * u('murmeli'),
    extraCharges: u('schieben'),
    // Nur durch Karten im Endlos-Modus verändert (cards.js)
    rateMul: 1, boost: 0, rechargeMul: 1, comboMul: 1, comboCharge: 0, specialMul: 1, pickMul: 1, rewMul: 1,
  };
}

// Belohnung nach einem Level: Erstabschluss + neue Sterne, Wiederholung gibt wenig.
export function levelReward(prevStars, stars, won) {
  if (!won) return 2;
  const fresh = Math.max(0, stars - (prevStars || 0));
  return (prevStars ? 3 : 15) + fresh * 10;
}
export const endlessReward = wave => Math.max(0, wave - 1) * 3;
