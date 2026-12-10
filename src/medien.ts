// Berichte über die App («In den Medien»). Neue Einträge einfach oben anfügen, neueste zuerst.
// sprache: Sprache des Artikels (auf Seiten in anderen Sprachen steht dann z. B. «auf Deutsch» dabei).
import type { Sprache } from './i18n/sprachen'

export interface Bericht {
  quelle: string
  titel: string
  url: string
  /** ISO-Datum der Veröffentlichung */
  datum: string
  sprache: Sprache
}

export const MEDIEN: Bericht[] = [
  {
    quelle: 'Schweizer Jassverzeichnis',
    titel: 'Neue Jass-App: «Chasch Jasse? Hesch Gäud?!»',
    url: 'https://jassverzeichnis.ch/neue-jass-app-chasch-jasse-hesch-gaeud',
    datum: '2026-12-09',
    sprache: 'de'
  }
]
