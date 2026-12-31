// Geräusche und Musik mit WebAudio (keine Audiodateien nötig) und Vibration.
import { SONGS, playStep } from './music.js';
import { VOICES, VOWELS, syllables } from './voice.js';

let ac = null, master = null, sfxBus = null, musBus = null, noiseBuf = null;
let on = true, vib = true, sfxOn = true, musOn = true;
const last = {}, MASTER = 0.8, MUSIC = 0.4;

// on = Hauptschalter (HUD), sfx/music/vib aus den Einstellungen
export function setSound(v) { on = v; if (master) master.gain.value = v ? MASTER : 0; }
export function setSfx(v) { sfxOn = v; if (sfxBus) sfxBus.gain.value = v ? 1 : 0; }
export function setMusic(v) { musOn = v; if (musBus) musBus.gain.value = v ? MUSIC : 0; }
export function setVibration(v) { vib = v; }

// Nachhall eines kleinen Gartens: kurz und weich
function space(c) {
  const b = c.createBuffer(2, c.sampleRate * 0.9, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let lp = 0; for (let i = 0; i < d.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.45; d[i] = lp * Math.pow(1 - i / d.length, 3.2); } }
  return b;
}

// Muss aus einem Klick heraus aufgerufen werden (Browser-Regel).
export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = on ? MASTER : 0; 
      // Begrenzer, damit viele Geräusche zugleich nicht übersteuern, dazu etwas Raumklang
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
      master.connect(comp); comp.connect(ac.destination);
      const room = ac.createConvolver(), wet = ac.createGain(); room.buffer = space(ac); wet.gain.value = 0.2; room.connect(wet); wet.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(master); sfxBus.connect(room);
      musBus = ac.createGain(); musBus.gain.value = musOn ? MUSIC : 0; musBus.connect(master); musBus.connect(room);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume(); // iOS kennt nach Anrufen auch «interrupted»
    if (song && !timer) { nextT = ac.currentTime + 0.1; timer = setInterval(schedule, 100); }
  } catch { ac = null; }
}

