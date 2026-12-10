// Sprachen der Website: Deutsch unter /, die anderen unter /fr/, /it/, /en/. Gleiche Seitennamen in allen Sprachen.
export const SPRACHEN = ['de', 'fr', 'it', 'en'] as const
export type Sprache = (typeof SPRACHEN)[number]
export const ANDERE_SPRACHEN = SPRACHEN.filter((s) => s !== 'de') as Exclude<Sprache, 'de'>[]

/** <html lang> und hreflang */
export const LOCALE: Record<Sprache, string> = { de: 'de-CH', fr: 'fr-CH', it: 'it-CH', en: 'en' }
export const OG_LOCALE: Record<Sprache, string> = { de: 'de_CH', fr: 'fr_CH', it: 'it_CH', en: 'en_GB' }
/** Name der Sprache in ihr selbst (Sprachwahl) */
export const SPRACHNAME: Record<Sprache, string> = { de: 'Deutsch', fr: 'Français', it: 'Italiano', en: 'English' }

/** Pfad einer Seite in einer Sprache: pfad('fr', 'support/') → '/fr/support/' */
export function pfad(lang: Sprache, seite = ''): string {
  return (lang === 'de' ? '/' : `/${lang}/`) + seite
}

/** Für die [lang]-Seiten: alle Sprachen ausser Deutsch */
export function sprachPfade() {
  return ANDERE_SPRACHEN.map((lang) => ({ params: { lang } }))
}
