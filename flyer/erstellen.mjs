// Flyer je Sprache: Wortmarke (hoch) gross oben, darunter gross der Kartenfächer (damit klar ist: es geht um Jass), QR-Code zur
// Startseite der Sprache. Hintergrund wie das App-Icon: rotes Feld mit Schweizerkreuz.
// Gestaltet ist ein Flyer in A5 (148 × 210 mm); für die Bogen wird er verkleinert:
//   flyer-<lang>.pdf         1 Flyer A5
//   bogen-4-<lang>.pdf       4 Flyer (≈ A6) auf A4 hoch, 2 × 2
//   bogen-8-<lang>.pdf       8 Flyer (≈ A7) auf A4 quer, 4 × 2
//   bogen-4-alle.pdf / bogen-8-alle.pdf   dasselbe mit allen vier Sprachen gemischt
//   bogen-8-je-sprache.pdf   4 Seiten A4 quer, je Sprache ein Bogen mit 8 Flyern (alle bogen-8-<lang> in einem PDF)
// Auf den Bogen stossen die Flyer ohne Lücke aneinander (ein Schnitt trennt zwei Flyer); aussen bleibt ein weisser Rand für
// Drucker ohne Randlosdruck, mit Schnittmarken. Vorschauen: vorschau-<lang>.png, vorschau-bogen-4-alle.png, vorschau-bogen-8-alle.png.
// Aufruf: node flyer/erstellen.mjs   (Ausgabe in public/flyer/). Braucht Google Chrome (Pfad unten oder Umgebungsvariable CHROME).
// Fächer: flyer/faecher.webp ist frontend/src/assets/ui/logo/faecher-pfiff.webp aus dem JDS-Repo (derselbe wie im App-Icon).
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import QRCode from 'qrcode'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ziel = join(repo, 'public', 'flyer')
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const SPRACHEN = {
  de: { url: 'https://chaschjasse.ch/', anzeige: 'chaschjasse.ch', wortmarke: 'wortmarke-hoch.webp', zeile: 'Gratis jassen · im Browser, auf iPhone und Android' },
  fr: { url: 'https://chaschjasse.ch/fr/', anzeige: 'chaschjasse.ch', wortmarke: 'wortmarke-hoch-fr.webp', zeile: 'Jasser gratuitement · navigateur, iPhone et Android' },
  it: { url: 'https://chaschjasse.ch/it/', anzeige: 'chaschjasse.ch', wortmarke: 'wortmarke-hoch-it.webp', zeile: 'Giocare a Jass gratis · browser, iPhone e Android' },
  en: { url: 'https://chaschjasse.ch/en/', anzeige: 'chaschjasse.ch', wortmarke: 'wortmarke-hoch-en.webp', zeile: 'Play Jass for free · browser, iPhone and Android' }
}
const LANGS = Object.keys(SPRACHEN)

// Seitenverhältnis der Wortmarken (aus den Bilddateien, Höhe / Breite); alle höchstens 128 mm breit und 55 mm hoch
const VERHAELTNIS = { 'wortmarke-hoch.webp': 457 / 1000, 'wortmarke-hoch-fr.webp': 529 / 1000, 'wortmarke-hoch-it.webp': 473 / 1000, 'wortmarke-hoch-en.webp': 566 / 1000 }

// Flyer in Originalgrösse (mm)
const FB = 148
const FH = 210

mkdirSync(ziel, { recursive: true })
copyFileSync(join(repo, 'flyer', 'faecher.webp'), join(ziel, 'faecher.webp'))
for (const s of Object.values(SPRACHEN)) copyFileSync(join(repo, 'src', 'assets', 'logo', s.wortmarke), join(ziel, s.wortmarke))
copyFileSync(join(repo, 'public', 'fonts', 'merriweather-cond.woff2'), join(ziel, 'merriweather-cond.woff2'))
copyFileSync(join(repo, 'public', 'fonts', 'inter-latin.woff2'), join(ziel, 'inter-latin.woff2'))

for (const s of Object.values(SPRACHEN)) {
  const v = VERHAELTNIS[s.wortmarke]
  s.wmB = Math.min(128, 55 / v)
  s.wmH = s.wmB * v
  s.qr = await QRCode.toString(s.url, { type: 'svg', margin: 0, errorCorrectionLevel: 'Q', color: { dark: '#2e1f16', light: '#f6ecd2' } })
}

