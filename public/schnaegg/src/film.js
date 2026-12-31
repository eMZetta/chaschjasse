// Bewegte Filme zu den Funksprüchen. Jede Szene besteht aus drei Ebenen mit benannten Teilen (scenes.js, data-m).
// Alle Bewegungen enden in der normalen Lage der Teile, wie im Intro: Beenden heisst einfach, sie zu löschen.
// Die Ebenen sind nur so gross wie der Bildschirm und werden höchstens rund 1,4-fach vergrössert, denn riesige Ebenen liessen die iPhone-App abstürzen.
import { play as sfx } from './audio.js';

const OUT = 'cubic-bezier(.2,.8,.3,1)', POP = 'cubic-bezier(.2,1.7,.4,1)', FALL = 'cubic-bezier(.5,0,.9,.6)', SOFT = 'ease-in-out';
const TIEFE = [0.45, 0.85, 1.15]; // wie stark jede Ebene der Kamera folgt
const BODEN = 0.68; // Drehpunkt der Kamera auf dem Boden, damit die Füsse nicht hinter der Texttafel verschwinden
const y = v => `translateY(${v}px)`, x = v => `translateX(${v}px)`, xy = (a, b) => `translate(${a}px,${b}px)`;

// Jede Szene: dur in Sekunden, run(F) legt die Bewegungen fest. F.go(Teil, Bilder, ab wann, Dauer, { ease, o: Drehpunkt, n: Wiederholungen, i: welches von mehreren })
export const FILME = {
  // Der Feldweibel ruft, die Fahne steigt, alle stehen stramm. Einer schläft noch
  appell: { dur: 5.6, run: F => {
    F.kamera([[0, 1.28, -9], [0.42, 1.22, -7], [0.62, 1.08, 2], [1, 1, 0]]);
    F.go('fahne', [{ transform: y(104) }, { transform: 'none' }], 0.3, 1.5, { ease: SOFT });
    F.go('plakat', [{ transform: 'rotate(26deg)' }, { transform: 'rotate(-7deg)', offset: 0.6 }, { transform: 'none' }], 0.2, 0.7, { o: '983px 470px' });
    F.each('zwerg', i => {
      F.go('zwerg', [...Array(7).keys()].map(k => ({ transform: xy((6 - k) * 85, k % 2 ? -20 : 0) })), 0.1 + i * 0.13, 1.3, { i, ease: 'linear' });
      const t = 2.15 + i * 0.13; // Gruss der Reihe nach
      F.show('ruhe', 0, t, { i }); F.hide('gruss', 0, t, { i }); F.hop('zwerg', t, 26, 0.3, { i });
    });
    const kipp = 'translate(10px,24px) rotate(-74deg)';
    F.go('schlaf', [{ transform: kipp, easing: SOFT }, { transform: 'translate(10px,24px) rotate(-70deg) scale(1.03,.97)', easing: SOFT, offset: 0.5 }, { transform: kipp }], 0, 1.35, { o: '1047px 500px', n: 2 });
    F.go('schlaf', [{ transform: kipp }, { transform: 'translateY(-105px) rotate(12deg) scale(.92,1.14)', offset: 0.45, easing: FALL }, { transform: 'scale(1.16,.8)', offset: 0.75 }, { transform: 'none' }], 2.75, 0.75, { o: '1047px 500px' });
    for (const t of [0.2, 1.3]) F.go('zzz', [{ opacity: 0, transform: 'translate(-160px,90px) scale(.6)' }, { opacity: 1, offset: 0.4 }, { opacity: 0, transform: 'translate(-110px,0px) scale(1.2)' }], t, 1.2, { o: '1078px 372px' });
    F.pop('schreck', 2.75, 0.9, '1050px 356px');
    F.show('wach1', 3.35, 1.35); F.hide('wach0', 3.35, 1.35); F.go('zzz', [{ opacity: 0, transform: 'translate(-24px,40px) scale(.6)' }, { opacity: 1, offset: 0.4 }, { opacity: 0, transform: 'translate(20px,-34px) scale(1.1)' }], 4.75, 0.85, { o: '1078px 372px' });
    F.go('zwick', [{ transform: y(560) }, { transform: 'translateY(0) scale(1.05,.95)', offset: 0.8 }, { transform: 'none' }], 1.15, 0.6, { ease: OUT, o: '440px 556px' });
    for (const t of [2, 2.65]) {
      F.go('zwick', [{ transform: 'none' }, { transform: 'scale(1.07,.93)', offset: 0.25 }, { transform: 'scale(.97,1.05) rotate(3deg)', offset: 0.5 }, { transform: 'none' }], t - 0.12, 0.55, { o: '440px 556px' });
      F.each('schall', i => F.go('schall', [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: 'scale(1.2)' }], t + i * 0.09, 0.5, { i, o: '648px 348px' }));
    }
    F.ton(0.4, 'march'); F.ton(2, 'whistle'); F.ton(2.65, 'horn'); F.ton(3.35, 'place');
  } },
  // Hindernisbahn: robben unter den Ranken, dann fliegt ein Erdklumpen
  rs: { dur: 5.2, run: F => {
    F.kamera([[0, 1.2, 5], [0.4, 1.22, -3], [0.62, 1.26, -10], [0.78, 1.24, -10], [1, 1, 0]]);
    F.each('robbe', i => F.go('robbe', [...Array(9).keys()].map(k => ({ transform: `translate(${(k - 8) * 46}px,${k % 2 ? -9 : 0}px) rotate(${k % 2 ? -5 : 3}deg)` })).concat({ transform: 'none' }), i * 0.25, 2.7, { i, ease: SOFT, o: `${780 + i * 180}px 480px` }));
    F.go('ranke', [{ transform: 'none' }, { transform: y(6) }, { transform: 'none' }], 0.4, 0.5, { n: 4 });
    F.pop('hopp', 0.35, 1.7, '700px 250px');
    F.go('zwick', [{ transform: 'none' }, { transform: 'rotate(3deg) scale(1.03,.97)' }, { transform: 'none' }], 0.35, 0.42, { n: 4, o: '450px 556px' });
    F.go('werfer', [{ transform: 'none' }, { transform: 'rotate(-20deg) scale(1.05,.94)', offset: 0.55, easing: FALL }, { transform: 'rotate(16deg)', offset: 0.72 }, { transform: 'none' }], 2.2, 0.95, { o: '1140px 492px' });
    F.go('klumpen', [{ opacity: 1, transform: xy(-20, 26) }, { opacity: 1, transform: xy(30, -62), offset: 0.5 }, { opacity: 1, transform: xy(82, -56) }], 2.86, 0.3, { ease: 'linear' });
    F.go('platsch', [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.35 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'scale(1.35)' }], 3.14, 0.5, { o: '1270px 342px' });
    F.go('ziel', [{ transform: 'none', easing: FALL }, { transform: 'rotate(84deg)', offset: 0.24 }, { transform: 'rotate(74deg)', offset: 0.32 }, { transform: 'rotate(84deg)', offset: 0.4 }, { transform: 'rotate(84deg)', offset: 0.62, easing: OUT }, { transform: 'rotate(-14deg)', offset: 0.78 }, { transform: 'rotate(7deg)', offset: 0.88 }, { transform: 'none' }], 3.18, 1.9, { o: '1270px 470px' });
    F.pop('treffer', 3.25, 1.4, '1180px 226px'); F.hop('werfer', 3.4, 46, 0.4); F.hop('werfer', 3.8, 30, 0.34); F.ruck(3.18, 7);
    for (const t of [0.3, 1, 1.7]) F.ton(t, 'dig'); F.ton(2.84, 'throw'); F.ton(3.16, 'splash'); F.ton(3.5, 'clonk'); F.ton(3.6, 'combo');
  } },
  // Kisten fallen vom Himmel, und einer greift ohne Handschuhe zu
  nachschub: { dur: 5.8, run: F => {
    F.kamera([[0, 1.22, -6], [0.45, 1.24, -7], [0.7, 1.16, -3], [1, 1, 0]]);
    F.each('schirm', i => {
      F.go('schirm', [{ transform: 'translateY(-520px) rotate(-9deg)' }, { transform: 'translateY(-250px) rotate(8deg)', offset: 0.45 }, { transform: 'translateY(-70px) rotate(-6deg)', offset: 0.8 }, { transform: 'none' }], i * 0.5, 4.6, { i, ease: SOFT, o: `${[760, 1110][i]}px 60px` });
      F.go('schirm', [{ transform: 'none' }, { transform: 'translateY(9px) rotate(2.5deg)', offset: 0.25 }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(9px) rotate(-2.5deg)', offset: 0.75 }, { transform: 'none' }], 4.6 + i * 0.5, 4.4, { i, ease: SOFT, n: Infinity, o: `${[760, 1110][i]}px 60px` });
    });
    const wumm = (name, t, o, i) => {
      F.go(name, [{ transform: 'translateY(-640px) rotate(-7deg)', easing: 'cubic-bezier(.6,0,.95,.6)' }, { transform: 'none', offset: 0.55 }, { transform: 'scale(1.14,.78)', offset: 0.64 }, { transform: 'scale(.96,1.07) translateY(-14px)', offset: 0.8 }, { transform: 'none' }], t - 0.44, 0.8, { o });
      F.go('staub', [{ opacity: 1, transform: 'scale(.4,.5)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.45,1.1)' }], t, 0.6, { i, o }); F.ruck(t, i ? 6 : 11); F.ton(t, 'gate');
    };
    wumm('kiste', 1, '1040px 500px', 0); wumm('socken', 1.6, '1210px 506px', 1);
    F.go('kraut', [{ transform: 'scale(1,0)' }, { transform: 'scale(.9,1.35)', offset: 0.5 }, { transform: 'scale(1.06,.88)', offset: 0.75 }, { transform: 'none' }], 1.35, 0.55, { ease: OUT, o: '1030px 412px' });
    F.go('kraut', [{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 2, 0.9, { n: 3, ease: SOFT, o: '1030px 412px' });
    // hingehen, zugreifen, hüpfen, Handschuhe anziehen
    const D = '850px 502px';
    F.hide('handschuh', 0, 4.35);
    F.go('griff', [...Array(5).keys()].map(k => ({ transform: xy(-60 + k * 36, k % 2 ? -14 : 0) })), 1.55, 0.8, { ease: 'linear', o: D, vor: true });
    F.go('griff', [{ transform: xy(84, 0) }, { transform: 'translate(92px,0) rotate(14deg)', offset: 0.6 }, { transform: 'translate(88px,4px) scale(1.12,.84)' }], 2.35, 0.4, { o: D });
    F.go('griff', [{ transform: xy(88, 4), easing: OUT }, { transform: 'translate(60px,-190px) rotate(-16deg) scale(.92,1.14)', offset: 0.3, easing: FALL }, { transform: 'translate(34px,0) scale(1.15,.8)', offset: 0.55, easing: OUT }, { transform: 'translate(14px,-84px) rotate(10deg)', offset: 0.74, easing: FALL }, { transform: 'scale(1.1,.88)', offset: 0.92 }, { transform: 'none' }], 2.75, 1.4, { o: D });
    F.show('rot', 2.7, 1.65); F.pop('autsch', 2.8, 1.3, '1010px 210px');
    F.go('griff', [{ transform: 'none' }, { transform: 'scale(1.1,.9)', offset: 0.4 }, { transform: 'none' }], 4.3, 0.35, { o: D });
    F.go('zwick', [{ transform: 'none' }, { transform: 'rotate(-3deg) scale(1.03,.97)' }, { transform: 'none' }], 3, 0.3, { n: 4, o: '480px 556px' });
    F.ton(0.1, 'supply'); F.ton(1.4, 'dig'); F.ton(2.72, 'chain'); F.ton(2.75, 'bird'); F.ton(4.35, 'combo');
  } },
  // Der General plant, die Pfeile zeichnen sich auf die Karte, dann stampft er auf
  hq: { dur: 5, run: F => {
    F.kamera([[0, 1.2, 8, 6], [0.5, 1.2, 7, 6], [0.62, 1.08, -3], [1, 1, 0]]);
    F.go('lampe', [{ transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }], 0, 3.4, { ease: SOFT, n: Infinity, o: '700px -330px' });
    const strich = (name, t) => { const n = F.n(name); F.each(name, i => F.go(name, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], 0, t + i * 0.13, { i, ease: 'linear' })); for (let i = 0; i < n; i += 2) F.ton(t + i * 0.13, 'hit'); return n; };
    strich('pfeilA', 0.7); strich('pfeilB', 1.6);
    F.hide('salat', 0, 3.05);
    F.go('salat', [{ opacity: 0, transform: 'scale(3)' }, { opacity: 1, transform: 'scale(.86)', offset: 0.6 }, { opacity: 1, transform: 'none' }], 3.05, 0.35, { o: '300px 142px' });
    F.go('general', [{ transform: x(560) }, { transform: 'none' }], 0.5, 1.7, { ease: OUT });
    F.go('general', [{ transform: 'none', easing: OUT }, { transform: 'translateY(-95px) rotate(7deg) scale(.95,1.08)', offset: 0.45, easing: FALL }, { transform: 'scale(1.1,.86)', offset: 0.68 }, { transform: 'scale(.98,1.03)', offset: 0.85 }, { transform: 'none' }], 2.55, 0.8, { o: '1140px 556px' });
    F.go('staub', [{ opacity: 1, transform: 'scale(.6,.5)' }, { opacity: 0.9, transform: 'scale(1.1)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.4,1.1)' }], 3.08, 0.7, { o: '1140px 548px' });
    F.go('karte', [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], 3.1, 0.8, { ease: SOFT, o: '615px 100px' });
    F.each('adjutant', i => { F.hop('adjutant', 3.1 + i * 0.05, 90 - i * 20, 0.45, { i }); F.hop('adjutant', 3.75 + i * 0.12, 22, 0.24, { i }); });
    F.pop('jawohl', 3.75, 1.15, '520px 430px'); F.ruck(3.08, 14);
    F.ton(0, 'dark'); F.ton(3.06, 'rumble'); F.ton(3.08, 'gate'); F.ton(3.8, 'place');
  } },
  // Eine nach der anderen springt ins Bier. Am Schluss schwimmt noch ein Helm
  bier: { dur: 6.2, run: F => {
    F.kamera([[0, 1.3, 7], [0.55, 1.28, 6], [0.72, 1.12, -4], [1, 1, 0]]);
    F.each('sprung', i => {
      const t = 0.15 + i * 0.52;
      F.go('sprung', [{ opacity: 1, transform: xy(-520, 176) }, { opacity: 1, transform: xy(-420, 168), offset: 0.14 }, { opacity: 1, transform: xy(-330, 176), offset: 0.28, easing: OUT }, { opacity: 1, transform: 'translate(-130px,-160px) rotate(-14deg)', offset: 0.62, easing: FALL }, { opacity: 1, transform: 'translate(0,60px) rotate(38deg)', offset: 0.97 }, { opacity: 0, transform: 'translate(0,60px) rotate(38deg)' }], t, 1.25, { i, ease: 'linear', o: '690px 330px' });
      const p = t + 1.12;
      F.go('schaum', [{ transform: 'none' }, { transform: 'scale(1.1,.72)', offset: 0.25 }, { transform: 'scale(.95,1.25)', offset: 0.55 }, { transform: 'none' }], p, 0.42, { o: '690px 290px' });
      F.go('krug', [{ transform: 'none' }, { transform: 'rotate(2.4deg)', offset: 0.3 }, { transform: 'rotate(-1.4deg)', offset: 0.65 }, { transform: 'none' }], p, 0.42, { o: '690px 500px' }); F.ton(p, 'splash');
    });
    F.each('blase', i => F.go('blase', [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0, transform: xy(i % 2 ? 7 : -7, -150) }], 1.2 + i * 0.21, 1.3, { i, n: 5, ease: 'linear' }));
    F.pop('blubb', 2.9, 1.1, '830px 210px');
    F.go('helm', [{ opacity: 0, transform: 'translateY(46px) rotate(-50deg)' }, { opacity: 1, transform: 'translateY(-34px) rotate(22deg)', offset: 0.55 }, { opacity: 1, transform: 'none' }], 0, 3.35, { ease: 'steps(1,end)' });
    F.go('helm', [{ transform: 'translateY(60px) rotate(-50deg)' }, { transform: 'translateY(-44px) rotate(24deg)', offset: 0.5 }, { transform: 'none' }], 3.05, 0.6, { ease: OUT, o: '762px 240px' });
    F.go('helm', [{ transform: 'none' }, { transform: 'translateY(5px) rotate(-8deg)' }, { transform: 'none' }], 3.7, 2.2, { ease: SOFT, n: Infinity, o: '762px 240px' });
    F.go('obenauf', [{ opacity: 0 }, { opacity: 0 }], 0, 3.6); F.go('obenauf', [{ transform: 'translateY(40px) scale(.2)' }, { transform: 'translateY(-60px) scale(1.12)', offset: 0.55 }, { transform: 'none' }], 3.6, 0.55, { ease: OUT, o: '660px 262px' });
    F.go('hicks', [{ opacity: 0 }, { opacity: 0 }], 0, 4.1); F.go('hicks', [{ transform: 'scale(0) rotate(20deg)' }, { transform: 'none' }], 4.1, 0.35, { ease: POP, o: '560px 170px' });
    F.go('hicks', [{ transform: 'none' }, { transform: 'scale(1.22)', offset: 0.06 }, { transform: 'none', offset: 0.14 }, { transform: 'none' }], 5, 2.4, { n: Infinity, o: '560px 170px' });
    F.go('torkel', [0, 1, 2, 3, 4, 5].map(k => ({ transform: k < 5 ? `translate(${(k - 5) * 95}px,0) rotate(${k % 2 ? 13 : -11}deg)` : 'none' })), 2.9, 2.1, { ease: SOFT, o: '480px 508px' });
    F.go('ruecken', [{ opacity: 0 }, { opacity: 0 }], 0, 3.75); F.go('ruecken', [{ transform: 'translate(-170px,-280px) rotate(-330deg)', easing: 'cubic-bezier(.4,0,.9,.7)' }, { transform: 'none', offset: 0.7 }, { transform: 'translateY(-22px) rotate(-12deg)', offset: 0.85 }, { transform: 'none' }], 3.75, 0.85, { o: '884px 465px' });
    F.go('general', [{ transform: x(620) }, { transform: 'none' }], 3.35, 0.9, { ease: OUT });
    F.go('general', [{ transform: 'none' }, { transform: 'translateX(-46px) rotate(-7deg)', offset: 0.4 }, { transform: 'translateX(-46px) rotate(-7deg)', offset: 0.7 }, { transform: 'none' }], 4.45, 1.5, { ease: SOFT, o: '1170px 556px' });
    F.pop('stutz', 4.6, 1.3, '985px 200px'); F.ton(3.6, 'pickup'); F.ton(4.45, 'clonk'); F.ton(4.6, 'denied');
  } },
};

let cur = null;
// Spielt den Film zur Szene name in root (enthält die drei Ebenen). Liefert false, wenn die Szene stillsteht
export function play(root, name, calm) {
  stop(); const S = FILME[name], E = [...root.querySelectorAll('.ebene')];
  if (!S || calm || E.length !== 3 || !root.animate) return false;
  const anims = [], me = cur = { anims, timers: [], busy: true };
  const teile = {}; for (const e of root.querySelectorAll('[data-m]')) (teile[e.dataset.m] ||= []).push(e);
  const add = (el, frames, at, dur, { ease = 'ease-out', n = 1, fill = 'none' } = {}) => anims.push(el.animate(frames, { delay: at * 1000, duration: dur * 1000, easing: ease, iterations: n, fill }));
  const F = {
    n: k => teile[k].length,
    each: (k, f) => teile[k].forEach((_, i) => f(i)),
    // Vor der ersten Bewegung eines Teils gilt schon ihr Anfang (fill backwards). Bei späteren nicht, sie würden die früheren überdecken
    go(k, frames, at, dur, o = {}) {
      const el = teile[k][o.i || 0]; if (o.o) { el.style.transformBox = 'view-box'; el.style.transformOrigin = o.o; }
      const first = !(el.moved ||= {}).any; el.moved.any = true;
      add(el, frames, at, dur, { ease: o.ease, n: o.n, fill: (first && !frames.some(f => 'opacity' in f)) || o.vor ? 'backwards' : 'none' });
    },
    show: (k, at, dur, o = {}) => add(teile[k][o.i || 0], [{ opacity: 1 }, { opacity: 1 }], at, dur),
    hide: (k, at, dur, o = {}) => add(teile[k][o.i || 0], [{ opacity: 0 }, { opacity: 0 }], at, dur),
    hop: (k, at, h, dur, o = {}) => add(teile[k][o.i || 0], [{ transform: 'none', easing: OUT }, { transform: y(-h), easing: FALL }, { transform: 'none' }], at, dur),
    pop(k, at, dur, o) { this.go(k, [{ opacity: 1, transform: 'scale(0) rotate(-14deg)', easing: OUT }, { opacity: 1, transform: 'scale(1.18)', offset: 0.14 }, { opacity: 1, transform: 'none', offset: 0.24 }, { opacity: 1, transform: 'none', offset: 0.82 }, { opacity: 0, transform: 'scale(.7)' }], at, dur, { o }); },
    // Kamera: [Anteil der Dauer, Vergrösserung, x, y in Prozent]. Der Rand einer Ebene kommt nie ins Bild
    kamera(K) {
      for (const el of E) el.style.transformOrigin = `50% ${BODEN * 100}%`;
      E.forEach((el, i) => add(el, K.map(([t, z, a = 0, b = 0]) => { const s = 1 + (z - 1) * TIEFE[i], c = (v, lo, hi) => Math.max(-(s - 1) * 100 * lo, Math.min((s - 1) * 100 * hi, v * TIEFE[i])).toFixed(2); return { offset: t, transform: `translate(${c(a, 0.5, 0.5)}%,${c(b, 1 - BODEN, BODEN)}%) scale(${s.toFixed(3)})`, easing: SOFT }; }), 0, S.dur, { ease: 'linear', fill: 'backwards' }));
    },
    // Erschütterung der ganzen Szene, leicht vergrössert, damit kein Rand sichtbar wird
    ruck: (at, px) => add(root, [0, -1, 0.7, -0.45, 0.2, 0].map((k, i, a) => ({ transform: `translateY(${k * px}px) scale(${i && i < a.length - 1 ? 1.045 : 1})` })), at, 0.38),
    ton: (at, k) => me.timers.push(setTimeout(() => sfx([k]), at * 1000)),
  };
  S.run(F); me.timers.push(setTimeout(finish, S.dur * 1000));
  return true;
}
export const busy = () => !!cur?.busy;
// Bewegung beenden: alles springt in die Endlage, nur das ruhige Schwingen läuft weiter
export function finish() {
  if (!cur?.busy) return; cur.busy = false; cur.timers.forEach(clearTimeout);
  for (const a of cur.anims) { const t = a.effect.getTiming(); if (t.iterations !== Infinity) a.cancel(); else if (a.currentTime < t.delay) a.currentTime = t.delay; }
}
export function stop() { if (!cur) return; cur.timers.forEach(clearTimeout); for (const a of cur.anims) a.cancel(); cur = null; }