function tone(f, t0, dur, { type = 'sine', vol = 0.3, slide = 0, bus = sfxBus, at = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = (at || ac.currentTime) + t0;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(t0, dur, { f = 1200, q = 1, vol = 0.3, type = 'bandpass', sweep = 0, bus = sfxBus } = {}) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
  s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (sweep) fl.frequency.exponentialRampToValueAtTime(f * sweep, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.02);
}

const SFX = {
  ui: () => { tone(420, 0, 0.05, { type: 'triangle', vol: 0.16, slide: 1.5 }); tone(760, 0.035, 0.05, { type: 'sine', vol: 0.08 }); },
  throw: () => noise(0, 0.06, { f: 2500, q: 2, vol: 0.12 }),
  hit: () => tone(180, 0, 0.08, { type: 'triangle', vol: 0.18, slide: 0.6 }),
  kill: () => { noise(0, 0.18, { f: 900, q: 3, vol: 0.3, sweep: 0.3 }); tone(320, 0, 0.15, { vol: 0.15, slide: 0.4 }); },
  place: () => tone(520, 0, 0.09, { type: 'triangle', vol: 0.22, slide: 1.6 }),
  supply: () => { noise(0, 0.7, { f: 700, q: 0.8, vol: 0.16, sweep: 0.5 }); [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.14, { type: 'sawtooth', vol: 0.05 })); },
  shift: () => noise(0, 0.16, { f: 400, q: 1.5, vol: 0.22, sweep: 5 }),
  denied: () => tone(110, 0, 0.18, { type: 'square', vol: 0.08 }),
  combo: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.18, { type: 'triangle', vol: 0.2 })),
  chain: () => [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, i * 0.06, 0.22, { type: 'triangle', vol: 0.22 })),
  clonk: () => { tone(620, 0, 0.06, { type: 'square', vol: 0.05, slide: 0.6 }); noise(0, 0.04, { f: 1800, q: 4, vol: 0.14 }); },
  queen: () => { [98, 98, 131, 117].forEach((f, i) => { tone(f, i * 0.2, 0.34, { type: 'sawtooth', vol: 0.14 }); tone(f * 1.5, i * 0.2, 0.3, { type: 'triangle', vol: 0.12 }); }); noise(0, 0.5, { f: 120, q: 1, vol: 0.4, sweep: 0.5 }); },
  queenDown: () => { noise(0, 0.5, { f: 700, q: 1, vol: 0.4, sweep: 0.15 }); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25 + i * 0.08, 0.3, { type: 'triangle', vol: 0.2 })); },
  salt: () => { for (let i = 0; i < 6; i++) noise(i * 0.03, 0.05, { f: 4000 + i * 500, q: 4, vol: 0.15 }); },
  munch: () => { tone(140, 0, 0.07, { type: 'square', vol: 0.12 }); tone(120, 0.1, 0.07, { type: 'square', vol: 0.12 }); },
  splash: () => { for (let i = 0; i < 4; i++) tone(300 + Math.random() * 400, i * 0.05, 0.08, { vol: 0.12, slide: 1.8 }); },
  bird: () => { tone(1800, 0, 0.12, { vol: 0.15, slide: 1.5 }); tone(2200, 0.14, 0.1, { vol: 0.12, slide: 1.4 }); },
  life: () => tone(300, 0, 0.4, { type: 'sawtooth', vol: 0.12, slide: 0.4 }),
  lost: () => tone(240, 0, 0.12, { type: 'triangle', vol: 0.12, slide: 0.5 }),
  wave: () => { tone(660, 0, 0.15, { type: 'triangle', vol: 0.18 }); tone(880, 0.12, 0.25, { type: 'triangle', vol: 0.18 }); },
  pickup: () => { tone(880, 0, 0.08, { type: 'sine', vol: 0.18, slide: 1.5 }); tone(1320, 0.06, 0.1, { type: 'sine', vol: 0.14 }); },
  whistle: () => { tone(1500, 0, 0.12, { vol: 0.16, slide: 1.6 }); tone(2400, 0.14, 0.28, { vol: 0.16, slide: 0.7 }); },
  wind: () => noise(0, 0.9, { f: 500, q: 0.8, vol: 0.18, sweep: 3 }),
  rain: () => noise(0, 1.2, { f: 3000, q: 0.5, vol: 0.06, type: 'highpass' }),
  // Rezepte, neue Schnecken und Königinnen
  horn: () => [196, 294, 392].forEach((f, i) => { tone(f, i * 0.16, 0.5, { type: 'sawtooth', vol: 0.07 }); tone(f, i * 0.16, 0.55, { vol: 0.2 }); }),
  dig: () => { for (let i = 0; i < 5; i++) noise(i * 0.11, 0.09, { f: 420 + (i % 2) * 240, q: 1, vol: 0.9 }); },
  rumble: () => { noise(0, 2.4, { f: 170, q: 0.7, vol: 1.2, sweep: 2 }); tone(880, 0, 0.12, { type: 'square', vol: 0.05 }); tone(880, 0.24, 0.12, { type: 'square', vol: 0.05 }); },
  slide: () => { noise(0, 0.9, { f: 1400, q: 0.5, vol: 0.4, sweep: 0.15 }); tone(90, 0, 0.5, { vol: 0.4, slide: 0.5 }); },
  dark: () => [659, 554, 440, 330].forEach((f, i) => tone(f, i * 0.09, 0.3, { vol: 0.16, slide: 0.8 })),
  card: () => [523, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.06, 0.3, { type: 'triangle', vol: 0.18 })),
  // Réduit
  gate: () => { noise(0, 0.5, { f: 260, q: 1.2, vol: 0.7, sweep: 0.6 }); tone(140, 0.36, 0.2, { type: 'square', vol: 0.1, slide: 0.7 }); },
  alarm: () => { for (let i = 0; i < 4; i++) { tone(i % 2 ? 587 : 784, i * 0.2, 0.2, { type: 'sawtooth', vol: 0.12 }); tone(i % 2 ? 293 : 392, i * 0.2, 0.2, { type: 'triangle', vol: 0.16 }); } },
  bell: () => { tone(2093, 0, 0.12, { vol: 0.1 }); tone(2093, 0.1, 0.22, { vol: 0.1 }); },
  march: () => [392, 392, 392, 523, 659].forEach((f, i) => tone(f, i * 0.12, i > 2 ? 0.3 : 0.1, { type: 'sawtooth', vol: 0.08 })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, { type: 'triangle', vol: 0.22 })),
  over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.3, { type: 'triangle', vol: 0.2 })),
};
const GAP = { clonk: 0.08, throw: 0.07, hit: 0.05, kill: 0.04 };
const BUZZ = { alarm: [80, 40, 80], march: [30, 30, 30], chain: [30, 30, 40, 30, 60], queen: [60, 60, 120], queenDown: [80, 40, 160], wind: [20, 30, 20], life: 150, rumble: [40, 40, 40], slide: 120, card: 15, combo: [30, 40, 30], denied: 35, shift: 8, over: [80, 60, 160], win: [20, 40, 20, 40, 60], munch: 15, salt: 25 };

