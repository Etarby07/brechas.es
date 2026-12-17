import { env, waitUntil } from 'cloudflare:workers'
import { slug, type Brecha, type Distintivos, type Empresa, type Resumen, type Riesgo } from './registro'

// El registro cabe en memoria y solo cambia con las migraciones. Se lee entero una vez por versión y
// se guarda en dos copias compactas en la caché de Cloudflare: el índice ligero (para portada,
// listas, sitemap y RSS) y los textos largos con fuentes (solo para fichas, historiales y MCP).
export interface Entidad extends Distintivos {
  id: string
  nombre: string
  sector: string
}

export interface Entrada extends Resumen {
  revision: string
  slug: string
  fechaMs: number
}

export interface Detalle {
  hechos: string
  respuesta: string
  consejo: string
  fuentes: [string, string][]
}

export interface Indice {
  version: string
  /** De la más reciente a la más antigua (mismo día por empresa). */
  brechas: Entrada[]
  /** De la más antigua a la más reciente (mismo día por empresa). */
  brechasAntiguas: Entrada[]
  entidades: Map<string, Entidad>
  porSlug: Map<string, Entrada>
  porEmpresa: Map<string, Entrada[]>
  porSector: Map<string, Entrada[]>
  porAnio: Map<string, Entrada[]>
  reiteradas: Set<string>
  empresasOrdenadas: Empresa[]
  anios: string[]
  totales: { brechas: number; empresas: number; revision: string }
  porRevision: () => Entrada[]
}

export interface Detalles {
  version: string
  porSlug: Map<string, Detalle>
}

type FilaEntidad = [
  id: string,
  nombre: string,
  sector: string,
  ibex35: string | null,
  gran_empresa: number,
  publica: 'empresa' | 'organismo' | null,
  participacion_publica: string | null,
]
type FilaIndice = [
  empresa: string,
  fecha: string,
  riesgo: Riesgo,
  resumen: string,
  titulo: string,
  datos: string,
  revision: string,
  revisar: string | null,
]
type FilaDetalle = [id: string, hechos: string, respuesta: string, consejo: string]
type FilaFuente = [id: string, titulo: string, url: string]

interface CopiaIndice {
  v: string
  e: FilaEntidad[]
  b: FilaIndice[]
}

interface CopiaDetalle {
  v: string
  b: FilaDetalle[]
  f: FilaFuente[]
}

interface Comprobacion {
  version: string
  hora: number
}

const minuto = 60_000
const formato = '1'
const alfabetico = new Intl.Collator('es').compare
const ultimaMigracion =
  "SELECT id || ' ' || applied_at version FROM d1_migrations ORDER BY id DESC LIMIT 1"

// Cada centro de datos de Cloudflare comparte estas copias entre sus procesos.
// La clave usa la versión del formato y no BRECHAS_BUILD para conservar la caché entre despliegues de la web.
const cache = () => (caches as unknown as { default: Cache }).default
const clave = (nombre: string) =>
  `${import.meta.env.SITE}/_registro?${new URLSearchParams({ nombre, formato })}`
async function recuperar<T>(nombre: string) {
  return (await cache().match(clave(nombre)))?.json() as Promise<T | undefined>
}
function guardar(nombre: string, datos: object) {
  const headers = { 'Cache-Control': 'public, s-maxage=604800' }
  waitUntil(cache().put(clave(nombre), Response.json(datos, { headers })))
}

let comprobacion: Comprobacion | undefined
let comprobando: Promise<void> | undefined
let indiceMemoria: Indice | undefined
let detallesMemoria: Detalles | undefined
let cargandoIndice: Promise<Indice> | undefined
let cargandoDetalles: Promise<Detalles> | undefined
let cargandoDB: Promise<{ indice: CopiaIndice; detalle: CopiaDetalle }> | undefined

function anotar(version: string, hora: number) {
  comprobacion = { version, hora }
  guardar('version', comprobacion)
}

function comprobar() {
  if (!comprobando) {
    comprobando = (async () => {
      const hora = Date.now()
      const fila = await env.DB.prepare(ultimaMigracion).first<{ version: string }>()
      anotar(fila!.version, hora)
    })().finally(() => {
      comprobando = undefined
    })
  }
  return comprobando
}

