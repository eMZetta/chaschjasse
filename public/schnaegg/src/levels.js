// Level-Definitionen. Jede Welle ist eine Liste [Schneckentyp, Anzahl].
// rows: erlaubte Reihen für diese Welle (sonst alle).
// preset: Helfer, die schon im Beet stehen [Reihe, Spalte, Typ].
// plants leer: nur schieben, ohne Auswahl und Wassertropfen. teach: was das Level Neues zeigt, wenn es kein Helfer ist.
// together: Wischen verschiebt alle Spalten zusammen. Nur vor der Kombo-Lektion, denn so entstehen keine neuen Nachbarn.
// water: so viele Tropfen fallen höchstens (sonst unbegrenzt).
// recipe: Rezept, das vor dem Level vorgestellt wird. Aufgaben stehen unten in TASKS.
// Neue Levels nur hinten anfügen: Sterne und Blumen sind unter der Levelnummer gespeichert.
export const LEVELS = [
  {
    // Nur schieben: ohne Auswahl und ohne Wasser. Jede Welle kommt in einer einzigen, neuen Reihe.
    name: 'Alleine auf Posten', plants: [], teach: 'Schieben', drops: 0, together: true, weather: false, pace: 5.5, hp: 0.7,
    intro: 'Nur ein Zwerg ist schon wach. Wische irgendwo hoch oder runter: Der ganze Garten rutscht mit. Schieb den Zwerg in die Reihe, in der die Schnecke kommt.',
    preset: [[2, 1, 'zwerg']],
    waves: [{ s: [['nackt', 1]], rows: [1] }, { s: [['nackt', 2]], rows: [3] }, { s: [['nackt', 3]], rows: [4] }],
  },
  {
    // Das Wasser reicht für höchstens zwei Zwerge: Kombos kommen erst in Level 3.
    name: 'Verstärkung', plants: ['zwerg'], drops: 30, water: 2, together: true, weather: false, pace: 6, hp: 0.65,
    intro: 'Jetzt stellst du selber Zwerge auf: Tippe in der Auswahl auf den Zwerg und dann auf ein Beet. Das kostet Wasser, also sammle zuerst einen Tropfen ein.',
    waves: [{ s: [['nackt', 2]] }, { s: [['nackt', 3]] }],
  },
  {
    name: 'Kombo!', plants: ['zwerg'], drops: 30, weather: false, pace: 4,
    intro: 'Ab jetzt schiebst du jede Spalte einzeln. Drei gleiche Zwerge nebeneinander verschmelzen zu einem starken. Beim Wischen zeigen goldene Ringe, wo das passiert.',
    preset: [[1, 1, 'zwerg'], [1, 2, 'zwerg'], [2, 3, 'zwerg']],
    waves: [{ s: [['nackt', 4]] }, { s: [['nackt', 6]] }],
  },
  {
    name: 'Brennnesseln', plants: ['zwerg', 'nessel'], drops: 30, weather: false, pace: 4.8, hp: 0.75, newSnail: 'weinberg',
    intro: 'Nesseln halten Schnecken auf und stechen. Weinbergschnecken ziehen sich ins Haus zurück und halten dann mehr aus.',
    waves: [{ s: [['nackt', 3]] }, { s: [['nackt', 4], ['weinberg', 2]] }, { s: [['nackt', 4], ['weinberg', 4]] }],
  },
  {
    name: 'Regenzeit', recipe: 'giftzwerg', plants: ['zwerg', 'nessel'], drops: 30, weather: true, pace: 4.6, hp: 0.75,
    intro: 'Jetzt wechselt das Wetter. Bei Regen gibt es doppelt Wasser, aber die Schnecken werden schneller.',
    waves: [{ s: [['nackt', 3]] }, { s: [['nackt', 5], ['weinberg', 3]] }, { s: [['nackt', 6], ['weinberg', 4]] }],
  },
  {
    name: 'Steiniger Boden', plants: ['zwerg', 'nessel'], drops: 130, weather: true, pace: 3.4,
    intro: 'Steine sperren ihre ganze Spalte. Plane, welche Spalten du noch schieben kannst.',
    stones: [[0, 2], [3, 4], [1, 6]],
    waves: [{ s: [['nackt', 5], ['weinberg', 2]] }, { s: [['nackt', 6], ['weinberg', 4]] }, { s: [['nackt', 6], ['weinberg', 6]] }],
  },
  {
    name: 'Der Igel', plants: ['zwerg', 'nessel', 'igel'], drops: 150, weather: true, pace: 3.2, newSnail: 'turbo',
    intro: 'Der Igel frisst die erste Schnecke, die ihn erreicht, und schläft dann kurz. Turbo-Schnecken verlieren ihr Brett beim ersten Hindernis.',
    waves: [{ s: [['nackt', 5], ['turbo', 2]] }, { s: [['nackt', 5], ['weinberg', 3], ['turbo', 3]] }, { s: [['nackt', 6], ['weinberg', 4], ['turbo', 4]] }],
  },
  {
    name: 'Bierfalle', recipe: 'dornigel', plants: ['zwerg', 'nessel', 'igel', 'bier'], drops: 180, weather: true, pace: 3.2, hp: 0.85,
    intro: 'Die Bierfalle lockt Schnecken aus den beiden Nachbarreihen an und ertränkt bis zu 3. Schieb sie dorthin, wo es eng wird.',
    waves: [{ s: [['nackt', 6]], rows: [1, 3] }, { s: [['nackt', 6], ['turbo', 3]] }, { s: [['nackt', 8], ['weinberg', 4], ['turbo', 3]] }],
  },
  {
    name: 'Salz', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz'], drops: 160, weather: true, pace: 2.8,
    intro: 'Salz trifft alle Schnecken in einem 3×3-Feld. Spar es dir für Notfälle auf.',
    waves: [{ s: [['nackt', 8]] }, { s: [['nackt', 8], ['turbo', 4]] }, { s: [['nackt', 8], ['weinberg', 5], ['turbo', 4]] }],
  },
  {
    name: 'Schleimspur', recipe: 'braumeister', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz'], drops: 160, weather: true, pace: 2.9, newSnail: 'schleim',
    intro: 'Schleimer ziehen eine Spur. Verschleimte Spalten kleben fest und lassen sich ein paar Sekunden nicht schieben.',
    waves: [{ s: [['nackt', 5], ['schleim', 2]] }, { s: [['nackt', 6], ['schleim', 4], ['weinberg', 3]] }, { s: [['nackt', 8], ['schleim', 5], ['turbo', 4]] }],
  },
  {
    name: 'Die Amsel', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel'], drops: 180, weather: true, pace: 2.6,
    intro: 'Notfall-Hilfe: Die Amsel fliegt durch eine Reihe und frisst alle kleinen Schnecken. Schnecken im Haus sind ihr zu hart.',
    waves: [{ s: [['nackt', 8], ['schleim', 2]] }, { s: [['nackt', 10], ['turbo', 5]], rows: [1, 2, 3] }, { s: [['nackt', 10], ['weinberg', 5], ['schleim', 4], ['turbo', 4]] }],
  },
  {
    name: 'Grosser Ansturm', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel'], drops: 200, weather: true, pace: 2.4, hp: 0.95, newSnail: 'schild',
    stones: [[2, 3]],
    intro: 'Schildschnecken wehren Würfe von vorne ab. Schieb deine Zwerge in die Reihe darüber oder darunter, dann treffen sie von der Seite.',
    waves: [{ s: [['nackt', 8], ['weinberg', 3]] }, { s: [['nackt', 8], ['weinberg', 4], ['turbo', 4], ['schild', 2]] }, { s: [['nackt', 10], ['weinberg', 5], ['turbo', 5], ['schleim', 3], ['schild', 2]] }, { s: [['nackt', 12], ['weinberg', 6], ['turbo', 6], ['schleim', 4], ['schild', 4]] }],
  },
  {
    name: 'Die Königin', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel'], drops: 220, weather: true, pace: 2.6, hp: 0.95, newSnail: 'koenigin',
    intro: 'Die Schneckenkönigin ist zäh und legt Eier. Bei halber Kraft wird sie wütend und ruft ihr Gefolge. Halte ihre Reihe stark.',
    waves: [{ s: [['nackt', 8], ['weinberg', 4]] }, { s: [['nackt', 8], ['turbo', 5], ['schleim', 3]] }, { s: [['koenigin', 1], ['nackt', 8], ['weinberg', 6], ['schleim', 3]] }],
  },

  // ---------- Welt 2: Nachtgarten ----------
  {
    world: 2, night: true, name: 'Es wird Nacht', plants: ['zwerg', 'nessel', 'laterne'], drops: 200, weather: false, pace: 3.8,
    intro: 'Im Dunkeln sehen Zwerge nur Schnecken im Licht. Stell Laternen auf: Sie leuchten rundherum und bremsen Schnecken im Lichtkegel.',
    waves: [{ s: [['nackt', 4]] }, { s: [['nackt', 5], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 2]] }],
  },
  {
    world: 2, night: true, name: 'Panzerschnecken', plants: ['zwerg', 'nessel', 'igel', 'laterne'], drops: 220, weather: false, pace: 3.6, hp: 0.9, newSnail: 'panzer',
    intro: 'Panzerschnecken nehmen pro Wurf nur 1 Schaden, egal wie stark der Zwerg ist. Nesseln und Igel helfen besser.',
    waves: [{ s: [['nackt', 5], ['panzer', 1]] }, { s: [['nackt', 6], ['panzer', 2], ['weinberg', 2]] }, { s: [['nackt', 6], ['panzer', 3], ['weinberg', 3]] }],
  },
  {
    world: 2, night: true, name: 'Licht schieben', recipe: 'feuerzwerg', plants: ['zwerg', 'nessel', 'igel', 'laterne'], drops: 140, weather: false, pace: 3,
    intro: 'Laternen lassen sich mitschieben. Bring das Licht dorthin, wo die Schnecken kriechen.',
    stones: [[0, 3], [4, 5]], preset: [[2, 2, 'laterne'], [2, 1, 'zwerg'], [1, 1, 'zwerg']],
    waves: [{ s: [['nackt', 6], ['turbo', 2]] }, { s: [['nackt', 7], ['panzer', 2], ['turbo', 3]] }, { s: [['nackt', 8], ['panzer', 3], ['weinberg', 3]] }],
  },
  {
    world: 2, night: true, name: 'Mondregen', plants: ['zwerg', 'nessel', 'igel', 'bier', 'laterne'], drops: 220, weather: true, pace: 3.3, hp: 0.75, newSnail: 'wuehl',
    intro: 'Im nassen Boden graben Wühlschnecken und verschieben dir eine ganze Spalte. Die Pfeile zeigen, welche. Schieb sie danach zurück.',
    waves: [{ s: [['nackt', 7], ['weinberg', 3]] }, { s: [['nackt', 8], ['panzer', 2], ['turbo', 3], ['wuehl', 2]] }, { s: [['nackt', 9], ['panzer', 3], ['weinberg', 3], ['turbo', 3], ['wuehl', 3]] }],
  },
  {
    world: 2, night: true, name: 'Schleim im Dunkeln', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'laterne'], drops: 220, weather: true, pace: 2.9, hp: 0.8, newSnail: 'blase',
    intro: 'Blasenschnecken zerplatzen und verkleben bis zu drei Spalten. Besiege sie weit weg von deinen Zwergen, oder lass Igel, Amsel und Bierfalle sie schlucken.',
    waves: [{ s: [['nackt', 7], ['schleim', 3]] }, { s: [['nackt', 8], ['schleim', 2], ['panzer', 3], ['blase', 3]] }, { s: [['nackt', 10], ['schleim', 2], ['panzer', 3], ['turbo', 4], ['blase', 4], ['schild', 1]] }],
  },
  {
    world: 2, night: true, name: 'Königin der Nacht', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'laterne'], drops: 270, weather: true, pace: 2.9, hp: 0.68,
    intro: 'Diese Königin löscht deine Laternen. Flackern sie, wird es gleich dunkel. Nur Feuerzwerge leuchten weiter.',
    waves: [{ s: [['nackt', 8], ['panzer', 3]] }, { s: [['nackt', 9], ['schleim', 4], ['turbo', 4]] }, { s: [['koenigin', 1], ['nackt', 8], ['panzer', 2], ['weinberg', 3]] }],
  },

  // ---------- Welt 3: Alpgarten ----------
  {
    world: 3, alp: true, name: 'Auf der Alp', recipe: 'alphorn', plants: ['zwerg', 'nessel', 'igel', 'murmeli'], drops: 200, weather: false, pace: 3.2, hp: 1.25,
    intro: 'Das Murmeli pfeift, sobald eine Schnecke vor ihm auftaucht, und betäubt alle Schnecken in den nächsten 4 Feldern kurz.',
    waves: [{ s: [['nackt', 5], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 3]] }, { s: [['nackt', 8], ['weinberg', 4], ['turbo', 3], ['schild', 2]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Föhnsturm', plants: ['zwerg', 'nessel', 'igel', 'murmeli'], drops: 200, weather: false, pace: 2.8, hp: 1.5,
    intro: 'Föhn! Windböen schieben alle Schnecken eine Reihe nach oben oder unten. Die Pfeile kündigen jede Böe an.',
    waves: [{ s: [['nackt', 6], ['weinberg', 2]] }, { s: [['nackt', 7], ['weinberg', 3], ['turbo', 3], ['wuehl', 2]] }, { s: [['nackt', 9], ['weinberg', 5], ['turbo', 4], ['wuehl', 3]] }],
  },
  {
    world: 3, alp: true, name: 'Bergschnecken', plants: ['zwerg', 'nessel', 'igel', 'bier', 'murmeli'], drops: 210, weather: true, pace: 2.6, hp: 1.55, newSnail: 'berg',
    intro: 'Bergschnecken klettern über das erste Hindernis, auf das sie treffen. Nur Igel und Bierfallen halten sie sofort auf.',
    waves: [{ s: [['nackt', 5], ['berg', 2]] }, { s: [['nackt', 7], ['berg', 5], ['weinberg', 3], ['schild', 2]] }, { s: [['nackt', 9], ['berg', 7], ['turbo', 4], ['schild', 3]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Steile Hänge', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], drops: 220, weather: true, pace: 2.4, hp: 1.6,
    stones: [[1, 2], [3, 5]],
    intro: 'Steine, Wind und Bergschnecken zusammen. Halte Igel und Bierfallen bereit.',
    waves: [{ s: [['nackt', 7], ['berg', 3]] }, { s: [['nackt', 9], ['berg', 5], ['blase', 3], ['wuehl', 2]] }, { s: [['nackt', 11], ['berg', 6], ['weinberg', 5], ['turbo', 4], ['schild', 3], ['wuehl', 2]] }],
  },
  {
    world: 3, alp: true, wind: true, night: true, name: 'Alpnacht', plants: [...['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], 'laterne'], drops: 260, weather: false, pace: 3, hp: 0.75,
    intro: 'Nacht auf der Alp, mit Wind. Laternen, Murmeli und gutes Schieben sind jetzt alles.',
    waves: [{ s: [['nackt', 7], ['panzer', 2], ['berg', 2]] }, { s: [['nackt', 8], ['panzer', 3], ['berg', 4]] }, { s: [['nackt', 9], ['panzer', 3], ['berg', 4], ['schleim', 3], ['schild', 2]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Die Alpkönigin', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], drops: 260, weather: true, pace: 2.3, hp: 1.3,
    intro: 'Das grosse Finale! Die Alpkönigin löst Lawinen aus. Die Reihe blinkt vorher: Schieb deine Helfer rechtzeitig heraus.',
    waves: [{ s: [['nackt', 8], ['berg', 3], ['weinberg', 3]] }, { s: [['nackt', 10], ['berg', 5], ['turbo', 4], ['blase', 3], ['schild', 2]] }, { s: [['koenigin', 1], ['nackt', 10], ['berg', 6], ['panzer', 3], ['wuehl', 2], ['schild', 2]] }],
  },

  // ---------- Welt 4: Das Réduit ----------
  // rails: Spalten, die gemeinsam fahren. gates: Reihen mit geschlossenem Tor, im Wechsel
  {
    world: 4, bunker: true, alarm: true, name: 'Feldküche', plants: ['zwerg', 'nessel', 'igel', 'kanone'], drops: 230, weather: false, pace: 2.8, hp: 1.75, ammo: 'stein',
    rails: [[1, 2]],
    intro: 'Spalten auf Schienen fahren gemeinsam. Stell die Gulaschkanone zwischen deine Zwerge: Wer neben ihr steht, wirft schneller und erholt sich.',
    waves: [{ s: [['nackt', 6], ['weinberg', 2]] }, { s: [['nackt', 8], ['weinberg', 4], ['turbo', 2]] }, { s: [['nackt', 9], ['weinberg', 5], ['turbo', 4], ['panzer', 2]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Panzertore', plants: ['zwerg', 'nessel', 'igel', 'bier', 'kanone'], drops: 230, weather: false, pace: 2.6, hp: 1.75, ammo: 'stein',
    gates: [[0, 1], [3, 4], [1, 2, 3]],
    intro: 'Geschlossene Tore halten Schnecken und Würfe auf. Blinkt die Lampe, wechseln sie gleich. Schieb deine Zwerge in die offenen Reihen.',
    waves: [{ s: [['nackt', 7], ['weinberg', 2]] }, { s: [['nackt', 9], ['weinberg', 4], ['turbo', 3]] }, { s: [['nackt', 10], ['panzer', 3], ['turbo', 4], ['schild', 2]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Velokurier', plants: ['zwerg', 'nessel', 'igel', 'bier', 'kanone', 'velo'], drops: 230, weather: false, pace: 2.5, hp: 1.95, ammo: 'stein',
    rails: [[2, 3]], stones: [[2, 5]],
    intro: 'Das Militärvelo fährt von selbst in die Reihe, in der Schnecken kommen. Es braucht nur freie Felder über und unter sich.',
    waves: [{ s: [['nackt', 8], ['berg', 2]] }, { s: [['nackt', 9], ['berg', 4], ['turbo', 4], ['blase', 2]] }, { s: [['nackt', 11], ['berg', 5], ['weinberg', 4], ['wuehl', 3], ['blase', 3]] }],
  },
  {
    world: 4, bunker: true, alarm: true, night: true, name: 'Stromausfall', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'laterne', 'kanone', 'velo'], drops: 270, weather: false, pace: 3, hp: 0.78, ammo: 'stein',
    gates: [[0, 4], [2], [1, 3]],
    intro: 'Das Licht ist aus, aber die Tore laufen weiter. Laternen zeigen dir, was hinter dem offenen Tor hervorkriecht.',
    waves: [{ s: [['nackt', 7], ['panzer', 2]] }, { s: [['nackt', 9], ['panzer', 3], ['turbo', 3]] }, { s: [['nackt', 10], ['panzer', 4], ['weinberg', 4], ['schleim', 3]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Verschiebebahnhof', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli', 'kanone', 'velo'], drops: 250, weather: false, pace: 2.4, hp: 1.7, ammo: 'stein',
    rails: [[0, 1], [2, 3]], gates: [[0, 1, 2], [2, 3, 4], [0, 4]],
    intro: 'Zwei Gleise und wechselnde Tore. Jedes Schieben bewegt zwei Spalten, also plane einen Zug voraus.',
    waves: [{ s: [['nackt', 9], ['weinberg', 3]] }, { s: [['nackt', 11], ['berg', 4], ['turbo', 4], ['schild', 2]] }, { s: [['nackt', 12], ['berg', 5], ['panzer', 4], ['wuehl', 3], ['schild', 3]] }],
  },
  {
    world: 4, bunker: true, alarm: true, shortcut: { drops: 620, wait: 16 }, name: 'General Schlarpi', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli', 'kanone', 'velo'], drops: 290, weather: false, pace: 2.4, hp: 1.38, ammo: 'stein',
    rails: [[1, 2]], gates: [[0, 1], [3, 4]],
    intro: 'Der General kämpft in drei Phasen. Er lässt die Schnägge rennen, wechselt die Reihe und wirft Kompost. Schieb deine Helfer rechtzeitig mit oder weg!',
    waves: [{ s: [['nackt', 9], ['weinberg', 4]] }, { s: [['nackt', 11], ['panzer', 3], ['turbo', 5], ['blase', 3]] }, { s: [['koenigin', 1], ['nackt', 11], ['panzer', 3], ['berg', 4], ['schild', 2]] }],
  },
];

// Sternaufgaben (tasks.js), eine pro Level in derselben Reihenfolge
const TASKS = [
  ['shifts', 6], ['lost', 0], ['combos', 2], ['without', 'nessel'], ['make', 'giftzwerg'], ['shifts', 6], ['chain', 2], ['make', 'dornigel'], ['without', 'salz'],
  ['make', 'braumeister'], ['combos', 5], ['level3'], ['lost', 6],
  ['helpers', 12], ['without', 'igel'], ['make', 'feuerzwerg'], ['combos', 4], ['lost', 4], ['combos', 6],
  ['make', 'alphorn'], ['shifts', 10], ['lost', 3], ['make', 'braumeister'], ['combos', 5], ['shifts', 18],
  ['combos', 3], ['lost', 3], ['make', 'dornigel'], ['calm'], ['level3'], ['combos', 6],
];
LEVELS.forEach((L, i) => { L.idx = i; L.world = L.world || 1; L.task = TASKS[i]; });
// Neu eingeführte Helfer sind in ihrem Level bei der Helferauswahl fest dabei
LEVELS.forEach((L, i) => { L.must = L.plants.filter(k => !LEVELS.slice(0, i).some(p => p.plants.includes(k))); });
// Schwierigkeit steigt innerhalb jeder Welt: step = Position in der Welt
for (const w of [1, 2, 3, 4]) LEVELS.filter(L => L.world === w).forEach((L, i) => { L.step = i; });

export const WORLDS = { 1: 'Schrebergarten', 2: 'Nachtgarten', 3: 'Alpgarten', 4: 'Réduit' };
export const REDUIT = LEVELS.findIndex(L => L.world === 4); // ab hier gibt es den Alarm, danach auch im Endlos-Modus
export const ENDLESS_UNLOCK = 5; // Endlos-Modus nach Level 5