const STIL = `
@font-face { font-family: 'Merriweather'; src: url('merriweather-cond.woff2') format('woff2'); font-weight: 700 900; }
@font-face { font-family: 'Inter'; src: url('inter-latin.woff2') format('woff2'); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; }
body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.blatt { position: relative; overflow: hidden; contain: strict; break-inside: avoid; break-after: page; }
.blatt:last-child { break-after: auto; }
.zelle { position: absolute; overflow: hidden; }
.flyer {
  position: absolute; left: 0; top: 0; width: ${FB}mm; height: ${FH}mm; overflow: hidden; transform-origin: 0 0;
  background: radial-gradient(120% 90% at 50% 45%, #e0353a 0%, #d01e23 55%, #bb161b 100%);
}
/* Schweizerkreuz wie im Icon: weiss, halb durchsichtig, gross hinter allem */
.kreuz { position: absolute; inset: 0; width: 100%; height: 100%; }
.wortmarke {
  /* gleiche Unterkante in allen Sprachen */
  position: absolute; left: 50%; top: calc(63mm - var(--wm-h)); transform: translateX(-50%);
  width: var(--wm-b); z-index: 3;
  filter: drop-shadow(0 1.2mm 1.6mm rgb(60 0 0 / 45%));
}
/* Fächer gross unter der Wortmarke; der QR-Code deckt nur die unteren Kartenränder in der Mitte */
.faecher {
  position: absolute; left: 50%; transform: translateX(-50%);
  width: 124mm; top: 57mm; z-index: 1;
  filter: drop-shadow(0 1.5mm 3mm rgb(60 0 0 / 45%));
}
.qr {
  position: absolute; left: 50%; transform: translateX(-50%);
  bottom: 27mm; width: 60mm; height: 60mm; z-index: 2;
  padding: 3.2mm; border-radius: 5mm;
  background: #f6ecd2;
  box-shadow: 0 0 0 1.2mm #c9a24a, 0 0 0 2.2mm #5a2a12, 0 2mm 6mm rgb(40 0 0 / 55%);
}
.qr svg { display: block; width: 100%; height: 100%; }
.url {
  position: absolute; left: 0; right: 0; bottom: 13.5mm; text-align: center; z-index: 2;
  font: 900 19pt/1 'Merriweather', Georgia, serif; letter-spacing: 0.2mm;
  color: #fff4d6; text-shadow: 0 0.5mm 1.2mm rgb(60 0 0 / 60%);
}
.zeile {
  position: absolute; left: 0; right: 0; bottom: 7mm; text-align: center; z-index: 2;
  font: 600 9.5pt/1 'Inter', sans-serif; color: #ffe3dc;
}
.marken { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 5; }
`

function flyer(lang, skala) {
  const s = SPRACHEN[lang]
  return `<div class="flyer" lang="${lang}" style="--wm-b: ${s.wmB.toFixed(1)}mm; --wm-h: ${s.wmH.toFixed(1)}mm; transform: scale(${skala})">
    <svg class="kreuz" viewBox="0 0 ${FB} ${FH}" preserveAspectRatio="none" aria-hidden="true">
      <!-- Mitte ungefähr in der Mitte des Fächers (74 / 94 mm) -->
      <path fill="#fff" fill-opacity="0.2" d="M53 7h42v66h46v42h-46v66h-42v-66H7V73h46z"/>
    </svg>
    <img class="wortmarke" src="${s.wortmarke}" alt="Chasch Jasse?">
    <img class="faecher" src="faecher.webp" alt="">
    <div class="qr">${s.qr}</div>
    <p class="url">${s.anzeige}</p>
    <p class="zeile">${s.zeile}</p>
  </div>`
}

/**
 * Eine Seite (pb × ph mm) mit spalten × zeilen Flyern, so gross wie mit `rand` mm Abstand zum Papierrand möglich, mittig.
 * langs: Sprache je Feld (zeilenweise). Mit rand 0 und einem Feld: der A5-Flyer selbst, ohne Marken.
 */
function seite(titel, pb, ph, spalten, zeilen, langs, rand) {
  // Mehrere Blätter in einem PDF: langs als Liste von Listen, eine je Blatt
  const blaetter = Array.isArray(langs[0]) ? langs : [langs]
  let inhalt = '', masse = ''
  for (const blattLangs of blaetter) {
    const blatt = blattInhalt(pb, ph, spalten, zeilen, blattLangs, rand)
    inhalt += `<div class="blatt">\n${blatt.html}</div>\n`
    masse = blatt.masse
  }
  return {
    html: `<!doctype html>
<html><head><meta charset="utf-8"><title>${titel}</title>
<style>@page { size: ${pb}mm ${ph}mm; margin: 0; } html, body { width: ${pb}mm; } .blatt { width: ${pb}mm; height: ${ph}mm; }${STIL}</style></head>
<body>
${inhalt}</body></html>`,
    masse
  }
}

