import type { APIRoute } from 'astro'
import { brechas } from 'virtual:registro-estatico'
import { ruta } from '../data/filtros'

export const prerender = true

export const GET: APIRoute = ({ site }) => {
  const reciente = (filas: typeof brechas) => {
    let max = ''
    for (const b of filas) if (b.revision > max) max = b.revision
    return max
  }
  const porEmpresa = Map.groupBy(brechas, (b) => b.empresa)
  const porAnio = Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))
  const porRiesgo = Map.groupBy(brechas, (b) => b.riesgo)
  const fechasAnio = [...porAnio].map(([anio, filas]) => [anio, reciente(filas)] as const)
  const fechasRiesgo = [...porRiesgo].map(([riesgo, filas]) => [riesgo, reciente(filas)] as const)
  const ultima = reciente(brechas)
  const paths: [string, string?][] = [
    ['/', ultima],
    ...['/avisar/', '/criterios/', '/estadisticas/', '/manifiesto/'].map((path): [string] => [path]),
    ...(['brechas', 'empresas'] as const).flatMap((vista): [string, string][] => [
      [ruta(vista), ultima],
      ...fechasAnio.map(([anio, fecha]): [string, string] => [ruta(vista, { anio }), fecha]),
      ...fechasRiesgo.map(([riesgo, fecha]): [string, string] => [ruta(vista, { riesgo }), fecha]),
    ]),
    ...[...porEmpresa].map(([id, filas]): [string, string] => [`/empresa/${id}/`, reciente(filas)]),
    ...brechas.map((b): [string, string] => [`/brecha/${b.slug}/`, b.revision]),
  ]
  const origin = site!.origin
  const urls = paths.map(
    ([path, fecha]) =>
      `<url><loc>${origin}${path}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`,
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
