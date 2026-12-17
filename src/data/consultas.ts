import { completarBrecha, leerDetalles, leerIndice, type Entrada } from './almacen'
import type { Filtros } from './filtros'
import { graves, type Brecha, type Empresa, type Resumen } from './registro'

// Fast-path para cadenas ASCII (sin tildes): evita NFD y la regex Unicode en la mayoría de los casos.
export function normalizar(s: string) {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127) return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  }
  return s.toLowerCase().trim()
}

export async function totales() {
  return (await leerIndice()).totales
}

export async function ultimas(cantidad: number): Promise<Resumen[]> {
  return (await leerIndice()).brechas.slice(0, cantidad)
}

/** Las de mayor riesgo del último mes. Con el mismo riesgo, primero la más reciente. */
export async function masGraves(): Promise<Resumen[]> {
  const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
  const { brechas } = await leerIndice()
  const [primero, segundo] = graves.riesgos
  const mayores: Entrada[] = []
  const siguientes: Entrada[] = []
  // brechas está ordenado por fecha DESC: en cuanto baja de «desde», no hay más recientes.
  for (const b of brechas) {
    if (b.fecha < desde) break
    if (b.riesgo === primero) {
      mayores.push(b)
      if (mayores.length === graves.cantidad) return mayores
    } else if (b.riesgo === segundo && mayores.length + siguientes.length < graves.cantidad) {
      siguientes.push(b)
    }
  }
  return mayores.concat(siguientes).slice(0, graves.cantidad)
}

export async function recientesPorRevision(cantidad: number): Promise<Entrada[]> {
  return (await leerIndice()).porRevision().slice(0, cantidad)
}

export async function anios() {
  return (await leerIndice()).anios()
}

// Los textos normalizados solo se calculan una vez por ficha: cada pulsación del buscador los recorre.
const textos = new WeakMap<Entrada, string>()
function textoDe(b: Entrada) {
  let texto = textos.get(b)
  if (texto === undefined) {
    texto = normalizar([b.nombre, b.empresa, b.resumen, b.datos, b.titulo].join(' '))
    textos.set(b, texto)
  }
  return texto
}

export async function filtrar({ anio, riesgo, reiteradas, q, antiguas }: Filtros): Promise<Entrada[]> {
  const idx = await leerIndice()
  const texto = q && normalizar(q)
  if (!anio && !riesgo && !reiteradas && !texto) return antiguas ? idx.brechasAntiguas() : idx.brechas

  const origen = anio ? (idx.porAnio().get(anio) ?? []) : antiguas ? idx.brechasAntiguas() : idx.brechas
  if (!riesgo && !reiteradas && !texto) {
    return antiguas && anio
      ? origen.toSorted((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
      : origen
  }

  const repetidas = reiteradas ? idx.reiteradas() : undefined
  const resultado = origen.filter(
    (b) =>
      (!riesgo || b.riesgo === riesgo) &&
      (!repetidas || repetidas.has(b.empresa)) &&
      (!texto || textoDe(b).includes(texto)),
  )
  // El orden es estable: las del mismo día siguen por empresa.
  return antiguas && anio
    ? resultado.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
    : resultado
}

/** Empresas con su recuento completo, también cuando la lista está filtrada. */
export async function empresas(ids?: Set<string>): Promise<Empresa[]> {
  const ordenadas = (await leerIndice()).empresasOrdenadas()
  return ids ? ordenadas.filter((e) => ids.has(e.id)) : ordenadas
}

export async function ficha(id: string) {
  const idx = await leerIndice()
  const entrada = idx.porSlug.get(id)
  if (!entrada) return null
  const detalles = await leerDetalles()
  const brecha = completarBrecha(entrada, detalles.porSlug.get(id)!)
  return { brecha, total: idx.porEmpresa.get(entrada.empresa)!.length }
}

export async function historial(id: string) {
  const idx = await leerIndice()
  const empresa = idx.entidades.get(id)
  const entradas = idx.porEmpresa.get(id)
  if (!empresa || !entradas?.length) return null
  const detalles = await leerDetalles()
  const casos: Brecha[] = entradas.map((e) => completarBrecha(e, detalles.porSlug.get(e.slug)!))
  // Los casos del mismo sector, del más cercano en el tiempo al más lejano.
  const ref = entradas[0].fechaMs
  const casosSector = (idx.porSector().get(empresa.sector) ?? []).toSorted(
    (a, b) => Math.abs(a.fechaMs - ref) - Math.abs(b.fechaMs - ref) || (a.empresa < b.empresa ? -1 : 1),
  )
  return { ...empresa, casos, casosSector }
}

export async function indice() {
  return leerIndice()
}
