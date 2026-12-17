import { env, waitUntil } from 'cloudflare:workers'
import type { Brecha, Distintivos } from './registro'

// El registro cabe en memoria y solo cambia con las migraciones. Se lee entero una vez por versión y
// todas las páginas y búsquedas salen de esa copia. Para saber si ha cambiado basta con leer una fila.
export interface Entidad extends Distintivos {
  id: string
  nombre: string
  sector: string
}
interface Registro {
  version: string
  /** De la más reciente a la más antigua. */
  brechas: Brecha[]
  entidades: Map<string, Entidad>
}
type Fila = Omit<Brecha, keyof Distintivos | 'nombre' | 'fuentes'>
interface Copia {
  version: string
  brechas: Fila[]
  entidades: Entidad[]
  fuentes: { empresa: string; fecha: string; titulo: string; url: string }[]
}
interface Comprobacion {
  version: string
  hora: number
}

const minuto = 60_000
const ultimaMigracion =
  "SELECT id || ' ' || applied_at version FROM d1_migrations ORDER BY id DESC LIMIT 1"

// Cada centro de datos de Cloudflare comparte estas copias entre sus procesos.
const cache = () => (caches as unknown as { default: Cache }).default
const clave = (nombre: string) =>
  `${import.meta.env.SITE}/_registro?${new URLSearchParams({ nombre, build: import.meta.env.BRECHAS_BUILD })}`
async function recuperar<T>(nombre: string) {
  return (await cache().match(clave(nombre)))?.json() as Promise<T | undefined>
}
function guardar(nombre: string, datos: object) {
  const headers = { 'Cache-Control': 'public, s-maxage=86400' }
  waitUntil(cache().put(clave(nombre), Response.json(datos, { headers })))
}

let comprobacion: Comprobacion | undefined
let registro: Registro | undefined

function anotar(version: string, hora: number) {
  comprobacion = { version, hora }
  guardar('version', comprobacion)
}

async function comprobar() {
  const hora = Date.now()
  const fila = await env.DB.prepare(ultimaMigracion).first<{ version: string }>()
  anotar(fila!.version, hora)
}

/** Versión de los datos. Un cambio tarda un minuto en verse y, si no hay visitas, cinco como máximo. */
export async function version() {
  const edad = () => Date.now() - (comprobacion?.hora ?? 0)
  // En desarrollo, los cambios se ven al momento.
  if (import.meta.env.DEV) await comprobar()
  else if (edad() > minuto) {
    const guardada = await recuperar<Comprobacion>('version')
    if (guardada && guardada.hora > (comprobacion?.hora ?? 0)) comprobacion = guardada
    if (edad() > 5 * minuto)
      // Si la base de datos no responde, sirve la última copia conocida y lo reintenta en un minuto.
      await comprobar().catch((error) => {
        if (!comprobacion) throw error
        comprobacion = { ...comprobacion, hora: Date.now() }
      })
    else if (edad() > minuto) waitUntil(comprobar())
  }
  return comprobacion!.version
}

async function cargar(): Promise<Copia> {
  const hora = Date.now()
  const [migracion, brechas, entidades, fuentes] = await env.DB.batch<any>([
    env.DB.prepare(ultimaMigracion),
    env.DB.prepare('SELECT * FROM brechas ORDER BY fecha DESC, empresa'),
    env.DB.prepare('SELECT * FROM empresas'),
    env.DB.prepare('SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden'),
  ])
  const copia = {
    version: migracion.results[0].version,
    brechas: brechas.results,
    entidades: entidades.results,
    fuentes: fuentes.results,
  }
  anotar(copia.version, hora)
  guardar(copia.version, copia)
  return copia
}

export async function leerRegistro() {
  const actual = await version()
  if (registro?.version === actual) return registro
  const copia = (await recuperar<Copia>(actual)) ?? (await cargar())
  const entidades = new Map(copia.entidades.map((e) => [e.id, e]))
  const fuentes = Map.groupBy(copia.fuentes, (f) => f.empresa + f.fecha)
  registro = {
    version: copia.version,
    entidades,
    brechas: copia.brechas.map((b) => {
      const { nombre, ibex35, gran_empresa, publica, participacion_publica } = entidades.get(b.empresa)!
      return {
        ...b,
        nombre,
        ibex35,
        gran_empresa,
        publica,
        participacion_publica,
        fuentes: (fuentes.get(b.empresa + b.fecha) ?? []).map((f) => [f.titulo, f.url]),
      }
    }),
  }
  return registro
}
