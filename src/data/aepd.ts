import datos from './informes.json' with { type: 'json' }
import type { Tabla } from './aepd-formato'

export * from './aepd-formato'

type Evolucion = { mensual: Tabla; anual: Tabla }
export const tablas = [
  'entrada',
  'tipo',
  'organizacion',
  'tipologia',
  'resolucion',
  'medios',
  'origen',
  'intencion',
  'categorias',
  'especiales',
  'perfiles',
  'severidad',
  'afectados',
  'comunidades',
  'paises',
] as const
export type Informe = Record<(typeof tablas)[number], Tabla> & {
  mes: string
  url: string
  transfronterizas: number
  evolucion: { notificaciones: Evolucion; personas: Evolucion }
}
export interface Dato {
  periodo: string
  valor: number
  informe: Informe
}
export interface Serie {
  mensual: Dato[]
  anual: Dato[]
}

// Del más reciente al más antiguo.
export const informes = datos as unknown as Informe[]
export const ultimo = informes[0]
export const formulario = ultimo.entrada['Formulario en la sede electrónica']

// Cada informe repite los doce meses anteriores. Prevalece la revisión más reciente.
function unir(serie: 'notificaciones' | 'personas', frecuencia: 'mensual' | 'anual') {
  const unicos = new Map<string, Dato>()
  for (const informe of informes)
    for (const [periodo, valor] of Object.entries(informe.evolucion[serie][frecuencia]))
      if (!unicos.has(periodo)) unicos.set(periodo, { periodo, valor, informe })
  return [...unicos.values()].sort((a, b) => a.periodo.localeCompare(b.periodo))
}
export const notificaciones: Serie = {
  mensual: unir('notificaciones', 'mensual'),
  anual: unir('notificaciones', 'anual'),
}
export const personas: Serie = { mensual: unir('personas', 'mensual'), anual: unir('personas', 'anual') }
