import { leerRegistro } from './almacen'
import type { Filtros } from './filtros'
import { graves, slug, type Brecha, type Empresa, type Resumen } from './registro'

export const normalizar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

const alfabetico = new Intl.Collator('es').compare

const porRevision = (brechas: Brecha[]) =>
  brechas.toSorted((a, b) => (a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0))

export async function totales() {
  const { brechas } = await leerRegistro()
  return {
    brechas: brechas.length,
    empresas: new Set(brechas.map((b) => b.empresa)).size,
    revision: porRevision(brechas)[0].revision,
  }
}

export async function ultimas(cantidad: number): Promise<Resumen[]> {
  return (await leerRegistro()).brechas.slice(0, cantidad)
}

/** Las de mayor riesgo del último mes. Con el mismo riesgo, primero la más reciente. */
export async function masGraves(): Promise<Resumen[]> {
  const desde = new Date(Date.now() - graves.dias * 864e5).toISOString().slice(0, 10)
  const { brechas } = await leerRegistro()
  const recientes = brechas.filter((b) => b.fecha >= desde)
  return graves.riesgos
    .flatMap((riesgo) => recientes.filter((b) => b.riesgo === riesgo))
    .slice(0, graves.cantidad)
}

export async function recientesPorRevision(cantidad: number) {
  return porRevision((await leerRegistro()).brechas).slice(0, cantidad)
}

export async function anios() {
  return [...new Set((await leerRegistro()).brechas.map((b) => b.fecha.slice(0, 4)))]
}

// Los textos normalizados solo se calculan una vez por ficha: cada pulsación del buscador los recorre.
const textos = new WeakMap<Brecha, string>()
function textoDe(b: Brecha) {
  let texto = textos.get(b)
  if (texto === undefined) {
    texto = normalizar([b.nombre, b.empresa, b.resumen, b.datos, b.titulo].join(' '))
    textos.set(b, texto)
  }
  return texto
}

export async function filtrar({ anio, riesgo, reiteradas, q, antiguas }: Filtros): Promise<Brecha[]> {
  const { brechas } = await leerRegistro()
  const texto = q && normalizar(q)
  const casos = reiteradas ? Map.groupBy(brechas, (b) => b.empresa) : undefined
  const resultado = brechas.filter(
    (b) =>
      (!anio || b.fecha.startsWith(anio)) &&
      (!riesgo || b.riesgo === riesgo) &&
      (!casos || casos.get(b.empresa)!.length > 1) &&
      (!texto || textoDe(b).includes(texto)),
  )
  // El orden es estable: las del mismo día siguen por empresa.
  return antiguas
    ? resultado.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
    : resultado
}

/** Empresas con su recuento completo, también cuando la lista está filtrada. */
export async function empresas(ids?: Set<string>): Promise<Empresa[]> {
  const { brechas, entidades } = await leerRegistro()
  return [...Map.groupBy(brechas, (b) => b.empresa)]
    .filter(([id]) => !ids || ids.has(id))
    .map(([id, casos]) => ({ ...entidades.get(id)!, brechas: casos.length, ultima: casos[0].fecha }))
    .sort((a, b) => alfabetico(a.nombre, b.nombre))
}

export async function ficha(id: string) {
  const { brechas } = await leerRegistro()
  const brecha = brechas.find((b) => slug(b) === id)
  if (!brecha) return null
  return { brecha, total: brechas.filter((b) => b.empresa === brecha.empresa).length }
}

export async function historial(id: string) {
  const { brechas, entidades } = await leerRegistro()
  const empresa = entidades.get(id)
  const casos = brechas.filter((b) => b.empresa === id)
  if (!empresa || !casos.length) return null
  // Los casos del mismo sector, del más cercano en el tiempo al más lejano.
  const distancia = (b: Brecha) => Math.abs(Date.parse(b.fecha) - Date.parse(casos[0].fecha))
  const casosSector = brechas
    .filter((b) => entidades.get(b.empresa)!.sector === empresa.sector)
    .sort((a, b) => distancia(a) - distancia(b) || (a.empresa < b.empresa ? -1 : 1))
  return { ...empresa, casos, casosSector }
}

export async function indice(): Promise<Pick<Brecha, 'empresa' | 'fecha' | 'riesgo' | 'revision'>[]> {
  return (await leerRegistro()).brechas
}
