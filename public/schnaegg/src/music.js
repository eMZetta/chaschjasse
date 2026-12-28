// Noten und Instrumente der Musik. Alle Klänge werden beim ersten Gebrauch berechnet, es gibt keine Audiodateien.
// Ein Takt ist ein Text mit einem Zeichen pro Achtel: Note oder «.» für Pause. Jedes Stück hat gleich viele Akkorde wie Takte.
const N = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
export const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return N[m[1]] + 12 * (+m[2] + 1); };
const freq = m => 440 * Math.pow(2, (m - 69) / 12);

const song = (o, chords, bars) => ({ ...o, chords: chords.split(' '), bars: bars.trim().split('|').map(b => b.trim().split(/\s+/)) });
export const SONGS = {
  day: song({ bpm: 112, len: 8, lead: 'marimba', strum: [2, 3, 6, 7], bass: [0, 4], shaker: 1 },
    'C Am F G C F G C F C Dm G F C G C',
    `E5 . G5 . A5 G5 E5 . | C5 . E5 . A5 . G5 E5 | F5 . A5 . C6 A5 F5 . | G5 . F5 D5 E5 D5 B4 .
   | E5 . G5 . A5 G5 E5 . | A5 . F5 A5 C6 . A5 . | D5 . G5 F5 D5 . B4 . | E5 D5 C5 . C5 . . .
   | A5 . A5 C6 A5 . F5 . | G5 . G5 A5 G5 . E5 . | F5 . F5 A5 F5 . D5 . | G5 . A5 B5 D6 . B5 .
   | C6 . A5 . F5 A5 C6 . | G5 . E5 . C5 E5 G5 . | F5 D5 B4 D5 G5 . F5 . | E5 . D5 . C5 . . .`),
  menu: song({ bpm: 96, len: 8, lead: 'pluck', strum: [3, 6], bass: [0, 5], shaker: 0.5 },
    'C F C G Am F G C',
    `E5 . . G5 . . C6 . | A5 . . F5 . . A5 . | G5 . . E5 . . C5 . | D5 . E5 D5 . . B4 .
   | C5 . . E5 . . A5 . | C6 . . A5 . . F5 . | G5 . F5 D5 . . B4 . | C5 . . . . . . .`),
  night: song({ bpm: 84, len: 8, lead: 'marimba', strum: [4], bass: [0], shaker: 0 },
    'Am F C G Am F E Am',
    `A4 . . E5 . . C5 . | F5 . . E5 . . C5 . | G4 . . E5 . . D5 . | B4 . . D5 . . . .
   | A4 . . E5 . . A5 . | F5 . E5 . C5 . A4 . | B4 . . G#4 . . E5 . | A4 . . . . . . .`),
  // Ländler im Dreivierteltakt
  alp: song({ bpm: 148, len: 6, lead: 'pluck', strum: [2, 4], bass: [0], shaker: 0 },
    'D D A D G D A D A D A D G D A D',
    `F#5 . A5 . D6 . | C#6 . A5 . F#5 . | E5 . G5 . A5 . | F#5 . . . D5 . | B5 . D6 . B5 . | A5 . F#5 . A5 . | G5 . E5 . C#5 . | D5 . . . . .
   | E5 F#5 G5 . E5 . | F#5 G5 A5 . F#5 . | C#6 . A5 . G5 . | F#5 . A5 . D6 . | B5 . G5 . B5 . | A5 . F#5 . D5 . | E5 . A5 . C#5 . | D5 . . . . .`),
  // Marsch fürs Réduit
  bunker: song({ bpm: 116, len: 8, lead: 'marimba', strum: [2, 6], bass: [0, 4], drums: true, shaker: 0.7 },
    'G G C G D D G D G G C G D D G G',
    `G4 . B4 D5 . B4 G4 . | B4 . D5 G5 . D5 B4 . | C5 . E5 G5 . E5 C5 . | B4 D5 B4 G4 . . D5 .
   | F#5 . F#5 G5 A5 . F#5 . | D5 . E5 F#5 . E5 D5 . | G5 . F#5 G5 D5 . B4 . | A4 . B4 C5 D5 . . .
   | G5 . G5 B5 . G5 D5 . | B5 . A5 G5 . F#5 G5 . | E5 . G5 C6 . G5 E5 . | D5 . G5 B5 . G5 D5 .
   | C6 . B5 A5 . F#5 D5 . | E5 . F#5 A5 . G5 F#5 . | G5 . D5 B4 . D5 G5 . | G5 . G5 . G5 . . .`),
  boss: song({ bpm: 138, len: 8, lead: 'marimba', strum: [2, 5], bass: [0, 1, 3, 4, 6], drums: true, shaker: 1.4 },
    'Dm Dm Bb A Dm Dm Gm A',
    `D5 . F5 D5 . A4 D5 . | D5 . F5 A5 . G5 F5 . | Bb4 . D5 F5 . D5 Bb4 . | A4 . C#5 E5 . G5 E5 .
   | D5 . F5 D5 . A4 D5 . | F5 . A5 D6 . C6 A5 . | Bb5 . G5 D5 . G5 Bb5 . | A5 . G5 E5 . C#5 A4 .`),
};
// Akkordtöne: Grundton zwischen E2 und Eb3, Griff darüber
export function chord(name) {
  const m = /^([A-G][#b]?)(m?)$/.exec(name), r = N[m[1]], low = 40 + ((r - 4 + 12) % 12), q = 60 + ((r - 0 + 12) % 12) - (r > 6 ? 12 : 0);
  return { bass: low, fifth: low + 7, notes: [q, q + (m[2] ? 3 : 4), q + 7, q + 12] };
}

const cache = new Map();
const rendered = (ac, key, sec, fill) => {
  let b = cache.get(key);
  if (!b) { b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate); fill(b.getChannelData(0), ac.sampleRate); cache.set(key, b); }
  return b;
};
// Gezupfte Saite (Karplus-Strong): Rauschen läuft durch eine gedämpfte Schleife
function pluck(ac, m, sec = 1.3, soft = 0.5) {
  return rendered(ac, `p${m}-${sec}`, sec, (d, sr) => {
    const exact = sr / freq(m) - 0.5, n = Math.floor(exact), fr = exact - n, line = new Float32Array(n + 1); let lp = 0;
    for (let i = 0; i <= n; i++) { lp += ((Math.random() * 2 - 1) - lp) * soft; line[i] = lp; }
    let mean = 0; for (const v of line) mean += v / line.length; for (let i = 0; i <= n; i++) line[i] -= mean;
    let j = 0, prev = 0, peak = 0.01;
    for (let i = 0; i < d.length; i++) {
      const a = line[j], b = line[(j + 1) % (n + 1)], v = a * (1 - fr) + b * fr, out = (v + prev) * 0.5 * 0.9965; prev = v;
      d[i] = a; line[j] = out; j = (j + 1) % (n + 1); peak = Math.max(peak, Math.abs(a));
    }
    const fade = sr * 0.08; for (let i = 0; i < d.length; i++) d[i] = d[i] / peak * Math.min(1, (d.length - i) / fade);
  });
}
// Holzstab: Grundton, schnell verklingender Oberton und ein Klick vom Schlägel
const marimba = (ac, m) => rendered(ac, 'm' + m, 0.9, (d, sr) => {
  const w = 2 * Math.PI * freq(m) / sr;
  for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.min(1, t * 500) * (Math.sin(w * i) * Math.exp(-t * 5.5) + 0.28 * Math.sin(w * 3.93 * i) * Math.exp(-t * 22) + 0.1 * Math.sin(w * 9.2 * i) * Math.exp(-t * 60)) * 0.75; }
});
const shaker = ac => rendered(ac, 'sh', 0.07, (d, sr) => { let p = 0; for (let i = 0; i < d.length; i++) { const r = Math.random() * 2 - 1, t = i / sr; d[i] = (r - p) * 0.5 * Math.min(1, t * 120) * Math.exp(-t * 60); p = r; } });
const drum = ac => rendered(ac, 'dr', 0.3, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += 2 * Math.PI * (48 + 90 * Math.exp(-t * 30)) / sr; d[i] = Math.sin(ph) * Math.exp(-t * 13); } });

