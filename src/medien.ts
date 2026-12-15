// Berichte über die App («In den Medien»). Neue Einträge einfach oben anfügen, neueste zuerst.
// sprache: Sprache des Artikels (auf Seiten in anderen Sprachen steht dann z. B. «auf Deutsch» dabei).
import type { Sprache } from './i18n/sprachen'

export interface Bericht {
  quelle: string
  titel: string
  url: string
  /** ISO-Datum der Veröffentlichung; nur Jahr und Monat («2026-12»), wenn kein Tag bekannt ist */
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
  },
  {
    quelle: 'Jass-Wiki',
    titel: 'Chasch Jasse?: 19 Jass- und Kartenspiele als App',
    url: 'https://jasswiki.ch/jassapps/online-jass/chasch-jasse/',
    datum: '2026-12',
    sprache: 'de'
  }
]
