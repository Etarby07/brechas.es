import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { config } from './config.mjs'

const consultas = [
  'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY fecha DESC, empresa',
  'SELECT id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
]

function leerMigraciones() {
  const db = new DatabaseSync(':memory:')
  try {
    for (const archivo of readdirSync('migrations')
      .filter((file) => file.endsWith('.sql'))
      .sort())
      db.exec(readFileSync('migrations/' + archivo, 'utf8'))
    return consultas.map((sql) => db.prepare(sql).all())
  } finally {
    db.close()
  }
}

function leerD1() {
  const argumentos = ['exec', 'cf', 'd1', 'query', config.baseDatos, '--sql=' + consultas.join(';')]
  const salida = execFileSync('pnpm', argumentos, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const respuestas = JSON.parse(salida)
  if (respuestas.length !== consultas.length || !respuestas.every((r) => r.success && r.results.length))
    throw new Error('D1 no ha devuelto el registro completo')
  return respuestas.map((r) => r.results)
}

// Las migraciones no están en el repositorio: sin ellas, como en Workers Builds, se lee la D1 de producción.
export function leerRegistro() {
  const [brechas, empresas, fuentes] = existsSync('migrations') ? leerMigraciones() : leerD1()
  return { brechas, empresas, fuentes, historial: Map.groupBy(brechas, (b) => b.empresa) }
}
