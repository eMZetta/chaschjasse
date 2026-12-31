// Spielwerte an einem Ort, damit Balancing einfach bleibt.
export const ROWS = 5;
export const COLS = 7;
export const HOUSE = 0.8; // Breite des Gartenzauns links, in Feldern

export const PLANTS = {
  zwerg:  { name: 'Zwerg', info: 'Wirft Erde, Kiesel oder Schnee. 3 nebeneinander verschmelzen.',  cost: 50,  cd: 1.5, hp: [5, 8, 12],   dmg: [1.2, 2.4, 5], rate: [1.35, 1, 0.72], merge: true },
  nessel: { name: 'Nessel', info: 'Hält Schnecken auf und sticht sie, solange sie fressen. Verschmilzt ebenfalls.', cost: 40,  cd: 4,   hp: [16, 36, 70], sting: [0.6, 1.2, 2.5], merge: true },
  igel:   { name: 'Igel', info: 'Frisst die erste Schnecke, die ihn erreicht, und schläft danach kurz.',   cost: 100, cd: 12,  hp: [8], sleep: 7 },
  salz:   { name: 'Salz', info: 'Einmalig: trifft alle Schnecken in einem 3×3-Feld.',   cost: 75,  cd: 14,  dmg: 12, instant: true },
  bier:   { name: 'Bierfalle', info: 'Lockt Schnecken aus den Nachbarreihen an und ertränkt bis zu 3.', short: 'Bier', cost: 60, cd: 8, hp: [6], uses: 3 },
  amsel:  { name: 'Amsel', info: 'Einmalig: fliegt durch eine Reihe und frisst alle kleinen Schnecken.',  cost: 90,  cd: 30,  instant: true, dmgQueen: 20 },
  murmeli:{ name: 'Murmeli', info: 'Pfeift, wenn eine Schnecke naht, und betäubt alle in den nächsten 4 Feldern.', cost: 70, cd: 10, hp: [7], every: 8, reach: 4 },
  laterne:{ name: 'Laterne', info: 'Leuchtet im Dunkeln rundherum und bremst Schnecken im Lichtkegel.', cost: 30, cd: 5,  hp: [6], slow: 0.7 },
  // Neue Helfer nur hinten anfügen: Ihre Reihenfolge steckt im Teilen-Code des Level-Editors
  kanone: { name: 'Gulaschkanone', info: 'Verpflegt die acht Felder rundherum: Zwerge werfen schneller, und alle Helfer erholen sich.', short: 'Gulasch', cost: 80, cd: 12, hp: [10], haste: 1.4, heal: 0.6 },
  velo:   { name: 'Militärvelo', info: 'Wirft wie ein Zwerg. Ist seine Reihe leer, fährt es von selbst dorthin, wo Schnecken kommen.', short: 'Velo', cost: 75, cd: 6, hp: [7], dmg: [1.3], rate: [1.1], every: 1.6 },
};

// Diese Helfer bereiten ihr Geschoss vor jedem Wurf sichtbar vor (Bewegung in sprites.js, prepPose). PREP_FIRST: Sekunden bis zum ersten Wurf
export const PREPS = ['zwerg', 'alphorn', 'giftzwerg', 'braumeister', 'feuerzwerg'], PREP_FIRST = 0.7;

// Varianten auf Stufe 3: Beim Verschmelzen wählt man eine. Die Werte ersetzen die der Stufe 3.
export const FORKS = {
  zwerg: {
    flink: { name: 'Flinker Zwerg', desc: 'Wirft fast doppelt so schnell. Stark gegen einzelne Schnecken und Panzer.', rate: 0.42, dmg: 3.6 },
    wucht: { name: 'Wuchtzwerg',    desc: 'Wirft schwere Brocken, die auch die Nachbarreihen treffen.', rate: 1, dmg: 5.5, area: 1 },
  },
  nessel: {
    mauer: { name: 'Nesselmauer',   desc: 'Hält doppelt so viel aus.', hp: 140 },
    dorn:  { name: 'Feuernessel',   desc: 'Sticht mehr als doppelt so stark.', sting: 5.5 },
  },
};