/** Versión de los datos. Un cambio tarda un minuto en verse y, si no hay visitas, cinco como máximo. */
export async function version() {
  const edad = () => Date.now() - (comprobacion?.hora ?? 0)
  // En desarrollo, los cambios se ven al momento.
  if (import.meta.env.DEV) await comprobar()
  else if (edad() > minuto) {
    if (comprobando) {
      if (edad() > 5 * minuto)
        await comprobando.catch((error) => {
          if (!comprobacion) throw error
          comprobacion = { ...comprobacion, hora: Date.now() }
        })
      return comprobacion!.version
    }
    const guardada = await recuperar<Comprobacion>('version')
    if (guardada && guardada.hora > (comprobacion?.hora ?? 0)) comprobacion = guardada
    if (edad() > 5 * minuto)
      // Si la base de datos no responde, sirve la última copia conocida y lo reintenta en un minuto.
      await comprobar().catch((error) => {
        if (!comprobacion) throw error
        comprobacion = { ...comprobacion, hora: Date.now() }
      })
    else if (edad() > minuto) waitUntil(comprobar().catch(() => {}))
  }
  return comprobacion!.version
}

type FilaBrechaDB = Omit<Brecha, keyof Distintivos | 'nombre' | 'fuentes'>
interface FilaFuenteDB {
  empresa: string
  fecha: string
  orden: number
  titulo: string
  url: string
}

function cargarDesdeDB() {
  if (!cargandoDB) {
    cargandoDB = (async () => {
      const hora = Date.now()
      // Sin ORDER BY en SQL: evita recorrer índices secundarios + lecturas aleatorias en D1 (~45 % menos rows_read).
      const [migracion, brechasRes, entidadesRes, fuentesRes] = await env.DB.batch([
        env.DB.prepare(ultimaMigracion),
        env.DB.prepare('SELECT * FROM brechas'),
        env.DB.prepare('SELECT * FROM empresas'),
        env.DB.prepare('SELECT empresa, fecha, orden, titulo, url FROM fuentes'),
      ])
      const v = (migracion.results[0] as { version: string }).version
      const brechasRaw = brechasRes.results as FilaBrechaDB[]
      brechasRaw.sort((a, b) =>
        a.fecha < b.fecha
          ? 1
          : a.fecha > b.fecha
            ? -1
            : a.empresa < b.empresa
              ? -1
              : a.empresa > b.empresa
                ? 1
                : 0,
      )
      const fuentesPorCaso = Map.groupBy(fuentesRes.results as FilaFuenteDB[], (f) => slug(f))
      const fuentesOrdenadas: FilaFuente[] = []
      for (const [id, lista] of fuentesPorCaso) {
        if (lista.length > 1) lista.sort((a, b) => a.orden - b.orden)
        for (const f of lista) fuentesOrdenadas.push([id, f.titulo, f.url])
      }
      const indice: CopiaIndice = {
        v,
        e: (entidadesRes.results as Entidad[]).map((e) => [
          e.id,
          e.nombre,
          e.sector,
          e.ibex35,
          e.gran_empresa,
          e.publica,
          e.participacion_publica,
        ]),
        b: brechasRaw.map((b) => [
          b.empresa,
          b.fecha,
          b.riesgo,
          b.resumen,
          b.titulo,
          b.datos,
          b.revision,
          b.revisar,
        ]),
      }
      const detalle: CopiaDetalle = {
        v,
        b: brechasRaw.map((b) => [slug(b), b.hechos, b.respuesta, b.consejo]),
        f: fuentesOrdenadas,
      }
      anotar(v, hora)
      guardar('i:' + v, indice)
      guardar('d:' + v, detalle)
      return { indice, detalle }
    })().finally(() => {
      cargandoDB = undefined
    })
  }
  return cargandoDB
}

