import de, { type Texte } from './de'
import fr from './fr'
import it from './it'
import en from './en'
import type { Sprache } from './sprachen'

const TEXTE: Record<Sprache, Texte> = { de, fr, it, en }
export const texte = (lang: Sprache): Texte => TEXTE[lang]
export type { Texte }
export * from './sprachen'