// iOS kennt navigator.vibrate nicht: in der App übernimmt das Haptics-Plugin von Capacitor.
const HAPTIC = { alarm: 'HEAVY', march: 'MEDIUM', slide: 'HEAVY', rumble: 'MEDIUM', chain: 'HEAVY', queen: 'HEAVY', queenDown: 'HEAVY', life: 'HEAVY', over: 'HEAVY', win: 'HEAVY', combo: 'MEDIUM', wind: 'MEDIUM', denied: 'MEDIUM' };
function buzz(k) {
  try {
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.()) cap.nativePromise('Haptics', 'impact', { style: HAPTIC[k] || 'LIGHT' }).catch(() => {});
    else navigator.vibrate?.(BUZZ[k]);
  } catch {}
}

export const running = () => !!ac && ac.state === 'running';
export function play(list) {
  for (const k of list) {
    if (vib && BUZZ[k]) buzz(k);
    if (!ac || !on || !sfxOn || !SFX[k]) continue;
    const now = ac.currentTime;
    if (GAP[k] && last[k] && now - last[k] < GAP[k]) continue;
    last[k] = now;
    try { SFX[k](); } catch {}
  }
}

/* ---------- Gebrabbel ---------- */
// Ein Sägezahn und etwas Rauschen laufen durch zwei Vokalfilter. radio: Funkgerät mit Knacken und Rauschen
let voice = null;
export function hush() {
  if (!voice) return; const { out, src } = voice, t = ac.currentTime; voice = null;
  try { out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.012); for (const s of src) s.stop(t + 0.08); } catch {}
}
export function babble(who, text, { radio = false, max } = {}) {
  hush(); if (!ac || !on || !sfxOn || ac.state !== 'running') return;
  try {
    const V = VOICES[who], { sil, end } = syllables(text, who, max); if (!sil.length) return;
    const t0 = ac.currentTime + (radio ? 0.16 : 0.02), out = ac.createGain(); out.gain.value = V.vol;
    let to = out; // letzter Filter vor dem Ausgang
    if (radio) { const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380; lp.type = 'lowpass'; lp.frequency.value = 2700; hp.connect(lp); lp.connect(out); to = hp; }
    out.connect(sfxBus);
    const osc = ac.createOscillator(), env = ac.createGain(), nz = ac.createBufferSource(), ng = ac.createGain(); osc.type = 'sawtooth'; env.gain.value = 0; ng.gain.value = 0;
    const mouth = [[7, 1], [9, 0.55]].map(([q, g]) => { const b = ac.createBiquadFilter(), a = ac.createGain(); b.type = 'bandpass'; b.Q.value = q; a.gain.value = g; env.connect(b); b.connect(a); a.connect(to); return b; });
    osc.connect(env); nz.buffer = noiseBuf; nz.loop = true; nz.connect(ng); ng.connect(to);
    const hiss = radio ? 0.018 : 0; ng.gain.setValueAtTime(radio ? 0.09 : 0, ac.currentTime); ng.gain.setTargetAtTime(hiss, ac.currentTime + 0.07, 0.02);
    for (const s of sil) {
      const t = t0 + s.t; osc.frequency.setValueAtTime(s.f * 1.06, t); osc.frequency.linearRampToValueAtTime(s.f * 0.94, t + s.dur);
      VOWELS[s.v].forEach((f, i) => mouth[i].frequency.setTargetAtTime(f * V.size, t, 0.014));
      env.gain.setTargetAtTime(1, t, 0.01); env.gain.setTargetAtTime(0.02, t + s.dur * 0.62, 0.018);
      if (s.hiss) { ng.gain.setTargetAtTime(0.06, t - 0.01, 0.005); ng.gain.setTargetAtTime(hiss, t + 0.03, 0.01); }
    }
    const stop = t0 + end + (radio ? 0.22 : 0.08); env.gain.setTargetAtTime(0, t0 + end, 0.015);
    if (radio) { ng.gain.setTargetAtTime(0.09, t0 + end + 0.06, 0.01); ng.gain.setTargetAtTime(0, t0 + end + 0.15, 0.01); }
    osc.start(t0); nz.start(); osc.stop(stop); nz.stop(stop);
    const mine = voice = { out, src: [osc, nz] };
    nz.onended = () => { out.disconnect(); if (voice === mine) voice = null; };
  } catch {}
}

/* ---------- Musik: Stücke und Instrumente in music.js, hier im Voraus geplant ---------- */
let song = null, step = 0, nextT = 0, timer = null;
function schedule() {
  if (!ac || !song || ac.state !== 'running') return;
  if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05; // nach einer Pause nicht alles nachholen
  const S = SONGS[song];
  while (nextT < ac.currentTime + 0.25) {
    if (on && musOn) playStep(ac, musBus, S, step, nextT);
    nextT += 60 / S.bpm / 2; step++;
  }
}
export function music(name) {
  if (name === song) return;
  song = name; step = 0;
  if (!ac) return;
  nextT = ac.currentTime + 0.12;
  if (!timer) timer = setInterval(schedule, 100);
}