function construirIndice(copia: CopiaIndice): Indice {
  const entidades = new Map<string, Entidad>()
  for (const [id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica] of copia.e)
    entidades.set(id, { id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica })

  const brechas: Entrada[] = new Array(copia.b.length)
  const porSlug = new Map<string, Entrada>()
  const porEmpresa = new Map<string, Entrada[]>()
  const porSector = new Map<string, Entrada[]>()
  const porAnio = new Map<string, Entrada[]>()
  let ultimaRevision = ''

  for (let i = 0; i < copia.b.length; i++) {
    const [empresa, fecha, riesgo, resumen, titulo, datos, revision, revisar] = copia.b[i]
    const entidad = entidades.get(empresa)!
    const id = empresa + '-' + fecha
    const entrada: Entrada = {
      empresa,
      nombre: entidad.nombre,
      ibex35: entidad.ibex35,
      gran_empresa: entidad.gran_empresa,
      publica: entidad.publica,
      participacion_publica: entidad.participacion_publica,
      fecha,
      riesgo,
      resumen,
      titulo,
      datos,
      revision,
      revisar,
      slug: id,
      fechaMs: Date.parse(fecha),
    }
    brechas[i] = entrada
    porSlug.set(id, entrada)
    if (revision > ultimaRevision) ultimaRevision = revision

    let listaEmpresa = porEmpresa.get(empresa)
    if (!listaEmpresa) porEmpresa.set(empresa, (listaEmpresa = []))
    listaEmpresa.push(entrada)

    let listaSector = porSector.get(entidad.sector)
    if (!listaSector) porSector.set(entidad.sector, (listaSector = []))
    listaSector.push(entrada)

    const anio = fecha.slice(0, 4)
    let listaAnio = porAnio.get(anio)
    if (!listaAnio) porAnio.set(anio, (listaAnio = []))
    listaAnio.push(entrada)
  }

  const reiteradas = new Set<string>()
  const empresasOrdenadas: Empresa[] = []
  for (const [id, casos] of porEmpresa) {
    if (casos.length > 1) reiteradas.add(id)
    const { nombre, ibex35, gran_empresa, publica, participacion_publica } = entidades.get(id)!
    empresasOrdenadas.push({
      id,
      nombre,
      ibex35,
      gran_empresa,
      publica,
      participacion_publica,
      brechas: casos.length,
      ultima: casos[0].fecha,
    })
  }
  empresasOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))

  const brechasAntiguas = brechas.toSorted((a, b) =>
    a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0,
  )

  let ordenadasRevision: Entrada[] | undefined
  const porRevision = () =>
    (ordenadasRevision ??= brechas.toSorted((a, b) =>
      a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0,
    ))

  return {
    version: copia.v,
    brechas,
    brechasAntiguas,
    entidades,
    porSlug,
    porEmpresa,
    porSector,
    porAnio,
    reiteradas,
    empresasOrdenadas,
    anios: [...porAnio.keys()],
    totales: { brechas: brechas.length, empresas: porEmpresa.size, revision: ultimaRevision },
    porRevision,
  }
}

function construirDetalles(copia: CopiaDetalle): Detalles {
  const fuentes = new Map<string, [string, string][]>()
  for (const [id, titulo, url] of copia.f) {
    let lista = fuentes.get(id)
    if (!lista) fuentes.set(id, (lista = []))
    lista.push([titulo, url])
  }
  const porSlug = new Map<string, Detalle>()
  for (const [id, hechos, respuesta, consejo] of copia.b)
    porSlug.set(id, { hechos, respuesta, consejo, fuentes: fuentes.get(id) ?? [] })
  return { version: copia.v, porSlug }
}

export async function leerIndice(): Promise<Indice> {
  const actual = await version()
  if (indiceMemoria?.version === actual) return indiceMemoria
  if (!cargandoIndice) {
    cargandoIndice = (async () => {
      const copia = (await recuperar<CopiaIndice>('i:' + actual)) ?? (await cargarDesdeDB()).indice
      indiceMemoria = construirIndice(copia)
      return indiceMemoria
    })().finally(() => {
      cargandoIndice = undefined
    })
  }
  return cargandoIndice
}

export async function leerDetalles(): Promise<Detalles> {
  const actual = await version()
  if (detallesMemoria?.version === actual) return detallesMemoria
  if (!cargandoDetalles) {
    cargandoDetalles = (async () => {
      const copia = (await recuperar<CopiaDetalle>('d:' + actual)) ?? (await cargarDesdeDB()).detalle
      detallesMemoria = construirDetalles(copia)
      return detallesMemoria
    })().finally(() => {
      cargandoDetalles = undefined
    })
  }
  return cargandoDetalles
}

export function completarBrecha(entrada: Entrada, detalle: Detalle): Brecha {
  return { ...entrada, ...detalle }
}
