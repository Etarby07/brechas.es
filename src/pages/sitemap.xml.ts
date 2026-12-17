import type { APIRoute } from 'astro'
import { indice } from '../data/consultas'
import { ruta } from '../data/filtros'
import { slug } from '../data/registro'

export const prerender = false

export const GET: APIRoute = async ({ site }) => {
  const brechas = await indice()
  const reciente = (filas: typeof brechas) =>
    filas.reduce((fecha, b) => (b.revision > fecha ? b.revision : fecha), '')
  const porEmpresa = Map.groupBy(brechas, (b) => b.empresa)
  const porAnio = Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))
  const porRiesgo = Map.groupBy(brechas, (b) => b.riesgo)
  const paths: [string, string?][] = [
    ['/', reciente(brechas)],
    ...['/avisar/', '/criterios/', '/estadisticas/', '/manifiesto/'].map((path): [string] => [path]),
    ...(['brechas', 'empresas'] as const).flatMap((vista): [string, string][] => [
      [ruta(vista), reciente(brechas)],
      ...[...porAnio].map(([anio, filas]): [string, string] => [ruta(vista, { anio }), reciente(filas)]),
      ...[...porRiesgo].map(([riesgo, filas]): [string, string] => [
        ruta(vista, { riesgo }),
        reciente(filas),
      ]),
    ]),
    ...[...porEmpresa].map(([id, filas]): [string, string] => [`/empresa/${id}/`, reciente(filas)]),
    ...brechas.map((b): [string, string] => [`/brecha/${slug(b)}/`, b.revision]),
  ]
  const urls = paths.map(
    ([path, fecha]) =>
      `<url><loc>${new URL(path, site).href}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`,
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
