// Einstieg der Web-Version (chaschjasse.ch/schnaegg/), eingesetzt von tools/build-web.mjs anstelle von src/main.js.
// Am Computer zeigt die Seite nur eine Hülle: ein Tablet im Format 4:3 mit Drehknopf, wie bei «Chasch Jasse?».
// Das Spiel läuft darin im iframe (gleiche Adresse) und sieht einen echten Bildschirm dieser Grösse.
// Handy und Tablet starten das Spiel direkt.
const LAGE = 'schnaegg-web.lage'; // von Hand gewählt: 'hoch' oder 'quer'. Ohne Eintrag entscheidet die Fensterform

function amComputer() {
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(ua)) return false;
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return false; // iPad meldet sich als Mac
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

let wahl = null;
try { wahl = localStorage.getItem(LAGE); } catch {}

function huelle() {
  const html = document.documentElement;
  html.className = 'rahmen';
  document.body.innerHTML = `<svg class="tarn" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><g fill="#6f7f42"><path d="M0 0H22Q26 9 14 12T0 20Z"/><path d="M60 0H84Q80 10 70 7T60 0Z"/><path d="M100 18V44Q90 42 92 32T100 18Z"/><path d="M0 34Q9 36 7 44T14 50H0Z"/></g><g fill="#4c5a30"><path d="M30 0H50Q46 7 38 5T30 0Z"/><path d="M0 20Q8 22 5 28T0 33Z"/><path d="M100 0V14Q92 14 93 6T88 0Z"/><path d="M52 50Q56 43 68 46T86 50Z"/></g></svg>
    <main class="geraet"><iframe title="Snailvetica: Réduit" allow="autoplay; fullscreen; web-share; clipboard-write; screen-wake-lock"></iframe></main>
    <button type="button" class="drehen"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="13" height="10" rx="1.6"/><path d="M13 3.5a7.5 7.5 0 0 1 7.5 7.5"/><path d="M18.4 9.2l2.1 1.9 1.9-2.2"/></svg></button>`;
  const frame = document.querySelector('iframe'), knopf = document.querySelector('.drehen');
  const fokus = () => frame.contentWindow?.focus(); // Tastatur gehört dem Spiel
  const lage = () => {
    const hoch = wahl === 'hoch' || (wahl !== 'quer' && innerHeight > innerWidth);
    html.classList.toggle('hoch', hoch);
    knopf.title = hoch ? 'Auf Querformat drehen' : 'Auf Hochformat drehen';
    knopf.setAttribute('aria-label', knopf.title);
  };
  knopf.addEventListener('click', () => {
    wahl = html.classList.contains('hoch') ? 'quer' : 'hoch';
    try { localStorage.setItem(LAGE, wahl); } catch {}
    lage(); fokus();
  });
  addEventListener('resize', lage); lage();
  frame.addEventListener('load', fokus);
  frame.src = location.pathname + location.search;
}

if (self === top && amComputer()) huelle(); else import('../src/main.js');
