export type Tabla = Record<string, number>
export interface Punto {
  periodo: string
  valor: number
}
export interface SerieBase {
  mensual: Punto[]
  anual: Punto[]
}

// Total publicado por la AEPD o, si el año sigue abierto, la suma de sus meses.
export const totalAnual = ({ mensual, anual }: SerieBase, year: string) =>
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

// Formateadores cacheados: <Columnas /> los invoca 58 veces en cada render.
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
