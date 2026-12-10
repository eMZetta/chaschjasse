// Sitemap mit allen Sprachfassungen (hreflang-Verweise je Eintrag). Die Einladung (noindex) und das Spiel fehlen bewusst.
import type { APIRoute } from 'astro'
import { SPRACHEN, LOCALE, pfad } from '../i18n/sprachen'

const SEITEN = ['', 'test.html', 'trailer/', 'support/', 'datenschutz/', 'datenschutz-web/', 'impressum/']

export const GET: APIRoute = ({ site }) => {
  const url = (lang: (typeof SPRACHEN)[number], seite: string) => new URL(pfad(lang, seite), site).href
  const eintraege = SEITEN.flatMap((seite) =>
    SPRACHEN.map((lang) => {
      const alt = SPRACHEN.map((s) => `<xhtml:link rel="alternate" hreflang="${LOCALE[s]}" href="${url(s, seite)}"/>`).join('')
      return `<url><loc>${url(lang, seite)}</loc>${alt}<xhtml:link rel="alternate" hreflang="x-default" href="${url('de', seite)}"/></url>`
    })
  )
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${eintraege.join('\n')}\n</urlset>\n`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
