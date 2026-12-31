// Level-Definitionen. Jede Welle ist eine Liste [Schneckentyp, Anzahl].
// rows: erlaubte Reihen für diese Welle (sonst alle). add: Nachschub, der vor dieser Welle einrückt [Reihe, Spalte, Typ].
// preset: Helfer, die schon im Beet stehen [Reihe, Spalte, Typ].
// plants leer: nur wischen, ohne Auswahl, Wasser und Wetter. Knapp sind dort die Ladungen: Eine Kombo gibt eine zurück.
// teach: was das Level Neues zeigt, wenn es kein Helfer ist. lesson: welche Hinweise das Tutorial zeigt (tutorial.js).
// together: Wischen verschiebt alle Spalten zusammen. pace: Sekunden zwischen zwei Schnecken, speed: ihr Tempo, hp: ihre Kraft.
// recipe: Rezept, das vor dem Level vorgestellt wird. Aufgaben stehen unten in TASKS.
import { TEMPO } from './config.js';
const Z = 'zwerg', N = 'nessel', I = 'igel', B = 'bier';
export const LEVELS = [
  // ---------- Welt 1: Schrebergarten, nur wischen ----------
  {
    name: 'Alleine auf Posten', plants: [], teach: 'Schieben', lesson: 'wischen', together: true, pace: 2.6, hp: 0.7, speed: 1.5,
    intro: 'Nur ein Zwerg ist schon wach. Wische irgendwo hoch oder runter: Der ganze Garten rutscht mit. Schieb den Zwerg in die Reihe, in der die Schnecke kommt.',
    preset: [[2, 1, Z]],
    waves: [{ s: [['nackt', 2]], rows: [1, 3] }, { s: [['nackt', 5]] }],
  },
  {
    name: 'Zu zweit', plants: [], teach: 'Spalten', lesson: 'spalten', pace: 2, hp: 0.75, speed: 1.4,
    intro: 'Ab jetzt schiebst du jede Spalte einzeln. Jedes Schieben kostet eine Ladung, und sie kommen nur langsam zurück. Also gut überlegen!',
    preset: [[1, 1, Z], [3, 2, Z]],
    waves: [{ s: [['nackt', 4]] }, { s: [['nackt', 7]] }],
  },
  {
    name: 'Kombo!', plants: [], teach: 'Kombo', lesson: 'kombo', pace: 1.5, hp: 1.15, speed: 1.5,
    intro: 'Drei gleiche Zwerge nebeneinander verschmelzen zu einem starken, und du bekommst eine Ladung zurück. Goldene Ringe zeigen beim Wischen, wo das passiert.',
    preset: [[1, 1, Z], [1, 2, Z], [2, 3, Z]],
    waves: [{ s: [['nackt', 4]] }, { s: [['nackt', 9]], add: [[0, 1, Z], [4, 2, Z], [3, 3, Z]] }],
  },
  {
    name: 'Brennnesseln', plants: [], pace: 1.5, hp: 0.95, speed: 1.4, newSnail: 'weinberg',
    intro: 'Nesseln halten Schnecken auf und stechen. Weinbergschnecken ziehen sich ins Haus zurück und halten dann mehr aus.',
    preset: [[1, 0, Z], [3, 1, Z], [2, 4, N]],
    waves: [{ s: [['nackt', 4], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 3]], add: [[0, 2, Z], [4, 5, N]] }],
  },
  {
    name: 'Nesselsud', recipe: 'giftzwerg', plants: [], pace: 1.7, hp: 0.95, speed: 1.4,
    intro: 'Ein Zwerg zwischen zwei Nesseln wird zum Giftzwerg. Sein Gift wirkt nach, auch durch das Haus.',
    preset: [[0, 1, N], [2, 2, Z], [4, 3, N], [3, 0, Z]],
    waves: [{ s: [['nackt', 5], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 4]], add: [[1, 4, Z], [0, 5, N]] }],
  },
  {
    name: 'Steiniger Boden', plants: [], teach: 'Steine', pace: 1.7, hp: 0.9, speed: 1.4,
    intro: 'Steine sperren ihre ganze Spalte. Wer dort steht, bleibt dort. Die anderen müssen umso mehr laufen.',
    stones: [[0, 1], [4, 4]], preset: [[2, 1, Z], [1, 0, Z], [3, 2, Z], [2, 4, N]],
    waves: [{ s: [['nackt', 5], ['weinberg', 1]] }, { s: [['nackt', 7], ['weinberg', 3]], add: [[4, 3, Z], [0, 5, N]] }],
  },
  {
    name: 'Der Igel', plants: [], pace: 1.5, hp: 0.95, speed: 1.35, newSnail: 'turbo',
    intro: 'Der Igel frisst die erste Schnecke, die ihn erreicht, und schläft dann kurz. Turbo-Schnecken verlieren ihr Brett beim ersten Hindernis.',
    preset: [[1, 0, Z], [3, 1, Z], [2, 3, I]],
    waves: [{ s: [['nackt', 5], ['turbo', 1]] }, { s: [['nackt', 7], ['weinberg', 2], ['turbo', 2]], add: [[0, 2, Z], [4, 4, I]] }],
  },
  {
    name: 'Bierfalle', plants: [], pace: 1.5, hp: 1, speed: 1.35,
    intro: 'Die Bierfalle lockt Schnecken aus den beiden Nachbarreihen an und ertränkt bis zu 3. Schieb sie dorthin, wo es eng wird.',
    preset: [[1, 0, Z], [3, 1, Z], [2, 4, B]],
    waves: [{ s: [['nackt', 7]] }, { s: [['nackt', 8], ['weinberg', 2], ['turbo', 2]], add: [[2, 2, Z], [1, 5, B], [4, 3, N]] }],
  },
  {
    name: 'Stachelalarm', recipe: 'dornigel', plants: [], pace: 1.4, hp: 1.2, speed: 1.35,
    intro: 'Ein Igel zwischen zwei Nesseln wird zum Dornenigel. Er hält Schnecken auch im Schlaf auf und sticht sie.',
    preset: [[1, 0, Z], [3, 1, Z], [0, 3, N], [2, 4, I], [4, 5, N]],
    waves: [{ s: [['nackt', 6], ['weinberg', 1]] }, { s: [['nackt', 7], ['weinberg', 2], ['turbo', 2]], add: [[2, 2, Z], [3, 0, Z], [1, 5, B]] }],
  },
  {
    name: 'Schleimspur', plants: [], pace: 1.4, hp: 1.05, speed: 1.35, newSnail: 'schleim',
    intro: 'Schleimer ziehen eine Spur. Verschleimte Spalten kleben fest und lassen sich ein paar Sekunden nicht schieben.',
    preset: [[1, 0, Z], [3, 1, Z], [2, 2, Z], [0, 4, I]],
    waves: [{ s: [['nackt', 5], ['schleim', 2]] }, { s: [['nackt', 7], ['schleim', 3], ['weinberg', 2]], add: [[4, 3, Z], [2, 5, B], [1, 4, N]] }],
  },
  {
    name: 'Flaschenpost', recipe: 'braumeister', plants: [], pace: 1.6, hp: 1.0, speed: 1.4,
    intro: 'Eine Bierfalle zwischen zwei Zwergen wird zum Braumeister. Seine Flaschen treffen auch die Nachbarreihen.',
    preset: [[0, 0, Z], [2, 1, B], [4, 2, Z], [3, 3, Z], [1, 4, N]],
    waves: [{ s: [['nackt', 5], ['schleim', 1], ['turbo', 1]] }, { s: [['nackt', 7], ['weinberg', 2], ['schleim', 2], ['turbo', 2]], add: [[1, 0, Z], [3, 1, B], [0, 2, Z]] }],
  },
  {
    name: 'Grosser Ansturm', plants: [], pace: 1.4, hp: 1.0, speed: 1.4, newSnail: 'schild',
    intro: 'Schildschnecken wehren Würfe von vorne ab. Schieb deine Zwerge in die Reihe darüber oder darunter, dann treffen sie von der Seite.',
    preset: [[1, 0, Z], [3, 1, Z], [2, 2, Z], [0, 4, I]],
    waves: [{ s: [['nackt', 4], ['schild', 1]] }, { s: [['nackt', 5], ['weinberg', 1], ['schild', 1]], add: [[4, 3, Z], [2, 5, N]] }, { s: [['nackt', 6], ['weinberg', 2], ['turbo', 2], ['schild', 2]], add: [[0, 0, Z], [3, 2, Z], [1, 5, I]] }],
  },
  {
    name: 'Die Königin', plants: [], pace: 1.5, hp: 0.77, speed: 1.3, newSnail: 'koenigin',
    intro: 'Die Schneckenkönigin ist zäh und legt Eier. Bei halber Kraft wird sie wütend und ruft ihr Gefolge. Bring deine stärksten Zwerge in ihre Reihe.',
    preset: [[0, 0, Z], [2, 1, Z], [4, 2, Z], [1, 4, N]],
    waves: [{ s: [['nackt', 5]] }, { s: [['nackt', 5], ['turbo', 2]], add: [[1, 0, Z], [3, 1, Z], [2, 5, I]] }, { s: [['koenigin', 1], ['nackt', 5], ['weinberg', 1]], add: [[3, 3, Z], [0, 2, Z], [4, 0, Z], [2, 4, N]] }],
  },

  // ---------- Welt 2: Nachtgarten ----------
  {
    // Ab hier wird gebaut. Trocken: Wasser gibt es nur von besiegten Schnecken
    world: 2, night: true, name: 'Es wird Nacht', plants: ['zwerg', 'nessel'], teach: 'Bauen', lesson: 'bauen', drops: 110, weather: false, pace: 3, hp: 0.95,
    intro: 'Jetzt stellst du selber Helfer auf. Das kostet Wasser, und Wasser gibt es nur von besiegten Schnecken: Tippe ihre Tropfen an. Zwerge sehen nur, was im Licht kriecht.',
    preset: [[2, 1, Z], [1, 3, 'laterne'], [3, 4, 'laterne']],
    waves: [{ s: [['nackt', 4]] }, { s: [['nackt', 6], ['weinberg', 1]] }, { s: [['nackt', 7], ['weinberg', 2]] }],
  },
  {
    world: 2, night: true, name: 'Panzerschnecken', plants: ['zwerg', 'nessel', 'igel', 'laterne'], drops: 230, weather: true, pace: 2.4, hp: 0.7, newSnail: 'panzer',
    intro: 'Jetzt kommt der Regen: Wasser fällt vom Himmel, aber die Schnecken werden schneller. Panzerschnecken nehmen pro Wurf nur 1 Schaden, da helfen Nesseln und Igel.',
    waves: [{ s: [['nackt', 4], ['panzer', 1]] }, { s: [['nackt', 4], ['panzer', 1], ['weinberg', 1]] }, { s: [['nackt', 4], ['panzer', 2], ['weinberg', 2]] }],
  },
  {
    world: 2, night: true, name: 'Licht schieben', recipe: 'feuerzwerg', plants: ['zwerg', 'nessel', 'igel', 'laterne'], drops: 200, weather: true, pace: 2.2, hp: 1,
    intro: 'Laternen lassen sich mitschieben. Bring das Licht dorthin, wo die Schnecken kriechen.',
    stones: [[0, 3], [4, 5]], preset: [[2, 2, 'laterne'], [2, 1, 'zwerg'], [1, 1, 'zwerg']],
    waves: [{ s: [['nackt', 4], ['turbo', 1]] }, { s: [['nackt', 5], ['panzer', 1], ['turbo', 2]] }, { s: [['nackt', 6], ['panzer', 2], ['weinberg', 2]] }],
  },
  {
    world: 2, night: true, name: 'Mondregen', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'laterne'], drops: 240, weather: true, pace: 2.8, hp: 0.65, newSnail: 'wuehl',
    intro: 'Im nassen Boden graben Wühlschnecken und verschieben dir eine ganze Spalte. Die Pfeile zeigen, welche. Schieb sie danach zurück. Neu dabei: Salz für den Notfall.',
    waves: [{ s: [['nackt', 5], ['weinberg', 2]] }, { s: [['nackt', 6], ['panzer', 1], ['turbo', 2], ['wuehl', 1]] }, { s: [['nackt', 6], ['panzer', 2], ['weinberg', 2], ['turbo', 2], ['wuehl', 2]] }],
  },
  {
    world: 2, night: true, name: 'Schleim im Dunkeln', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'laterne'], drops: 240, weather: true, pace: 2.5, hp: 0.58, newSnail: 'blase',
    intro: 'Blasenschnecken zerplatzen und verkleben bis zu drei Spalten. Besiege sie weit weg von deinen Zwergen, oder lass Igel, Amsel und Bierfalle sie schlucken.',
    waves: [{ s: [['nackt', 5], ['schleim', 2]] }, { s: [['nackt', 6], ['schleim', 1], ['panzer', 2], ['blase', 2]] }, { s: [['nackt', 7], ['schleim', 1], ['panzer', 2], ['turbo', 3], ['blase', 3], ['schild', 1]] }],
  },
  {
    world: 2, night: true, name: 'Königin der Nacht', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'laterne'], drops: 280, weather: true, pace: 2.5, hp: 0.44,
    intro: 'Diese Königin löscht deine Laternen. Flackern sie, wird es gleich dunkel. Nur Feuerzwerge leuchten weiter.',
    waves: [{ s: [['nackt', 6], ['panzer', 2]] }, { s: [['nackt', 6], ['schleim', 3], ['turbo', 3]] }, { s: [['koenigin', 1], ['nackt', 6], ['panzer', 1], ['weinberg', 2]] }],
  },

  // ---------- Welt 3: Alpgarten ----------
  {
    world: 3, alp: true, name: 'Auf der Alp', recipe: 'alphorn', plants: ['zwerg', 'nessel', 'igel', 'murmeli'], drops: 240, weather: true, pace: 2.8, hp: 1.6,
    intro: 'Das Murmeli pfeift, sobald eine Schnecke vor ihm auftaucht, und betäubt alle Schnecken in den nächsten 4 Feldern kurz. Bei Schnee fällt Wasser vom Himmel, aber die Schnecken rutschen schneller.',
    waves: [{ s: [['nackt', 4], ['weinberg', 1]] }, { s: [['nackt', 4], ['weinberg', 2]] }, { s: [['nackt', 6], ['weinberg', 3], ['turbo', 2], ['schild', 1]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Föhnsturm', plants: ['zwerg', 'nessel', 'igel', 'murmeli'], drops: 260, weather: true, pace: 2.4, hp: 1.35,
    intro: 'Föhn! Windböen schieben alle Schnecken eine Reihe nach oben oder unten. Die Pfeile kündigen jede Böe an.',
    waves: [{ s: [['nackt', 4], ['weinberg', 1]] }, { s: [['nackt', 5], ['weinberg', 2], ['turbo', 2], ['wuehl', 1]] }, { s: [['nackt', 6], ['weinberg', 4], ['turbo', 3], ['wuehl', 2]] }],
  },
  {
    world: 3, alp: true, name: 'Bergschnecken', plants: ['zwerg', 'nessel', 'igel', 'bier', 'murmeli'], drops: 270, weather: true, pace: 2.2, hp: 1.35, newSnail: 'berg',
    intro: 'Bergschnecken klettern über das erste Hindernis, auf das sie treffen. Nur Igel und Bierfallen halten sie sofort auf.',
    waves: [{ s: [['nackt', 4], ['berg', 1]] }, { s: [['nackt', 5], ['berg', 4], ['weinberg', 2], ['schild', 1]] }, { s: [['nackt', 6], ['berg', 5], ['turbo', 3], ['schild', 2]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Steile Hänge', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], drops: 280, weather: true, pace: 2.1, hp: 1.25,
    stones: [[1, 2], [3, 5]],
    intro: 'Steine, Wind und Bergschnecken zusammen. Halte Igel und Bierfallen bereit.',
    waves: [{ s: [['nackt', 5], ['berg', 2]] }, { s: [['nackt', 6], ['berg', 4], ['blase', 2], ['wuehl', 1]] }, { s: [['nackt', 8], ['berg', 4], ['weinberg', 4], ['turbo', 3], ['schild', 2], ['wuehl', 1]] }],
  },
  {
    world: 3, alp: true, wind: true, night: true, name: 'Alpnacht', plants: [...['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], 'laterne'], drops: 250, weather: true, pace: 2.6, hp: 0.46,
    intro: 'Nacht auf der Alp, mit Wind. Laternen, Murmeli und gutes Schieben sind jetzt alles.',
    waves: [{ s: [['nackt', 5], ['panzer', 1], ['berg', 1]] }, { s: [['nackt', 6], ['panzer', 2], ['berg', 3]] }, { s: [['nackt', 6], ['panzer', 2], ['berg', 3], ['schleim', 2], ['schild', 1]] }],
  },
  {
    world: 3, alp: true, wind: true, name: 'Die Alpkönigin', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli'], drops: 280, weather: true, pace: 2.0, hp: 0.88,
    intro: 'Das grosse Finale! Die Alpkönigin löst Lawinen aus. Die Reihe blinkt vorher: Schieb deine Helfer rechtzeitig heraus.',
    waves: [{ s: [['nackt', 6], ['berg', 2], ['weinberg', 2]] }, { s: [['nackt', 7], ['berg', 4], ['turbo', 3], ['blase', 2], ['schild', 1]] }, { s: [['koenigin', 1], ['nackt', 7], ['berg', 4], ['panzer', 2], ['wuehl', 1], ['schild', 1]] }],
  },

  // ---------- Welt 4: Das Réduit ----------
  // Im Berg regnet es nie: Wasser gibt es nur von besiegten Schnecken.
  // rails: Spalten, die gemeinsam fahren. gates: Reihen mit geschlossenem Tor, im Wechsel
  {
    world: 4, bunker: true, alarm: true, name: 'Feldküche', plants: ['zwerg', 'nessel', 'igel', 'kanone'], drops: 260, weather: false, pace: 2.4, hp: 1.6, ammo: 'stein',
    rails: [[1, 2]],
    intro: 'Spalten auf Schienen fahren gemeinsam. Stell die Gulaschkanone zwischen deine Zwerge: Wer neben ihr steht, wirft schneller und erholt sich.',
    waves: [{ s: [['nackt', 4], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 3], ['turbo', 1]] }, { s: [['nackt', 6], ['weinberg', 4], ['turbo', 3], ['panzer', 1]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Panzertore', plants: ['zwerg', 'nessel', 'igel', 'bier', 'kanone'], drops: 260, weather: false, pace: 2.2, hp: 1.35, ammo: 'stein',
    gates: [[0, 1], [3, 4], [1, 2, 3]],
    intro: 'Geschlossene Tore halten Schnecken und Würfe auf. Blinkt die Lampe, wechseln sie gleich. Schieb deine Zwerge in die offenen Reihen.',
    waves: [{ s: [['nackt', 5], ['weinberg', 1]] }, { s: [['nackt', 6], ['weinberg', 3], ['turbo', 2]] }, { s: [['nackt', 7], ['panzer', 2], ['turbo', 3], ['schild', 1]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Velokurier', plants: ['zwerg', 'nessel', 'igel', 'bier', 'kanone', 'velo'], drops: 280, weather: false, pace: 2.1, hp: 1.45, ammo: 'stein',
    rails: [[2, 3]], stones: [[2, 5]],
    intro: 'Das Militärvelo fährt von selbst in die Reihe, in der Schnecken kommen. Es braucht nur freie Felder über und unter sich.',
    waves: [{ s: [['nackt', 6], ['berg', 1]] }, { s: [['nackt', 6], ['berg', 3], ['turbo', 3], ['blase', 1]] }, { s: [['nackt', 8], ['berg', 4], ['weinberg', 3], ['wuehl', 2], ['blase', 2]] }],
  },
  {
    world: 4, bunker: true, alarm: true, night: true, name: 'Stromausfall', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'laterne', 'kanone', 'velo'], drops: 285, weather: false, pace: 2.6, hp: 0.32, ammo: 'stein',
    gates: [[0, 4], [2], [1, 3]],
    intro: 'Das Licht ist aus, aber die Tore laufen weiter. Laternen zeigen dir, was hinter dem offenen Tor hervorkriecht.',
    waves: [{ s: [['nackt', 5], ['panzer', 1]] }, { s: [['nackt', 6], ['panzer', 2], ['turbo', 2]] }, { s: [['nackt', 7], ['panzer', 3], ['weinberg', 3], ['schleim', 2]] }],
  },
  {
    world: 4, bunker: true, alarm: true, name: 'Verschiebebahnhof', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli', 'kanone', 'velo'], drops: 290, weather: false, pace: 1.9, hp: 1.12, ammo: 'stein',
    rails: [[0, 1], [2, 3]], gates: [[0, 1, 2], [2, 3, 4], [0, 4]],
    intro: 'Zwei Gleise und wechselnde Tore. Jedes Schieben bewegt zwei Spalten, also plane einen Zug voraus.',
    waves: [{ s: [['nackt', 5], ['weinberg', 2]] }, { s: [['nackt', 7], ['berg', 2], ['turbo', 3], ['schild', 1]] }, { s: [['nackt', 7], ['berg', 3], ['panzer', 2], ['wuehl', 2], ['schild', 1]] }],
  },
  {
    world: 4, bunker: true, alarm: true, shortcut: { drops: 300, wait: 16 }, name: 'General Schlarpi', plants: ['zwerg', 'nessel', 'igel', 'bier', 'salz', 'amsel', 'murmeli', 'kanone', 'velo'], drops: 290, weather: false, pace: 2.1, hp: 0.8, ammo: 'stein',
    rails: [[1, 2]], gates: [[0, 1], [3, 4]],
    intro: 'Der General kämpft in drei Phasen. Er lässt die Schnägge rennen, wechselt die Reihe und wirft Kompost. Schieb deine Helfer rechtzeitig mit oder weg!',
    waves: [{ s: [['nackt', 6], ['weinberg', 3]] }, { s: [['nackt', 8], ['panzer', 2], ['turbo', 4], ['blase', 2]] }, { s: [['koenigin', 1], ['nackt', 8], ['panzer', 2], ['berg', 3], ['schild', 1]] }],
  },
];

// Sternaufgaben (tasks.js), eine pro Level in derselben Reihenfolge
const TASKS = [
  ['shifts', 7], ['shifts', 9], ['combos', 2], ['lost', 0], ['make', 'giftzwerg'], ['shifts', 7], ['lost', 0], ['lost', 1], ['make', 'dornigel'], ['shifts', 6],
  ['make', 'braumeister'], ['lost', 2], ['combos', 2],
  ['helpers', 6], ['without', 'igel'], ['make', 'feuerzwerg'], ['combos', 3], ['lost', 4], ['combos', 4],
  ['make', 'alphorn'], ['shifts', 10], ['lost', 3], ['make', 'braumeister'], ['combos', 4], ['shifts', 18],
  ['combos', 3], ['lost', 3], ['make', 'dornigel'], ['calm'], ['level3'], ['combos', 5],
];
LEVELS.forEach((L, i) => {
  L.idx = i; L.world ||= 1; L.task = TASKS[i]; L.speed ||= TEMPO.speed; L.drops ||= 0; L.weather ||= false;
  if (!L.plants.length) { L.lead ??= TEMPO.wischen.lead; L.rest ??= TEMPO.wischen.rest; }
  // Alle Helfer, die im Level vorkommen: zum Bauen, von Anfang an im Beet oder als Nachschub
  L.helpers = [...new Set([...L.plants, ...[...(L.preset || []), ...L.waves.flatMap(w => w.add || [])].map(p => p[2])])];
});
// Neu eingeführte Helfer sind in ihrem Level bei der Helferauswahl fest dabei
LEVELS.forEach((L, i) => { L.must = L.plants.filter(k => !LEVELS.slice(0, i).some(p => p.helpers.includes(k))); });
// Schwierigkeit steigt innerhalb jeder Welt: step = Position in der Welt. Ohne Bauen steht die Kraft der Schnecken direkt im Level
for (const w of [1, 2, 3, 4]) LEVELS.filter(L => L.world === w).forEach((L, i) => { L.step = L.plants.length ? i : 0; });

export const WORLDS = { 1: 'Schrebergarten', 2: 'Nachtgarten', 3: 'Alpgarten', 4: 'Réduit' };
export const REDUIT = LEVELS.findIndex(L => L.world === 4); // ab hier gibt es den Alarm, danach auch im Endlos-Modus
export const BUILD = LEVELS.findIndex(L => L.plants.length); // erstes Level, in dem gebaut wird
export const ENDLESS_UNLOCK = BUILD + 1; // Endlos-Modus und Inspektion: sobald das erste Level mit Bauen geschafft ist
