// Website chaschjasse.ch: statisch gebaut mit Astro, gehostet auf Render (render.yaml).
// - build.format 'preserve': src/pages/test.astro wird zu test.html (gedruckte QR-Codes zeigen auf /test.html),
//   src/pages/support/index.astro zu support/index.html.
// - Das Web-Spiel liegt fertig gebaut in public/spiel/ (kommt aus dem JDS-Repo per `npm run deploy:web`) und wird
//   unverändert mitkopiert.
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://chaschjasse.ch',
  trailingSlash: 'ignore',
  build: { format: 'preserve', assets: '_astro' },
  compressHTML: true,
  devToolbar: { enabled: false }
})
