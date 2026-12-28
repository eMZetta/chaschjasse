// Fantasie-Gebrabbel: macht aus einem Text eine Folge von Silben, die audio.js singt. Ohne WebAudio, läuft auch in Node.
// f0: Grundton in Hz, len: Silbenlänge in Sekunden, wob: Tonschwankung, size: Mundraum (klein = hohe Stimme)
export const VOICES = {
  fw: { f0: 165, len: 0.105, wob: 0.1, size: 1, vol: 0.7 }, // Feldweibel Zwick: kurz und zackig
  gen: { f0: 78, len: 0.19, wob: 0.16, size: 0.82, vol: 0.85 }, // General Schlarpi: tief und sehr langsam
  zwerg: { f0: 250, len: 0.09, wob: 0.14, size: 1.25, vol: 0.55 },
  schnagg: { f0: 125, len: 0.16, wob: 0.22, size: 1.05, vol: 0.6 },
};
// Die zwei Formanten machen aus einem Brummen einen Vokal
export const VOWELS = { a: [750, 1250], e: [450, 2000], i: [300, 2300], o: [480, 850], u: [320, 700], ä: [600, 1800], ö: [430, 1500], ü: [290, 1800] };

// Liefert { sil: [{ t, dur, f, v, hiss }], end }. max begrenzt die Anzahl Silben.
export function syllables(text, who, max = 34) {
  const V = VOICES[who], sil = []; let t = 0, n = 0;
  for (const satz of text.toLowerCase().match(/[^.!?…,:]+[.!?…,:]*/g) || []) {
    const parts = satz.match(/[^aeiouäöü]*[aeiouäöü]+/g) || [], ask = /\?/.test(satz), loud = /!/.test(satz);
    for (let i = 0; i < parts.length && n < max; i++, n++) {
      const v = parts[i].match(/[aeiouäöü]/)[0], pos = i / Math.max(1, parts.length - 1), last = i === parts.length - 1;
      const melody = Math.sin(n * 2.4 + v.charCodeAt(0)) * V.wob + (ask ? pos * pos * 0.45 : -pos * 0.14) + (loud ? 0.1 : 0);
      const dur = V.len * (last ? 1.5 : 1);
      sil.push({ t, dur, f: V.f0 * (1 + melody), v, hiss: /[szfxt]|ch/.test(parts[i]) });
      t += dur + (/\s/.test(parts[i]) ? V.len * 0.22 : 0);
    }
    if (n >= max) break;
    t += V.len * (/,/.test(satz) ? 0.8 : 1.6);
  }
  return { sil, end: sil.length ? sil[sil.length - 1].t + sil[sil.length - 1].dur : 0 };
}
