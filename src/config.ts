// Zentrale Einstellungen der Website. Store-Links und Testzugang gleich wie im Spiel (JDS: frontend/src/utils/playStore.js).
import type { Sprache } from './i18n/sprachen'

export const APP_STORE_ID = '6822740667'
/** App-Store-Eintrag (Storefront Schweiz) in der Sprache der Seite. */
export const appStoreLink = (lang: Sprache) => `https://apps.apple.com/ch/app/chasch-jasse/id${APP_STORE_ID}?l=${lang}`

export const PLAY_PAKET = 'ch.chaschjasse.app'
// 'geschlossen': geschlossener Test mit Google-Gruppe (zwei Schritte). 'offen': nach der Produktionsfreigabe ein Tipper.
// Nach der Freigabe hier UND in JDS frontend/src/utils/playStore.js umstellen.
export const PLAY_ZUGANG: 'geschlossen' | 'offen' = 'geschlossen'
export const PLAY_TESTGRUPPE = 'https://groups.google.com/g/chaschjasse-test'
export const PLAY_OPTIN = `https://play.google.com/apps/testing/${PLAY_PAKET}`
export const PLAY_EINTRAG = `https://play.google.com/store/apps/details?id=${PLAY_PAKET}`

export const KONTAKT = 'kontakt@chaschjasse.ch'

/**
 * Reichweitenmessung: eigene, anonyme Zählung auf dem Spielserver (JDS backend, web/WebZaehlerService.java). Gezählt werden nur
 * Tagessummen je Ereignis, Gerätetyp, Sprache und Ort, ohne IP-Adresse, Cookies oder Kennung (Datenschutz: /datenschutz/#reichweitenmessung).
 * Gemeldet wird nur auf `host` (nicht lokal oder in Vorschauen), nicht bei «Do Not Track»/«Global Privacy Control» und nicht von Bots.
 * Auswertung: /statistik/ (Admin-Token des Servers). Leere `zaehler`-Adresse schaltet die Messung ab.
 */
export const MESSUNG = {
  zaehler: 'https://api.chaschjasse.ch/api/web/zaehler',
  auswertung: 'https://api.chaschjasse.ch/api/admin/zaehler',
  // Online-Partien im Spiel (Admin, gleiches Token) und die Namen der Spielarten dazu
  online: 'https://api.chaschjasse.ch/api/admin/online',
  regionen: 'https://api.chaschjasse.ch/api/regions',
  host: 'chaschjasse.ch'
}