// Helfer aus Rezepten. Man kann sie nicht kaufen, sie entstehen aus drei Helfern nebeneinander (siehe RECIPES).
export const SPECIALS = {
  giftzwerg:   { name: 'Giftzwerg',   info: 'Wirft Nesselsud. Das Gift wirkt 4 Sekunden nach, auch durch Haus und Panzer.', hp: [12], dmg: [1.7], rate: [1.25], ammo: 'gift' },
  dornigel:    { name: 'Dornenigel',  info: 'Frisst wie der Igel. Auch im Schlaf hält er Schnecken auf und sticht sie.',   hp: [45], sting: [2.2], sleep: 9 },
  braumeister: { name: 'Braumeister', info: 'Wirft Flaschen, die auch die Nachbarreihen treffen und Schnecken bremsen.',  hp: [12], dmg: [1.8], rate: [1.45], ammo: 'flasche' },
  feuerzwerg:  { name: 'Feuerzwerg',  info: 'Seine Fackeln fliegen durch alle Schnecken der Reihe, auch durch Panzer und Schild. Er leuchtet im Dunkeln.', hp: [12], dmg: [1.95], rate: [1.25], ammo: 'feuer' },
  alphorn:     { name: 'Alphornbläser', info: 'Sein Alphorn bläst Schnecken in drei Reihen zurück und betäubt sie kurz.', short: 'Alphorn', hp: [14], dmg: [1.8], rate: [1.25], every: 8, reach: 5 },
};
// Die Reihenfolge zählt: aussen zwei gleiche, in der Mitte der andere. Alle auf Stufe 1.
export const RECIPES = [
  { of: ['nessel', 'zwerg', 'nessel'], makes: 'giftzwerg' },
  { of: ['nessel', 'igel', 'nessel'],  makes: 'dornigel' },
  { of: ['zwerg', 'bier', 'zwerg'],    makes: 'braumeister' },
  { of: ['zwerg', 'laterne', 'zwerg'], makes: 'feuerzwerg' },
  { of: ['zwerg', 'murmeli', 'zwerg'], makes: 'alphorn' },
];

export const SNAILS = {
  nackt:    { name: 'Nacktschnecke', info: 'Die gewöhnliche Plage. Langsam, aber zahlreich.',   hp: 5,  sp: 0.32, bite: 1.2, rew: 6 },
  weinberg: { name: 'Weinbergschnecke', info: 'Zieht sich bei halber Kraft ins Haus zurück und hält dann viel aus.', hp: 10, sp: 0.24, bite: 1,   rew: 10 },
  turbo:    { name: 'Turbo-Schnecke', info: 'Rast auf dem Skateboard heran und verliert es beim ersten Hindernis.',  hp: 4,  sp: 0.85, bite: 1.2, rew: 9 },
  koenigin: { name: 'Königin', info: 'Zäh und legt Eier. Im Nachtgarten löscht sie Laternen, auf der Alp löst sie Lawinen aus.',         hp: 60, sp: 0.1,  bite: 3,   rew: 60 },
  schleim:  { name: 'Schleimer', info: 'Hinterlässt Schleim, der Spalten für ein paar Sekunden verklebt.',       hp: 7,  sp: 0.28, bite: 1,   rew: 9, slime: 6 },
  berg:     { name: 'Bergschnecke', info: 'Klettert über das erste Hindernis, auf das sie trifft.',    hp: 8,  sp: 0.3,  bite: 1.2, rew: 11, climb: true },
  panzer:   { name: 'Panzerschnecke', info: 'Nimmt pro Wurf der Zwerge nur 1 Schaden. Nesseln und Igel helfen besser.',  hp: 16, sp: 0.2,  bite: 1.4, rew: 14, armor: 1 },
  schild:   { name: 'Schildschnecke', info: 'Ihr Schild wehrt Würfe von vorne ab. Triff sie aus der Reihe darüber oder darunter.', hp: 9, sp: 0.24, bite: 1.2, rew: 13, shield: true },
  wuehl:    { name: 'Wühlschnecke', info: 'Gräbt unter den Beeten und verschiebt dabei eine ganze Spalte. Steine halten sie auf.', hp: 9, sp: 0.26, bite: 1, rew: 13, dig: 9 },
  blase:    { name: 'Blasenschnecke', info: 'Zerplatzt beim Besiegen und verklebt Spalten. Igel, Amsel und Bierfalle schlucken sie sauber.', hp: 8, sp: 0.3, bite: 1, rew: 12, burst: 5 },
};

