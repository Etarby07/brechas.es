import { riesgos, type Riesgo } from './registro.ts'

/** Cada combinación de filtros tiene una única URL: /brechas/2026/riesgo-alto/reiteradas/?q=dni */
export interface Filtros {
  anio?: string
  riesgo?: Riesgo
  reiteradas?: boolean
  q?: string
  antiguas?: boolean
}
export type Vista = 'brechas' | 'empresas'

export const clave = (riesgo: Riesgo) => riesgo.toLowerCase().replace(' ', '-')
const riesgoDe = (valor?: string | null) => riesgos.find((r) => clave(r) === valor)
const esAnio = (valor?: string | null) => /^20\d\d$/.test(valor ?? '')

export function ruta(vista: Vista, { anio, riesgo, reiteradas, q, antiguas }: Filtros = {}) {
  const partes = [vista, anio, riesgo && 'riesgo-' + clave(riesgo), reiteradas && 'reiteradas']
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (antiguas) query.set('orden', 'antiguas')
  return '/' + partes.filter(Boolean).join('/') + '/' + (query.size ? '?' + query : '')
}

/** Filtros de una URL. Devuelve null si el camino no existe. */
export function leer(camino: string | undefined, query: URLSearchParams): Filtros | null {
  const filtros: Filtros = {
    q: query.get('q')?.trim().slice(0, 100) || undefined,
    antiguas: query.get('orden') === 'antiguas' || undefined,
  }
  for (const parte of camino?.split('/').filter(Boolean) ?? []) {
    const riesgo = parte.startsWith('riesgo-') && riesgoDe(parte.slice(7))
    if (esAnio(parte) && !filtros.anio) filtros.anio = parte
    else if (riesgo && !filtros.riesgo) filtros.riesgo = riesgo
    else if (parte === 'reiteradas' && !filtros.reiteradas) filtros.reiteradas = true
    else return null
  }
  // El formulario envía los filtros como parámetros; la página los redirige a su camino.
  if (esAnio(query.get('anio'))) filtros.anio = query.get('anio')!
  filtros.riesgo = riesgoDe(query.get('riesgo')) ?? filtros.riesgo
  filtros.reiteradas ||= query.has('reiteradas') || undefined
  return filtros
}

export const esCanonica = (url: URL, vista: Vista, filtros: Filtros) => {
  const destino = ruta(vista, filtros)
  const corte = destino.indexOf('?')
  return (
    url.pathname === (corte < 0 ? destino : destino.slice(0, corte)) &&
    !['anio', 'riesgo', 'reiteradas'].some((campo) => url.searchParams.has(campo)) &&
    url.searchParams.get('q') !== ''
  )
}

export function describir({ anio, riesgo, reiteradas }: Filtros, vista: Vista) {
  return [
    riesgo && 'de riesgo ' + riesgo.toLowerCase(),
    anio && (riesgo ? 'en ' : 'de ') + anio,
    reiteradas && (vista === 'empresas' ? 'en más de una ocasión' : 'en empresas con varios casos'),
  ]
    .filter(Boolean)
    .join(' ')
}
