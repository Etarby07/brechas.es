import { estilos } from './scripts/estilos.mjs'
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'

export default defineConfig({
  site: 'https://brechas.es',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  integrations: [{ name: 'estilos', hooks: { 'astro:build:done': estilos } }],
  build: { inlineStylesheets: 'always' },
  vite: { build: { assetsInlineLimit: 0 } },
})