// Jede Königin hat eine eigene Fähigkeit. Ab halber Kraft wird sie wütend, dann gelten die zweiten Werte.
export const BOSSES = {
  garten: { title: 'Die Königin!',        skin: 'koenigin', egg: [7, 4.5] },
  nacht:  { title: 'Königin der Nacht!',  skin: 'nachtkoenigin', egg: [10, 8], cast: [14, 11], dark: [3, 4] },
  alp:    { title: 'Die Alpkönigin!',     skin: 'alpkoenigin', egg: [10, 8], cast: [12, 8.5], slide: 2.8, dmg: [3, 6], frost: 3 },
  // Der General kämpft in drei Phasen (phases: Anteil der Kraft, ab dem die nächste beginnt). Werte je Phase.
  // move: sucht die schwächste Reihe und wechselt nach warn Sekunden dorthin, aber nicht mehr kurz vor dem Salat (minX).
  // lob: wirft Kompost auf Felder einer Spalte. Trifft er nichts, ist er dizzy Sekunden ausser Atem und nimmt weak-fachen Schaden
  bunker: { title: 'General Schlarpi!', skin: 'general', phases: [0.67, 0.34], push: 0.8, egg: [8, 7, 6.5], cast: [12, 11, 11], march: [4, 4, 4],
    move: { every: 9, warn: 2.4, minX: 1.5 }, lob: { every: 8.5, warn: 2.8, cells: 2, dmg: 4, dizzy: 3, weak: 1.5 } },
};

// Schieben verbraucht eine Ladung, alle recharge Sekunden kommt eine zurück. Im Entspannt-Modus ist es gratis.
export const SHIFT = { charges: 3, recharge: 5 };

// Réduit: Panzertore stehen vor Feld x und wechseln alle every Sekunden die Reihen, warn Sekunden vorher blinken sie
export const GATE = { x: 6, every: 8, warn: 1.8 };
// Alarm: einmal pro Runde. Wirft alle Schnecken zurück und betäubt sie
export const ALARM = { push: 1.6, stun: 2.2 };

// Regen und Schneefall: Wasser vom Himmel, dafür kriechen die Schnecken schneller. Trocken gibt es nur Wasser von besiegten Schnecken
export const WEATHER = { dry: 20, rain: 12, speed: 1.35 };

// Sekunden bis zur ersten Schnecke (lead) und von der letzten Schnecke bis zur nächsten Welle (rest).
// Levels ohne Bauen brauchen keine Zeit zum Aufstellen (levels.js). speed: Tempo aller Schnecken in den Levels
export const TEMPO = { lead: 4, rest: 4.5, speed: 1.25, wischen: { lead: 1.5, rest: 4 } };

// Wasser liegt als Tropfen auf dem Feld und muss angetippt werden: von besiegten Schnecken (rew), bei Regen und Schnee auch vom Himmel.
// every: Sekunden zwischen zwei Tropfen vom Himmel, value: ihr Wasser, life: Sekunden bis ein Tropfen versickert
export const PICKUP = { value: 20, every: 3, life: 9, fall: 2.2, radius: 0.6 };

// Wurfgeschosse der Zwerge je nach Untergrund und Wetter
export const AMMO = {
  erde:    { name: 'Erdklumpen', dmg: 1,    col: '#7a4a28', splash: '#a87a4e' },
  schlamm: { name: 'Schlamm',    dmg: 1,    col: '#4f3a26', splash: '#6b5236', slow: 0.75, slowT: 1 },
  stein:   { name: 'Kiesel',     dmg: 1.25, col: '#9aa0a8', splash: '#c9ced4' },
  schnee:  { name: 'Schneeball', dmg: 1,    col: '#f4f8ff', splash: '#ffffff', slow: 0.75, slowT: 1 },
  // Nur aus Rezepten
  gift:    { name: 'Nesselsud',  dmg: 1, col: '#7bc043', splash: '#a6e05c', poison: 1.1, poisonT: 4 },
  flasche: { name: 'Bierflasche', dmg: 1, col: '#8a5a2b', splash: '#f2c14e', area: 1, slow: 0.7, slowT: 1.5 },
  feuer:   { name: 'Fackel',     dmg: 1, col: '#ff8a1f', splash: '#ffc233', pierce: true },
};