function blattInhalt(pb, ph, spalten, zeilen, langs, rand) {
  const b = Math.min((pb - 2 * rand) / spalten, ((ph - 2 * rand) / zeilen) * (FB / FH))
  const h = b * (FH / FB)
  const x0 = (pb - spalten * b) / 2
  const y0 = (ph - zeilen * h) / 2
  let zellen = ''
  for (let z = 0; z < zeilen; z++) {
    for (let sp = 0; sp < spalten; sp++) {
      const lang = langs[z * spalten + sp]
      zellen += `<div class="zelle" style="left: ${x0 + sp * b}mm; top: ${y0 + z * h}mm; width: ${b}mm; height: ${h}mm">${flyer(lang, b / FB)}</div>\n`
    }
  }
  // Schnittmarken im weissen Rand: an jeder Schnittlinie, 1.5 mm Abstand zum Flyer
  let marken = ''
  if (rand > 0) {
    const linie = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
    for (let sp = 0; sp <= spalten; sp++) {
      const x = x0 + sp * b
      marken += linie(x, Math.max(0, y0 - 6), x, y0 - 1.5) + linie(x, y0 + zeilen * h + 1.5, x, Math.min(ph, y0 + zeilen * h + 6))
    }
    for (let z = 0; z <= zeilen; z++) {
      const y = y0 + z * h
      marken += linie(Math.max(0, x0 - 6), y, x0 - 1.5, y) + linie(x0 + spalten * b + 1.5, y, Math.min(pb, x0 + spalten * b + 6), y)
    }
    marken = `<svg class="marken" viewBox="0 0 ${pb} ${ph}" aria-hidden="true"><g stroke="#000" stroke-width="0.2">${marken}</g></svg>`
  }
  return {
    html: `${zellen}${marken}\n`,
    masse: `${b.toFixed(1)} × ${h.toFixed(1)} mm`
  }
}

const basis = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-pdf-header-footer', '--allow-file-access-from-files']
const px = (mm) => Math.round((mm * 96) / 25.4)

function ausgeben(name, { html, masse }, pb, ph, vorschau) {
  const datei = join(ziel, `${name}.html`)
  writeFileSync(datei, html)
  const adresse = pathToFileURL(datei).href
  execFileSync(chrome, [...basis, `--print-to-pdf=${join(ziel, `${name}.pdf`)}`, adresse], { stdio: 'ignore' })
  if (vorschau) {
    execFileSync(chrome, [...basis, '--force-device-scale-factor=2', `--window-size=${px(pb)},${px(ph)}`, `--screenshot=${join(ziel, vorschau)}`, adresse], { stdio: 'ignore' })
  }
  console.log(`${name}.pdf  (Flyer ${masse})`)
}

for (const lang of LANGS) {
  ausgeben(`flyer-${lang}`, seite(`Chasch Jasse? – Flyer A5 (${lang})`, FB, FH, 1, 1, [lang], 0), FB, FH, `vorschau-${lang}.png`)
  ausgeben(`bogen-4-${lang}`, seite(`Chasch Jasse? – 4 Flyer (${lang})`, 210, 297, 2, 2, Array(4).fill(lang), 5), 210, 297)
  ausgeben(`bogen-8-${lang}`, seite(`Chasch Jasse? – 8 Flyer (${lang})`, 297, 210, 4, 2, Array(8).fill(lang), 5), 297, 210)
}
ausgeben('bogen-4-alle', seite('Chasch Jasse? – 4 Flyer (alle Sprachen)', 210, 297, 2, 2, LANGS, 5), 210, 297, 'vorschau-bogen-4-alle.png')
ausgeben('bogen-8-alle', seite('Chasch Jasse? – 8 Flyer (alle Sprachen)', 297, 210, 4, 2, [...LANGS, ...LANGS], 5), 297, 210, 'vorschau-bogen-8-alle.png')
// 4 Blätter in einem PDF: je Sprache ein voller Bogen mit 8 Flyern
ausgeben('bogen-8-je-sprache', seite('Chasch Jasse? – 4 × 8 Flyer (je Sprache ein Bogen)', 297, 210, 4, 2, LANGS.map((l) => Array(8).fill(l)), 5), 297, 210)