function hit(ac, bus, buf, t, vol) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(bus); s.start(t); }

// Spielt ein Achtel des Stücks zur Zeit t
export function playStep(ac, bus, S, step, t) {
  const bar = Math.floor(step / S.len) % S.bars.length, pos = step % S.len, ch = chord(S.chords[bar]), again = Math.floor(step / S.len / S.bars.length) % 2;
  const note = S.bars[bar][pos];
  if (note && note !== '.') {
    const m = midi(note), v = pos % 2 ? 0.34 : 0.42;
    hit(ac, bus, S.lead === 'pluck' ? pluck(ac, m) : marimba(ac, m), t, v);
    if (again) hit(ac, bus, marimba(ac, m - 12), t, v * 0.4); // zweiter Durchgang voller
  }
  const b = S.bass.indexOf(pos); if (b >= 0) hit(ac, bus, pluck(ac, b % 2 ? ch.fifth : ch.bass, 1.1, 0.16), t, 0.6);
  if (S.strum.includes(pos)) ch.notes.forEach((m, i) => hit(ac, bus, pluck(ac, m, 0.7), t + (pos % 2 ? 3 - i : i) * 0.011, 0.13));
  if (S.shaker) hit(ac, bus, shaker(ac), t, (pos % 2 ? 0.3 : 0.16) * S.shaker);
  if (S.drums && (pos === 0 || pos === 4 || pos === 6)) hit(ac, bus, drum(ac), t, pos === 6 ? 0.35 : 0.65);
}
