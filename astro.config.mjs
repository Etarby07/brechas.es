import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { estilos } from './scripts/estilos.mjs'
import { defineConfig, passthroughImageService } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import { codigoTransiciones } from './src/data/transiciones.ts'

const hashTransiciones = 'sha256-' + createHash('sha256').update(codigoTransiciones).digest('base64')

// Extrae en compilación el resumen (~1,5 KB) que usa la portada para no empaquetar los 77 KB de informes.json en el Worker.
function aepdPortadaPlugin() {
  const id = 'virtual:aepd-portada'
  const resuelto = '\0' + id
  const archivo = resolve('src/data/informes.json')
  return {
    name: 'aepd-portada',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      this.addWatchFile(archivo)
      const informes = JSON.parse(readFileSync(archivo, 'utf8'))
      const ultimo = informes[0]
      const unir = (serie, frecuencia) => {
        const unicos = new Map()
        for (const informe of informes)
          for (const [periodo, valor] of Object.entries(informe.evolucion[serie][frecuencia]))
            if (!unicos.has(periodo)) unicos.set(periodo, { periodo, valor })
        return [...unicos.values()].sort((a, b) => a.periodo.localeCompare(b.periodo))
      }
      const notificaciones = {
        mensual: unir('notificaciones', 'mensual'),
        anual: unir('notificaciones', 'anual'),
      }
      const personasMensual = unir('personas', 'mensual')
      const totalAnual = ({ mensual, anual }, year) =>
        anual.find(({ periodo }) => periodo === year)?.valor ??
        mensual
          .filter(({ periodo }) => periodo.startsWith(year))
          .reduce((total, { valor }) => total + valor, 0)
      const mesLargo = new Intl.DateTimeFormat('es-ES', {
        timeZone: 'UTC',
        month: 'long',
        year: 'numeric',
      })
      const soloMes = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', month: 'long' })
      const fechaDe = (m) => new Date(m + '-01T12:00:00Z')
      const year = ultimo.mes.slice(0, 4)
      const previo = String(Number(year) - 1)
      const totalActual = totalAnual(notificaciones, year)
      const totalPrevio = totalAnual(notificaciones, previo)
      const recibidas = ultimo.entrada.Recibidas
      const anterior = notificaciones.mensual.at(-2)
      const datos = {
        mes: mesLargo.format(fechaDe(ultimo.mes)),
        mesSolo: soloMes.format(fechaDe(ultimo.mes)),
        year,
        previo,
        url: ultimo.url,
        formulario: ultimo.entrada['Formulario en la sede electrónica'],
        recibidas,
        anteriorMesSolo: soloMes.format(fechaDe(anterior.periodo)),
        variacion: recibidas / anterior.valor - 1,
        totalPrevio,
        totalActual,
        veces: totalActual / totalPrevio,
        malintencionado: ultimo.intencion.Malintencionado,
        personasUltimo: personasMensual.at(-1).valor,
        medios: Object.entries(ultimo.medios)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([nombre, valor]) => [nombre.replace('Ciberincidente: ', ''), valor]),
        severidad: Object.entries(ultimo.severidad),
        notificaciones,
      }
      return `export const portadaAepd = ${JSON.stringify(datos)};`
    },
  }
}

export default defineConfig({
  site: 'https://brechas.es',
  // No usamos astro:assets en runtime: evita empaquetar el endpoint /_image y ~43 KB muertos en el Worker.
  adapter: cloudflare({ imageService: 'custom' }),
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: './src/data/sin-imagen.ts' },
  },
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
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [aepdPortadaPlugin()],
    build: { assetsInlineLimit: 0 },
    define: {
      'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.BRECHAS_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
