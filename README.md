# chaschjasse.ch

Website zur Jass-App «Chasch Jasse? Hesch Gäud?!» in vier Sprachen (de unter `/`, fr, it, en unter `/fr/`, `/it/`, `/en/`),
gebaut mit [Astro](https://astro.build) als statische Seite und auf Render gehostet.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm install` | Abhängigkeiten installieren |
| `npm run dev` | Entwicklungsserver auf http://localhost:18321 (das Spiel unter `/spiel/` nur mit `npm run preview`) |
| `npm run build` | Seite nach `dist/` bauen |
| `npm run preview` | gebaute Seite auf http://localhost:18322 ansehen (inkl. Spiel) |

Gerät erzwingen zum Testen: `?geraet=ios`, `?geraet=android` oder `?geraet=desktop` an jede Adresse hängen.

## Aufbau

- `src/pages/` – Routen. Deutsch direkt, die übrigen Sprachen unter `src/pages/[lang]/`. Jede Datei ruft nur eine Ansicht auf.
- `src/ansichten/` – die Seiten: Start, Test (`/test.html`, gedruckte QR-Codes zeigen dorthin), Einladung, Medien (`/medien/`) und
  `Inhaltsseite` für Support, Datenschutz, Datenschutz Web und Impressum.
- `src/inhalte/<seite>/<lang>.astro` – Texte von Support, Datenschutz und Impressum. Deutsch ist massgebend; FR/IT/EN zeigen
  bei Rechtstexten automatisch einen Hinweis darauf.
- `src/i18n/` – alle übrigen Texte (`de.ts` ist das Original, `fr.ts`, `it.ts`, `en.ts` haben dieselbe Form).
- `src/components/` – Kopf, Fuss, Sprachwahl, Sprachvorschlag, Store-Abzeichen, Android-Testassistent, Logo, QR-Code,
  Geräteerkennung (`GeraetSkript.astro`) und Reichweitenmessung (`Messung.astro`).
- `src/config.ts` – Store-Links, Stand des Android-Tests (`PLAY_ZUGANG`) und Messung.
- `public/spiel/` – das gebaute Web-Spiel. Kommt aus dem JDS-Repo mit `npm run deploy:web` (im Ordner `frontend`), nie
  von Hand ändern.

## Geräte

`GeraetSkript.astro` setzt vor dem ersten Zeichnen `data-os` (ios | android | desktop) und `data-eingabe` (maus | touch) auf
`<html>`. Elemente mit `data-nur="…"` erscheinen nur auf diesen Geräten; ohne JavaScript ist alles sichtbar.

- Computer mit Maus (Fenster ≥ 900 px): Das Spiel läuft auf der Startseite sofort im Rahmen.
- Handy und Tablet: «Jetzt spielen» öffnet `/spiel/` (ein Tipper ist nötig, erst danach erlauben Browser Ton und Vollbild),
  darunter das Banner fürs Gerät (iPhone/iPad: App Store, Android: Testgruppe).

## Android-Test freigeben

Nach der Produktionsfreigabe bei Google Play `PLAY_ZUGANG` auf `'offen'` setzen, in `src/config.ts` und im JDS-Repo in
`frontend/src/utils/playStore.js`.

## Reichweitenmessung (eigener Zähler)

Anonyme Zählung auf dem eigenen Spielserver, ohne Drittanbieter (Server: JDS-Repo, `backend/…/web/WebZaehlerService.java`,
Tabelle `web_zaehler` in der Datenbank der Rangliste). Die Website meldet je Seite einen Seitenaufruf und Klicks auf Elemente
mit `data-messen` (Liste in `src/components/Messung.astro`), mit Gerätetyp, Sprache und Ort. Gespeichert werden nur
Tagessummen, ohne IP-Adresse, Cookies oder Kennung; nach 24 Monaten löscht der Server sie. Gemeldet wird nur auf
chaschjasse.ch (nicht lokal), nicht bei «Do Not Track»/«Global Privacy Control» und nicht von Bots. Ein neues Ereignis
braucht einen Eintrag in `WebZaehlerService.EREIGNISSE`, sonst verwirft der Server es.

Auswertung: https://chaschjasse.ch/statistik/ (nicht verlinkt), mit dem Admin-Token des Servers
(`JASSDESUISSE_ADMIN_TOKEN`, dasselbe wie für die Meldungen). Einstellungen: `MESSUNG` in `src/config.ts`.

## Hosting (Render)

Einstellungen in `render.yaml`: Build `npm ci && npm run build`, veröffentlicht wird `dist/`. Rewrite für das Spiel
(`/spiel/*` → `/spiel/index.html`), Cache- und Sicherheits-Header.
