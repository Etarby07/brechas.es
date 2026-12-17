import datos from './informes.json' with { type: 'json' }

export type Tabla = Record<string, number>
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

// Total publicado por la AEPD o, si el año sigue abierto, la suma de sus meses.
export const totalAnual = ({ mensual, anual }: Serie, year: string) =>
  anual.find(({ periodo }) => periodo === year)?.valor ??
  mensual
    .filter(({ periodo }) => periodo.startsWith(year))
    .reduce((total, { valor }) => total + valor, 0)

export const ciber = 'Ciberincidente: '
export const ordenar = (tabla: Tabla) => Object.entries(tabla).sort((a, b) => b[1] - a[1])

const formato = new Intl.NumberFormat('es-ES')
const compacto = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const proporcion = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 0 })
export const numero = (valor: number) => formato.format(valor)
export const decimal = (valor: number) => compacto.format(valor)
export const millones = (valor: number) => decimal(valor / 1e6)
export const porcentaje = (valor: number, total: number) =>
  (valor && valor / total < 0.01 ? '<' : '') +
  proporcion.format(valor ? Math.max(valor / total, 0.01) : 0)

// Formateadores cacheados: <Columnas /> los invoca 58 veces en cada render de la portada.
const mesLargoAnio = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})
const mesCortoAnio = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'short',
  year: 'numeric',
})
const soloMes = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', month: 'long' })

export function nombreMes(mes: string, formatoMes: 'largo' | 'corto' | 'mes' = 'largo') {
  const fecha = new Date(mes + '-01T12:00:00Z')
  return (formatoMes === 'corto' ? mesCortoAnio : formatoMes === 'mes' ? soloMes : mesLargoAnio).format(
    fecha,
  )
}

/** Condiciones generales de reutilización de la información del sector público estatal, las que aplica la AEPD. */
export const condiciones = 'https://datos.gob.es/es/aviso-legal'
export const descargas = { csv: '/datos/brechas-aepd.csv', json: '/datos/brechas-aepd.json' }
