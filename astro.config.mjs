import { estilos } from './scripts/estilos.mjs'
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'

export default defineConfig({
  site: 'https://brechas.es',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  // Fichas unidas a otra del mismo incidente.
  redirects: { '/brecha/renfe-2026-10-03/': '/brecha/renfe-2026-09-25/' },
  integrations: [
    { name: 'estilos', hooks: { 'astro:build:done': estilos } },
    {
      name: 'tarjetas-sociales',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { tarjetas } = await import('./scripts/tarjetas.mjs')
          await tarjetas({ dir })
        },
      },
    },
  ],
  build: { inlineStylesheets: 'always' },
  vite: {
    build: { assetsInlineLimit: 0 },
    define: { 'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)) },
  },
})
